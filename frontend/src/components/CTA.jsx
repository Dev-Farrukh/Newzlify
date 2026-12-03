import React, { useEffect, useRef } from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { siteContent } from '../data/siteContent';
import { useReducedMotion } from '../hooks/useReducedMotion';

gsap.registerPlugin(ScrollTrigger);

export default function CTA() {
  const sectionRef = useRef(null);
  const contentRef = useRef(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        contentRef.current,
        { opacity: 0, y: 40 },
        {
          opacity: 1,
          y: 0,
          duration: 1.0,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 80%',
            toggleActions: 'play none none none',
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  const handleGetStarted = () => {
    const pricing = document.querySelector('#pricing');
    if (pricing) {
      if (window.lenis) {
        window.lenis.scrollTo(pricing, { offset: -60, duration: 1.2 });
      } else {
        pricing.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  const handleExplore = () => {
    const features = document.querySelector('#features');
    if (features) {
      if (window.lenis) {
        window.lenis.scrollTo(features, { offset: -60, duration: 1.2 });
      } else {
        features.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  return (
    <section
      ref={sectionRef}
      id="cta"
      className="relative py-28 md:py-40 px-4 sm:px-6 md:px-12 lg:px-16 max-w-5xl mx-auto z-10 text-center"
    >
      <div ref={contentRef} className="flex flex-col items-center">
        {/* Decorative Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#EDE9FE]/80 border border-violet-200/60 text-[#6249FF] text-[12px] font-semibold mb-6 shadow-xs backdrop-blur-sm">
          <Sparkles size={13} />
          <span>Next-Generation Developer Workspace</span>
        </div>

        {/* Heading */}
        <h2 className="text-[40px] sm:text-[54px] md:text-[68px] font-semibold text-[#18181B] tracking-tight leading-[1.05] max-w-3xl">
          <span>{siteContent.cta.headingSans}</span>
          <br />
          <span>{siteContent.cta.headingItalicPrefix}</span>
          <span className="font-display-serif text-[#6249FF] font-normal italic">
            {siteContent.cta.headingItalic}
          </span>
          <span>{siteContent.cta.headingRest}</span>
        </h2>

        {/* Supporting Copy */}
        <p className="mt-6 text-[16px] md:text-[18px] text-[#8B8C96] max-w-xl leading-relaxed">
          {siteContent.cta.supporting}
        </p>

        {/* Dual Call-to-Action Buttons */}
        <div className="mt-10 flex flex-col sm:flex-row items-center gap-4">
          <button
            onClick={handleGetStarted}
            className="w-full sm:w-auto h-[52px] px-8 rounded-full bg-[#18181B] text-white text-[15px] font-medium hover:bg-[#27272A] active:scale-98 transition-all duration-200 shadow-md hover:shadow-xl flex items-center justify-center gap-2 group"
          >
            <span>{siteContent.cta.primaryButton}</span>
            <ArrowRight
              size={16}
              className="group-hover:translate-x-1 transition-transform"
            />
          </button>

          <button
            onClick={handleExplore}
            className="w-full sm:w-auto h-[52px] px-8 rounded-full bg-white/70 hover:bg-white text-[#18181B] border border-gray-200/90 text-[15px] font-medium active:scale-98 transition-all duration-200 shadow-xs hover:shadow-sm"
          >
            {siteContent.cta.secondaryButton}
          </button>
        </div>
      </div>
    </section>
  );
}
