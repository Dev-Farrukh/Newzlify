import React, { useState, useEffect, useRef } from 'react';
import {
  KanbanSquare,
  LayoutGrid,
  GitMerge,
  Rocket,
  BarChart3,
  Settings,
  Plus,
  Search,
  Filter,
  CheckCircle,
  Clock,
  Tag,
  MoreHorizontal,
  ChevronRight,
  Layers,
  Sparkles,
  X,
  User,
  Calendar,
  AlertCircle,
} from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { siteContent } from '../data/siteContent';
import { useReducedMotion } from '../hooks/useReducedMotion';

gsap.registerPlugin(ScrollTrigger);

export default function Workspace() {
  const sectionRef = useRef(null);
  const dashboardRef = useRef(null);
  const headingRef = useRef(null);
  const prefersReducedMotion = useReducedMotion();

  const [activeTab, setActiveTab] = useState('kanban'); // 'kanban' | 'list'
  const [selectedTask, setSelectedTask] = useState(null);
  const [columnsData, setColumnsData] = useState(siteContent.workspace.columns);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      // Heading reveal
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

      // Subtle parallax on the dashboard panel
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

  // Handle adding a new quick task
  const handleAddNewTask = (columnId = 'backlog') => {
    const newTask = {
      id: `t-${Date.now()}`,
      title: 'Automated telemetry ingest pipeline',
      tag: 'Infrastructure',
      tagColor: 'bg-emerald-100 text-emerald-700',
      due: 'Tomorrow',
      assignee: 'SL',
      priority: 'Medium',
    };

    setColumnsData((prev) =>
      prev.map((col) => {
        if (col.id === columnId) {
          return { ...col, tasks: [newTask, ...col.tasks] };
        }
        return col;
      })
    );
  };

  // Move selected task to another column
  const handleMoveTask = (taskId, targetColId) => {
    let movingTask = null;
    const newColumns = columnsData.map((col) => {
      const remainingTasks = col.tasks.filter((t) => {
        if (t.id === taskId) {
          movingTask = t;
          return false;
        }
        return true;
      });
      return { ...col, tasks: remainingTasks };
    });

    if (movingTask) {
      const updated = newColumns.map((col) => {
        if (col.id === targetColId) {
          return { ...col, tasks: [...col.tasks, movingTask] };
        }
        return col;
      });
      setColumnsData(updated);
      setSelectedTask((prev) => (prev ? { ...prev, colId: targetColId } : null));
    }
  };

  // Flattened tasks for List view
  const allTasks = columnsData.flatMap((col) =>
    col.tasks.map((task) => ({ ...task, status: col.title, colId: col.id }))
  );

  const filteredTasks = allTasks.filter((t) =>
    t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.tag.toLowerCase().includes(searchQuery.toLowerCase())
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

      {/* Floating Realistic SaaS Dashboard Container */}
      <div
        ref={dashboardRef}
        className="w-full rounded-[24px] md:rounded-[36px] bg-white/85 backdrop-blur-2xl border border-white/95 shadow-[0_30px_90px_-25px_rgba(98,73,255,0.12),0_0_0_1px_rgba(255,255,255,0.8)] overflow-hidden transition-all duration-300"
      >
        {/* Dashboard Top Application Window Bar */}
        <div className="h-12 border-b border-gray-100/90 px-5 flex items-center justify-between bg-white/70 backdrop-blur-md">
          {/* Traffic lights */}
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-[#FF5F56]/80 border border-[#E0443E]/30" />
            <div className="w-3 h-3 rounded-full bg-[#FFBD2E]/80 border border-[#DEA123]/30" />
            <div className="w-3 h-3 rounded-full bg-[#27C93F]/80 border border-[#1AAB29]/30" />
            <span className="ml-3 text-[12px] font-medium text-[#8B8C96] hidden sm:inline">
              AniWall Workspace — Production Sprint 42
            </span>
          </div>

          {/* Quick stats badge */}
          <div className="flex items-center gap-3">
            <span className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200/60">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Real-time Sync Active
            </span>
            <div className="flex -space-x-1.5">
              <div className="w-6 h-6 rounded-full bg-violet-200 border-2 border-white flex items-center justify-center text-[10px] font-bold text-violet-700">
                SL
              </div>
              <div className="w-6 h-6 rounded-full bg-sky-200 border-2 border-white flex items-center justify-center text-[10px] font-bold text-sky-700">
                MV
              </div>
              <div className="w-6 h-6 rounded-full bg-pink-200 border-2 border-white flex items-center justify-center text-[10px] font-bold text-pink-700">
                ER
              </div>
            </div>
          </div>
        </div>

        {/* Dashboard Content Area */}
        <div className="flex flex-col md:flex-row min-h-[580px]">
          {/* Left Sidebar */}
          <aside className="w-full md:w-56 lg:w-60 border-b md:border-b-0 md:border-r border-gray-100/90 bg-[#F9FAFC]/60 p-4 flex flex-col justify-between shrink-0">
            <div>
              {/* Workspace Switcher */}
              <div className="px-3 py-2 rounded-xl bg-white/90 border border-gray-200/60 shadow-xs flex items-center justify-between mb-5 cursor-pointer hover:border-[#6249FF]/40 transition-colors">
                <div className="flex items-center gap-2.5">
                  <div className="w-6 h-6 rounded-lg bg-gradient-to-tr from-[#6249FF] to-[#D9C7FA] flex items-center justify-center text-white text-[11px] font-bold">
                    A
                  </div>
                  <div className="text-left">
                    <p className="text-[12px] font-semibold text-[#18181B] leading-tight">Acme Core</p>
                    <p className="text-[10px] text-[#8B8C96]">Team Space</p>
                  </div>
                </div>
                <MoreHorizontal size={14} className="text-[#8B8C96]" />
              </div>

              {/* Navigation links */}
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#8B8C96] px-3 mb-2">
                Views
              </p>
              <nav className="space-y-0.5">
                {siteContent.workspace.sidebarItems.map((item) => (
                  <button
                    key={item.name}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13px] font-medium transition-all text-left ${
                      item.active
                        ? 'bg-[#EDE9FE] text-[#6249FF] font-semibold shadow-xs'
                        : 'text-[#8B8C96] hover:text-[#18181B] hover:bg-white/80'
                    }`}
                  >
                    <LayoutGrid size={15} />
                    <span>{item.name}</span>
                  </button>
                ))}
              </nav>

              {/* Projects List */}
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#8B8C96] px-3 mt-6 mb-2">
                Active Streams
              </p>
              <div className="space-y-1">
                <div className="flex items-center justify-between px-3 py-1.5 text-[12px] text-[#18181B] rounded-lg hover:bg-white/60 cursor-pointer">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-[#6249FF]" />
                    <span>Engine v2.4</span>
                  </div>
                  <span className="text-[11px] text-[#8B8C96]">84%</span>
                </div>
                <div className="flex items-center justify-between px-3 py-1.5 text-[12px] text-[#18181B] rounded-lg hover:bg-white/60 cursor-pointer">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-[#A9DFF0]" />
                    <span>WebGL Pipeline</span>
                  </div>
                  <span className="text-[11px] text-[#8B8C96]">92%</span>
                </div>
                <div className="flex items-center justify-between px-3 py-1.5 text-[12px] text-[#18181B] rounded-lg hover:bg-white/60 cursor-pointer">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-[#D9C7FA]" />
                    <span>Design System</span>
                  </div>
                  <span className="text-[11px] text-[#8B8C96]">67%</span>
                </div>
              </div>
            </div>

            {/* Sidebar bottom plan status */}
            <div className="p-3 rounded-2xl bg-gradient-to-br from-violet-50/80 to-indigo-50/80 border border-violet-100/70 mt-4">
              <div className="flex items-center justify-between text-[11px] font-semibold text-[#6249FF] mb-1">
                <span>Team Storage</span>
                <span>48%</span>
              </div>
              <div className="w-full bg-violet-200/60 rounded-full h-1.5 mb-2 overflow-hidden">
                <div className="bg-[#6249FF] h-1.5 rounded-full w-[48%]" />
              </div>
              <p className="text-[10px] text-[#8B8C96]">48.2 GB of 100 GB used</p>
            </div>
          </aside>

          {/* Main Board View */}
          <main className="flex-1 p-4 md:p-6 flex flex-col overflow-x-auto">
            {/* Board Header Bar */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-5 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <h3 className="text-[18px] font-semibold text-[#18181B]">Sprint Board</h3>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-gray-100 text-[#8B8C96]">
                  {allTasks.length} Tasks
                </span>
              </div>

              {/* View options & action */}
              <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
                {/* Search */}
                <div className="relative">
                  <Search size={13} className="absolute left-2.5 top-2.5 text-[#8B8C96]" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Filter tasks..."
                    className="pl-7 pr-3 py-1 text-[12px] rounded-xl bg-gray-100/70 border border-transparent focus:border-[#6249FF]/40 focus:bg-white focus:outline-none w-32 sm:w-40 transition-all"
                  />
                </div>

                <div className="flex items-center bg-gray-100/80 p-1 rounded-xl text-[12px]">
                  <button
                    onClick={() => setActiveTab('kanban')}
                    className={`px-3 py-1 rounded-lg font-medium transition-colors ${
                      activeTab === 'kanban' ? 'bg-white shadow-xs text-[#18181B]' : 'text-[#8B8C96]'
                    }`}
                  >
                    Kanban
                  </button>
                  <button
                    onClick={() => setActiveTab('list')}
                    className={`px-3 py-1 rounded-lg font-medium transition-colors ${
                      activeTab === 'list' ? 'bg-white shadow-xs text-[#18181B]' : 'text-[#8B8C96]'
                    }`}
                  >
                    List
                  </button>
                </div>

                <button
                  onClick={() => handleAddNewTask('backlog')}
                  className="h-8 px-3 rounded-xl bg-[#18181B] text-white text-[12px] font-medium flex items-center gap-1.5 hover:bg-[#27272A] transition-colors shrink-0"
                >
                  <Plus size={14} />
                  <span>Add Task</span>
                </button>
              </div>
            </div>

            {/* View Mode 1: Kanban Board */}
            {activeTab === 'kanban' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
                {columnsData.map((col) => {
                  const tasksInCol = col.tasks.filter((t) =>
                    t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                    t.tag.toLowerCase().includes(searchQuery.toLowerCase())
                  );

                  return (
                    <div
                      key={col.id}
                      className="rounded-2xl bg-[#F9FAFC]/80 border border-gray-200/50 p-3.5 flex flex-col"
                    >
                      {/* Column Title */}
                      <div className="flex items-center justify-between pb-3 mb-2 border-b border-gray-200/40">
                        <div className="flex items-center gap-2">
                          <span
                            className={`w-2.5 h-2.5 rounded-full ${
                              col.id === 'backlog'
                                ? 'bg-sky-400'
                                : col.id === 'in-progress'
                                ? 'bg-[#6249FF]'
                                : col.id === 'review'
                                ? 'bg-amber-400'
                                : 'bg-emerald-400'
                            }`}
                          />
                          <span className="text-[13px] font-semibold text-[#18181B]">
                            {col.title}
                          </span>
                        </div>
                        <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-white border border-gray-100 text-[#8B8C96]">
                          {tasksInCol.length}
                        </span>
                      </div>

                      {/* Task Cards */}
                      <div className="space-y-2.5 flex-1 min-h-[140px]">
                        {tasksInCol.map((task) => (
                          <div
                            key={task.id}
                            onClick={() => setSelectedTask({ ...task, colId: col.id })}
                            className="p-3.5 rounded-xl bg-white border border-gray-200/60 shadow-xs hover:border-[#6249FF]/50 hover:shadow-md transition-all duration-200 cursor-pointer group"
                          >
                            {/* Tag & Priority */}
                            <div className="flex items-center justify-between mb-2">
                              <span
                                className={`px-2 py-0.5 rounded-md text-[10px] font-medium ${task.tagColor}`}
                              >
                                {task.tag}
                              </span>
                              <span className="text-[10px] text-[#8B8C96] group-hover:text-[#6249FF] font-medium">
                                {task.due}
                              </span>
                            </div>

                            {/* Title */}
                            <p className="text-[13px] font-medium text-[#18181B] leading-snug mb-3">
                              {task.title}
                            </p>

                            {/* Card Footer: Assignee & Indicator */}
                            <div className="flex items-center justify-between pt-2 border-t border-gray-100 text-[11px] text-[#8B8C96]">
                              <span className="flex items-center gap-1">
                                <Clock size={11} />
                                <span>{task.priority}</span>
                              </span>
                              <div className="w-5 h-5 rounded-full bg-violet-100 border border-violet-200 text-[#6249FF] flex items-center justify-center text-[9px] font-bold">
                                {task.assignee}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Add task quick button at column bottom */}
                      <button
                        onClick={() => handleAddNewTask(col.id)}
                        className="w-full mt-3 py-2 rounded-xl text-[12px] font-medium text-[#8B8C96] hover:text-[#18181B] hover:bg-white/80 transition-colors flex items-center justify-center gap-1 border border-dashed border-gray-200"
                      >
                        <Plus size={13} />
                        <span>New item</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            ) : (
              /* View Mode 2: List View */
              <div className="mt-6 rounded-2xl bg-white/90 border border-gray-200/60 overflow-hidden shadow-xs">
                <table className="w-full text-left text-[13px]">
                  <thead className="bg-[#F9FAFC] border-b border-gray-100 text-[#8B8C96] text-[11px] uppercase tracking-wider font-semibold">
                    <tr>
                      <th className="py-3 px-4">Task Name</th>
                      <th className="py-3 px-4">Tag</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4">Due Date</th>
                      <th className="py-3 px-4">Priority</th>
                      <th className="py-3 px-4 text-right">Assignee</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {filteredTasks.map((task) => (
                      <tr
                        key={task.id}
                        onClick={() => setSelectedTask(task)}
                        className="hover:bg-violet-50/40 cursor-pointer transition-colors"
                      >
                        <td className="py-3.5 px-4 font-medium text-[#18181B]">
                          {task.title}
                        </td>
                        <td className="py-3.5 px-4">
                          <span className={`px-2 py-0.5 rounded-md text-[11px] font-medium ${task.tagColor}`}>
                            {task.tag}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-gray-100 text-[#18181B]">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#6249FF]" />
                            {task.status}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-[#8B8C96]">{task.due}</td>
                        <td className="py-3.5 px-4 font-medium text-[#18181B]">{task.priority}</td>
                        <td className="py-3.5 px-4 text-right">
                          <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-violet-100 border border-violet-200 text-[#6249FF] text-[10px] font-bold">
                            {task.assignee}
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

      {/* Interactive Task Detail Modal */}
      {selectedTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/30 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-gray-100 relative">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-4 border-b border-gray-100">
              <span className={`px-2.5 py-1 rounded-md text-[11px] font-semibold ${selectedTask.tagColor}`}>
                {selectedTask.tag}
              </span>
              <button
                onClick={() => setSelectedTask(null)}
                className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 text-[#18181B] flex items-center justify-center transition-colors"
              >
                <X size={16} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="mt-5 space-y-4">
              <h3 className="text-[20px] font-semibold text-[#18181B] leading-snug">
                {selectedTask.title}
              </h3>

              <div className="grid grid-cols-2 gap-3 p-3.5 rounded-2xl bg-gray-50 text-[12px]">
                <div className="flex items-center gap-2 text-[#8B8C96]">
                  <Clock size={14} />
                  <span>Due: <strong className="text-[#18181B]">{selectedTask.due}</strong></span>
                </div>
                <div className="flex items-center gap-2 text-[#8B8C96]">
                  <AlertCircle size={14} />
                  <span>Priority: <strong className="text-[#18181B]">{selectedTask.priority}</strong></span>
                </div>
                <div className="flex items-center gap-2 text-[#8B8C96]">
                  <User size={14} />
                  <span>Assignee: <strong className="text-[#18181B]">{selectedTask.assignee}</strong></span>
                </div>
                <div className="flex items-center gap-2 text-[#8B8C96]">
                  <CheckCircle size={14} className="text-emerald-500" />
                  <span>Telemetry: <strong className="text-emerald-600">Active</strong></span>
                </div>
              </div>

              {/* Status column switcher */}
              <div>
                <p className="text-[12px] font-semibold text-[#8B8C96] mb-2 uppercase tracking-wider">
                  Update Sprint Column
                </p>
                <div className="grid grid-cols-4 gap-2">
                  {columnsData.map((col) => (
                    <button
                      key={col.id}
                      onClick={() => handleMoveTask(selectedTask.id, col.id)}
                      className={`py-1.5 px-2 rounded-xl text-[11px] font-medium transition-all ${
                        selectedTask.colId === col.id
                          ? 'bg-[#6249FF] text-white shadow-xs'
                          : 'bg-gray-100 text-[#18181B] hover:bg-gray-200'
                      }`}
                    >
                      {col.title}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="mt-6 pt-4 border-t border-gray-100 flex justify-end">
              <button
                onClick={() => setSelectedTask(null)}
                className="px-5 py-2 rounded-full bg-[#18181B] text-white text-[13px] font-medium hover:bg-[#27272A] transition-colors"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

