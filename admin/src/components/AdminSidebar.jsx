import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
  LuBriefcase,
  LuLayoutDashboard,
  LuMenu,
  LuPlus,
  LuRefreshCw,
  LuStar,
  LuTrophy,
  LuX,
} from 'react-icons/lu';

const SidebarContent = ({
  combinedOverview,
  opportunitiesOverview,
  hackathonsOverview,
  refreshing,
  onNewListing,
  onRefresh,
  onCloseMobile,
}) => {
  const navItems = [
    { to: '/', label: 'Overview', icon: LuLayoutDashboard, count: combinedOverview.total, end: true },
    {
      to: '/jobs',
      label: 'Job Opportunities',
      icon: LuBriefcase,
      count: opportunitiesOverview.total,
    },
    {
      to: '/hackathons',
      label: 'Hackathons',
      icon: LuTrophy,
      count: hackathonsOverview.total,
    },
    { to: '/featured', label: 'Featured', icon: LuStar, count: combinedOverview.featured },
  ];

  return (
    <div className="flex flex-col justify-between h-full p-4">
      <div>
        <div className="flex items-center justify-between gap-2 px-2 pb-5 border-b border-[#F1F2F7]">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-[10px] bg-[#5B4DF5] flex items-center justify-center text-white font-bold text-[14px] shadow-[0_2px_8px_rgba(91,77,245,0.28)]">
              N
            </span>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-[15px] font-bold tracking-tight text-[#14141F]">Newszify</span>
                <span className="px-2 py-0.5 rounded-full bg-[#EEF0FF] text-[#5B4DF5] text-[10px] font-semibold">
                  Admin
                </span>
              </div>
              <p className="text-[11px] text-[#6B7280]">Listings Manager</p>
            </div>
          </div>

          {onCloseMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close sidebar"
              className="lg:hidden p-1.5 rounded-lg text-[#6B7280] hover:text-[#14141F] hover:bg-[#F6F7FB] cursor-pointer"
            >
              <LuX size={18} />
            </button>
          )}
        </div>

        <div className="mt-4">
          <button
            type="button"
            onClick={() => {
              onNewListing();
              onCloseMobile?.();
            }}
            className="w-full h-10 px-4 rounded-xl bg-[#14141F] hover:bg-[#232334] text-white text-[13px] font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <LuPlus size={15} />
            <span>New Listing</span>
          </button>
        </div>

        <p className="mt-6 mb-2 px-2.5 text-[10.5px] font-semibold uppercase tracking-wider text-[#9CA3AF]">
          Menu
        </p>

        <nav aria-label="Sidebar Navigation" className="space-y-1">
          {navItems.map(({ to, label, icon: Icon, count, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={() => onCloseMobile?.()}
              className={({ isActive }) =>
                `px-3 py-2.5 rounded-xl text-[13px] font-medium flex items-center justify-between transition-colors ${
                  isActive
                    ? 'bg-[#EEF0FF] text-[#5B4DF5]'
                    : 'text-[#52525B] hover:text-[#14141F] hover:bg-[#F6F7FB]'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span className="inline-flex items-center gap-2.5">
                    <Icon size={15} />
                    <span>{label}</span>
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                      isActive ? 'bg-[#5B4DF5] text-white' : 'bg-[#F3F4F8] text-[#52525B]'
                    }`}
                  >
                    {count}
                  </span>
                </>
              )}
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="pt-4 border-t border-[#F1F2F7] space-y-2.5">
        <div className="rounded-xl bg-[#FAFBFD] border border-[#ECEEF5] p-3">
          <div className="flex items-center justify-between text-[11.5px]">
            <span className="text-[#6B7280] font-medium">Active listings</span>
            <span className="font-semibold text-[#14141F]">{combinedOverview.active}</span>
          </div>
          <div className="mt-1 flex items-center justify-between text-[11.5px]">
            <span className="text-[#6B7280] font-medium">Closing soon</span>
            <span className="font-semibold text-[#5B4DF5]">{combinedOverview.closingSoon}</span>
          </div>
          <div className="mt-1 flex items-center justify-between text-[11.5px]">
            <span className="text-[#6B7280] font-medium">Avg match score</span>
            <span className="font-semibold text-[#14141F]">
              {Math.round(combinedOverview.avgMatchScore || 0)}%
            </span>
          </div>
        </div>

        <button
          type="button"
          disabled={refreshing}
          onClick={() => {
            onRefresh();
            onCloseMobile?.();
          }}
          className="w-full h-9 px-3 rounded-xl border border-[#E5E7F0] hover:border-[#C7CAD8] hover:bg-[#FAFBFD] text-[#52525B] hover:text-[#14141F] text-[12px] font-medium inline-flex items-center justify-center gap-1.5 transition-colors disabled:opacity-60 cursor-pointer"
        >
          <LuRefreshCw size={13} className={refreshing ? 'animate-spin' : ''} />
          <span>{refreshing ? 'Syncing...' : 'Refresh Data'}</span>
        </button>
      </div>
    </div>
  );
};

const AdminSidebar = ({
  combinedOverview,
  opportunitiesOverview,
  hackathonsOverview,
  refreshing,
  onNewListing,
  onRefresh,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      {/* Desktop Sticky Sidebar */}
      <aside className="hidden lg:block w-[250px] shrink-0 bg-white border-r border-[#ECEEF5] sticky top-0 h-screen z-20">
        <SidebarContent
          combinedOverview={combinedOverview}
          opportunitiesOverview={opportunitiesOverview}
          hackathonsOverview={hackathonsOverview}
          refreshing={refreshing}
          onNewListing={onNewListing}
          onRefresh={onRefresh}
        />
      </aside>

      {/* Mobile Header Bar */}
      <header className="lg:hidden sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#ECEEF5] px-4 h-[58px] flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open sidebar"
            className="p-2 -ml-1.5 rounded-xl text-[#52525B] hover:text-[#14141F] hover:bg-[#F6F7FB] cursor-pointer"
          >
            <LuMenu size={19} />
          </button>
          <span className="w-7 h-7 rounded-[9px] bg-[#5B4DF5] flex items-center justify-center text-white font-bold text-[13px]">
            N
          </span>
          <span className="text-[14.5px] font-bold text-[#14141F]">Newszify Admin</span>
        </div>

        <button
          type="button"
          onClick={onNewListing}
          className="h-8.5 px-3.5 rounded-full bg-[#14141F] text-white text-[12px] font-medium inline-flex items-center gap-1.5 cursor-pointer"
        >
          <LuPlus size={13.5} />
          <span>New</span>
        </button>
      </header>

      {/* Mobile Slide-Over Drawer */}
      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 bg-[#14141F]/35 backdrop-blur-xs flex"
          onClick={() => setMobileOpen(false)}
        >
          <div
            className="w-[265px] max-w-[82vw] h-full bg-white shadow-2xl border-r border-[#ECEEF5]"
            onClick={(e) => e.stopPropagation()}
          >
            <SidebarContent
              combinedOverview={combinedOverview}
              opportunitiesOverview={opportunitiesOverview}
              hackathonsOverview={hackathonsOverview}
              refreshing={refreshing}
              onNewListing={onNewListing}
              onRefresh={onRefresh}
              onCloseMobile={() => setMobileOpen(false)}
            />
          </div>
        </div>
      )}
    </>
  );
};

export default AdminSidebar;
