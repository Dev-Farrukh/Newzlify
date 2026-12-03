import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { siteContent } from '../data/siteContent';
import { useReducedMotion } from '../hooks/useReducedMotion';

gsap.registerPlugin(ScrollTrigger);

export default function Adoption() {
  const sectionRef = useRef(null);
  const headingRef = useRef(null);
  const stepsRef = useRef([]);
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

      // Staggered steps reveal
      gsap.fromTo(
        stepsRef.current,
        { opacity: 0, y: 40 },
        {
          opacity: 1,
          y: 0,
          duration: 0.8,
          stagger: 0.16,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 75%',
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
      id="adoption"
      className="relative py-24 md:py-36 px-4 sm:px-6 md:px-12 lg:px-16 max-w-7xl mx-auto z-10"
    >
      {/* Section Heading */}
      <div ref={headingRef} className="text-center max-w-2xl mx-auto mb-16 md:mb-24">
        <h2 className="text-[36px] sm:text-[46px] md:text-[56px] font-semibold text-[#18181B] tracking-tight leading-[1.08]">
          <span>{siteContent.adoption.headingSans}</span>
          <span className="font-display-serif text-[#6249FF] font-normal italic">
            {siteContent.adoption.headingItalic}
          </span>
          <br className="hidden sm:inline" />
          <span>{siteContent.adoption.headingRest}</span>
        </h2>
        <p className="mt-4 text-[15px] md:text-[16px] text-[#8B8C96] max-w-lg mx-auto leading-relaxed">
          {siteContent.adoption.subtitle}
        </p>
      </div>

      {/* Horizontal Steps / Timeline Container */}
      <div className="glass-card-subtle rounded-[32px] p-6 md:p-10 border border-white/80">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-6 divide-y md:divide-y-0 lg:divide-x divide-gray-200/50">
          {siteContent.adoption.steps.map((step, index) => (
            <div
              key={step.num}
              ref={(el) => (stepsRef.current[index] = el)}
              className={`flex flex-col justify-between pt-6 md:pt-0 ${
                index > 0 ? 'lg:pl-6' : ''
              } group`}
            >
              <div>
                {/* Step Number */}
                <div className="flex items-center justify-between mb-4">
                  <span className="text-[28px] md:text-[34px] font-light text-[#6249FF] font-display-serif">
                    {step.num}
                  </span>
                  <div className="w-2 h-2 rounded-full bg-[#D9C7FA] group-hover:bg-[#6249FF] group-hover:scale-125 transition-all duration-300" />
                </div>

                {/* Step Title */}
                <h3 className="text-[18px] md:text-[19px] font-semibold text-[#18181B] tracking-tight mb-2.5">
                  {step.title}
                </h3>

                {/* Step Description */}
                <p className="text-[13px] md:text-[14px] text-[#8B8C96] leading-relaxed">
                  {step.description}
                </p>
              </div>

              {/* Step indicator bar */}
              <div className="mt-8 pt-4">
                <div className="h-1 w-full bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#6249FF] to-[#D9C7FA] rounded-full transition-all duration-500"
                    style={{ width: `${(index + 1) * 25}%` }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
