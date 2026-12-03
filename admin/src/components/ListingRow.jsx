import {
  LuAward,
  LuCalendar,
  LuCopy,
  LuMapPin,
  LuPencil,
  LuStar,
  LuTrash2,
} from 'react-icons/lu';

const STATUS_BADGE = {
  Active: 'bg-[#ECFDF5] text-[#059669]',
  Upcoming: 'bg-[#EEF0FF] text-[#5B4DF5]',
  Draft: 'bg-[#FEF3C7] text-[#B45309]',
  Closed: 'bg-[#F3F4F6] text-[#6B7280]',
};

const ListingRow = ({
  item,
  isSelected,
  isTogglingFeatured,
  onSelect,
  onToggleFeatured,
  onEdit,
  onDuplicate,
  onDelete,
}) => {
  const deadlineText =
    item.deadlineLabel ||
    (item.daysLeft !== undefined ? `${item.daysLeft} days left` : 'No deadline');

  return (
    <article
      onClick={() => onSelect(item)}
      className={`rounded-[20px] bg-white p-4 cursor-pointer transition-all duration-150 flex flex-col justify-between ${
        isSelected
          ? 'border-[1.5px] border-[#5B4DF5] shadow-[0_8px_28px_-10px_rgba(91,77,245,0.22)]'
          : 'border border-[#E7E9F2] shadow-[0_4px_16px_-6px_rgba(15,23,42,0.04)] hover:border-[#CFD4E6]'
      }`}
    >
      <div>
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-start gap-2.5 min-w-0">
            <div
              className={`w-9 h-9 rounded-[11px] flex items-center justify-center text-[11.5px] font-semibold shrink-0 ${item.avatarClass}`}
            >
              {item.initials || 'NZ'}
            </div>
            <div className="min-w-0">
              <p className="text-[11.5px] text-[#6B7280] font-medium truncate">
                {item.organization}
              </p>
              <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
                <span className={`px-2 py-0.5 rounded-full text-[10.5px] font-medium ${item.badgeClass}`}>
                  {item.category}
                </span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10.5px] font-medium ${
                    STATUS_BADGE[item.status] || STATUS_BADGE.Active
                  }`}
                >
                  {item.status}
                </span>
                {item.isFeatured && (
                  <span className="px-2 py-0.5 rounded-full text-[10.5px] font-semibold bg-[#FEF3C7] text-[#B45309] inline-flex items-center gap-1">
                    <LuStar size={10} className="fill-[#F59E0B] text-[#F59E0B]" />
                    Featured
                  </span>
                )}
              </div>
            </div>
          </div>

          <button
            type="button"
            disabled={isTogglingFeatured}
            title={item.isFeatured ? 'Remove from featured' : 'Feature listing'}
            aria-label={item.isFeatured ? 'Unfeature listing' : 'Feature listing'}
            onClick={(e) => {
              e.stopPropagation();
              onToggleFeatured(item);
            }}
            className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-colors cursor-pointer disabled:opacity-50 ${
              item.isFeatured
                ? 'bg-[#FEF3C7] text-[#D97706]'
                : 'border border-[#E5E7F0] text-[#9CA3AF] hover:text-[#D97706] hover:border-[#F59E0B]/40'
            }`}
          >
            <LuStar size={14} className={item.isFeatured ? 'fill-[#F59E0B]' : ''} />
          </button>
        </div>

        <h3 className="mt-3 text-[14.5px] font-semibold text-[#14141F] leading-[1.32] tracking-[-0.01em]">
          {item.title}
        </h3>

        <div className="mt-2.5 space-y-1 text-[12px] text-[#6B7280]">
          <div className="flex items-center gap-1.5">
            <LuMapPin size={12.5} className="text-[#9CA3AF] shrink-0" />
            <span className="truncate">{item.displayLocation || `${item.cityOrRegion} · ${item.mode}`}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <LuCalendar size={12.5} className="text-[#9CA3AF] shrink-0" />
            <span className="truncate">{deadlineText}</span>
          </div>
        </div>
      </div>

      <div className="mt-3.5 pt-3 border-t border-[#F1F2F7] flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-[11.5px] font-medium text-[#3F3F46] min-w-0">
          <LuAward size={13} className="text-[#9CA3AF] shrink-0" />
          <span className="truncate">{item.reward}</span>
        </div>

        <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            title="Edit listing details"
            onClick={() => onEdit(item)}
            className="h-7 px-2.5 rounded-full bg-[#F6F7FB] hover:bg-[#EEF0FF] text-[#3F3F46] hover:text-[#5B4DF5] text-[11.5px] font-medium inline-flex items-center gap-1 transition-colors cursor-pointer"
          >
            <LuPencil size={11.5} />
            <span>Edit</span>
          </button>
          <button
            type="button"
            title="Duplicate as Draft"
            onClick={() => onDuplicate(item)}
            className="w-7 h-7 rounded-full bg-[#F6F7FB] hover:bg-[#ECEEF5] text-[#6B7280] hover:text-[#14141F] inline-flex items-center justify-center transition-colors cursor-pointer"
          >
            <LuCopy size={12} />
          </button>
          <button
            type="button"
            title="Delete listing"
            onClick={() => onDelete(item)}
            className="w-7 h-7 rounded-full bg-[#F6F7FB] hover:bg-[#FEE2E2] text-[#6B7280] hover:text-[#DC2626] inline-flex items-center justify-center transition-colors cursor-pointer"
          >
            <LuTrash2 size={12} />
          </button>
        </div>
      </div>
    </article>
  );
};

export default ListingRow;
