import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ExternalLink,
  Loader2,
  RefreshCw,
  Sparkles,
  X,
} from 'lucide-react';
import {
  formatShortDate,
  getAvatarClass,
  getCategoryBadgeClass,
  getDeadlineText,
  getDisplayLocation,
  getInitials,
  getStatusBadgeClass,
} from '../../utils/listingHelpers';

export default function ListingDetailPanel({
  item,
  loading,
  error,
  onRetry,
  isSaved,
  onToggleSave,
  onApplyClick,
  inSheet = false,
  onClose,
}) {
  const wrapperClass = inSheet
    ? 'bg-white p-5 sm:p-6'
    : 'rounded-[24px] bg-white border border-[#E7E9F2] p-6 shadow-[0_14px_40px_-14px_rgba(15,23,42,0.08)] lg:sticky lg:top-6';

  if (loading && !item) {
    return (
      <aside className={wrapperClass}>
        <div className="animate-pulse space-y-4">
          <div className="flex justify-between">
            <div className="h-5 w-24 rounded-full bg-[#ECEEF5]" />
            <div className="h-5 w-20 rounded-full bg-[#ECEEF5]" />
          </div>
          <div className="h-7 w-4/5 rounded-xl bg-[#ECEEF5]" />
          <div className="h-4 w-1/2 rounded-lg bg-[#F1F2F7]" />
          <div className="h-24 rounded-2xl bg-[#F4F3FF]" />
          <div className="grid grid-cols-2 gap-3 pt-2">
            <div className="h-10 rounded-xl bg-[#F6F7FB]" />
            <div className="h-10 rounded-xl bg-[#F6F7FB]" />
            <div className="h-10 rounded-xl bg-[#F6F7FB]" />
            <div className="h-10 rounded-xl bg-[#F6F7FB]" />
          </div>
        </div>
      </aside>
    );
  }

  if (!item) return null;

  const badgeClass = getCategoryBadgeClass(item.category);
  const statusClass = getStatusBadgeClass(item.status);
  const avatarClass = getAvatarClass(item.avatarColor);
  const initials = getInitials(item);
  const locationText = getDisplayLocation(item);
  const deadlineText = getDeadlineText(item);

  return (
    <aside className={wrapperClass}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium ${badgeClass}`}>
            {item.category}
          </span>
          <span
            className={`px-2.5 py-0.5 rounded-full border text-[11px] font-medium ${statusClass}`}
          >
            {item.status || 'Active'}
          </span>
          {item.isFeatured && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-[10.5px] font-semibold">
              <Sparkles size={10} />
              <span>Featured</span>
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          {loading && <Loader2 size={13} className="animate-spin text-[#5B4DF5]" />}
          <span className="px-2.5 py-0.5 rounded-full bg-[#EEF0FF] text-[#5B4DF5] text-[11px] font-semibold">
            {item.matchScore ?? 0}% match
          </span>
          {onClose && !inSheet && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close details"
              className="p-1.5 rounded-full text-[#9CA3AF] hover:text-[#14141F] hover:bg-[#F6F7FB] cursor-pointer"
            >
              <X size={16} />
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="mt-3 rounded-xl bg-red-50 border border-red-200 px-3 py-2 text-[12px] text-red-700 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5">
            <AlertCircle size={13} />
            <span>{error}</span>
          </span>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex items-center gap-1 font-semibold hover:underline cursor-pointer"
            >
              <RefreshCw size={11} />
              <span>Retry</span>
            </button>
          )}
        </div>
      )}

      <div className="mt-4 flex items-center gap-3">
        <div
          className={`w-10 h-10 rounded-[12px] flex items-center justify-center text-[12.5px] font-semibold shrink-0 ${avatarClass}`}
        >
          {initials}
        </div>
        <div className="min-w-0">
          <h2 className="text-[18px] sm:text-[19px] font-bold text-[#14141F] leading-[1.25] tracking-[-0.02em] break-words">
            {item.title}
          </h2>
          <p className="mt-0.5 text-[12.5px] text-[#6B7280] break-words">
            by {item.organization} ·{' '}
            <span className="capitalize">{item.listingType}</span>
          </p>
        </div>
      </div>

      {item.whyItFits && (
        <div className="mt-4 rounded-[16px] bg-[#F4F3FF] border border-[#E8E5FF] p-4">
          <p className="font-display-serif italic text-[#5B4DF5] text-[13.5px] font-medium">
            Why it fits you
          </p>
          <p className="mt-1 text-[12.5px] text-[#4B5563] leading-[1.55]">{item.whyItFits}</p>
        </div>
      )}

      <div className="mt-5 pb-5 border-b border-[#F1F2F7] grid grid-cols-2 gap-x-4 gap-y-3.5">
        <div>
          <p className="text-[11px] text-[#9CA3AF]">Location</p>
          <p className="mt-0.5 text-[12.5px] font-semibold text-[#14141F] break-words">
            {locationText}
          </p>
        </div>
        <div>
          <p className="text-[11px] text-[#9CA3AF]">Deadline</p>
          <p className="mt-0.5 text-[12.5px] font-semibold text-[#14141F] break-words">
            {deadlineText}
          </p>
        </div>
        <div>
          <p className="text-[11px] text-[#9CA3AF]">Reward</p>
          <p className="mt-0.5 text-[12.5px] font-semibold text-[#14141F] break-words">
            {item.reward}
          </p>
        </div>
        <div>
          <p className="text-[11px] text-[#9CA3AF]">Team size / Role type</p>
          <p className="mt-0.5 text-[12.5px] font-semibold text-[#14141F] break-words">
            {item.teamSizeOrRoleType || '—'}
          </p>
        </div>
      </div>

      {Array.isArray(item.tags) && item.tags.length > 0 && (
        <div className="mt-4">
          <h3 className="text-[12px] font-semibold text-[#14141F]">Tags</h3>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {item.tags.map((tag) => (
              <span
                key={tag}
                className="px-2.5 py-1 rounded-full bg-[#F6F7FB] border border-[#ECEEF5] text-[11.5px] font-medium text-[#3F3F46]"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="mt-4 text-[11.5px] text-[#9CA3AF] flex items-center justify-between gap-2">
        <span>Posted {formatShortDate(item.createdAt)}</span>
        <Link
          to={`/listings/${item.listingType}/${item._id}`}
          onClick={onClose}
          className="inline-flex items-center gap-1 font-medium text-[#5B4DF5] hover:underline"
        >
          <span>Full details</span>
          <ExternalLink size={11.5} />
        </Link>
      </div>

      <div className="mt-5 flex items-center gap-2.5">
        {item.applyUrl ? (
          <a
            href={item.applyUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 h-11 rounded-full bg-[#14141F] hover:bg-[#232334] text-white text-[13px] font-medium flex items-center justify-center gap-1.5 transition-colors"
          >
            <span>Apply now</span>
            <ExternalLink size={14} />
          </a>
        ) : (
          <button
            type="button"
            onClick={() => onApplyClick(item)}
            className="flex-1 h-11 rounded-full bg-[#14141F] hover:bg-[#232334] text-white text-[13px] font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <span>Apply now</span>
            <span aria-hidden="true">→</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => onToggleSave(item._id)}
          className={`h-11 px-5 rounded-full border text-[13px] font-medium transition-colors cursor-pointer ${
            isSaved
              ? 'bg-[#EEF0FF] border-[#5B4DF5]/40 text-[#5B4DF5]'
              : 'bg-white border-[#E5E7F0] text-[#14141F] hover:bg-[#F9FAFB]'
          }`}
        >
          {isSaved ? 'Saved' : 'Save'}
        </button>
      </div>
    </aside>
  );
}
