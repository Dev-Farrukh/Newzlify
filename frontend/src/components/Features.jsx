import React, { useEffect, useRef } from 'react';
import {
  Sparkles,
  TrendingUp,
  MessageSquare,
  GitBranch,
  Zap,
  Activity,
  CheckCircle2,
  ArrowUpRight,
} from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { siteContent } from '../data/siteContent';
import { useReducedMotion } from '../hooks/useReducedMotion';

gsap.registerPlugin(ScrollTrigger);

export default function Features() {
  const sectionRef = useRef(null);
  const headingRef = useRef(null);
  const cardsRef = useRef([]);
  const prefersReducedMotion = useReducedMotion();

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

      // Staggered cards reveal
      gsap.fromTo(
        cardsRef.current,
        { opacity: 0, y: 45 },
        {
          opacity: 1,
          y: 0,
          duration: 0.8,
          stagger: 0.14,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 70%',
            toggleActions: 'play none none none',
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  return (
    <section
      ref={sectionRef}
      id="features"
      className="relative py-24 md:py-36 px-4 sm:px-6 md:px-12 lg:px-16 max-w-7xl mx-auto z-10"
    >
      {/* Section Heading */}
      <div ref={headingRef} className="text-center max-w-2xl mx-auto mb-16 md:mb-20">
        <h2 className="text-[36px] sm:text-[46px] md:text-[56px] font-semibold text-[#18181B] tracking-tight leading-[1.08]">
          <span>{siteContent.features.headingSans}</span>
          <span className="font-display-serif text-[#6249FF] font-normal italic">
            {siteContent.features.headingItalic}
          </span>
          <br className="hidden sm:inline" />
          <span>{siteContent.features.headingRest}</span>
        </h2>
      </div>

      {/* Asymmetric Showcase Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
        {/* Left: Large Feature Card (5 or 6 cols) */}
        <div
          ref={(el) => (cardsRef.current[0] = el)}
          className="lg:col-span-6 gradient-card-pink-lavender rounded-[32px] p-8 md:p-10 flex flex-col justify-between group transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_25px_50px_-15px_rgba(217,199,250,0.4)] shadow-sm relative overflow-hidden"
        >
          {/* Subtle sheen highlight */}
          <div className="absolute top-0 right-0 w-80 h-80 bg-white/20 rounded-full blur-3xl pointer-events-none" />

          {/* Top Window Chrome */}
          <div>
            <div className="flex items-center justify-between pb-6 border-b border-white/50">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-white/80" />
                <div className="w-2.5 h-2.5 rounded-full bg-white/60" />
                <div className="w-2.5 h-2.5 rounded-full bg-white/40" />
                <span className="ml-2 text-[11px] font-medium text-[#18181B]/60">
                  {siteContent.features.featured.badge}
                </span>
              </div>
              <span className="px-3 py-1 rounded-full text-[11px] font-medium bg-white/70 text-[#6249FF] shadow-xs">
                Active Engine
              </span>
            </div>

            {/* Dashboard Micro-Visual inside Large Card */}
            <div className="mt-8 p-5 rounded-2xl bg-white/75 backdrop-blur-md border border-white/80 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sparkles size={16} className="text-[#6249FF]" />
                  <span className="text-[13px] font-semibold text-[#18181B]">
                    Context-Aware Task Routing
                  </span>
                </div>
                <span className="text-[11px] text-emerald-600 font-semibold bg-emerald-50 px-2 py-0.5 rounded-full">
                  Automated
                </span>
              </div>

              {/* Progress bars & micro graph */}
              <div className="space-y-2">
                <div className="flex justify-between text-[11px] text-[#8B8C96]">
                  <span>PR Build Validation</span>
                  <span className="font-semibold text-[#18181B]">100% Passed</span>
                </div>
                <div className="w-full bg-purple-100/70 h-2 rounded-full overflow-hidden">
                  <div className="bg-gradient-to-r from-[#6249FF] to-[#D9C7FA] h-full rounded-full w-full" />
                </div>
              </div>

              {/* Connected node visual */}
              <div className="grid grid-cols-3 gap-2 pt-2">
                <div className="p-2.5 rounded-xl bg-purple-50/70 border border-purple-100/80 text-center">
                  <p className="text-[10px] text-[#8B8C96]">Latency</p>
                  <p className="text-[13px] font-bold text-[#6249FF]">12ms</p>
                </div>
                <div className="p-2.5 rounded-xl bg-purple-50/70 border border-purple-100/80 text-center">
                  <p className="text-[10px] text-[#8B8C96]">Velocity</p>
                  <p className="text-[13px] font-bold text-[#6249FF]">+38%</p>
                </div>
                <div className="p-2.5 rounded-xl bg-purple-50/70 border border-purple-100/80 text-center">
                  <p className="text-[10px] text-[#8B8C96]">Accuracy</p>
                  <p className="text-[13px] font-bold text-[#6249FF]">99.8%</p>
                </div>
              </div>
            </div>
          </div>

          {/* Card Bottom Description */}
          <div className="mt-8 pt-4">
            <h3 className="text-[24px] md:text-[28px] font-semibold text-[#18181B] tracking-tight mb-2">
              {siteContent.features.featured.title}
            </h3>
            <p className="text-[15px] text-[#18181B]/75 leading-relaxed">
              {siteContent.features.featured.description}
            </p>
          </div>
        </div>

        {/* Right: 4 Smaller Feature Cards (2x2 grid) */}
        <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-6 lg:gap-6">
          {siteContent.features.grid.map((feature, idx) => (
            <div
              key={feature.id}
              ref={(el) => (cardsRef.current[idx + 1] = el)}
              className={`${feature.gradient} rounded-[28px] p-6 flex flex-col justify-between group transition-all duration-300 hover:-translate-y-1.5 hover:shadow-lg shadow-xs relative overflow-hidden`}
            >
              {/* Chrome bar */}
              <div>
                <div className="flex items-center justify-between pb-4 border-b border-white/50 mb-5">
                  <div className="flex items-center gap-1.5">
                    <div className="w-2 h-2 rounded-full bg-white/90" />
                    <div className="w-2 h-2 rounded-full bg-white/60" />
                  </div>
                  <span className="text-[11px] font-semibold text-[#18181B]/70 uppercase tracking-wider">
                    {feature.id}
                  </span>
                </div>

                {/* Micro-visual for small cards */}
                <div className="p-3.5 rounded-xl bg-white/75 backdrop-blur-sm border border-white/80 shadow-xs mb-4">
                  <div className="flex items-baseline justify-between mb-1">
                    <span className="text-[20px] font-bold text-[#18181B] tracking-tight">
                      {feature.stat}
                    </span>
                    {idx === 0 && <TrendingUp size={16} className="text-sky-600" />}
                    {idx === 1 && <MessageSquare size={16} className="text-pink-600" />}
                    {idx === 2 && <GitBranch size={16} className="text-indigo-600" />}
                    {idx === 3 && <Zap size={16} className="text-purple-600" />}
                  </div>
                  <p className="text-[11px] text-[#8B8C96]">{feature.statLabel}</p>
                </div>
              </div>

              {/* Title & Description */}
              <div>
                <h4 className="text-[17px] font-semibold text-[#18181B] tracking-tight mb-1.5 flex items-center justify-between">
                  <span>{feature.title}</span>
                  <ArrowUpRight
                    size={16}
                    className="text-[#8B8C96] group-hover:text-[#18181B] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all"
                  />
                </h4>
                <p className="text-[13px] text-[#18181B]/70 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
