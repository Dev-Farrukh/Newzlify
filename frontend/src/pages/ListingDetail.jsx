import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Award,
  Calendar,
  ExternalLink,
  Loader2,
  MapPin,
  RefreshCw,
  Sparkles,
  Users,
} from 'lucide-react';
import { listingsApi } from '../api/listingsApi';
import UserMenu from '../components/auth/UserMenu';
import {
  formatShortDate,
  getAvatarClass,
  getCategoryBadgeClass,
  getDeadlineText,
  getDisplayLocation,
  getInitials,
  getStatusBadgeClass,
} from '../utils/listingHelpers';

export default function ListingDetail() {
  const { listingType, id } = useParams();
  const normalizedType = listingType === 'hackathon' ? 'hackathon' : 'opportunity';
  const [reloadTick, setReloadTick] = useState(0);
  const currentKey = `${normalizedType}:${id}:${reloadTick}`;

  const [fetchState, setFetchState] = useState({
    key: null,
    item: null,
    error: null,
  });

  useEffect(() => {
    const controller = new AbortController();

    listingsApi
      .getListingById(normalizedType, id, { signal: controller.signal })
      .then((res) => {
        setFetchState({
          key: currentKey,
          item: res?.data || null,
          error: null,
        });
      })
      .catch((err) => {
        if (err?.name === 'AbortError') return;
        setFetchState({
          key: currentKey,
          item: null,
          error: err?.message || 'Unable to load listing details.',
        });
      });

    return () => controller.abort();
  }, [normalizedType, id, currentKey]);

  const loading = fetchState.key !== currentKey;
  const item = fetchState.key === currentKey ? fetchState.item : null;
  const error = fetchState.key === currentKey ? fetchState.error : null;

  return (
    <div className="min-h-screen bg-[#FAFBFD] text-[#14141F] font-sans-main relative overflow-x-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 h-[420px] z-0"
        style={{
          background:
            'radial-gradient(ellipse 72% 360px at 50% 60px, rgba(224, 222, 255, 0.45), rgba(235, 243, 255, 0.25) 55%, rgba(250, 251, 253, 0) 85%)',
        }}
      />

      <header className="relative z-30 max-w-[960px] mx-auto px-4 sm:px-6 pt-5">
        <nav className="h-[60px] rounded-[18px] bg-white/95 backdrop-blur-md border border-[#ECEEF5] shadow-[0_6px_26px_-8px_rgba(15,23,42,0.06)] px-4 sm:px-5 flex items-center justify-between">
          <Link to="/explore" className="flex items-center gap-2.5">
            <span className="w-7 h-7 rounded-[9px] bg-[#5B4DF5] flex items-center justify-center text-white font-bold text-[13px]">
              N
            </span>
            <span className="text-[15.5px] font-semibold tracking-tight text-[#14141F]">
              Newszify
            </span>
          </Link>

          <UserMenu />
        </nav>
      </header>

      <main className="relative z-10 max-w-[960px] mx-auto px-4 sm:px-6 py-8">
        <Link
          to="/explore"
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#52525B] hover:text-[#14141F]"
        >
          <ArrowLeft size={15} />
          <span>Back to Explore</span>
        </Link>

        {loading && (
          <div className="mt-6 rounded-[28px] bg-white border border-[#E7E9F2] p-8 flex items-center justify-center gap-3 text-[13.5px] text-[#6B7280]">
            <Loader2 size={18} className="animate-spin text-[#5B4DF5]" />
            <span>Loading listing details...</span>
          </div>
        )}

        {!loading && error && (
          <div className="mt-6 rounded-[28px] bg-white border border-red-200 p-8 text-center">
            <AlertCircle size={24} className="mx-auto text-red-500" />
            <h1 className="mt-3 text-[18px] font-bold text-[#14141F]">
              Could not load listing
            </h1>
            <p className="mt-1 text-[13px] text-[#6B7280]">{error}</p>
            <div className="mt-5 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setReloadTick((t) => t + 1)}
                className="px-5 py-2 rounded-full bg-[#14141F] text-white text-[13px] font-medium inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw size={13} />
                <span>Try again</span>
              </button>
              <Link
                to="/explore"
                className="px-5 py-2 rounded-full border border-[#E5E7F0] text-[13px] font-medium text-[#14141F]"
              >
                Browse all listings
              </Link>
            </div>
          </div>
        )}

        {!loading && !error && item && (
          <article className="mt-5 rounded-[28px] bg-white border border-[#E7E9F2] p-6 sm:p-8 shadow-[0_18px_48px_-16px_rgba(15,23,42,0.08)]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`px-3 py-1 rounded-full text-[11.5px] font-medium ${getCategoryBadgeClass(
                    item.category
                  )}`}
                >
                  {item.category}
                </span>
                <span
                  className={`px-3 py-1 rounded-full border text-[11.5px] font-medium ${getStatusBadgeClass(
                    item.status
                  )}`}
                >
                  {item.status}
                </span>
                <span className="px-3 py-1 rounded-full bg-[#F6F7FB] text-[#52525B] text-[11.5px] font-medium capitalize">
                  {item.listingType}
                </span>
                {item.isFeatured && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-[11px] font-semibold">
                    <Sparkles size={11} />
                    <span>Featured</span>
                  </span>
                )}
              </div>

              <span className="px-3 py-1 rounded-full bg-[#EEF0FF] text-[#5B4DF5] text-[12px] font-semibold">
                {item.matchScore ?? 0}% match
              </span>
            </div>

            <div className="mt-5 flex items-start gap-4">
              <div
                className={`w-12 h-12 rounded-2xl flex items-center justify-center text-[14px] font-bold shrink-0 ${getAvatarClass(
                  item.avatarColor
                )}`}
              >
                {getInitials(item)}
              </div>
              <div>
                <h1 className="text-[24px] sm:text-[30px] font-bold tracking-[-0.02em] text-[#14141F] leading-tight">
                  {item.title}
                </h1>
                <p className="mt-1 text-[14px] text-[#6B7280]">
                  Hosted by <span className="font-medium text-[#14141F]">{item.organization}</span>
                </p>
              </div>
            </div>

            {item.whyItFits && (
              <div className="mt-6 rounded-2xl bg-[#F4F3FF] border border-[#E8E5FF] p-5">
                <p className="font-display-serif italic text-[#5B4DF5] text-[15px] font-medium">
                  Why it fits you
                </p>
                <p className="mt-1.5 text-[13.5px] text-[#3F3F46] leading-relaxed">
                  {item.whyItFits}
                </p>
              </div>
            )}

            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pb-6 border-b border-[#F1F2F7]">
              <div className="rounded-2xl bg-[#F8F9FC] p-4">
                <p className="text-[11px] text-[#9CA3AF] flex items-center gap-1">
                  <MapPin size={12} />
                  <span>Location & Mode</span>
                </p>
                <p className="mt-1 text-[13.5px] font-semibold text-[#14141F]">
                  {getDisplayLocation(item)}
                </p>
              </div>

              <div className="rounded-2xl bg-[#F8F9FC] p-4">
                <p className="text-[11px] text-[#9CA3AF] flex items-center gap-1">
                  <Calendar size={12} />
                  <span>Deadline</span>
                </p>
                <p className="mt-1 text-[13.5px] font-semibold text-[#14141F]">
                  {getDeadlineText(item)}
                </p>
              </div>

              <div className="rounded-2xl bg-[#F8F9FC] p-4">
                <p className="text-[11px] text-[#9CA3AF] flex items-center gap-1">
                  <Award size={12} />
                  <span>Reward / Stipend</span>
                </p>
                <p className="mt-1 text-[13.5px] font-semibold text-[#14141F]">{item.reward}</p>
              </div>

              <div className="rounded-2xl bg-[#F8F9FC] p-4">
                <p className="text-[11px] text-[#9CA3AF] flex items-center gap-1">
                  <Users size={12} />
                  <span>Team size / Role</span>
                </p>
                <p className="mt-1 text-[13.5px] font-semibold text-[#14141F]">
                  {item.teamSizeOrRoleType}
                </p>
              </div>
            </div>

            {Array.isArray(item.tags) && item.tags.length > 0 && (
              <div className="mt-6">
                <h2 className="text-[13px] font-semibold text-[#14141F]">Tags</h2>
                <div className="mt-2 flex flex-wrap gap-2">
                  {item.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-3 py-1 rounded-full bg-[#F6F7FB] border border-[#ECEEF5] text-[12px] font-medium text-[#3F3F46]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-6 pt-5 border-t border-[#F1F2F7] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="text-[12px] text-[#6B7280] space-x-3">
                <span>Published: {formatShortDate(item.createdAt)}</span>
                <span>·</span>
                <span>Updated: {formatShortDate(item.updatedAt)}</span>
              </div>

              {item.applyUrl ? (
                <a
                  href={item.applyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="h-11 px-7 rounded-full bg-[#14141F] hover:bg-[#232334] text-white text-[13.5px] font-medium inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <span>Apply on external portal</span>
                  <ExternalLink size={14} />
                </a>
              ) : (
                <span className="text-[12.5px] text-[#6B7280] italic">
                  Direct application link will be announced by {item.organization}.
                </span>
              )}
            </div>
          </article>
        )}
      </main>
    </div>
  );
}
