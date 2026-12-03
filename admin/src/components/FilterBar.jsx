import { LuSearch, LuSlidersHorizontal, LuStar, LuX } from 'react-icons/lu';
import { CATEGORIES, MODE_OPTIONS, STATUS_OPTIONS } from '../data/adminData';

const FilterBar = ({
  searchQuery,
  setSearchQuery,
  categories = CATEGORIES,
  activeCategory,
  setActiveCategory,
  categoryCounts,
  featuredOnly,
  setFeaturedOnly,
  isFeaturedRoute = false,
  modeFilter,
  setModeFilter,
  statusFilter,
  setStatusFilter,
  sortBy,
  setSortBy,
  onResetFilters,
}) => {
  const hasFilters =
    searchQuery ||
    activeCategory !== 'All' ||
    (!isFeaturedRoute && featuredOnly) ||
    modeFilter !== 'All' ||
    statusFilter !== 'All';

  return (
    <div className="rounded-[20px] bg-white border border-[#E7E9F2] p-4 shadow-[0_4px_16px_-6px_rgba(15,23,42,0.04)] space-y-3.5">
      <div className="flex flex-col lg:flex-row lg:items-center gap-3">
        <div className="flex-1 flex items-center bg-[#FAFBFD] rounded-full border border-[#E4E6F0] px-3.5 h-[38px] focus-within:border-[#5B4DF5]/50 focus-within:ring-2 focus-within:ring-[#5B4DF5]/10">
          <LuSearch size={15} className="text-[#9CA3AF] shrink-0 mr-2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by title, organization, city, reward, or tag..."
            className="flex-1 bg-transparent text-[13px] text-[#14141F] placeholder:text-[#9CA3AF] focus:outline-none min-w-0"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="p-1 text-[#9CA3AF] hover:text-[#14141F] cursor-pointer"
            >
              <LuX size={13.5} />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={isFeaturedRoute}
            onClick={() => setFeaturedOnly((prev) => !prev)}
            className={`h-[34px] px-3 rounded-full border text-[12px] font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:cursor-default ${
              featuredOnly || isFeaturedRoute
                ? 'bg-[#FEF3C7] border-[#F59E0B]/40 text-[#B45309]'
                : 'bg-white border-[#E5E7F0] text-[#3F3F46] hover:border-[#C7CAD8]'
            }`}
          >
            <LuStar
              size={12.5}
              className={featuredOnly || isFeaturedRoute ? 'fill-[#F59E0B] text-[#F59E0B]' : ''}
            />
            <span>Featured only</span>
          </button>

          <select
            value={modeFilter}
            onChange={(e) => setModeFilter(e.target.value)}
            aria-label="Filter by mode"
            className="h-[34px] px-3 rounded-full bg-white border border-[#E5E7F0] text-[12px] font-medium text-[#27272A] focus:outline-none cursor-pointer"
          >
            <option value="All">Mode: All</option>
            {MODE_OPTIONS.map((mode) => (
              <option key={mode} value={mode}>
                {mode}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by status"
            className="h-[34px] px-3 rounded-full bg-white border border-[#E5E7F0] text-[12px] font-medium text-[#27272A] focus:outline-none cursor-pointer"
          >
            <option value="All">Status: All</option>
            {STATUS_OPTIONS.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>

          <div className="inline-flex items-center gap-1.5 h-[34px] px-3 rounded-full bg-white border border-[#E5E7F0] text-[12px] font-medium text-[#27272A]">
            <LuSlidersHorizontal size={12} className="text-[#6B7280]" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort listings"
              className="bg-transparent focus:outline-none cursor-pointer"
            >
              <option value="newest">Newest first</option>
              <option value="featured-first">Featured first</option>
              <option value="closing-soon">Closing soon</option>
              <option value="match-desc">Highest match</option>
              <option value="title-asc">Title A–Z</option>
            </select>
          </div>

          {hasFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="text-[12px] font-medium text-[#5B4DF5] hover:underline px-1.5 cursor-pointer"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        {['All', ...categories].map((cat) => {
          const isActive = activeCategory === cat;
          const count = categoryCounts[cat];
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              className={`rounded-full px-3 py-1 text-[12px] font-medium inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                isActive
                  ? 'bg-[#14141F] text-white'
                  : 'bg-[#F6F7FB] text-[#3F3F46] hover:bg-[#ECEEF5]'
              }`}
            >
              <span>{cat}</span>
              {count !== undefined && (
                <span className={`text-[11px] ${isActive ? 'text-white/75' : 'text-[#9CA3AF]'}`}>
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default FilterBar;
