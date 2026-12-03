export const CATEGORIES = [
  'Hackathon',
  'Job',
  'Internship',
  'Scholarship',
  'Competition',
  'Fellowship',
];

export const JOB_CATEGORIES = ['Job', 'Internship', 'Fellowship', 'Scholarship'];
export const EVENT_CATEGORIES = ['Hackathon', 'Competition'];

export const MODE_OPTIONS = ['Remote', 'In person', 'Hybrid'];
export const STATUS_OPTIONS = ['Active', 'Upcoming', 'Draft', 'Closed'];
export const QUICK_TAGS = [
  'Karachi',
  'Lahore',
  'Remote',
  'Closing soon',
  'Free to apply',
  'Beginner friendly',
];

export const CATEGORY_BADGE_MAP = {
  Hackathon: 'bg-[#EEF0FF] text-[#5B4DF5]',
  Job: 'bg-[#ECFEFF] text-[#0E7490]',
  Internship: 'bg-[#EFF6FF] text-[#2563EB]',
  Scholarship: 'bg-[#FEF3C7] text-[#B45309]',
  Competition: 'bg-[#ECFDF5] text-[#059669]',
  Fellowship: 'bg-[#F3F4F6] text-[#4B5563]',
};

export const AVATAR_PRESETS = [
  { key: 'indigo', label: 'Indigo', value: 'bg-[#EEF0FA] text-[#4F46E5]' },
  { key: 'green', label: 'Green', value: 'bg-[#ECFDF5] text-[#047857]' },
  { key: 'purple', label: 'Purple', value: 'bg-[#F3F0FF] text-[#5B4DF5]' },
  { key: 'teal', label: 'Teal', value: 'bg-[#ECFEFF] text-[#0E7490]' },
  { key: 'amber', label: 'Amber', value: 'bg-[#FEF3C7] text-[#B45309]' },
  { key: 'pink', label: 'Pink', value: 'bg-[#FCE7F3] text-[#BE185D]' },
  { key: 'sky', label: 'Sky', value: 'bg-[#E0F2FE] text-[#0369A1]' },
  { key: 'slate', label: 'Slate', value: 'bg-[#F3F4F6] text-[#4B5563]' },
];

export const getAvatarClass = (avatarColor) => {
  const preset = AVATAR_PRESETS.find((p) => p.key === avatarColor);
  return preset ? preset.value : AVATAR_PRESETS[0].value;
};

export const getCategoryBadgeClass = (category) =>
  CATEGORY_BADGE_MAP[category] || 'bg-[#F3F4F6] text-[#4B5563]';

export const normalizeCountMap = (raw) => {
  const map = {};
  if (!raw) return map;
  if (Array.isArray(raw)) {
    raw.forEach((entry) => {
      if (!entry) return;
      const key = entry._id ?? entry.category ?? entry.mode ?? entry.type ?? entry.name ?? entry.key;
      if (key !== undefined && key !== null) {
        map[String(key)] = Number(entry.count) || 0;
      }
    });
    return map;
  }
  if (typeof raw === 'object') {
    Object.entries(raw).forEach(([key, value]) => {
      map[key] = Number(value) || 0;
    });
  }
  return map;
};

export const normalizeOverview = (raw) => {
  const src = raw?.overview || raw || {};
  return {
    total: Number(src.total) || 0,
    active: Number(src.active) || 0,
    closed: Number(src.closed) || 0,
    draft: Number(src.draft) || 0,
    upcoming: Number(src.upcoming) || 0,
    featured: Number(src.featured) || 0,
    closingSoon: Number(src.closingSoon) || 0,
    avgMatchScore: Number(src.avgMatchScore) || 0,
    byType: normalizeCountMap(src.byType),
    byCategory: normalizeCountMap(src.byCategory),
    byMode: normalizeCountMap(src.byMode),
    recent: Array.isArray(src.recent) ? src.recent : [],
  };
};

export const EMPTY_OVERVIEW = normalizeOverview({});

export const normalizeListing = (raw, fallbackResource) => {
  if (!raw) return null;
  const inferredResource =
    raw.listingType === 'hackathon'
      ? 'hackathons'
      : raw.listingType === 'opportunity'
        ? 'opportunities'
        : fallbackResource ||
          (EVENT_CATEGORIES.includes(raw.category) ? 'hackathons' : 'opportunities');

  const listingType = inferredResource === 'hackathons' ? 'hackathon' : 'opportunity';
  const category = raw.category || (listingType === 'hackathon' ? 'Hackathon' : 'Job');
  const avatarColor = raw.avatarColor || 'indigo';
  const cityOrRegion = raw.cityOrRegion || '';
  const mode = raw.mode || 'Remote';
  const id = raw.id || raw._id || '';

  return {
    id,
    _id: raw._id || id,
    listingType,
    resource: inferredResource,
    title: raw.title || '',
    organization: raw.organization || '',
    initials: raw.initials || '',
    status: raw.status || 'Active',
    category,
    badgeClass: getCategoryBadgeClass(category),
    avatarColor,
    avatarClass: getAvatarClass(avatarColor),
    cityOrRegion,
    mode,
    displayLocation: raw.displayLocation || [cityOrRegion, mode].filter(Boolean).join(' · '),
    deadlineLabel: raw.deadlineLabel || '',
    daysLeft: raw.daysLeft !== undefined && raw.daysLeft !== null ? Number(raw.daysLeft) : 30,
    matchScore: raw.matchScore !== undefined && raw.matchScore !== null ? Number(raw.matchScore) : 85,
    reward: raw.reward || '',
    teamSizeOrRoleType: raw.teamSizeOrRoleType || '',
    whyItFits: raw.whyItFits || '',
    isFeatured: Boolean(raw.isFeatured),
    applyUrl: raw.applyUrl ?? '',
    tags: Array.isArray(raw.tags) ? raw.tags : [],
    createdAt: raw.createdAt || null,
    updatedAt: raw.updatedAt || null,
  };
};

export const buildListingPayload = (form, resource = 'opportunities') => {
  const payload = {
    title: String(form.title || '').trim(),
    organization: String(form.organization || '').trim(),
    status: form.status || 'Active',
    category:
      String(form.category || '').trim() ||
      (resource === 'hackathons' ? 'Hackathon' : 'Job'),
    avatarColor: form.avatarColor || 'indigo',
    cityOrRegion: String(form.cityOrRegion || '').trim(),
    mode: form.mode || 'Remote',
    daysLeft: Number.isFinite(Number(form.daysLeft)) ? Number(form.daysLeft) : 0,
    matchScore: Number.isFinite(Number(form.matchScore)) ? Number(form.matchScore) : 0,
    reward: String(form.reward || '').trim(),
    teamSizeOrRoleType: String(form.teamSizeOrRoleType || '').trim(),
    isFeatured: Boolean(form.isFeatured),
    applyUrl: String(form.applyUrl || '').trim() || null,
    tags: Array.isArray(form.tags)
      ? form.tags.map((t) => String(t).trim()).filter(Boolean)
      : [],
  };

  const trimmedInitials = String(form.initials || '').trim().toUpperCase().slice(0, 4);
  if (trimmedInitials) {
    payload.initials = trimmedInitials;
  }

  const trimmedDisplayLocation = String(form.displayLocation || '').trim();
  if (trimmedDisplayLocation) {
    payload.displayLocation = trimmedDisplayLocation;
  }

  const trimmedDeadlineLabel = String(form.deadlineLabel || '').trim();
  if (trimmedDeadlineLabel) {
    payload.deadlineLabel = trimmedDeadlineLabel;
  }

  const trimmedWhyItFits = String(form.whyItFits || '').trim();
  if (trimmedWhyItFits) {
    payload.whyItFits = trimmedWhyItFits;
  } else if (form._id || form.id) {
    payload.whyItFits = '';
  }

  return payload;
};

export const createEmptyListing = (defaultCategory = 'Job', defaultResource = 'opportunities') => ({
  id: '',
  listingType: defaultResource === 'hackathons' ? 'hackathon' : 'opportunity',
  resource: defaultResource,
  title: '',
  organization: '',
  initials: '',
  status: 'Active',
  category: defaultCategory,
  badgeClass: getCategoryBadgeClass(defaultCategory),
  avatarColor: 'indigo',
  avatarClass: getAvatarClass('indigo'),
  cityOrRegion: '',
  mode: 'Remote',
  displayLocation: '',
  deadlineLabel: '',
  daysLeft: 30,
  matchScore: 85,
  reward: '',
  teamSizeOrRoleType: defaultResource === 'hackathons' ? '2 to 4 people' : 'Individual role',
  whyItFits: '',
  isFeatured: false,
  applyUrl: '',
  tags: [],
});
