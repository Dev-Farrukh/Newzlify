import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Menu,
  RefreshCw,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { listingsApi } from '../api/listingsApi';
import UserMenu from '../components/auth/UserMenu';
import NewzlifyLogo from '../components/NewzlifyLogo';
import FeaturedSection from '../components/explore/FeaturedSection';
import ListingCard from '../components/explore/ListingCard';
import ListingDetailPanel from '../components/explore/ListingDetailPanel';
import { sortMergedListings } from '../utils/listingHelpers';

const TOP_NAV_ITEMS = [
  { id: 'all', label: 'Explore' },
  { id: 'opportunities', label: 'Opportunities' },
  { id: 'hackathons', label: 'Hackathons' },
  { id: 'saved', label: 'Saved' },
];

const SORT_OPTIONS = [
  { id: 'newest', label: 'Newest' },
  { id: 'match', label: 'Best match' },
  { id: 'deadline', label: 'Closing soon' },
  { id: 'featured', label: 'Featured first' },
  { id: 'oldest', label: 'Oldest' },
];

const STATUS_OPTIONS = [
  { id: 'Open', label: 'Active & Upcoming' },
  { id: 'Active', label: 'Active' },
  { id: 'Upcoming', label: 'Upcoming' },
  { id: 'Closed', label: 'Closed' },
  { id: 'Draft', label: 'Draft' },
  { id: 'All', label: 'All' },
];
const OPEN_STATUSES = new Set(['Active', 'Upcoming']);
const MODE_OPTIONS = ['All', 'Remote', 'In person', 'Hybrid'];
const FEATURED_OPTIONS = [
  { id: 'all', label: 'All' },
  { id: 'true', label: 'Featured only' },
  { id: 'false', label: 'Standard only' },
];
const MIN_MATCH_OPTIONS = [
  { value: 0, label: 'Any match' },
  { value: 50, label: '50%+' },
  { value: 70, label: '70%+' },
  { value: 80, label: '80%+' },
  { value: 90, label: '90%+' },
];
const LIMIT_OPTIONS = [6, 12, 24, 48];

const Explore = () => {
  const [activeNav, setActiveNav] = useState('all'); // 'all' | 'opportunities' | 'hackathons' | 'saved'
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Query filter state
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('Open');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [modeFilter, setModeFilter] = useState('All');
  const [featuredFilter, setFeaturedFilter] = useState('all');
  const [minMatchFilter, setMinMatchFilter] = useState(0);
  const [sortBy, setSortBy] = useState('newest');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(12);

  // UI popovers & modals
  const [sortMenuOpen, setSortMenuOpen] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [appliedModalItem, setAppliedModalItem] = useState(null);
  const [mobileDetailOpen, setMobileDetailOpen] = useState(false);

  // Saved bookmarks (in-memory UI state)
  const [savedIds, setSavedIds] = useState(() => new Set());
  const [savedItemsMap, setSavedItemsMap] = useState(() => new Map());

  // Retry counters
  const [listReloadTick, setListReloadTick] = useState(0);
  const [featuredReloadTick, setFeaturedReloadTick] = useState(0);
  const [detailReloadTick, setDetailReloadTick] = useState(0);

  // Async state keyed by request signature (avoids synchronous setState in useEffect)
  const [overview, setOverview] = useState(null);
  const [featuredState, setFeaturedState] = useState({ key: null, items: [], error: null });
  const [listState, setListState] = useState({
    key: null,
    items: [],
    totalCount: 0,
    totalPages: 1,
    error: null,
  });
  const [selectedRef, setSelectedRef] = useState(null);
  const [detailState, setDetailState] = useState({ key: null, item: null, error: null });

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const effectiveScope = activeNav === 'saved' ? 'all' : activeNav;

  const lastFocusSyncRef = useRef(0);

  const refreshAllFeeds = useCallback(() => {
    setListReloadTick((t) => t + 1);
    setFeaturedReloadTick((t) => t + 1);
  }, []);

  // Automatically sync when user returns to this tab after creating/editing listings in Admin
  useEffect(() => {
    const handleReturnToTab = () => {
      if (document.visibilityState && document.visibilityState !== 'visible') return;
      const now = Date.now();
      if (now - lastFocusSyncRef.current < 2000) return;
      lastFocusSyncRef.current = now;
      refreshAllFeeds();
    };

    window.addEventListener('focus', handleReturnToTab);
    document.addEventListener('visibilitychange', handleReturnToTab);
    return () => {
      window.removeEventListener('focus', handleReturnToTab);
      document.removeEventListener('visibilitychange', handleReturnToTab);
    };
  }, [refreshAllFeeds]);

  // Lock body scroll and support Escape key for mobile detail sheet
  useEffect(() => {
    if (!mobileDetailOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    if (window.innerWidth < 1024) {
      document.body.style.overflow = 'hidden';
    }
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setMobileDetailOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [mobileDetailOpen]);

  // Fetch Overview stats based on current scope
  useEffect(() => {
    const controller = new AbortController();
    const request =
      effectiveScope === 'opportunities'
        ? listingsApi.getOpportunitiesOverview({ signal: controller.signal })
        : effectiveScope === 'hackathons'
          ? listingsApi.getHackathonsOverview({ signal: controller.signal })
          : listingsApi.getCombinedOverview({ signal: controller.signal });

    request
      .then((res) => setOverview(res?.overview || null))
      .catch((err) => {
        if (err?.name !== 'AbortError') setOverview(null);
      });

    return () => controller.abort();
  }, [effectiveScope, listReloadTick]);

  // Fetch Featured listings
  const featuredKey = `${effectiveScope}:${statusFilter}:${featuredReloadTick}:${listReloadTick}`;
  useEffect(() => {
    const controller = new AbortController();
    const featuredStatus = statusFilter === 'All' || statusFilter === 'Open' ? 'All' : statusFilter;

    const filterOpenFeatured = (items) =>
      statusFilter === 'Open'
        ? items.filter((item) => OPEN_STATUSES.has(item.status || 'Active'))
        : items;

    const loadFeatured = async () => {
      if (effectiveScope === 'opportunities') {
        const res = await listingsApi.getFeaturedOpportunities(
          { limit: 10, status: featuredStatus },
          { signal: controller.signal }
        );
        return filterOpenFeatured(res?.data || []);
      }
      if (effectiveScope === 'hackathons') {
        const res = await listingsApi.getFeaturedHackathons(
          { limit: 10, status: featuredStatus },
          { signal: controller.signal }
        );
        return filterOpenFeatured(res?.data || []);
      }
      const [oppRes, hackRes] = await Promise.all([
        listingsApi.getFeaturedOpportunities(
          { limit: 10, status: featuredStatus },
          { signal: controller.signal }
        ),
        listingsApi.getFeaturedHackathons(
          { limit: 10, status: featuredStatus },
          { signal: controller.signal }
        ),
      ]);
      return sortMergedListings(
        filterOpenFeatured([...(oppRes?.data || []), ...(hackRes?.data || [])]),
        'match'
      );
    };

    loadFeatured()
      .then((items) => setFeaturedState({ key: featuredKey, items, error: null }))
      .catch((err) => {
        if (err?.name === 'AbortError') return;
        setFeaturedState({
          key: featuredKey,
          items: [],
          error: err?.message || 'Unable to load featured listings.',
        });
      });

    return () => controller.abort();
  }, [effectiveScope, statusFilter, featuredKey]);

  // Fetch Main Paginated Listings
  const listKey = [
    activeNav,
    statusFilter,
    categoryFilter,
    modeFilter,
    featuredFilter,
    minMatchFilter,
    debouncedSearch,
    sortBy,
    page,
    limit,
    listReloadTick,
  ].join(':');

  useEffect(() => {
    if (activeNav === 'saved') return undefined;

    const controller = new AbortController();
    const isOpenStatusMode = statusFilter === 'Open';
    const queryParams = {
      status: isOpenStatusMode ? 'All' : statusFilter,
      category: categoryFilter,
      mode: modeFilter,
      isFeatured: featuredFilter === 'all' ? undefined : featuredFilter,
      minMatch: minMatchFilter > 0 ? minMatchFilter : undefined,
      search: debouncedSearch,
      sort: sortBy,
      page: isOpenStatusMode ? 1 : page,
      limit: isOpenStatusMode ? 100 : limit,
    };

    const filterAndPaginateOpen = (rawItems, apiTotal, apiTotalPages) => {
      if (!isOpenStatusMode) {
        return {
          items: rawItems,
          totalCount: apiTotal,
          totalPages: apiTotalPages,
        };
      }
      const openItems = rawItems.filter((item) => OPEN_STATUSES.has(item.status || 'Active'));
      const start = (page - 1) * limit;
      return {
        items: openItems.slice(start, start + limit),
        totalCount: openItems.length,
        totalPages: Math.max(1, Math.ceil(openItems.length / limit)),
      };
    };

    const loadListings = async () => {
      if (effectiveScope === 'opportunities') {
        const res = await listingsApi.listOpportunities(queryParams, { signal: controller.signal });
        return filterAndPaginateOpen(
          res?.data || [],
          res?.total ?? (res?.data?.length || 0),
          res?.totalPages || 1
        );
      }
      if (effectiveScope === 'hackathons') {
        const res = await listingsApi.listHackathons(queryParams, { signal: controller.signal });
        return filterAndPaginateOpen(
          res?.data || [],
          res?.total ?? (res?.data?.length || 0),
          res?.totalPages || 1
        );
      }
      const [oppRes, hackRes] = await Promise.all([
        listingsApi.listOpportunities(queryParams, { signal: controller.signal }),
        listingsApi.listHackathons(queryParams, { signal: controller.signal }),
      ]);
      const merged = sortMergedListings([...(oppRes?.data || []), ...(hackRes?.data || [])], sortBy);
      return filterAndPaginateOpen(
        merged,
        (oppRes?.total ?? 0) + (hackRes?.total ?? 0),
        Math.max(oppRes?.totalPages || 1, hackRes?.totalPages || 1)
      );
    };

    loadListings()
      .then((result) =>
        setListState({
          key: listKey,
          items: result.items,
          totalCount: result.totalCount,
          totalPages: result.totalPages,
          error: null,
        })
      )
      .catch((err) => {
        if (err?.name === 'AbortError') return;
        setListState({
          key: listKey,
          items: [],
          totalCount: 0,
          totalPages: 1,
          error: err?.message || 'Failed to load listings from server.',
        });
      });

    return () => controller.abort();
  }, [
    activeNav,
    effectiveScope,
    statusFilter,
    categoryFilter,
    modeFilter,
    featuredFilter,
    minMatchFilter,
    debouncedSearch,
    sortBy,
    page,
    limit,
    listKey,
  ]);

  const listLoading = activeNav !== 'saved' && listState.key !== listKey;
  const listError = activeNav !== 'saved' && listState.key === listKey ? listState.error : null;
  const featuredLoading = featuredState.key !== featuredKey;
  const featuredError = featuredState.key === featuredKey ? featuredState.error : null;
  const featuredItems = featuredState.items;
  const totalCount = listState.totalCount;
  const totalPages = listState.totalPages;

  const visibleListings = useMemo(() => {
    if (activeNav !== 'saved') return listState.items;
    return sortMergedListings(Array.from(savedItemsMap.values()), sortBy);
  }, [activeNav, listState.items, savedItemsMap, sortBy]);

  // Derive active selected listing without cascading setState in an effect
  const effectiveSelectedRef = useMemo(() => {
    if (selectedRef && visibleListings.some((item) => item._id === selectedRef._id)) {
      return selectedRef;
    }
    if (selectedRef && featuredItems.some((item) => item._id === selectedRef._id)) {
      return selectedRef;
    }
    const first = visibleListings[0];
    return first ? { _id: first._id, listingType: first.listingType, preview: first } : null;
  }, [selectedRef, visibleListings, featuredItems]);

  // Fetch single listing detail from GET /opportunities/:id or GET /hackathons/:id
  const detailKey = effectiveSelectedRef
    ? `${effectiveSelectedRef.listingType}:${effectiveSelectedRef._id}:${detailReloadTick}`
    : null;

  useEffect(() => {
    if (!effectiveSelectedRef?._id || !detailKey) return undefined;

    const controller = new AbortController();
    listingsApi
      .getListingById(effectiveSelectedRef.listingType, effectiveSelectedRef._id, {
        signal: controller.signal,
      })
      .then((res) => {
        setDetailState({
          key: detailKey,
          item: res?.data || effectiveSelectedRef.preview || null,
          error: null,
        });
      })
      .catch((err) => {
        if (err?.name === 'AbortError') return;
        setDetailState({
          key: detailKey,
          item: effectiveSelectedRef.preview || null,
          error: err?.message || 'Unable to refresh listing details.',
        });
      });

    return () => controller.abort();
  }, [effectiveSelectedRef, detailKey]);

  const detailLoading = Boolean(detailKey && detailState.key !== detailKey);
  const detailError = detailKey && detailState.key === detailKey ? detailState.error : null;
  const detailItem =
    detailKey && detailState.key === detailKey
      ? detailState.item
      : effectiveSelectedRef?.preview || null;

  const handleSelectItem = (item) => {
    setSelectedRef({
      _id: item._id,
      listingType: item.listingType,
      preview: item,
    });
    setMobileDetailOpen(true);
  };

  const toggleSave = (itemOrId) => {
    const id = typeof itemOrId === 'string' ? itemOrId : itemOrId?._id;
    if (!id) return;

    const itemObj =
      typeof itemOrId === 'object'
        ? itemOrId
        : visibleListings.find((x) => x._id === id) ||
          featuredItems.find((x) => x._id === id) ||
          detailItem;

    setSavedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

    setSavedItemsMap((prev) => {
      const next = new Map(prev);
      if (next.has(id)) next.delete(id);
      else if (itemObj) next.set(id, itemObj);
      return next;
    });
  };

  const handleTopNavClick = (navId) => {
    setActiveNav(navId);
    setCategoryFilter('All');
    setPage(1);
    setMobileMenuOpen(false);
    setMobileDetailOpen(false);
  };

  const resetAllFilters = () => {
    setSearchInput('');
    setDebouncedSearch('');
    setStatusFilter('Open');
    setCategoryFilter('All');
    setModeFilter('All');
    setFeaturedFilter('all');
    setMinMatchFilter(0);
    setSortBy('newest');
    setPage(1);
    setActiveNav('all');
  };

  const categoryTabs = useMemo(() => {
    const counts = {};
    (overview?.byCategory || []).forEach((entry) => {
      if (entry?._id) counts[entry._id] = entry.count;
    });

    const tabs = [{ id: 'All', label: 'All', count: overview?.total }];
    Object.keys(counts).forEach((catName) => {
      tabs.push({ id: catName, label: catName, count: counts[catName] });
    });

    return tabs;
  }, [overview]);

  const activeSortLabel = SORT_OPTIONS.find((opt) => opt.id === sortBy)?.label || 'Newest';
  const hasActiveAdvancedFilters =
    statusFilter !== 'Open' ||
    modeFilter !== 'All' ||
    featuredFilter !== 'all' ||
    minMatchFilter > 0;

  return (
    <div className="min-h-screen bg-[#FAFBFD] text-[#14141F] font-sans-main relative overflow-x-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 h-[440px] z-0"
        style={{
          background:
            'radial-gradient(ellipse 72% 360px at 50% 60px, rgba(224, 222, 255, 0.45), rgba(235, 243, 255, 0.25) 55%, rgba(250, 251, 253, 0) 85%)',
        }}
      />

      {/* Top Floating Navbar */}
      <header className="relative z-30 max-w-[1080px] mx-auto px-4 sm:px-6 pt-5">
        <nav
          aria-label="Primary Navigation"
          className="h-[60px] rounded-[18px] bg-white/95 backdrop-blur-md border border-[#ECEEF5] shadow-[0_6px_26px_-8px_rgba(15,23,42,0.06)] px-4 sm:px-5 flex items-center justify-between"
        >
          <Link to="/" className="flex items-center text-left">
            <NewzlifyLogo size={32} />
          </Link>

          <div className="hidden md:flex items-center gap-7">
            {TOP_NAV_ITEMS.map((item) => {
              const isActive = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleTopNavClick(item.id)}
                  className={`text-[13px] font-medium transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                    isActive
                      ? 'text-[#5B4DF5]'
                      : 'text-[#52525B] hover:text-[#14141F]'
                  }`}
                >
                  <span>{item.label}</span>
                  {item.id === 'saved' && savedIds.size > 0 && (
                    <span className="px-1.5 py-0.2 rounded-full bg-[#EEF0FF] text-[#5B4DF5] text-[10.5px] font-semibold">
                      {savedIds.size}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <UserMenu extraStatsLabel="Saved listings" extraStatsValue={savedIds.size} />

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

        {mobileMenuOpen && (
          <div className="md:hidden mt-2 rounded-2xl bg-white border border-[#ECEEF5] shadow-lg p-3 flex flex-col gap-1">
            {TOP_NAV_ITEMS.map((item) => {
              const isActive = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleTopNavClick(item.id)}
                  className={`text-left px-3 py-2 rounded-xl text-[13.5px] font-medium transition-colors flex items-center justify-between ${
                    isActive
                      ? 'bg-[#EEF0FF] text-[#5B4DF5]'
                      : 'text-[#52525B] hover:bg-[#F6F7FB]'
                  }`}
                >
                  <span>{item.label}</span>
                  {item.id === 'saved' && savedIds.size > 0 && (
                    <span className="text-[11px] font-semibold text-[#5B4DF5]">
                      {savedIds.size}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </header>

      <main className="relative z-10 max-w-[1080px] mx-auto px-4 sm:px-6 pb-14">
        {/* Hero Header */}
        <section className="pt-10 pb-7 text-center max-w-[780px] mx-auto">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/95 border border-[#E5E7F0] shadow-[0_2px_10px_-3px_rgba(15,23,42,0.05)] text-[11.5px] font-medium text-[#52525B]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#5B4DF5]" />
            <span>
              {overview
                ? `${overview.active} active listings · ${overview.featured} featured · ${overview.avgMatchScore}% avg match`
                : 'Ranked by how well they fit your profile'}
            </span>
          </div>

          <h1 className="mt-5 text-[36px] sm:text-[48px] md:text-[54px] font-bold tracking-[-0.03em] leading-[1.08] text-[#14141F]">
            Opportunities worth{' '}
            <span className="font-display-serif italic font-normal text-[#5B4DF5] tracking-[-0.01em]">
              your time
            </span>
          </h1>

          <p className="mt-3.5 text-[14px] sm:text-[14.5px] text-[#6B7280] leading-[1.6] max-w-[520px] mx-auto">
            Live opportunities, internships, and hackathons fetched directly from Newzlify.
          </p>

          {/* Search Pill */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setDebouncedSearch(searchInput.trim());
              setPage(1);
            }}
            className="mt-7 max-w-[620px] mx-auto flex items-center bg-white rounded-full border border-[#E4E6F0] shadow-[0_8px_28px_-8px_rgba(15,23,42,0.07)] p-1.5 pl-4 sm:pl-5 focus-within:border-[#5B4DF5]/50 focus-within:ring-2 focus-within:ring-[#5B4DF5]/10 transition-all"
          >
            <Search size={16} className="text-[#9CA3AF] shrink-0 mr-2.5" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search title, organization, city, category, or fit..."
              className="flex-1 bg-transparent text-[13px] sm:text-[13.5px] text-[#14141F] placeholder:text-[#9CA3AF] focus:outline-none min-w-0"
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => {
                  setSearchInput('');
                  setDebouncedSearch('');
                  setPage(1);
                }}
                className="p-1.5 text-[#9CA3AF] hover:text-[#14141F] mr-1 cursor-pointer"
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
            <button
              type="button"
              onClick={() => {
                setModeFilter((prev) => (prev === 'Remote' ? 'All' : 'Remote'));
                setPage(1);
              }}
              className={`px-3.5 py-1.5 rounded-full text-[12px] font-medium transition-all cursor-pointer ${
                modeFilter === 'Remote'
                  ? 'bg-[#EEF0FF] border border-[#5B4DF5]/40 text-[#5B4DF5]'
                  : 'bg-white/95 border border-[#E5E7F0] text-[#3F3F46] hover:border-[#C7CAD8]'
              }`}
            >
              Remote
            </button>
            <button
              type="button"
              onClick={() => {
                setFeaturedFilter((prev) => (prev === 'true' ? 'all' : 'true'));
                setPage(1);
              }}
              className={`px-3.5 py-1.5 rounded-full text-[12px] font-medium transition-all cursor-pointer ${
                featuredFilter === 'true'
                  ? 'bg-[#EEF0FF] border border-[#5B4DF5]/40 text-[#5B4DF5]'
                  : 'bg-white/95 border border-[#E5E7F0] text-[#3F3F46] hover:border-[#C7CAD8]'
              }`}
            >
              Featured only
            </button>
            <button
              type="button"
              onClick={() => {
                setMinMatchFilter((prev) => (prev === 80 ? 0 : 80));
                setPage(1);
              }}
              className={`px-3.5 py-1.5 rounded-full text-[12px] font-medium transition-all cursor-pointer ${
                minMatchFilter === 80
                  ? 'bg-[#EEF0FF] border border-[#5B4DF5]/40 text-[#5B4DF5]'
                  : 'bg-white/95 border border-[#E5E7F0] text-[#3F3F46] hover:border-[#C7CAD8]'
              }`}
            >
              80%+ match
            </button>
            <button
              type="button"
              onClick={() => {
                setSortBy((prev) => (prev === 'deadline' ? 'newest' : 'deadline'));
                setPage(1);
              }}
              className={`px-3.5 py-1.5 rounded-full text-[12px] font-medium transition-all cursor-pointer ${
                sortBy === 'deadline'
                  ? 'bg-[#EEF0FF] border border-[#5B4DF5]/40 text-[#5B4DF5]'
                  : 'bg-white/95 border border-[#E5E7F0] text-[#3F3F46] hover:border-[#C7CAD8]'
              }`}
            >
              Closing soon
            </button>
            <button
              type="button"
              onClick={() => {
                setSearchInput((prev) => (prev === 'Karachi' ? '' : 'Karachi'));
              }}
              className={`px-3.5 py-1.5 rounded-full text-[12px] font-medium transition-all cursor-pointer ${
                searchInput.trim().toLowerCase() === 'karachi'
                  ? 'bg-[#EEF0FF] border border-[#5B4DF5]/40 text-[#5B4DF5]'
                  : 'bg-white/95 border border-[#E5E7F0] text-[#3F3F46] hover:border-[#C7CAD8]'
              }`}
            >
              Karachi
            </button>
          </div>
        </section>

        {/* Featured Section */}
        {activeNav !== 'saved' && (
          <FeaturedSection
            items={featuredItems}
            loading={featuredLoading}
            error={featuredError}
            onRetry={() => setFeaturedReloadTick((t) => t + 1)}
            selectedId={effectiveSelectedRef?._id}
            onSelect={handleSelectItem}
          />
        )}

        {/* Category Filter Tabs & Sort/Filter Controls */}
        <section className="mt-2">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 mb-5">
            <div className="flex flex-wrap items-center gap-2">
              {activeNav === 'saved' ? (
                <span className="rounded-full px-3.5 py-1.5 text-[12.5px] font-medium bg-[#EEF0FF] text-[#5B4DF5] inline-flex items-center gap-1.5">
                  <span>Saved listings</span>
                  <span className="text-[11.5px]">{savedIds.size}</span>
                </span>
              ) : (
                categoryTabs.map((cat) => {
                  const isActive = categoryFilter === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => {
                        setCategoryFilter(cat.id);
                        setPage(1);
                      }}
                      className={`rounded-full px-3.5 py-1.5 text-[12.5px] font-medium inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                        isActive
                          ? 'bg-[#14141F] text-white shadow-xs'
                          : 'bg-white border border-[#E5E7F0] text-[#3F3F46] hover:border-[#C7CAD8]'
                      }`}
                    >
                      <span>{cat.label}</span>
                      {cat.count !== undefined && (
                        <span
                          className={`text-[11.5px] ${
                            isActive ? 'text-white/75' : 'text-[#9CA3AF]'
                          }`}
                        >
                          {cat.count}
                        </span>
                      )}
                    </button>
                  );
                })
              )}
            </div>

            <div className="flex items-center gap-2 self-start lg:self-auto relative">
              <button
                type="button"
                onClick={refreshAllFeeds}
                title="Refresh latest listings"
                aria-label="Refresh latest listings"
                className="h-[34px] w-[34px] rounded-full bg-white border border-[#E5E7F0] hover:border-[#C7CAD8] text-[#27272A] inline-flex items-center justify-center transition-colors cursor-pointer"
              >
                <RefreshCw size={13.5} className={listLoading ? 'animate-spin text-[#5B4DF5]' : ''} />
              </button>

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
                  <div className="absolute right-0 mt-1.5 w-48 rounded-2xl bg-white border border-[#E7E9F2] shadow-lg p-1.5 z-30">
                    {SORT_OPTIONS.map((option) => (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => {
                          setSortBy(option.id);
                          setPage(1);
                          setSortMenuOpen(false);
                        }}
                        className={`w-full text-left px-3 py-1.5 rounded-xl text-[12.5px] font-medium flex items-center justify-between transition-colors cursor-pointer ${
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
                  filtersOpen || hasActiveAdvancedFilters
                    ? 'bg-[#EEF0FF] border-[#5B4DF5]/40 text-[#5B4DF5]'
                    : 'bg-white border-[#E5E7F0] hover:border-[#C7CAD8] text-[#27272A]'
                }`}
              >
                <SlidersHorizontal size={13} />
                <span>Filters</span>
              </button>
            </div>
          </div>

          {/* Expandable Filters Panel */}
          {filtersOpen && (
            <div className="mb-5 p-4 rounded-2xl bg-white border border-[#E7E9F2] shadow-xs space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[12px] font-medium text-[#6B7280] w-20">Status:</span>
                {STATUS_OPTIONS.map((statusOpt) => (
                  <button
                    key={statusOpt.id}
                    type="button"
                    onClick={() => {
                      setStatusFilter(statusOpt.id);
                      setPage(1);
                    }}
                    className={`px-3 py-1 rounded-full text-[12px] font-medium transition-colors cursor-pointer ${
                      statusFilter === statusOpt.id
                        ? 'bg-[#14141F] text-white'
                        : 'bg-[#F6F7FB] text-[#3F3F46] hover:bg-[#ECEEF5]'
                    }`}
                  >
                    {statusOpt.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[12px] font-medium text-[#6B7280] w-20">Format:</span>
                {MODE_OPTIONS.map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => {
                      setModeFilter(mode);
                      setPage(1);
                    }}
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

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[12px] font-medium text-[#6B7280] w-20">Min match:</span>
                  {MIN_MATCH_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => {
                        setMinMatchFilter(opt.value);
                        setPage(1);
                      }}
                      className={`px-3 py-1 rounded-full text-[12px] font-medium transition-colors cursor-pointer ${
                        minMatchFilter === opt.value
                          ? 'bg-[#14141F] text-white'
                          : 'bg-[#F6F7FB] text-[#3F3F46] hover:bg-[#ECEEF5]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[12px] font-medium text-[#6B7280]">Visibility:</span>
                  {FEATURED_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setFeaturedFilter(opt.id);
                        setPage(1);
                      }}
                      className={`px-3 py-1 rounded-full text-[12px] font-medium transition-colors cursor-pointer ${
                        featuredFilter === opt.id
                          ? 'bg-[#14141F] text-white'
                          : 'bg-[#F6F7FB] text-[#3F3F46] hover:bg-[#ECEEF5]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}

                  <button
                    type="button"
                    onClick={resetAllFilters}
                    className="ml-2 text-[12px] font-medium text-[#5B4DF5] hover:underline cursor-pointer"
                  >
                    Reset all
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Main 2-Column Split: Cards Grid + Detail Panel */}
          <div className="grid grid-cols-1 lg:grid-cols-[1.66fr_1fr] gap-5 items-start">
            <div>
              {listError ? (
                <div className="rounded-[22px] bg-white border border-red-200 p-8 text-center">
                  <AlertCircle size={24} className="mx-auto text-red-500" />
                  <p className="mt-2.5 text-[15px] font-semibold text-[#14141F]">
                    Could not load listings
                  </p>
                  <p className="mt-1 text-[13px] text-[#6B7280]">{listError}</p>
                  <button
                    type="button"
                    onClick={() => setListReloadTick((t) => t + 1)}
                    className="mt-4 px-5 py-2 rounded-full bg-[#14141F] text-white text-[12.5px] font-medium inline-flex items-center gap-1.5 hover:bg-[#232334] cursor-pointer"
                  >
                    <RefreshCw size={13} />
                    <span>Retry</span>
                  </button>
                </div>
              ) : listLoading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {[0, 1, 2, 3].map((idx) => (
                    <div
                      key={idx}
                      className="h-56 rounded-[20px] bg-white border border-[#E7E9F2] p-5 animate-pulse flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center gap-2.5">
                          <div className="w-9 h-9 rounded-[11px] bg-[#ECEEF5]" />
                          <div className="space-y-1.5 flex-1">
                            <div className="h-3 w-28 rounded bg-[#ECEEF5]" />
                            <div className="h-4 w-20 rounded-full bg-[#F1F2F7]" />
                          </div>
                        </div>
                        <div className="mt-4 h-5 w-4/5 rounded bg-[#ECEEF5]" />
                        <div className="mt-3 h-3 w-2/3 rounded bg-[#F1F2F7]" />
                        <div className="mt-2 h-3 w-1/2 rounded bg-[#F1F2F7]" />
                      </div>
                      <div className="pt-3 border-t border-[#F1F2F7] flex justify-between">
                        <div className="h-3 w-24 rounded bg-[#ECEEF5]" />
                        <div className="h-5 w-16 rounded-full bg-[#EEF0FF]" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : visibleListings.length === 0 ? (
                <div className="rounded-[22px] bg-white border border-[#E7E9F2] p-10 text-center">
                  <p className="text-[15px] font-semibold text-[#14141F]">
                    {activeNav === 'saved'
                      ? 'No saved listings yet'
                      : 'No matching listings found'}
                  </p>
                  <p className="mt-1.5 text-[13px] text-[#6B7280]">
                    {activeNav === 'saved'
                      ? 'Bookmark opportunities or hackathons to review them here.'
                      : 'Try clearing a search term or adjusting status/category filters.'}
                  </p>
                  <button
                    type="button"
                    onClick={resetAllFilters}
                    className="mt-4 px-5 py-2 rounded-full bg-[#14141F] text-white text-[12.5px] font-medium hover:bg-[#232334] cursor-pointer"
                  >
                    {activeNav === 'saved' ? 'Explore listings' : 'Reset filters'}
                  </button>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    {visibleListings.map((item) => (
                      <ListingCard
                        key={item._id}
                        item={item}
                        isSelected={effectiveSelectedRef?._id === item._id}
                        isSaved={savedIds.has(item._id)}
                        onSelect={handleSelectItem}
                        onToggleSave={() => toggleSave(item)}
                      />
                    ))}
                  </div>

                  {/* Pagination Controls */}
                  {activeNav !== 'saved' && (
                    <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-3 rounded-2xl bg-white border border-[#E7E9F2] px-4 py-3">
                      <div className="text-[12px] text-[#6B7280] flex items-center gap-2">
                        <span>
                          Showing <strong className="text-[#14141F]">{visibleListings.length}</strong>{' '}
                          of <strong className="text-[#14141F]">{totalCount}</strong> results
                        </span>
                        <span>·</span>
                        <label className="inline-flex items-center gap-1.5">
                          <span>Per page:</span>
                          <select
                            value={limit}
                            onChange={(e) => {
                              setLimit(Number(e.target.value));
                              setPage(1);
                            }}
                            className="rounded-lg border border-[#E5E7F0] bg-[#FAFBFD] px-2 py-0.5 text-[12px] text-[#14141F] focus:outline-none"
                          >
                            {LIMIT_OPTIONS.map((opt) => (
                              <option key={opt} value={opt}>
                                {opt}
                              </option>
                            ))}
                          </select>
                        </label>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={page <= 1}
                          onClick={() => setPage((p) => Math.max(1, p - 1))}
                          className="h-8 px-3 rounded-full border border-[#E5E7F0] text-[12px] font-medium text-[#14141F] hover:bg-[#F6F7FB] disabled:opacity-45 disabled:cursor-not-allowed inline-flex items-center gap-1 cursor-pointer"
                        >
                          <ChevronLeft size={13} />
                          <span>Prev</span>
                        </button>

                        <span className="text-[12px] font-medium text-[#3F3F46] px-2">
                          Page {page} of {totalPages}
                        </span>

                        <button
                          type="button"
                          disabled={page >= totalPages}
                          onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                          className="h-8 px-3 rounded-full border border-[#E5E7F0] text-[12px] font-medium text-[#14141F] hover:bg-[#F6F7FB] disabled:opacity-45 disabled:cursor-not-allowed inline-flex items-center gap-1 cursor-pointer"
                        >
                          <span>Next</span>
                          <ChevronRight size={13} />
                        </button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Right Side: Desktop Detail Panel (live GET /:id) */}
            <div className="hidden lg:block lg:sticky lg:top-6">
              <ListingDetailPanel
                item={detailItem}
                loading={detailLoading}
                error={detailError}
                onRetry={() => setDetailReloadTick((t) => t + 1)}
                isSaved={Boolean(detailItem && savedIds.has(detailItem._id))}
                onToggleSave={(id) => toggleSave(detailItem || id)}
                onApplyClick={(item) => setAppliedModalItem(item)}
              />
            </div>
          </div>
        </section>
      </main>

      {/* Mobile Bottom Sheet Detail Drawer (< lg) */}
      {mobileDetailOpen && detailItem && (
        <div
          className="lg:hidden fixed inset-0 z-50 bg-[#14141F]/45 backdrop-blur-xs flex items-end sm:items-center justify-center sm:p-4"
          onClick={() => setMobileDetailOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Listing details"
        >
          <div
            className="w-full max-w-lg bg-white rounded-t-[28px] sm:rounded-[28px] border border-[#E7E9F2] shadow-2xl max-h-[88vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="shrink-0 px-5 pt-3 pb-2.5 border-b border-[#F1F2F7] flex items-center justify-between bg-white">
              <div className="flex items-center gap-2">
                <span className="w-8 h-1 rounded-full bg-[#E5E7F0] sm:hidden" />
                <span className="text-[12px] font-semibold text-[#6B7280]">Listing Details</span>
              </div>
              <button
                type="button"
                onClick={() => setMobileDetailOpen(false)}
                aria-label="Close listing details"
                className="p-1.5 rounded-full text-[#6B7280] hover:text-[#14141F] hover:bg-[#F6F7FB] cursor-pointer"
              >
                <X size={17} />
              </button>
            </div>
            <div className="overflow-y-auto overscroll-contain">
              <ListingDetailPanel
                inSheet
                onClose={() => setMobileDetailOpen(false)}
                item={detailItem}
                loading={detailLoading}
                error={detailError}
                onRetry={() => setDetailReloadTick((t) => t + 1)}
                isSaved={Boolean(detailItem && savedIds.has(detailItem._id))}
                onToggleSave={(id) => toggleSave(detailItem || id)}
                onApplyClick={(item) => setAppliedModalItem(item)}
              />
            </div>
          </div>
        </div>
      )}

      {/* Apply Info Modal (shown when listing has no external applyUrl) */}
      {appliedModalItem && (
        <div
          className="fixed inset-0 z-[60] bg-[#14141F]/35 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setAppliedModalItem(null)}
        >
          <div
            className="w-full max-w-md rounded-3xl bg-white border border-[#E7E9F2] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#EEF0FF] text-[#5B4DF5] text-[11px] font-semibold">
                  {appliedModalItem.matchScore ?? 0}% profile match
                </span>
                <h3 className="mt-2.5 text-[18px] font-bold text-[#14141F] leading-snug">
                  {appliedModalItem.title}
                </h3>
                <p className="mt-1 text-[12.5px] text-[#6B7280]">
                  Hosted by {appliedModalItem.organization} ·{' '}
                  {appliedModalItem.deadlineLabel || `${appliedModalItem.daysLeft} days left`}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAppliedModalItem(null)}
                className="p-1.5 rounded-full text-[#9CA3AF] hover:text-[#14141F] hover:bg-[#F6F7FB] cursor-pointer"
                aria-label="Close modal"
              >
                <X size={16} />
              </button>
            </div>

            <p className="mt-4 text-[13px] text-[#52525B] leading-relaxed">
              This listing does not have an external application URL configured yet. Check back
              soon or contact <strong>{appliedModalItem.organization}</strong> directly.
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
