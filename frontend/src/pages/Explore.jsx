import { useMemo, useState } from 'react';
import {
  Award,
  Bookmark,
  Calendar,
  Check,
  ChevronDown,
  MapPin,
  Menu,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import {
  exploreCategories,
  exploreQuickFilters,
  extraOpportunities,
  initialOpportunities,
} from '../data/exploreData';

const TOP_NAV_ITEMS = [
  { id: 'Explore', label: 'Explore', category: 'All', savedOnly: false },
  { id: 'Hackathons', label: 'Hackathons', category: 'Hackathon', savedOnly: false },
  { id: 'Scholarships', label: 'Scholarships', category: 'Scholarship', savedOnly: false },
  { id: 'Internships', label: 'Internships', category: 'Internship', savedOnly: false },
  { id: 'Saved', label: 'Saved', category: 'All', savedOnly: true },
];

const SORT_OPTIONS = [
  { id: 'best-match', label: 'Best match' },
  { id: 'closing-soon', label: 'Closing soon' },
];

const MODE_OPTIONS = ['All', 'In person', 'Remote', 'Hybrid'];

const Explore = () => {
  const [showExtra, setShowExtra] = useState(false);
  const [activeNav, setActiveNav] = useState('Explore');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeQuickFilters, setActiveQuickFilters] = useState([]);
  const [activeCategory, setActiveCategory] = useState('All');
  const [savedOnly, setSavedOnly] = useState(false);
  const [sortBy, setSortBy] = useState('best-match');
  const [sortMenuOpen, setSortMenuOpen] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [modeFilter, setModeFilter] = useState('All');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [appliedModalItem, setAppliedModalItem] = useState(null);
  const [profileOpen, setProfileOpen] = useState(false);

  const allOpportunities = useMemo(
    () => (showExtra ? [...initialOpportunities, ...extraOpportunities] : initialOpportunities),
    [showExtra]
  );

  const [savedIds, setSavedIds] = useState(() => {
    const initial = new Set();
    [...initialOpportunities, ...extraOpportunities].forEach((item) => {
      if (item.defaultSaved) initial.add(item.id);
    });
    return initial;
  });

  const [selectedId, setSelectedId] = useState(initialOpportunities[0].id);

  const categoryCounts = useMemo(() => {
    const counts = { All: allOpportunities.length };
    allOpportunities.forEach((item) => {
      counts[item.category] = (counts[item.category] || 0) + 1;
    });
    return counts;
  }, [allOpportunities]);

  const filteredOpportunities = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const list = allOpportunities.filter((item) => {
      if (savedOnly && !savedIds.has(item.id)) return false;
      if (activeCategory !== 'All' && item.category !== activeCategory) return false;
      if (modeFilter !== 'All' && item.mode !== modeFilter) return false;

      if (activeQuickFilters.length > 0) {
        const matchesAllQuick = activeQuickFilters.every((chip) => item.tags.includes(chip));
        if (!matchesAllQuick) return false;
      }

      if (q) {
        const haystack = [
          item.title,
          item.organization,
          item.category,
          item.location,
          item.reward,
          item.about,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'closing-soon') return a.daysLeft - b.daysLeft;
      return b.matchScore - a.matchScore;
    });
  }, [
    allOpportunities,
    savedOnly,
    savedIds,
    activeCategory,
    modeFilter,
    activeQuickFilters,
    searchQuery,
    sortBy,
  ]);

  const selectedOpportunity = useMemo(() => {
    return (
      filteredOpportunities.find((item) => item.id === selectedId) ||
      filteredOpportunities[0] ||
      allOpportunities.find((item) => item.id === selectedId) ||
      allOpportunities[0]
    );
  }, [filteredOpportunities, selectedId, allOpportunities]);

  const toggleSave = (id) => {
    setSavedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const toggleQuickFilter = (chip) => {
    setActiveQuickFilters((prev) =>
      prev.includes(chip) ? prev.filter((item) => item !== chip) : [...prev, chip]
    );
  };

  const handleTopNavClick = (navItem) => {
    setActiveNav(navItem.id);
    setActiveCategory(navItem.category);
    setSavedOnly(navItem.savedOnly);
    setMobileMenuOpen(false);
  };

  const handleCategoryClick = (categoryId) => {
    setActiveCategory(categoryId);
    setSavedOnly(false);
    if (categoryId === 'All') setActiveNav('Explore');
    else if (categoryId === 'Hackathon') setActiveNav('Hackathons');
    else if (categoryId === 'Scholarship') setActiveNav('Scholarships');
    else if (categoryId === 'Internship') setActiveNav('Internships');
    else setActiveNav('Explore');
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
  };

  const resetAllFilters = () => {
    setSearchQuery('');
    setActiveQuickFilters([]);
    setActiveCategory('All');
    setSavedOnly(false);
    setModeFilter('All');
    setActiveNav('Explore');
  };

  const activeSortLabel =
    SORT_OPTIONS.find((opt) => opt.id === sortBy)?.label || 'Best match';

  return (
    <div className="min-h-screen bg-[#FAFBFD] text-[#14141F] font-sans-main relative overflow-x-hidden">
      {/* Soft top ambient pastel aura matching the reference */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 h-[440px] z-0"
        style={{
          background:
            'radial-gradient(ellipse 72% 360px at 50% 60px, rgba(224, 222, 255, 0.45), rgba(235, 243, 255, 0.25) 55%, rgba(250, 251, 253, 0) 85%)',
        }}
      />

      {/* Top Floating Navbar */}
      <header className="relative z-30 max-w-[1060px] mx-auto px-4 sm:px-6 pt-5">
        <nav
          aria-label="Primary Navigation"
          className="h-[60px] rounded-[18px] bg-white/95 backdrop-blur-md border border-[#ECEEF5] shadow-[0_6px_26px_-8px_rgba(15,23,42,0.06)] px-4 sm:px-5 flex items-center justify-between"
        >
          {/* Left Logo */}
          <button
            type="button"
            onClick={resetAllFilters}
            className="flex items-center gap-2.5 text-left cursor-pointer focus:outline-none"
          >
            <span className="w-7 h-7 rounded-[9px] bg-[#5B4DF5] flex items-center justify-center text-white font-bold text-[13px] shadow-[0_2px_8px_rgba(91,77,245,0.3)]">
              N
            </span>
            <span className="text-[15.5px] font-semibold tracking-tight text-[#14141F]">
              Neezlify
            </span>
          </button>

          {/* Center Nav Links */}
          <div className="hidden md:flex items-center gap-7">
            {TOP_NAV_ITEMS.map((item) => {
              const isActive = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleTopNavClick(item)}
                  className={`text-[13px] font-medium transition-colors cursor-pointer ${
                    isActive
                      ? 'text-[#5B4DF5]'
                      : 'text-[#52525B] hover:text-[#14141F]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          {/* Right Profile Pill & Mobile Menu Toggle */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setProfileOpen((prev) => !prev)}
              className="flex items-center gap-2.5 bg-[#14141F] hover:bg-[#232334] text-white rounded-full p-1 pr-4 transition-colors cursor-pointer"
            >
              <span className="w-7 h-7 rounded-full bg-[#ECEAFE] text-[#4338CA] text-[11px] font-semibold flex items-center justify-center">
                F
              </span>
              <span className="text-[12.5px] font-medium">My profile</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle Menu"
              className="md:hidden p-2 rounded-xl text-[#52525B] hover:text-[#14141F] hover:bg-[#F3F4F8]"
            >
              {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </nav>

        {/* Mobile Dropdown Nav */}
        {mobileMenuOpen && (
          <div className="md:hidden mt-2 rounded-2xl bg-white border border-[#ECEEF5] shadow-lg p-3 flex flex-col gap-1">
            {TOP_NAV_ITEMS.map((item) => {
              const isActive = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleTopNavClick(item)}
                  className={`text-left px-3 py-2 rounded-xl text-[13.5px] font-medium transition-colors ${
                    isActive
                      ? 'bg-[#EEF0FF] text-[#5B4DF5]'
                      : 'text-[#52525B] hover:bg-[#F6F7FB]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        )}

        {/* Lightweight Profile Summary Popover */}
        {profileOpen && (
          <div className="absolute right-4 sm:right-6 mt-2 w-72 rounded-2xl bg-white border border-[#E7E9F2] shadow-[0_18px_40px_-12px_rgba(15,23,42,0.12)] p-4 z-40">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="w-9 h-9 rounded-full bg-[#ECEAFE] text-[#4338CA] text-[13px] font-semibold flex items-center justify-center">
                  F
                </span>
                <div>
                  <p className="text-[13.5px] font-semibold text-[#14141F]">Farhan Ali</p>
                  <p className="text-[11.5px] text-[#6B7280]">Karachi · React & Node.js</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setProfileOpen(false)}
                className="text-[#9CA3AF] hover:text-[#14141F] p-1"
                aria-label="Close profile"
              >
                <X size={15} />
              </button>
            </div>
            <div className="mt-3 pt-3 border-t border-[#F1F2F7] text-[12px] text-[#52525B] flex items-center justify-between">
              <span>Saved opportunities</span>
              <span className="font-semibold text-[#5B4DF5]">{savedIds.size}</span>
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="relative z-10 max-w-[1060px] mx-auto px-4 sm:px-6">
        {/* Hero Header */}
        <section className="pt-11 pb-7 text-center max-w-[760px] mx-auto">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/95 border border-[#E5E7F0] shadow-[0_2px_10px_-3px_rgba(15,23,42,0.05)] text-[11.5px] font-medium text-[#52525B]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#5B4DF5]" />
            <span>Ranked by how well they fit your profile</span>
          </div>

          <h1 className="mt-5 text-[36px] sm:text-[48px] md:text-[54px] font-bold tracking-[-0.03em] leading-[1.08] text-[#14141F]">
            Opportunities worth{' '}
            <span className="font-display-serif italic font-normal text-[#5B4DF5] tracking-[-0.01em]">
              your time
            </span>
          </h1>

          <p className="mt-3.5 text-[14px] sm:text-[14.5px] text-[#6B7280] leading-[1.6] max-w-[500px] mx-auto">
            Hackathons, scholarships, internships and competitions near you,
            <br className="hidden sm:inline" /> in one feed. No more doomscrolling to find them.
          </p>

          {/* Search Pill */}
          <form
            onSubmit={handleSearchSubmit}
            className="mt-7 max-w-[600px] mx-auto flex items-center bg-white rounded-full border border-[#E4E6F0] shadow-[0_8px_28px_-8px_rgba(15,23,42,0.07)] p-1.5 pl-4 sm:pl-5 focus-within:border-[#5B4DF5]/50 focus-within:ring-2 focus-within:ring-[#5B4DF5]/10 transition-all"
          >
            <Search size={16} className="text-[#9CA3AF] shrink-0 mr-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search hackathons, scholarships, internships..."
              className="flex-1 bg-transparent text-[13px] sm:text-[13.5px] text-[#14141F] placeholder:text-[#9CA3AF] focus:outline-none min-w-0"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="p-1.5 text-[#9CA3AF] hover:text-[#14141F] mr-1"
                aria-label="Clear search"
              >
                <X size={14} />
              </button>
            )}
            <button
              type="submit"
              className="h-[38px] px-5 sm:px-6 rounded-full bg-[#14141F] hover:bg-[#232334] text-white text-[13px] font-medium transition-colors shrink-0 cursor-pointer"
            >
              Search
            </button>
          </form>

          {/* Quick Filter Chips */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            {exploreQuickFilters.map((chip) => {
              const active = activeQuickFilters.includes(chip);
              return (
                <button
                  key={chip}
                  type="button"
                  onClick={() => toggleQuickFilter(chip)}
                  className={`px-3.5 py-1.5 rounded-full text-[12px] font-medium transition-all cursor-pointer ${
                    active
                      ? 'bg-[#EEF0FF] border border-[#5B4DF5]/40 text-[#5B4DF5]'
                      : 'bg-white/95 border border-[#E5E7F0] text-[#3F3F46] hover:border-[#C7CAD8]'
                  }`}
                >
                  {chip}
                </button>
              );
            })}
          </div>
        </section>

        {/* Category Filter Tabs & Sort/Filter Controls */}
        <section className="mt-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 mb-5">
            <div className="flex flex-wrap items-center gap-2">
              {exploreCategories.map((cat) => {
                const isActive = !savedOnly && activeCategory === cat.id;
                const count = categoryCounts[cat.id] || 0;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => handleCategoryClick(cat.id)}
                    className={`rounded-full px-3.5 py-1.5 text-[12.5px] font-medium inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                      isActive
                        ? 'bg-[#14141F] text-white shadow-xs'
                        : 'bg-white border border-[#E5E7F0] text-[#3F3F46] hover:border-[#C7CAD8]'
                    }`}
                  >
                    <span>{cat.label}</span>
                    <span
                      className={`text-[11.5px] ${
                        isActive ? 'text-white/75' : 'text-[#9CA3AF]'
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}

              {savedOnly && (
                <span className="rounded-full px-3.5 py-1.5 text-[12.5px] font-medium bg-[#EEF0FF] text-[#5B4DF5] inline-flex items-center gap-1.5">
                  <span>Saved</span>
                  <span className="text-[11.5px]">{savedIds.size}</span>
                </span>
              )}
            </div>

            <div className="flex items-center gap-2.5 self-start lg:self-auto relative">
              {/* Sort Dropdown */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setSortMenuOpen((prev) => !prev);
                    setFiltersOpen(false);
                  }}
                  className="h-[34px] px-3.5 rounded-full bg-white border border-[#E5E7F0] hover:border-[#C7CAD8] text-[12.5px] font-medium text-[#27272A] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <span>Sort: {activeSortLabel}</span>
                  <ChevronDown size={13.5} className="text-[#6B7280]" />
                </button>

                {sortMenuOpen && (
                  <div className="absolute right-0 mt-1.5 w-44 rounded-2xl bg-white border border-[#E7E9F2] shadow-lg p-1.5 z-30">
                    {SORT_OPTIONS.map((option) => (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => {
                          setSortBy(option.id);
                          setSortMenuOpen(false);
                        }}
                        className={`w-full text-left px-3 py-1.5 rounded-xl text-[12.5px] font-medium flex items-center justify-between transition-colors ${
                          sortBy === option.id
                            ? 'bg-[#EEF0FF] text-[#5B4DF5]'
                            : 'text-[#3F3F46] hover:bg-[#F6F7FB]'
                        }`}
                      >
                        <span>{option.label}</span>
                        {sortBy === option.id && <Check size={13} />}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Filters Toggle Button */}
              <button
                type="button"
                onClick={() => {
                  setFiltersOpen((prev) => !prev);
                  setSortMenuOpen(false);
                }}
                className={`h-[34px] px-3.5 rounded-full border text-[12.5px] font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                  filtersOpen || modeFilter !== 'All'
                    ? 'bg-[#EEF0FF] border-[#5B4DF5]/40 text-[#5B4DF5]'
                    : 'bg-white border-[#E5E7F0] hover:border-[#C7CAD8] text-[#27272A]'
                }`}
              >
                <SlidersHorizontal size={13} />
                <span>Filters</span>
              </button>
            </div>
          </div>

          {/* Expandable Mode Filter Bar */}
          {filtersOpen && (
            <div className="mb-5 p-3.5 rounded-2xl bg-white border border-[#E7E9F2] shadow-xs flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[12px] font-medium text-[#6B7280] mr-1">Format:</span>
                {MODE_OPTIONS.map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setModeFilter(mode)}
                    className={`px-3 py-1 rounded-full text-[12px] font-medium transition-colors cursor-pointer ${
                      modeFilter === mode
                        ? 'bg-[#14141F] text-white'
                        : 'bg-[#F6F7FB] text-[#3F3F46] hover:bg-[#ECEEF5]'
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={resetAllFilters}
                className="text-[12px] font-medium text-[#5B4DF5] hover:underline cursor-pointer"
              >
                Reset all
              </button>
            </div>
          )}

          {/* Main 2-Column Split: Cards Grid + Detail Panel */}
          <div className="grid grid-cols-1 lg:grid-cols-[1.66fr_1fr] gap-5 items-start">
            {/* Left Side: Cards Grid + Load More */}
            <div>
              {filteredOpportunities.length === 0 ? (
                <div className="rounded-[22px] bg-white border border-[#E7E9F2] p-10 text-center">
                  <p className="text-[15px] font-semibold text-[#14141F]">
                    No matching opportunities found
                  </p>
                  <p className="mt-1.5 text-[13px] text-[#6B7280]">
                    Try clearing a search term or switching category filters.
                  </p>
                  <button
                    type="button"
                    onClick={resetAllFilters}
                    className="mt-4 px-5 py-2 rounded-full bg-[#14141F] text-white text-[12.5px] font-medium hover:bg-[#232334] cursor-pointer"
                  >
                    Reset filters
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {filteredOpportunities.map((item) => {
                    const isSelected = selectedOpportunity?.id === item.id;
                    const isSaved = savedIds.has(item.id);

                    return (
                      <article
                        key={item.id}
                        onClick={() => setSelectedId(item.id)}
                        className={`rounded-[20px] bg-white p-4.5 cursor-pointer transition-all duration-150 flex flex-col justify-between ${
                          isSelected
                            ? 'border-[1.5px] border-[#5B4DF5] shadow-[0_8px_28px_-10px_rgba(91,77,245,0.22)]'
                            : 'border border-[#E7E9F2] shadow-[0_4px_16px_-6px_rgba(15,23,42,0.04)] hover:border-[#CFD4E6]'
                        }`}
                      >
                        <div>
                          {/* Card Header */}
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-start gap-2.5 min-w-0">
                              <div
                                className={`w-9 h-9 rounded-[11px] flex items-center justify-center text-[11.5px] font-semibold shrink-0 ${item.avatarClass}`}
                              >
                                {item.initials}
                              </div>
                              <div className="min-w-0">
                                <p className="text-[11.5px] text-[#6B7280] font-medium truncate">
                                  {item.organization}
                                </p>
                                <span
                                  className={`inline-block mt-0.5 px-2 py-0.5 rounded-full text-[10.5px] font-medium ${item.badgeClass}`}
                                >
                                  {item.category}
                                </span>
                              </div>
                            </div>

                            <button
                              type="button"
                              aria-label={isSaved ? 'Remove bookmark' : 'Save opportunity'}
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleSave(item.id);
                              }}
                              className={`w-7.5 h-7.5 rounded-full flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                                isSaved
                                  ? 'bg-[#EEF0FF] text-[#5B4DF5]'
                                  : 'border border-[#E5E7F0] text-[#6B7280] hover:text-[#14141F] hover:border-[#CBD5E1]'
                              }`}
                            >
                              <Bookmark
                                size={13}
                                className={isSaved ? 'fill-[#5B4DF5]' : ''}
                              />
                            </button>
                          </div>

                          {/* Card Title */}
                          <h2 className="mt-3 text-[15px] font-semibold text-[#14141F] leading-[1.32] tracking-[-0.01em]">
                            {item.title}
                          </h2>

                          {/* Location & Deadline */}
                          <div className="mt-3 space-y-1.5 text-[12px] text-[#6B7280]">
                            <div className="flex items-center gap-1.5">
                              <MapPin size={12.5} className="text-[#9CA3AF] shrink-0" />
                              <span className="truncate">{item.location}</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <Calendar size={12.5} className="text-[#9CA3AF] shrink-0" />
                              <span className="truncate">{item.deadline}</span>
                            </div>
                          </div>
                        </div>

                        {/* Card Footer */}
                        <div className="mt-3.5 pt-3 border-t border-[#F1F2F7] flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5 text-[11.5px] font-medium text-[#3F3F46] min-w-0">
                            <Award size={13} className="text-[#9CA3AF] shrink-0" />
                            <span className="truncate">{item.reward}</span>
                          </div>
                          <span className="shrink-0 px-2.5 py-0.5 rounded-full bg-[#EEF0FF] text-[#5B4DF5] text-[11px] font-semibold">
                            {item.matchScore}% match
                          </span>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}

              {/* Load More Button */}
              <div className="mt-6 flex justify-center">
                <button
                  type="button"
                  onClick={() => setShowExtra((prev) => !prev)}
                  className="px-5 py-2.5 rounded-full bg-white border border-[#E5E7F0] text-[12.5px] font-medium text-[#14141F] shadow-[0_2px_8px_-2px_rgba(15,23,42,0.04)] hover:bg-[#F9FAFB] transition-colors cursor-pointer"
                >
                  {showExtra ? 'Show fewer opportunities' : 'Load more opportunities'}
                </button>
              </div>
            </div>

            {/* Right Side: Opportunity Detail Panel */}
            {selectedOpportunity && (
              <aside className="rounded-[24px] bg-white border border-[#E7E9F2] p-6 shadow-[0_14px_40px_-14px_rgba(15,23,42,0.08)] lg:sticky lg:top-6">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium ${selectedOpportunity.badgeClass}`}
                  >
                    {selectedOpportunity.category}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#EEF0FF] text-[#5B4DF5] text-[11px] font-semibold">
                    {selectedOpportunity.matchScore}% match
                  </span>
                </div>

                <h2 className="mt-3.5 text-[20px] font-bold text-[#14141F] leading-[1.25] tracking-[-0.02em]">
                  {selectedOpportunity.title}
                </h2>
                <p className="mt-1 text-[12.5px] text-[#6B7280]">
                  by {selectedOpportunity.organization}
                </p>

                {/* Why It Fits You Callout */}
                <div className="mt-4 rounded-[16px] bg-[#F4F3FF] border border-[#E8E5FF] p-4">
                  <p className="font-display-serif italic text-[#5B4DF5] text-[13.5px] font-medium">
                    Why it fits you
                  </p>
                  <p className="mt-1 text-[12.5px] text-[#4B5563] leading-[1.55]">
                    {selectedOpportunity.whyItFits}
                  </p>
                </div>

                {/* 2x2 Key Info Grid */}
                <div className="mt-5 pb-5 border-b border-[#F1F2F7] grid grid-cols-2 gap-x-4 gap-y-3.5">
                  <div>
                    <p className="text-[11px] text-[#9CA3AF]">Location</p>
                    <p className="mt-0.5 text-[12.5px] font-semibold text-[#14141F]">
                      {selectedOpportunity.location}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-[#9CA3AF]">Deadline</p>
                    <p className="mt-0.5 text-[12.5px] font-semibold text-[#14141F]">
                      {selectedOpportunity.deadline}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-[#9CA3AF]">Reward</p>
                    <p className="mt-0.5 text-[12.5px] font-semibold text-[#14141F]">
                      {selectedOpportunity.reward}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-[#9CA3AF]">Team size</p>
                    <p className="mt-0.5 text-[12.5px] font-semibold text-[#14141F]">
                      {selectedOpportunity.teamSize}
                    </p>
                  </div>
                </div>

                {/* About Section */}
                <div className="mt-5">
                  <h3 className="text-[13px] font-semibold text-[#14141F]">About</h3>
                  <p className="mt-1.5 text-[12.5px] text-[#52525B] leading-[1.6]">
                    {selectedOpportunity.about}
                  </p>
                </div>

                {/* Who Can Apply */}
                <div className="mt-5">
                  <h3 className="text-[13px] font-semibold text-[#14141F]">
                    Who can apply
                  </h3>
                  <ul className="mt-2 space-y-2">
                    {selectedOpportunity.eligibility.map((line) => (
                      <li
                        key={line}
                        className="flex items-start gap-2 text-[12.5px] text-[#52525B] leading-snug"
                      >
                        <Check size={13.5} className="text-[#5B4DF5] shrink-0 mt-0.5" />
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Actions */}
                <div className="mt-6 flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setAppliedModalItem(selectedOpportunity)}
                    className="flex-1 h-11 rounded-full bg-[#14141F] hover:bg-[#232334] text-white text-[13px] font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <span>Apply now</span>
                    <span aria-hidden="true">→</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleSave(selectedOpportunity.id)}
                    className={`h-11 px-5 rounded-full border text-[13px] font-medium transition-colors cursor-pointer ${
                      savedIds.has(selectedOpportunity.id)
                        ? 'bg-[#EEF0FF] border-[#5B4DF5]/40 text-[#5B4DF5]'
                        : 'bg-white border-[#E5E7F0] text-[#14141F] hover:bg-[#F9FAFB]'
                    }`}
                  >
                    {savedIds.has(selectedOpportunity.id) ? 'Saved' : 'Save'}
                  </button>
                </div>
              </aside>
            )}
          </div>
        </section>

        {/* Bottom Sample Disclaimer */}
        <footer className="mt-12 pb-8 text-center">
          <p className="text-[11.5px] text-[#9CA3AF]">
            Sample listings shown for design purposes only.
          </p>
        </footer>
      </main>

      {/* Apply Confirmation Modal */}
      {appliedModalItem && (
        <div
          className="fixed inset-0 z-50 bg-[#14141F]/35 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setAppliedModalItem(null)}
        >
          <div
            className="w-full max-w-md rounded-3xl bg-white border border-[#E7E9F2] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#EEF0FF] text-[#5B4DF5] text-[11px] font-semibold">
                  {appliedModalItem.matchScore}% profile match
                </span>
                <h3 className="mt-2.5 text-[18px] font-bold text-[#14141F] leading-snug">
                  {appliedModalItem.title}
                </h3>
                <p className="mt-1 text-[12.5px] text-[#6B7280]">
                  Hosted by {appliedModalItem.organization} · {appliedModalItem.deadline}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAppliedModalItem(null)}
                className="p-1.5 rounded-full text-[#9CA3AF] hover:text-[#14141F] hover:bg-[#F6F7FB]"
                aria-label="Close modal"
              >
                <X size={16} />
              </button>
            </div>

            <p className="mt-4 text-[13px] text-[#52525B] leading-relaxed">
              This is a sample listing preview. Your Neezlify profile (React, Node.js, Karachi)
              is ready to pre-fill applications once live submissions are connected.
            </p>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setAppliedModalItem(null)}
                className="px-5 py-2.5 rounded-full bg-[#14141F] text-white text-[13px] font-medium hover:bg-[#232334] cursor-pointer"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Explore;
