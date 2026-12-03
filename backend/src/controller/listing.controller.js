import Listing from "../model/listing.model.js";
import { ApiError, asyncHandler } from "../utils/apiError.js";

const ALLOWED_FIELDS = [
  "title", "organization", "initials", "status", "category", "avatarColor",
  "cityOrRegion", "mode", "displayLocation", "deadlineLabel", "daysLeft",
  "matchScore", "reward", "teamSizeOrRoleType", "whyItFits", "isFeatured", "applyUrl", "tags",
];

const SORT_MAP = {
  newest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  deadline: { daysLeft: 1, createdAt: -1 },
  match: { matchScore: -1, createdAt: -1 },
  featured: { isFeatured: -1, matchScore: -1, createdAt: -1 },
};

const pickFields = (body = {}) =>
  ALLOWED_FIELDS.reduce((acc, key) => (body[key] !== undefined ? { ...acc, [key]: body[key] } : acc), {});

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Aggregate overview metrics for a listing subset (or all listings). */
const buildOverviewStats = async (matchFilter = {}) => {
  const [result] = await Listing.aggregate([
    { $match: matchFilter },
    {
      $facet: {
        summary: [
          {
            $group: {
              _id: null,
              total: { $sum: 1 },
              active: { $sum: { $cond: [{ $eq: ["$status", "Active"] }, 1, 0] } },
              closed: { $sum: { $cond: [{ $eq: ["$status", "Closed"] }, 1, 0] } },
              draft: { $sum: { $cond: [{ $eq: ["$status", "Draft"] }, 1, 0] } },
              upcoming: { $sum: { $cond: [{ $eq: ["$status", "Upcoming"] }, 1, 0] } },
              featured: { $sum: { $cond: ["$isFeatured", 1, 0] } },
              closingSoon: { $sum: { $cond: [{ $and: [{ $eq: ["$status", "Active"] }, { $lte: ["$daysLeft", 7] }] }, 1, 0] } },
              avgMatchScore: { $avg: "$matchScore" },
            },
          },
        ],
        byType: [{ $group: { _id: "$listingType", count: { $sum: 1 } } }, { $sort: { count: -1 } }],
        byCategory: [{ $group: { _id: "$category", count: { $sum: 1 } } }, { $sort: { count: -1 } }],
        byMode: [{ $group: { _id: "$mode", count: { $sum: 1 } } }, { $sort: { count: -1 } }],
        recent: [
          { $sort: { createdAt: -1 } },
          { $limit: 5 },
          { $project: { listingType: 1, title: 1, organization: 1, status: 1, category: 1, isFeatured: 1, daysLeft: 1, matchScore: 1, createdAt: 1 } },
        ],
      },
    },
  ]);

  const raw = result?.summary?.[0] || {};
  return {
    total: raw.total || 0,
    active: raw.active || 0,
    closed: raw.closed || 0,
    draft: raw.draft || 0,
    upcoming: raw.upcoming || 0,
    featured: raw.featured || 0,
    closingSoon: raw.closingSoon || 0,
    avgMatchScore: raw.avgMatchScore ? Math.round(raw.avgMatchScore * 10) / 10 : 0,
    byType: result?.byType || [],
    byCategory: result?.byCategory || [],
    byMode: result?.byMode || [],
    recent: result?.recent || [],
  };
};

/** Create parameterized CRUD + overview + feature handlers for a listingType. */
export const createListingController = (listingType) => {
  const label = listingType === "hackathon" ? "Hackathon" : "Opportunity";

  return {
    create: asyncHandler(async (req, res) => {
      const payload = { ...pickFields(req.body), listingType, createdBy: req.user?._id || null };
      if (listingType === "hackathon" && !payload.category) payload.category = "Hackathon";
      const data = await Listing.create(payload);
      res.status(201).json({ success: true, message: `${label} created successfully`, data });
    }),

    getAll: asyncHandler(async (req, res) => {
      const { status, category, mode, isFeatured, minMatch, search, sort = "newest", page = 1, limit = 12 } = req.query;
      const filter = { listingType };

      if (status) filter.status = status;
      if (category) filter.category = category;
      if (mode) filter.mode = mode;
      if (isFeatured === "true" || isFeatured === "false") filter.isFeatured = isFeatured === "true";
      if (minMatch !== undefined && !Number.isNaN(Number(minMatch))) filter.matchScore = { $gte: Number(minMatch) };
      if (search?.trim()) {
        const rx = new RegExp(escapeRegex(search.trim()), "i");
        filter.$or = [{ title: rx }, { organization: rx }, { cityOrRegion: rx }, { category: rx }, { whyItFits: rx }];
      }

      const pageNum = Math.max(1, Number(page) || 1);
      const limitNum = Math.min(100, Math.max(1, Number(limit) || 12));
      const [data, total] = await Promise.all([
        Listing.find(filter).sort(SORT_MAP[sort] || SORT_MAP.newest).skip((pageNum - 1) * limitNum).limit(limitNum),
        Listing.countDocuments(filter),
      ]);

      res.status(200).json({ success: true, count: data.length, total, page: pageNum, totalPages: Math.ceil(total / limitNum) || 1, data });
    }),

    getFeatured: asyncHandler(async (req, res) => {
      const limitNum = Math.min(50, Math.max(1, Number(req.query.limit) || 10));
      const filter = { listingType, isFeatured: true, ...(req.query.status ? { status: req.query.status } : {}) };
      const data = await Listing.find(filter).sort({ matchScore: -1, createdAt: -1 }).limit(limitNum);
      res.status(200).json({ success: true, count: data.length, data });
    }),

    getOverview: asyncHandler(async (_req, res) => {
      const overview = await buildOverviewStats({ listingType });
      res.status(200).json({ success: true, listingType, overview });
    }),

    getById: asyncHandler(async (req, res) => {
      const data = await Listing.findOne({ _id: req.params.id, listingType });
      if (!data) throw new ApiError(404, `${label} not found`);
      res.status(200).json({ success: true, data });
    }),

    update: asyncHandler(async (req, res) => {
      const data = await Listing.findOne({ _id: req.params.id, listingType });
      if (!data) throw new ApiError(404, `${label} not found`);

      Object.assign(data, pickFields(req.body));
      await data.save();
      res.status(200).json({ success: true, message: `${label} updated successfully`, data });
    }),

    toggleFeature: asyncHandler(async (req, res) => {
      const data = await Listing.findOne({ _id: req.params.id, listingType });
      if (!data) throw new ApiError(404, `${label} not found`);

      data.isFeatured = typeof req.body?.isFeatured === "boolean" ? req.body.isFeatured : !data.isFeatured;
      await data.save();
      res.status(200).json({ success: true, message: `${label} ${data.isFeatured ? "featured" : "unfeatured"} successfully`, data });
    }),

    remove: asyncHandler(async (req, res) => {
      const deleted = await Listing.findOneAndDelete({ _id: req.params.id, listingType });
      if (!deleted) throw new ApiError(404, `${label} not found`);
      res.status(200).json({ success: true, message: `${label} deleted successfully` });
    }),
  };
};

/** GET /api/v1/overview — Combined dashboard overview across opportunities and hackathons. */
export const getCombinedOverview = asyncHandler(async (_req, res) => {
  const overview = await buildOverviewStats({});
  res.status(200).json({ success: true, overview });
});
