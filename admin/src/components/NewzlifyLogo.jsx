const NewzlifyLogo = ({ size = 34, showWordmark = true, badge = 'Admin', subtitle = '' }) => {
  return (
    <div className="inline-flex items-center gap-2.5">
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0 drop-shadow-[0_2px_8px_rgba(91,77,245,0.26)]"
      >
        <rect width="64" height="64" rx="16" fill="#5B4DF5" />
        <path
          d="M20 44V20L44 44V20"
          stroke="#FFFFFF"
          strokeWidth="5.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="44" cy="20" r="3.5" fill="#A5B4FC" />
      </svg>

      {showWordmark && (
        <div>
          <div className="flex items-center gap-1.5">
            <span className="text-[15.5px] font-bold tracking-tight text-[#14141F]">
              Newzlify
            </span>
            {badge && (
              <span className="px-2 py-0.5 rounded-full bg-[#EEF0FF] text-[#5B4DF5] text-[10px] font-semibold">
                {badge}
              </span>
            )}
          </div>
          {subtitle && <p className="text-[11px] text-[#6B7280] leading-tight">{subtitle}</p>}
        </div>
      )}
    </div>
  );
};

export default NewzlifyLogo;
