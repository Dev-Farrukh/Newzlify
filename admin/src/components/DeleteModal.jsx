import { LuLoaderCircle, LuTrash2, LuX } from 'react-icons/lu';

const DeleteModal = ({ item, deleting = false, onCancel, onConfirm }) => {
  if (!item) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#14141F]/40 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={() => !deleting && onCancel()}
    >
      <div
        className="w-full max-w-md rounded-[24px] bg-white border border-[#E7E9F2] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-full bg-[#FEE2E2] text-[#DC2626] flex items-center justify-center shrink-0">
              <LuTrash2 size={16} />
            </span>
            <div>
              <h3 className="text-[16px] font-bold text-[#14141F]">Delete listing?</h3>
              <p className="text-[12px] text-[#6B7280]">{item.organization}</p>
            </div>
          </div>
          <button
            type="button"
            disabled={deleting}
            onClick={onCancel}
            aria-label="Close"
            className="p-1.5 rounded-full text-[#9CA3AF] hover:text-[#14141F] hover:bg-[#F6F7FB] disabled:opacity-50 cursor-pointer"
          >
            <LuX size={16} />
          </button>
        </div>

        <p className="mt-4 text-[13px] text-[#52525B] leading-relaxed">
          Are you sure you want to permanently remove{' '}
          <strong className="text-[#14141F]">{item.title}</strong>? This action cannot be undone.
        </p>

        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            disabled={deleting}
            onClick={onCancel}
            className="h-9.5 px-4 rounded-full border border-[#E5E7F0] text-[12.5px] font-medium text-[#52525B] hover:bg-[#F6F7FB] disabled:opacity-50 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={deleting}
            onClick={() => onConfirm(item)}
            className="h-9.5 px-5 rounded-full bg-[#DC2626] hover:bg-[#B91C1C] text-white text-[12.5px] font-medium inline-flex items-center gap-1.5 disabled:opacity-60 cursor-pointer"
          >
            {deleting && <LuLoaderCircle size={13.5} className="animate-spin" />}
            <span>Delete listing</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default DeleteModal;
