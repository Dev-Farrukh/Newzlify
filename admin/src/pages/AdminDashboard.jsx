import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import {
  LuChevronLeft,
  LuChevronRight,
  LuCircleAlert,
  LuCircleCheck,
  LuLoaderCircle,
  LuPlus,
  LuRefreshCw,
  LuSparkles,
} from 'react-icons/lu';
import AdminSidebar from '../components/AdminSidebar';
import DeleteModal from '../components/DeleteModal';
import FilterBar from '../components/FilterBar';
import ListingModal from '../components/ListingModal';
import ListingPreview from '../components/ListingPreview';
import ListingRow from '../components/ListingRow';
import OverviewStats from '../components/OverviewStats';
import {
  CATEGORIES,
  EMPTY_OVERVIEW,
  EVENT_CATEGORIES,
  JOB_CATEGORIES,
  buildListingPayload,
  createEmptyListing,
  normalizeListing,
  normalizeOverview,
} from '../data/adminData';
import {
  createListing,
  deleteListing,
  extractErrorInfo,
  getCombinedOverview,
  getFeaturedListings,
  getHackathonsOverview,
  getListingById,
  getOpportunitiesOverview,
  listListings,
  toggleFeaturedListing,
  updateListing,
} from '../services/api';

const PAGE_LIMIT = 12;

const VIEW_META = {
  '/': {
    eyebrow: 'Admin Control Center',
    titlePrefix: 'Manage opportunities &',
    titleAccent: 'hackathons',
    subtitle: 'Monitor total job listings, hackathons, edit every detail, and spotlight featured events.',
    defaultCategory: 'Job',
    defaultResource: 'opportunities',
  },
  '/jobs': {
    eyebrow: 'Job Opportunities',
    titlePrefix: 'Career & internship',
    titleAccent: 'listings',
    subtitle: 'Review, edit, and feature jobs, internships, scholarships, and fellowships.',
    defaultCategory: 'Job',
    defaultResource: 'opportunities',
  },
  '/hackathons': {
    eyebrow: 'Hackathons & Events',
    titlePrefix: 'Hackathons & live',
    titleAccent: 'competitions',
    subtitle: 'Edit prize pools, team sizes, deadlines, and feature top community events.',
    defaultCategory: 'Hackathon',
    defaultResource: 'hackathons',
  },
  '/featured': {
    eyebrow: 'Spotlight Queue',
    titlePrefix: 'Currently featured',
    titleAccent: 'listings',
    subtitle: 'Listings pinned here appear first and receive highlighted placement on the site.',
    defaultCategory: 'Hackathon',
    defaultResource: 'hackathons',
  },
};

const AdminDashboard = ({ onLogout }) => {
  const { pathname } = useLocation();
  const meta = VIEW_META[pathname] || VIEW_META['/'];

  const [combinedOverview, setCombinedOverview] = useState(EMPTY_OVERVIEW);
  const [opportunitiesOverview, setOpportunitiesOverview] = useState(EMPTY_OVERVIEW);
  const [hackathonsOverview, setHackathonsOverview] = useState(EMPTY_OVERVIEW);
  const [loadingOverview, setLoadingOverview] = useState(true);

  const [listings, setListings] = useState([]);
  const [totalItems, setTotalItems] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [pagination, setPagination] = useState({ path: pathname, page: 1 });
  const [loadingListings, setLoadingListings] = useState(true);
  const [listError, setListError] = useState(null);

  const [selectedId, setSelectedId] = useState('');
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [featuredOnly, setFeaturedOnly] = useState(false);
  const [modeFilter, setModeFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortBy, setSortBy] = useState('newest');

  const [modalState, setModalState] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [togglingIds, setTogglingIds] = useState({});
  const [updatingPreview, setUpdatingPreview] = useState(false);
  const [refreshNonce, setRefreshNonce] = useState(0);
  const [toast, setToast] = useState(null);

  const toastTimerRef = useRef(null);

  const page = pagination.path === pathname ? pagination.page : 1;
  const setPage = useCallback(
    (updater) => {
      setPagination((prev) => {
        const current = prev.path === pathname ? prev.page : 1;
        const nextPage = Math.max(
          1,
          typeof updater === 'function' ? updater(current) : updater
        );
        if (prev.path === pathname && prev.page === nextPage) {
          return prev;
        }
        return { path: pathname, page: nextPage };
      });
    },
    [pathname]
  );

  const notify = useCallback((message, type = 'success', details = []) => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    setToast({ message, type, details });
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
    }, type === 'error' ? 4500 : 2800);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const prevSearchRef = useRef(searchQuery);

  // Debounce search input before sending API request
  useEffect(() => {
    if (prevSearchRef.current === searchQuery) return;
    const timer = setTimeout(() => {
      prevSearchRef.current = searchQuery;
      setDebouncedSearch(searchQuery);
      setPage(1);
    }, 250);
    return () => clearTimeout(timer);
  }, [searchQuery, setPage]);

  const availableCategories = useMemo(() => {
    if (pathname === '/jobs') return JOB_CATEGORIES;
    if (pathname === '/hackathons') return EVENT_CATEGORIES;
    return CATEGORIES;
  }, [pathname]);

  const effectiveCategory =
    activeCategory === 'All' || availableCategories.includes(activeCategory)
      ? activeCategory
      : 'All';

  const syncOverviews = useCallback(
    async (signal) => {
      try {
        const [combinedRes, oppsRes, hacksRes] = await Promise.all([
          getCombinedOverview(signal),
          getOpportunitiesOverview(signal),
          getHackathonsOverview(signal),
        ]);
        if (signal?.aborted) return;
        setCombinedOverview(normalizeOverview(combinedRes));
        setOpportunitiesOverview(normalizeOverview(oppsRes));
        setHackathonsOverview(normalizeOverview(hacksRes));
      } catch (err) {
        if (err?.name === 'AbortError') return;
        const info = extractErrorInfo(err, 'Failed to load overview metrics');
        notify(info.message, 'error', info.details);
      } finally {
        if (!signal?.aborted) {
          setLoadingOverview(false);
        }
      }
    },
    [notify]
  );

  useEffect(() => {
    const controller = new AbortController();
    const loadOverviews = async () => {
      setLoadingOverview(true);
      await syncOverviews(controller.signal);
    };
    loadOverviews();
    return () => controller.abort();
  }, [syncOverviews, refreshNonce]);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    const loadListings = async () => {
      setLoadingListings(true);
      setListError(null);

      try {
        const baseParams = {
          status: statusFilter,
          category: effectiveCategory,
          mode: modeFilter,
          isFeatured: featuredOnly ? true : undefined,
          search: debouncedSearch,
          sort: 'newest',
          page,
          limit: PAGE_LIMIT,
        };

        if (pathname === '/jobs') {
          const res = await listListings('opportunities', baseParams, signal);
          const items = (res.data || []).map((d) => normalizeListing(d, 'opportunities'));
          setListings(items);
          setTotalItems(Number(res.total ?? items.length));
          setTotalPages(Math.max(1, Number(res.totalPages || 1)));
          return;
        }

        if (pathname === '/hackathons') {
          const res = await listListings('hackathons', baseParams, signal);
          const items = (res.data || []).map((d) => normalizeListing(d, 'hackathons'));
          setListings(items);
          setTotalItems(Number(res.total ?? items.length));
          setTotalPages(Math.max(1, Number(res.totalPages || 1)));
          return;
        }

        if (pathname === '/featured') {
          const hasNarrowingFilters =
            Boolean(debouncedSearch.trim()) ||
            effectiveCategory !== 'All' ||
            modeFilter !== 'All' ||
            statusFilter !== 'All' ||
            page > 1;

          if (!hasNarrowingFilters) {
            const [oppsFeatRes, hacksFeatRes] = await Promise.all([
              getFeaturedListings('opportunities', 10, signal),
              getFeaturedListings('hackathons', 10, signal),
            ]);
            const merged = [
              ...(oppsFeatRes.data || []).map((d) => normalizeListing(d, 'opportunities')),
              ...(hacksFeatRes.data || []).map((d) => normalizeListing(d, 'hackathons')),
            ].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));

            setListings(merged);
            setTotalItems(merged.length);
            setTotalPages(1);
            return;
          }

          const featParams = { ...baseParams, isFeatured: true };
          if (effectiveCategory !== 'All' && EVENT_CATEGORIES.includes(effectiveCategory)) {
            const res = await listListings('hackathons', featParams, signal);
            const items = (res.data || []).map((d) => normalizeListing(d, 'hackathons'));
            setListings(items);
            setTotalItems(Number(res.total ?? items.length));
            setTotalPages(Math.max(1, Number(res.totalPages || 1)));
            return;
          }
          if (effectiveCategory !== 'All' && JOB_CATEGORIES.includes(effectiveCategory)) {
            const res = await listListings('opportunities', featParams, signal);
            const items = (res.data || []).map((d) => normalizeListing(d, 'opportunities'));
            setListings(items);
            setTotalItems(Number(res.total ?? items.length));
            setTotalPages(Math.max(1, Number(res.totalPages || 1)));
            return;
          }

          const [oppsRes, hacksRes] = await Promise.all([
            listListings('opportunities', featParams, signal),
            listListings('hackathons', featParams, signal),
          ]);
          const merged = [
            ...(oppsRes.data || []).map((d) => normalizeListing(d, 'opportunities')),
            ...(hacksRes.data || []).map((d) => normalizeListing(d, 'hackathons')),
          ].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
          setListings(merged);
          setTotalItems(Number(oppsRes.total || 0) + Number(hacksRes.total || 0));
          setTotalPages(
            Math.max(1, Number(oppsRes.totalPages || 1), Number(hacksRes.totalPages || 1))
          );
          return;
        }

        // Combined "/" Overview view
        if (effectiveCategory !== 'All' && EVENT_CATEGORIES.includes(effectiveCategory)) {
          const res = await listListings('hackathons', baseParams, signal);
          const items = (res.data || []).map((d) => normalizeListing(d, 'hackathons'));
          setListings(items);
          setTotalItems(Number(res.total ?? items.length));
          setTotalPages(Math.max(1, Number(res.totalPages || 1)));
          return;
        }

        if (effectiveCategory !== 'All' && JOB_CATEGORIES.includes(effectiveCategory)) {
          const res = await listListings('opportunities', baseParams, signal);
          const items = (res.data || []).map((d) => normalizeListing(d, 'opportunities'));
          setListings(items);
          setTotalItems(Number(res.total ?? items.length));
          setTotalPages(Math.max(1, Number(res.totalPages || 1)));
          return;
        }

        const [oppsRes, hacksRes] = await Promise.all([
          listListings('opportunities', baseParams, signal),
          listListings('hackathons', baseParams, signal),
        ]);
        const merged = [
          ...(oppsRes.data || []).map((d) => normalizeListing(d, 'opportunities')),
          ...(hacksRes.data || []).map((d) => normalizeListing(d, 'hackathons')),
        ].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));

        setListings(merged);
        setTotalItems(Number(oppsRes.total || 0) + Number(hacksRes.total || 0));
        setTotalPages(
          Math.max(1, Number(oppsRes.totalPages || 1), Number(hacksRes.totalPages || 1))
        );
      } catch (err) {
        if (err?.name === 'AbortError') return;
        setListError(extractErrorInfo(err, 'Failed to load listings from backend.'));
        setListings([]);
      } finally {
        if (!signal.aborted) {
          setLoadingListings(false);
        }
      }
    };

    loadListings();
    return () => controller.abort();
  }, [
    pathname,
    statusFilter,
    effectiveCategory,
    modeFilter,
    featuredOnly,
    debouncedSearch,
    page,
    refreshNonce,
  ]);

  const sortedListings = useMemo(() => {
    if (sortBy === 'newest') return listings;
    return [...listings].sort((a, b) => {
      if (sortBy === 'featured-first') {
        if (a.isFeatured !== b.isFeatured) return a.isFeatured ? -1 : 1;
        return b.matchScore - a.matchScore;
      }
      if (sortBy === 'closing-soon') return Number(a.daysLeft) - Number(b.daysLeft);
      if (sortBy === 'match-desc') return b.matchScore - a.matchScore;
      return a.title.localeCompare(b.title);
    });
  }, [listings, sortBy]);

  const categoryCounts = useMemo(() => {
    if (pathname === '/jobs') {
      return { All: opportunitiesOverview.total, ...opportunitiesOverview.byCategory };
    }
    if (pathname === '/hackathons') {
      return { All: hackathonsOverview.total, ...hackathonsOverview.byCategory };
    }
    if (pathname === '/featured') {
      const counts = { All: listings.length };
      listings.forEach((item) => {
        counts[item.category] = (counts[item.category] || 0) + 1;
      });
      return counts;
    }
    return { All: combinedOverview.total, ...combinedOverview.byCategory };
  }, [pathname, combinedOverview, opportunitiesOverview, hackathonsOverview, listings]);

  const selectedListing = useMemo(
    () => sortedListings.find((i) => i.id === selectedId) || sortedListings[0] || null,
    [sortedListings, selectedId]
  );

  const triggerRefresh = useCallback(() => {
    setRefreshNonce((n) => n + 1);
  }, []);

  const handleSelectListing = async (item) => {
    if (!item?.id) return;
    setSelectedId(item.id);
    setLoadingDetail(true);
    try {
      const res = await getListingById(item.resource, item.id);
      if (res?.data) {
        const fresh = normalizeListing(res.data, item.resource);
        setListings((prev) => prev.map((row) => (row.id === fresh.id ? fresh : row)));
      }
    } catch {
      // Keep cached item visible if detail fetch fails transiently
    } finally {
      setLoadingDetail(false);
    }
  };

  const handleOpenEdit = async (item) => {
    let initial = item;
    try {
      const res = await getListingById(item.resource, item.id);
      if (res?.data) {
        initial = normalizeListing(res.data, item.resource);
      }
    } catch {
      // Fall back to existing row data if single-item refresh fails
    }
    setModalState({ isEditing: true, data: initial });
  };

  const handleToggleFeatured = async (item) => {
    const nextFeatured = !item.isFeatured;
    setTogglingIds((prev) => ({ ...prev, [item.id]: true }));

    setListings((prev) =>
      prev.map((row) => (row.id === item.id ? { ...row, isFeatured: nextFeatured } : row))
    );

    try {
      const res = await toggleFeaturedListing(item.resource, item.id, nextFeatured);
      if (res?.data) {
        const updated = normalizeListing(res.data, item.resource);
        setListings((prev) => {
          if (pathname === '/featured' && !updated.isFeatured) {
            return prev.filter((row) => row.id !== updated.id);
          }
          return prev.map((row) => (row.id === updated.id ? updated : row));
        });
      }
      notify(
        res?.message ||
          (nextFeatured ? 'Marked as Featured listing' : 'Removed from Featured')
      );
      syncOverviews();
      if (pathname === '/featured' || featuredOnly) {
        triggerRefresh();
      }
    } catch (err) {
      setListings((prev) =>
        prev.map((row) => (row.id === item.id ? { ...row, isFeatured: item.isFeatured } : row))
      );
      const info = extractErrorInfo(err, 'Failed to toggle featured status');
      notify(info.message, 'error', info.details);
    } finally {
      setTogglingIds((prev) => {
        const copy = { ...prev };
        delete copy[item.id];
        return copy;
      });
    }
  };

  const handleChangeStatus = async (item, status) => {
    if (item.status === status) return;
    const prevStatus = item.status;
    setUpdatingPreview(true);
    setListings((prev) =>
      prev.map((row) => (row.id === item.id ? { ...row, status } : row))
    );

    try {
      const res = await updateListing(item.resource, item.id, { status });
      if (res?.data) {
        const updated = normalizeListing(res.data, item.resource);
        setListings((prev) => prev.map((row) => (row.id === updated.id ? updated : row)));
      }
      notify(res?.message || `Status updated to ${status}`);
      syncOverviews();
      if (statusFilter !== 'All') {
        triggerRefresh();
      }
    } catch (err) {
      setListings((prev) =>
        prev.map((row) => (row.id === item.id ? { ...row, status: prevStatus } : row))
      );
      const info = extractErrorInfo(err, 'Failed to update status');
      notify(info.message, 'error', info.details);
    } finally {
      setUpdatingPreview(false);
    }
  };

  const handleSaveListing = async ({ id, resource, payload, isEditing }) => {
    const res = isEditing
      ? await updateListing(resource, id, payload)
      : await createListing(resource, payload);

    const saved = normalizeListing(res?.data, resource);
    if (saved) {
      setSelectedId(saved.id);
    }
    setModalState(null);
    notify(res?.message || (isEditing ? 'Listing updated' : 'New listing published'));
    triggerRefresh();
  };

  const handleDuplicate = async (item) => {
    try {
      const copyTitle = `${item.title} (Copy)`.slice(0, 140);
      const payload = buildListingPayload(
        {
          ...item,
          title: copyTitle,
          status: 'Draft',
          isFeatured: false,
        },
        item.resource
      );
      const res = await createListing(item.resource, payload);
      const created = normalizeListing(res?.data, item.resource);
      if (created) {
        setSelectedId(created.id);
      }
      notify(res?.message || 'Listing duplicated as Draft');
      triggerRefresh();
    } catch (err) {
      const info = extractErrorInfo(err, 'Failed to duplicate listing');
      notify(info.message, 'error', info.details);
    }
  };

  const handleDelete = async (item) => {
    setDeleting(true);
    try {
      const res = await deleteListing(item.resource, item.id);
      setDeleteTarget(null);
      notify(res?.message || 'Listing deleted');
      if (listings.length <= 1 && page > 1) {
        setPage((p) => Math.max(1, p - 1));
      } else {
        triggerRefresh();
      }
    } catch (err) {
      const info = extractErrorInfo(err, 'Failed to delete listing');
      notify(info.message, 'error', info.details);
    } finally {
      setDeleting(false);
    }
  };

  const resetFilters = () => {
    setSearchQuery('');
    setDebouncedSearch('');
    setActiveCategory('All');
    setFeaturedOnly(false);
    setModeFilter('All');
    setStatusFilter('All');
    setPage(1);
  };

  const handleCategoryChange = (cat) => {
    setActiveCategory(cat);
    setPage(1);
  };

  const handleModeChange = (mode) => {
    setModeFilter(mode);
    setPage(1);
  };

  const handleStatusChange = (status) => {
    setStatusFilter(status);
    setPage(1);
  };

  const handleFeaturedFilterChange = (updater) => {
    setFeaturedOnly(updater);
    setPage(1);
  };

  return (
    <div className="min-h-screen bg-[#FAFBFD] text-[#14141F] flex flex-col lg:flex-row">
      <AdminSidebar
        combinedOverview={combinedOverview}
        opportunitiesOverview={opportunitiesOverview}
        hackathonsOverview={hackathonsOverview}
        refreshing={loadingOverview || loadingListings}
        onNewListing={() =>
          setModalState({
            isEditing: false,
            data: createEmptyListing(meta.defaultCategory, meta.defaultResource),
          })
        }
        onRefresh={triggerRefresh}
        onLogout={onLogout}
      />

      <main className="flex-1 min-w-0 px-4 sm:px-6 lg:px-8 py-6 pb-12 space-y-6 max-w-[1280px]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#E5E7F0] text-[11.5px] font-medium text-[#52525B]">
              <LuSparkles size={12} className="text-[#5B4DF5]" />
              {meta.eyebrow}
            </span>
            <h1 className="mt-2.5 text-[24px] sm:text-[30px] font-bold tracking-[-0.025em] leading-[1.15] text-[#14141F]">
              {meta.titlePrefix}{' '}
              <span className="text-[#5B4DF5]">{meta.titleAccent}</span>
            </h1>
            <p className="mt-1 text-[13.5px] text-[#6B7280] max-w-xl">{meta.subtitle}</p>
          </div>
        </div>

        <OverviewStats
          combinedOverview={combinedOverview}
          opportunitiesOverview={opportunitiesOverview}
          hackathonsOverview={hackathonsOverview}
          activePath={pathname}
          loading={loadingOverview}
        />

        <FilterBar
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          categories={availableCategories}
          activeCategory={effectiveCategory}
          setActiveCategory={handleCategoryChange}
          categoryCounts={categoryCounts}
          featuredOnly={featuredOnly}
          setFeaturedOnly={handleFeaturedFilterChange}
          isFeaturedRoute={pathname === '/featured'}
          modeFilter={modeFilter}
          setModeFilter={handleModeChange}
          statusFilter={statusFilter}
          setStatusFilter={handleStatusChange}
          sortBy={sortBy}
          setSortBy={setSortBy}
          onResetFilters={resetFilters}
        />

        {listError && (
          <div className="rounded-[20px] bg-[#FEF2F2] border border-[#FECACA] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <LuCircleAlert size={18} className="text-[#DC2626] shrink-0 mt-0.5" />
              <div>
                <p className="text-[13.5px] font-semibold text-[#991B1B]">{listError.message}</p>
                {listError.details?.length > 0 && (
                  <ul className="mt-1 list-disc list-inside text-[12px] text-[#B91C1C]">
                    {listError.details.map((d, i) => (
                      <li key={`${i}-${d}`}>{d}</li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={triggerRefresh}
              className="h-9 px-4 rounded-full bg-white border border-[#FECACA] text-[12px] font-semibold text-[#B91C1C] hover:bg-[#FEE2E2] inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
            >
              <LuRefreshCw size={12.5} />
              <span>Retry</span>
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-[1.65fr_1fr] gap-5 items-start">
          <div className="space-y-4">
            {loadingListings ? (
              <div className="rounded-[22px] bg-white border border-[#E7E9F2] p-12 text-center">
                <LuLoaderCircle size={24} className="animate-spin text-[#5B4DF5] mx-auto" />
                <p className="mt-2.5 text-[13.5px] font-medium text-[#52525B]">
                  Loading live listings...
                </p>
              </div>
            ) : sortedListings.length === 0 ? (
              <div className="rounded-[22px] bg-white border border-[#E7E9F2] p-10 text-center">
                <p className="text-[15px] font-semibold text-[#14141F]">
                  No listings match these filters
                </p>
                <p className="mt-1 text-[13px] text-[#6B7280]">
                  Clear active filters or create a new job opportunity or hackathon.
                </p>
                <div className="mt-4 flex items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="px-4 py-2 rounded-full border border-[#E5E7F0] text-[12.5px] font-medium text-[#14141F] hover:bg-[#F6F7FB] cursor-pointer"
                  >
                    Reset filters
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setModalState({
                        isEditing: false,
                        data: createEmptyListing(meta.defaultCategory, meta.defaultResource),
                      })
                    }
                    className="px-4 py-2 rounded-full bg-[#14141F] text-white text-[12.5px] font-medium inline-flex items-center gap-1.5 hover:bg-[#232334] cursor-pointer"
                  >
                    <LuPlus size={13.5} />
                    New listing
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {sortedListings.map((item) => (
                    <ListingRow
                      key={item.id}
                      item={item}
                      isSelected={selectedListing?.id === item.id}
                      isTogglingFeatured={Boolean(togglingIds[item.id])}
                      onSelect={handleSelectListing}
                      onToggleFeatured={handleToggleFeatured}
                      onEdit={handleOpenEdit}
                      onDuplicate={handleDuplicate}
                      onDelete={setDeleteTarget}
                    />
                  ))}
                </div>

                {(totalPages > 1 || totalItems > 0) && (
                  <div className="rounded-[18px] bg-white border border-[#E7E9F2] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                    <p className="text-[12px] text-[#6B7280]">
                      Showing <strong className="text-[#14141F]">{sortedListings.length}</strong> of{' '}
                      <strong className="text-[#14141F]">{totalItems}</strong> listings · Page{' '}
                      <strong className="text-[#14141F]">{page}</strong> of{' '}
                      <strong className="text-[#14141F]">{totalPages}</strong>
                    </p>
                    {totalPages > 1 && (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={page <= 1}
                          onClick={() => setPage((p) => Math.max(1, p - 1))}
                          className="h-8 px-3 rounded-full border border-[#E5E7F0] text-[12px] font-medium text-[#3F3F46] hover:bg-[#F6F7FB] disabled:opacity-45 inline-flex items-center gap-1 cursor-pointer disabled:cursor-default"
                        >
                          <LuChevronLeft size={13} />
                          <span>Prev</span>
                        </button>
                        <button
                          type="button"
                          disabled={page >= totalPages}
                          onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                          className="h-8 px-3 rounded-full border border-[#E5E7F0] text-[12px] font-medium text-[#3F3F46] hover:bg-[#F6F7FB] disabled:opacity-45 inline-flex items-center gap-1 cursor-pointer disabled:cursor-default"
                        >
                          <span>Next</span>
                          <LuChevronRight size={13} />
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </>
            )}
          </div>

          <ListingPreview
            item={selectedListing}
            loadingDetail={loadingDetail}
            isUpdating={updatingPreview || Boolean(togglingIds[selectedListing?.id])}
            onToggleFeatured={handleToggleFeatured}
            onChangeStatus={handleChangeStatus}
            onEdit={handleOpenEdit}
            onDelete={setDeleteTarget}
          />
        </div>
      </main>

      {modalState && (
        <ListingModal
          key={`${modalState.isEditing ? 'edit' : 'create'}-${modalState.data?.id || 'new'}`}
          initialData={modalState.data}
          isEditing={modalState.isEditing}
          onClose={() => setModalState(null)}
          onSave={handleSaveListing}
        />
      )}

      <DeleteModal
        item={deleteTarget}
        deleting={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />

      {toast && (
        <div
          role="status"
          className={`fixed bottom-5 right-5 z-50 max-w-sm rounded-2xl px-4 py-2.5 text-[12.5px] font-medium shadow-xl flex items-start gap-2 ${
            toast.type === 'error'
              ? 'bg-[#991B1B] text-white'
              : 'bg-[#14141F] text-white'
          }`}
        >
          {toast.type === 'error' ? (
            <LuCircleAlert size={16} className="text-[#FECACA] shrink-0 mt-0.5" />
          ) : (
            <LuCircleCheck size={16} className="text-[#A5B4FC] shrink-0 mt-0.5" />
          )}
          <div>
            <p>{toast.message}</p>
            {toast.details?.length > 0 && (
              <ul className="mt-1 list-disc list-inside text-[11.5px] opacity-90">
                {toast.details.map((d, idx) => (
                  <li key={`${idx}-${d}`}>{d}</li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
