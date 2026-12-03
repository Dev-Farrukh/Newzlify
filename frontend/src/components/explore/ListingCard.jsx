import { Award, Bookmark, Calendar, MapPin, Sparkles } from 'lucide-react';
import {
  getAvatarClass,
  getCategoryBadgeClass,
  getDeadlineText,
  getDisplayLocation,
  getInitials,
  getStatusBadgeClass,
} from '../../utils/listingHelpers';

export default function ListingCard({
  item,
  isSelected,
  isSaved,
  onSelect,
  onToggleSave,
}) {
  const avatarClass = getAvatarClass(item.avatarColor);
  const badgeClass = getCategoryBadgeClass(item.category);
  const statusClass = getStatusBadgeClass(item.status);
  const initials = getInitials(item);
  const locationText = getDisplayLocation(item);
  const deadlineText = getDeadlineText(item);

  return (
    <article
      onClick={() => onSelect(item)}
      className={`rounded-[20px] bg-white p-4.5 cursor-pointer transition-all duration-150 flex flex-col justify-between ${
        isSelected
          ? 'border-[1.5px] border-[#5B4DF5] shadow-[0_8px_28px_-10px_rgba(91,77,245,0.22)]'
          : 'border border-[#E7E9F2] shadow-[0_4px_16px_-6px_rgba(15,23,42,0.04)] hover:border-[#CFD4E6]'
      }`}
    >
      <div>
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-start gap-2.5 min-w-0">
            <div
              className={`w-9 h-9 rounded-[11px] flex items-center justify-center text-[11.5px] font-semibold shrink-0 ${avatarClass}`}
            >
              {initials}
            </div>
            <div className="min-w-0">
              <p className="text-[11.5px] text-[#6B7280] font-medium truncate">
                {item.organization}
              </p>
              <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
                <span className={`inline-block px-2 py-0.5 rounded-full text-[10.5px] font-medium ${badgeClass}`}>
                  {item.category}
                </span>
                {item.status && item.status !== 'Active' && (
                  <span
                    className={`inline-block px-2 py-0.5 rounded-full border text-[10px] font-medium ${statusClass}`}
                  >
                    {item.status}
                  </span>
                )}
                {item.isFeatured && (
                  <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-[10px] font-semibold">
                    <Sparkles size={9} />
                    <span>Featured</span>
                  </span>
                )}
              </div>
            </div>
          </div>

          <button
            type="button"
            aria-label={isSaved ? 'Remove bookmark' : 'Save listing'}
            onClick={(e) => {
              e.stopPropagation();
              onToggleSave(item._id);
            }}
            className={`w-7.5 h-7.5 rounded-full flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
              isSaved
                ? 'bg-[#EEF0FF] text-[#5B4DF5]'
                : 'border border-[#E5E7F0] text-[#6B7280] hover:text-[#14141F] hover:border-[#CBD5E1]'
            }`}
          >
            <Bookmark size={13} className={isSaved ? 'fill-[#5B4DF5]' : ''} />
          </button>
        </div>

        <h2 className="mt-3 text-[15px] font-semibold text-[#14141F] leading-[1.32] tracking-[-0.01em]">
          {item.title}
        </h2>

        <div className="mt-3 space-y-1.5 text-[12px] text-[#6B7280]">
          <div className="flex items-center gap-1.5">
            <MapPin size={12.5} className="text-[#9CA3AF] shrink-0" />
            <span className="truncate">{locationText}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Calendar size={12.5} className="text-[#9CA3AF] shrink-0" />
            <span className="truncate">{deadlineText}</span>
          </div>
        </div>

        {Array.isArray(item.tags) && item.tags.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1">
            {item.tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="px-2 py-0.5 rounded-full bg-[#F6F7FB] text-[#52525B] text-[10.5px] font-medium"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="mt-3.5 pt-3 border-t border-[#F1F2F7] flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-[11.5px] font-medium text-[#3F3F46] min-w-0">
          <Award size={13} className="text-[#9CA3AF] shrink-0" />
          <span className="truncate">{item.reward}</span>
        </div>
        <span className="shrink-0 px-2.5 py-0.5 rounded-full bg-[#EEF0FF] text-[#5B4DF5] text-[11px] font-semibold">
          {item.matchScore ?? 0}% match
        </span>
      </div>
    </article>
  );
}
