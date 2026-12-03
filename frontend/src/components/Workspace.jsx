import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  Clock,
  Compass,
  Lock,
  MoreHorizontal,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { siteContent } from '../data/siteContent';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { useAuth } from '../hooks/useAuth';
import NewzlifyLogo from './NewzlifyLogo';

gsap.registerPlugin(ScrollTrigger);

export default function Workspace() {
  const sectionRef = useRef(null);
  const dashboardRef = useRef(null);
  const headingRef = useRef(null);
  const prefersReducedMotion = useReducedMotion();
  const navigate = useNavigate();
  const { isAuthenticated, user, openAuthModal } = useAuth();

  const [activeTab, setActiveTab] = useState('board'); // 'board' | 'list'
  const [selectedItem, setSelectedItem] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  const columnsData = siteContent.workspace.columns;

  useEffect(() => {
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        headingRef.current,
        { opacity: 0, y: 35 },
        {
          opacity: 1,
          y: 0,
          duration: 0.9,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 80%',
            toggleActions: 'play none none none',
          },
        }
      );

      gsap.fromTo(
        dashboardRef.current,
        { y: 40, opacity: 0.9 },
        {
          y: -20,
          opacity: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 1.2,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  const handleEnterPortal = () => {
    setSelectedItem(null);
    if (isAuthenticated) {
      navigate('/explore');
    } else {
      openAuthModal(
        'login',
        'Sign in or create a free account to access the full Newzlify feed.',
        '/explore'
      );
    }
  };

  const allItems = columnsData.flatMap((col) =>
    col.tasks.map((item) => ({ ...item, groupTitle: col.title, colId: col.id }))
  );

  const filteredItems = allItems.filter(
    (item) =>
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.tag.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.priority.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <section
      ref={sectionRef}
      id="workspace"
      className="relative py-20 md:py-32 px-4 sm:px-6 md:px-12 lg:px-16 max-w-7xl mx-auto z-10"
    >
      {/* Section Heading */}
      <div ref={headingRef} className="text-center max-w-3xl mx-auto mb-12 md:mb-16">
        <h2 className="text-[36px] sm:text-[46px] md:text-[56px] font-semibold text-[#18181B] tracking-tight leading-[1.08]">
          <span>{siteContent.workspace.headingSans}</span>
          <br className="hidden sm:inline" />
          <span>{siteContent.workspace.headingItalicPrefix}</span>
          <span className="font-display-serif text-[#6249FF] font-normal italic">
            {siteContent.workspace.headingItalic}
          </span>
        </h2>
        <p className="mt-4 text-[15px] md:text-[16px] text-[#8B8C96] max-w-xl mx-auto leading-relaxed">
          {siteContent.workspace.supporting}
        </p>
      </div>

      {/* Floating Newzlify Feed Preview Container */}
      <div
        ref={dashboardRef}
        className="w-full rounded-[24px] md:rounded-[36px] bg-white/85 backdrop-blur-2xl border border-white/95 shadow-[0_30px_90px_-25px_rgba(98,73,255,0.12),0_0_0_1px_rgba(255,255,255,0.8)] overflow-hidden transition-all duration-300"
      >
        {/* Top Window Chrome */}
        <div className="h-12 border-b border-gray-100/90 px-5 flex items-center justify-between bg-white/70 backdrop-blur-md">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-[#FF5F56]/80 border border-[#E0443E]/30" />
            <div className="w-3 h-3 rounded-full bg-[#FFBD2E]/80 border border-[#DEA123]/30" />
            <div className="w-3 h-3 rounded-full bg-[#27C93F]/80 border border-[#1AAB29]/30" />
            <span className="ml-3 text-[12px] font-medium text-[#8B8C96] hidden sm:inline">
              Newzlify Portal — Curated Opportunities &amp; Hackathons
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#EEF0FF] text-[#6249FF] border border-violet-200/60">
              {isAuthenticated ? (
                <>
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  <span>Signed in as {user?.fullName}</span>
                </>
              ) : (
                <>
                  <Lock size={11} />
                  <span>Account required for full feed</span>
                </>
              )}
            </span>
          </div>
        </div>

        {/* Preview Content Area */}
        <div className="flex flex-col md:flex-row min-h-[540px]">
          {/* Left Sidebar */}
          <aside className="w-full md:w-56 lg:w-60 border-b md:border-b-0 md:border-r border-gray-100/90 bg-[#F9FAFC]/60 p-4 flex flex-col justify-between shrink-0">
            <div>
              <button
                type="button"
                onClick={handleEnterPortal}
                className="w-full px-3 py-2 rounded-xl bg-white/90 border border-gray-200/60 shadow-xs flex items-center justify-between mb-5 cursor-pointer hover:border-[#6249FF]/40 transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <NewzlifyLogo size={26} showWordmark={false} />
                  <div className="text-left">
                    <p className="text-[12px] font-semibold text-[#18181B] leading-tight">
                      Newzlify Feed
                    </p>
                    <p className="text-[10px] text-[#8B8C96]">
                      {isAuthenticated ? 'Member Access' : 'Preview Mode'}
                    </p>
                  </div>
                </div>
                <MoreHorizontal size={14} className="text-[#8B8C96]" />
              </button>

              <p className="text-[10px] font-bold uppercase tracking-wider text-[#8B8C96] px-3 mb-2">
                Feeds
              </p>
              <nav className="space-y-0.5">
                {siteContent.workspace.sidebarItems.map((item) => (
                  <button
                    key={item.name}
                    type="button"
                    onClick={handleEnterPortal}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13px] font-medium transition-all text-left cursor-pointer ${
                      item.active
                        ? 'bg-[#EDE9FE] text-[#6249FF] font-semibold shadow-xs'
                        : 'text-[#8B8C96] hover:text-[#18181B] hover:bg-white/80'
                    }`}
                  >
                    <Compass size={15} />
                    <span>{item.name}</span>
                  </button>
                ))}
              </nav>

              <p className="text-[10px] font-bold uppercase tracking-wider text-[#8B8C96] px-3 mt-6 mb-2">
                Popular Tracks
              </p>
              <div className="space-y-1">
                <div className="flex items-center justify-between px-3 py-1.5 text-[12px] text-[#18181B] rounded-lg">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-[#6249FF]" />
                    <span>Hackathons</span>
                  </div>
                  <span className="text-[11px] text-[#8B8C96]">Active</span>
                </div>
                <div className="flex items-center justify-between px-3 py-1.5 text-[12px] text-[#18181B] rounded-lg">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-400" />
                    <span>Internships</span>
                  </div>
                  <span className="text-[11px] text-[#8B8C96]">Remote</span>
                </div>
                <div className="flex items-center justify-between px-3 py-1.5 text-[12px] text-[#18181B] rounded-lg">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-amber-400" />
                    <span>Scholarships</span>
                  </div>
                  <span className="text-[11px] text-[#8B8C96]">Merit</span>
                </div>
              </div>
            </div>

            <div className="p-3 rounded-2xl bg-gradient-to-br from-violet-50/80 to-indigo-50/80 border border-violet-100/70 mt-4">
              <div className="flex items-center justify-between text-[11px] font-semibold text-[#6249FF] mb-1">
                <span>Profile Match</span>
                <span>92%</span>
              </div>
              <div className="w-full bg-violet-200/60 rounded-full h-1.5 mb-2 overflow-hidden">
                <div className="bg-[#6249FF] h-1.5 rounded-full w-[92%]" />
              </div>
              <p className="text-[10px] text-[#8B8C96]">
                {isAuthenticated
                  ? 'Live listings unlocked'
                  : 'Sign in to view live listings'}
              </p>
            </div>
          </aside>

          {/* Main Preview Board */}
          <main className="flex-1 p-4 md:p-6 flex flex-col overflow-x-auto">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-5 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <h3 className="text-[18px] font-semibold text-[#18181B]">Opportunity Feed</h3>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-gray-100 text-[#8B8C96]">
                  Preview
                </span>
              </div>

              <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
                <div className="relative">
                  <Search size={13} className="absolute left-2.5 top-2.5 text-[#8B8C96]" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Filter preview..."
                    className="pl-7 pr-3 py-1 text-[12px] rounded-xl bg-gray-100/70 border border-transparent focus:border-[#6249FF]/40 focus:bg-white focus:outline-none w-32 sm:w-40 transition-all"
                  />
                </div>

                <div className="flex items-center bg-gray-100/80 p-1 rounded-xl text-[12px]">
                  <button
                    type="button"
                    onClick={() => setActiveTab('board')}
                    className={`px-3 py-1 rounded-lg font-medium transition-colors cursor-pointer ${
                      activeTab === 'board'
                        ? 'bg-white shadow-xs text-[#18181B]'
                        : 'text-[#8B8C96]'
                    }`}
                  >
                    Columns
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('list')}
                    className={`px-3 py-1 rounded-lg font-medium transition-colors cursor-pointer ${
                      activeTab === 'list'
                        ? 'bg-white shadow-xs text-[#18181B]'
                        : 'text-[#8B8C96]'
                    }`}
                  >
                    List
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleEnterPortal}
                  className="h-8 px-3.5 rounded-xl bg-[#18181B] text-white text-[12px] font-medium flex items-center gap-1.5 hover:bg-[#27272A] transition-colors shrink-0 cursor-pointer"
                >
                  <span>{isAuthenticated ? 'Open Explorer' : 'Sign In'}</span>
                  <ArrowRight size={13} />
                </button>
              </div>
            </div>

            {activeTab === 'board' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
                {columnsData.map((col) => {
                  const itemsInCol = col.tasks.filter(
                    (item) =>
                      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                      item.tag.toLowerCase().includes(searchQuery.toLowerCase())
                  );

                  return (
                    <div
                      key={col.id}
                      className="rounded-2xl bg-[#F9FAFC]/80 border border-gray-200/50 p-3.5 flex flex-col"
                    >
                      <div className="flex items-center justify-between pb-3 mb-2 border-b border-gray-200/40">
                        <div className="flex items-center gap-2">
                          <span
                            className={`w-2.5 h-2.5 rounded-full ${
                              col.id === 'hackathons'
                                ? 'bg-[#6249FF]'
                                : col.id === 'internships'
                                  ? 'bg-emerald-400'
                                  : col.id === 'featured'
                                    ? 'bg-amber-400'
                                    : 'bg-rose-400'
                            }`}
                          />
                          <span className="text-[13px] font-semibold text-[#18181B]">
                            {col.title}
                          </span>
                        </div>
                        <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-white border border-gray-100 text-[#8B8C96]">
                          {itemsInCol.length}
                        </span>
                      </div>

                      <div className="space-y-2.5 flex-1 min-h-[140px]">
                        {itemsInCol.map((item) => (
                          <div
                            key={item.id}
                            onClick={() => setSelectedItem({ ...item, groupTitle: col.title })}
                            className="p-3.5 rounded-xl bg-white border border-gray-200/60 shadow-xs hover:border-[#6249FF]/50 hover:shadow-md transition-all duration-200 cursor-pointer group"
                          >
                            <div className="flex items-center justify-between mb-2">
                              <span
                                className={`px-2 py-0.5 rounded-md text-[10px] font-medium ${item.tagColor}`}
                              >
                                {item.tag}
                              </span>
                              <span className="text-[10px] text-[#8B8C96] group-hover:text-[#6249FF] font-medium">
                                {item.due}
                              </span>
                            </div>

                            <p className="text-[13px] font-medium text-[#18181B] leading-snug mb-3">
                              {item.title}
                            </p>

                            <div className="flex items-center justify-between pt-2 border-t border-gray-100 text-[11px] text-[#8B8C96]">
                              <span className="flex items-center gap-1">
                                <Award size={11} />
                                <span>{item.priority}</span>
                              </span>
                              <div className="w-5 h-5 rounded-full bg-violet-100 border border-violet-200 text-[#6249FF] flex items-center justify-center text-[9px] font-bold">
                                {item.assignee}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="mt-6 rounded-2xl bg-white/90 border border-gray-200/60 overflow-hidden shadow-xs">
                <table className="w-full text-left text-[13px]">
                  <thead className="bg-[#F9FAFC] border-b border-gray-100 text-[#8B8C96] text-[11px] uppercase tracking-wider font-semibold">
                    <tr>
                      <th className="py-3 px-4">Listing</th>
                      <th className="py-3 px-4">Highlight</th>
                      <th className="py-3 px-4">Track</th>
                      <th className="py-3 px-4">Deadline</th>
                      <th className="py-3 px-4">Reward</th>
                      <th className="py-3 px-4 text-right">Org</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {filteredItems.map((item) => (
                      <tr
                        key={item.id}
                        onClick={() => setSelectedItem(item)}
                        className="hover:bg-violet-50/40 cursor-pointer transition-colors"
                      >
                        <td className="py-3.5 px-4 font-medium text-[#18181B]">{item.title}</td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`px-2 py-0.5 rounded-md text-[11px] font-medium ${item.tagColor}`}
                          >
                            {item.tag}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-gray-100 text-[#18181B]">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#6249FF]" />
                            {item.groupTitle}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-[#8B8C96]">{item.due}</td>
                        <td className="py-3.5 px-4 font-medium text-[#18181B]">{item.priority}</td>
                        <td className="py-3.5 px-4 text-right">
                          <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-violet-100 border border-violet-200 text-[#6249FF] text-[10px] font-bold">
                            {item.assignee}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </main>
        </div>
      </div>

      {/* Preview Item Modal */}
      {selectedItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/30 backdrop-blur-sm"
          onClick={() => setSelectedItem(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-gray-100 relative"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 border-b border-gray-100">
              <span
                className={`px-2.5 py-1 rounded-md text-[11px] font-semibold ${selectedItem.tagColor}`}
              >
                {selectedItem.tag}
              </span>
              <button
                type="button"
                onClick={() => setSelectedItem(null)}
                className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 text-[#18181B] flex items-center justify-center transition-colors cursor-pointer"
                aria-label="Close preview"
              >
                <X size={16} />
              </button>
            </div>

            <div className="mt-5 space-y-4">
              <h3 className="text-[20px] font-semibold text-[#18181B] leading-snug">
                {selectedItem.title}
              </h3>

              <div className="grid grid-cols-2 gap-3 p-3.5 rounded-2xl bg-gray-50 text-[12px]">
                <div className="flex items-center gap-2 text-[#8B8C96]">
                  <Clock size={14} />
                  <span>
                    Deadline: <strong className="text-[#18181B]">{selectedItem.due}</strong>
                  </span>
                </div>
                <div className="flex items-center gap-2 text-[#8B8C96]">
                  <Award size={14} />
                  <span>
                    Reward: <strong className="text-[#18181B]">{selectedItem.priority}</strong>
                  </span>
                </div>
              </div>

              <div className="rounded-2xl bg-[#F4F3FF] border border-[#E8E5FF] p-4 flex items-start gap-2.5 text-[12.5px] text-[#4338CA]">
                <Sparkles size={15} className="shrink-0 mt-0.5 text-[#6249FF]" />
                <span>
                  {isAuthenticated
                    ? 'Open the live Newzlify Explore feed to inspect full eligibility, match reasoning, and application links.'
                    : 'Sign in or create a free Newzlify account to unlock live listings, full details, and application links.'}
                </span>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-gray-100 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setSelectedItem(null)}
                className="px-4 py-2 rounded-full border border-gray-200 text-[#18181B] text-[13px] font-medium hover:bg-gray-50 cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={handleEnterPortal}
                className="px-5 py-2 rounded-full bg-[#18181B] text-white text-[13px] font-medium hover:bg-[#27272A] transition-colors inline-flex items-center gap-1.5 cursor-pointer"
              >
                <span>{isAuthenticated ? 'Open Live Feed' : 'Sign In / Sign Up'}</span>
                <ArrowRight size={14} />
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
