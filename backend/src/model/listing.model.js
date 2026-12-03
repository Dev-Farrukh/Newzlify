import mongoose from "mongoose";

const deriveInitials = (org = "") =>
  org.trim().split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join("") || "NA";

const deriveLocation = (mode, cityOrRegion) =>
  !cityOrRegion ? "" : mode === "Remote" ? `Remote · ${cityOrRegion}` : `${cityOrRegion} · ${mode}`;

const listingSchema = new mongoose.Schema(
  {
    listingType: { type: String, enum: { values: ["opportunity", "hackathon"], message: "Invalid listing type" }, required: true, index: true },
    title: { type: String, required: [true, "Title is required"], trim: true, minlength: [3, "Title must be at least 3 characters"], maxlength: [140, "Title cannot exceed 140 characters"] },
    organization: { type: String, required: [true, "Organization is required"], trim: true, minlength: [2, "Organization must be at least 2 characters"], maxlength: [100, "Organization cannot exceed 100 characters"] },
    initials: { type: String, trim: true, uppercase: true, maxlength: [4, "Initials cannot exceed 4 characters"] },
    status: { type: String, enum: { values: ["Active", "Closed", "Draft", "Upcoming"], message: "Invalid status" }, default: "Active", index: true },
    category: { type: String, required: [true, "Category is required"], trim: true, maxlength: [50, "Category cannot exceed 50 characters"] },
    avatarColor: { type: String, default: "indigo", trim: true, maxlength: [30, "Avatar color cannot exceed 30 characters"] },
    cityOrRegion: { type: String, required: [true, "City or region is required"], trim: true, maxlength: [80, "City or region cannot exceed 80 characters"] },
    mode: { type: String, enum: { values: ["Remote", "In person", "Hybrid"], message: "Invalid mode" }, required: [true, "Mode is required"] },
    displayLocation: { type: String, trim: true, maxlength: [120, "Display location cannot exceed 120 characters"] },
    deadlineLabel: { type: String, default: "", trim: true, maxlength: [100, "Deadline label cannot exceed 100 characters"] },
    daysLeft: { type: Number, default: 0, min: [0, "Days left cannot be negative"], max: [3650, "Days left cannot exceed 3650"] },
    matchScore: { type: Number, default: 0, min: [0, "Match score must be between 0 and 100"], max: [100, "Match score must be between 0 and 100"] },
    reward: { type: String, required: [true, "Reward / Salary / Prize Pool is required"], trim: true, maxlength: [120, "Reward cannot exceed 120 characters"] },
    teamSizeOrRoleType: { type: String, required: [true, "Team size / Role type is required"], trim: true, maxlength: [80, "Team size / Role type cannot exceed 80 characters"] },
    whyItFits: { type: String, default: "", trim: true, maxlength: [500, "Highlight note cannot exceed 500 characters"] },
    isFeatured: { type: Boolean, default: false, index: true },
    applyUrl: { type: String, default: null, trim: true, maxlength: [500, "Apply URL cannot exceed 500 characters"] },
    tags: { type: [String], default: [] },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  },
  { timestamps: true, versionKey: false },
);

listingSchema.index({ listingType: 1, status: 1, isFeatured: -1, createdAt: -1 });

listingSchema.pre("validate", function () {
  if (!this.initials && this.organization) this.initials = deriveInitials(this.organization);
  if (!this.displayLocation && this.cityOrRegion && this.mode) this.displayLocation = deriveLocation(this.mode, this.cityOrRegion);
});

const Listing = mongoose.models.Listing || mongoose.model("Listing", listingSchema);
export default Listing;
