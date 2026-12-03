import { ArrowUpRight, Calendar, MapPin, Sparkles } from 'lucide-react';
import {
  getAvatarClass,
  getCategoryBadgeClass,
  getDeadlineText,
  getDisplayLocation,
  getInitials,
} from '../../utils/listingHelpers';

export default function FeaturedSection({
  items,
  loading,
  error,
  onRetry,
  selectedId,
  onSelect,
}) {
  if (error) {
    return (
      <section className="mb-7 rounded-2xl bg-white border border-red-200 px-4 py-3 flex items-center justify-between gap-3">
        <p className="text-[12.5px] text-red-700">{error}</p>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="px-3 py-1 rounded-full bg-red-50 text-red-700 text-[12px] font-semibold hover:bg-red-100 cursor-pointer"
          >
            Retry
          </button>
        )}
      </section>
    );
  }

  if (!loading && (!items || items.length === 0)) {
    return null;
  }

  return (
    <section className="mb-8" aria-label="Featured listings">
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center justify-center w-6 h-6 rounded-lg bg-[#EEF0FF] text-[#5B4DF5]">
            <Sparkles size={13} />
          </span>
          <h2 className="text-[15px] font-semibold text-[#14141F] tracking-tight">
            Featured Picks
          </h2>
          {!loading && (
            <span className="text-[12px] text-[#6B7280]">({items.length})</span>
          )}
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {[0, 1, 2].map((idx) => (
            <div
              key={idx}
              className="h-32 rounded-[20px] bg-white border border-[#E7E9F2] p-4 animate-pulse"
            >
              <div className="h-4 w-24 rounded-full bg-[#ECEEF5]" />
              <div className="mt-3 h-5 w-4/5 rounded-lg bg-[#ECEEF5]" />
              <div className="mt-4 h-3 w-2/3 rounded-lg bg-[#F1F2F7]" />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {items.map((item) => {
            const isSelected = selectedId === item._id;
            return (
              <button
                key={item._id}
                type="button"
                onClick={() => onSelect(item)}
                className={`text-left rounded-[20px] p-4 transition-all cursor-pointer flex flex-col justify-between ${
                  isSelected
                    ? 'bg-gradient-to-br from-[#F7F6FF] to-white border-[1.5px] border-[#5B4DF5] shadow-[0_8px_24px_-10px_rgba(91,77,245,0.22)]'
                    : 'bg-gradient-to-br from-[#F9F9FE] to-white border border-[#E7E9F2] hover:border-[#CFD4E6] shadow-[0_4px_16px_-8px_rgba(15,23,42,0.05)]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className={`w-7 h-7 rounded-lg flex items-center justify-center text-[10.5px] font-semibold shrink-0 ${getAvatarClass(
                          item.avatarColor
                        )}`}
                      >
                        {getInitials(item)}
                      </span>
                      <div className="min-w-0">
                        <span className="block text-[11.5px] font-medium text-[#6B7280] truncate">
                          {item.organization}
                        </span>
                        <span
                          className={`inline-block mt-0.5 px-1.5 py-0.2 rounded-full text-[10px] font-medium ${getCategoryBadgeClass(
                            item.category
                          )}`}
                        >
                          {item.category}
                        </span>
                      </div>
                    </div>
                    <span className="shrink-0 px-2 py-0.5 rounded-full bg-[#EEF0FF] text-[#5B4DF5] text-[10.5px] font-semibold">
                      {item.matchScore ?? 0}% match
                    </span>
                  </div>

                  <h3 className="mt-2.5 text-[14px] font-semibold text-[#14141F] leading-snug line-clamp-2">
                    {item.title}
                  </h3>
                </div>

                <div className="mt-3 pt-2.5 border-t border-[#F1F2F7] flex items-center justify-between gap-2 text-[11px] text-[#6B7280]">
                  <span className="inline-flex items-center gap-1 truncate">
                    <MapPin size={11} className="shrink-0 text-[#9CA3AF]" />
                    <span className="truncate">{getDisplayLocation(item)}</span>
                  </span>
                  <span className="inline-flex items-center gap-1 shrink-0">
                    <Calendar size={11} className="text-[#9CA3AF]" />
                    <span>{getDeadlineText(item)}</span>
                    <ArrowUpRight size={11} className="text-[#5B4DF5]" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
