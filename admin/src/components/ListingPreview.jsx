import {
  LuExternalLink,
  LuLoaderCircle,
  LuPencil,
  LuStar,
  LuTag,
  LuTrash2,
} from 'react-icons/lu';
import { STATUS_OPTIONS } from '../data/adminData';

const ListingPreview = ({
  item,
  loadingDetail = false,
  isUpdating = false,
  onToggleFeatured,
  onChangeStatus,
  onEdit,
  onDelete,
}) => {
  if (!item) {
    return (
      <aside className="rounded-[24px] bg-white border border-[#E7E9F2] p-6 text-center shadow-[0_14px_40px_-14px_rgba(15,23,42,0.08)]">
        <p className="text-[14px] font-semibold text-[#14141F]">No listing selected</p>
        <p className="mt-1 text-[12.5px] text-[#6B7280]">
          Select an opportunity or hackathon from the grid to inspect or edit every detail.
        </p>
      </aside>
    );
  }

  const deadlineText =
    item.deadlineLabel ||
    (item.daysLeft !== undefined ? `${item.daysLeft} days left` : '—');

  return (
    <aside className="rounded-[24px] bg-white border border-[#E7E9F2] p-5.5 shadow-[0_14px_40px_-14px_rgba(15,23,42,0.08)] lg:sticky lg:top-6">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium ${item.badgeClass}`}>
            {item.category}
          </span>
          <span className="px-2.5 py-0.5 rounded-full bg-[#EEF0FF] text-[#5B4DF5] text-[11px] font-semibold">
            {item.matchScore}% match
          </span>
          {loadingDetail && (
            <LuLoaderCircle size={13} className="animate-spin text-[#5B4DF5]" />
          )}
        </div>

        <button
          type="button"
          disabled={isUpdating}
          onClick={() => onToggleFeatured(item)}
          className={`px-3 py-1 rounded-full text-[11.5px] font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50 ${
            item.isFeatured
              ? 'bg-[#FEF3C7] text-[#B45309] border border-[#F59E0B]/40'
              : 'bg-[#F6F7FB] text-[#52525B] hover:bg-[#FEF3C7]/60 hover:text-[#B45309]'
          }`}
        >
          <LuStar size={12.5} className={item.isFeatured ? 'fill-[#F59E0B] text-[#F59E0B]' : ''} />
          <span>{item.isFeatured ? 'Featured' : 'Feature'}</span>
        </button>
      </div>

      <h2 className="mt-3.5 text-[19px] font-bold text-[#14141F] leading-[1.25] tracking-[-0.02em]">
        {item.title}
      </h2>
      <p className="mt-1 text-[12.5px] text-[#6B7280]">
        by {item.organization} ·{' '}
        <span className="capitalize text-[#52525B] font-medium">{item.listingType}</span>
      </p>

      <div className="mt-3.5 flex items-center gap-1.5 flex-wrap">
        <span className="text-[11px] font-medium text-[#6B7280] mr-1">Status:</span>
        {STATUS_OPTIONS.map((status) => (
          <button
            key={status}
            type="button"
            disabled={isUpdating}
            onClick={() => onChangeStatus(item, status)}
            className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium transition-colors cursor-pointer disabled:opacity-50 ${
              item.status === status
                ? 'bg-[#14141F] text-white'
                : 'bg-[#F6F7FB] text-[#52525B] hover:bg-[#ECEEF5]'
            }`}
          >
            {status}
          </button>
        ))}
      </div>

      {item.whyItFits && (
        <div className="mt-4 rounded-[16px] bg-[#F4F3FF] border border-[#E8E5FF] p-3.5">
          <p className="text-[#5B4DF5] text-[12px] font-semibold">Why it fits</p>
          <p className="mt-1 text-[12.5px] text-[#4B5563] leading-[1.55]">{item.whyItFits}</p>
        </div>
      )}

      <div className="mt-4 pb-4 border-b border-[#F1F2F7] grid grid-cols-2 gap-x-4 gap-y-3">
        <div>
          <p className="text-[11px] text-[#9CA3AF]">Location</p>
          <p className="mt-0.5 text-[12.5px] font-semibold text-[#14141F]">
            {item.displayLocation || `${item.cityOrRegion} · ${item.mode}`}
          </p>
        </div>
        <div>
          <p className="text-[11px] text-[#9CA3AF]">Deadline</p>
          <p className="mt-0.5 text-[12.5px] font-semibold text-[#14141F]">{deadlineText}</p>
        </div>
        <div>
          <p className="text-[11px] text-[#9CA3AF]">Reward / Comp</p>
          <p className="mt-0.5 text-[12.5px] font-semibold text-[#14141F]">{item.reward}</p>
        </div>
        <div>
          <p className="text-[11px] text-[#9CA3AF]">Team / Role</p>
          <p className="mt-0.5 text-[12.5px] font-semibold text-[#14141F]">
            {item.teamSizeOrRoleType}
          </p>
        </div>
      </div>

      {item.applyUrl && (
        <div className="mt-4">
          <p className="text-[11px] text-[#9CA3AF] mb-1">Apply URL</p>
          <a
            href={item.applyUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#5B4DF5] hover:underline break-all"
          >
            <span>{item.applyUrl}</span>
            <LuExternalLink size={12} className="shrink-0" />
          </a>
        </div>
      )}

      {item.tags?.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center gap-1.5">
          <LuTag size={12} className="text-[#9CA3AF] mr-0.5" />
          {item.tags.map((tag) => (
            <span
              key={tag}
              className="px-2.5 py-0.5 rounded-full bg-[#F6F7FB] text-[#3F3F46] text-[11px] font-medium"
            >
              {tag}
            </span>
          ))}
        </div>
      )}

      <div className="mt-5 flex items-center gap-2">
        <button
          type="button"
          onClick={() => onEdit(item)}
          className="flex-1 h-10 rounded-full bg-[#14141F] hover:bg-[#232334] text-white text-[12.5px] font-medium inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
        >
          <LuPencil size={13.5} />
          <span>Edit every detail</span>
        </button>
        <button
          type="button"
          onClick={() => onDelete(item)}
          aria-label="Delete listing"
          className="h-10 px-4 rounded-full border border-[#E5E7F0] hover:border-[#FCA5A5] hover:bg-[#FEF2F2] text-[#DC2626] text-[12.5px] font-medium inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
        >
          <LuTrash2 size={13.5} />
          <span>Delete</span>
        </button>
      </div>
    </aside>
  );
};

export default ListingPreview;
