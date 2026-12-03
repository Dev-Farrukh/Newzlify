import React, { useEffect, useRef } from 'react';
import { Quote } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { siteContent } from '../data/siteContent';
import { useReducedMotion } from '../hooks/useReducedMotion';

gsap.registerPlugin(ScrollTrigger);

export default function Testimonials() {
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
      id="testimonials"
      className="relative py-24 md:py-36 px-4 sm:px-6 md:px-12 lg:px-16 max-w-7xl mx-auto z-10"
    >
      {/* Section Heading */}
      <div ref={headingRef} className="text-center max-w-2xl mx-auto mb-16 md:mb-20">
        <h2 className="text-[36px] sm:text-[46px] md:text-[56px] font-semibold text-[#18181B] tracking-tight leading-[1.08]">
          <span>{siteContent.testimonials.headingSans}</span>
          <span className="font-display-serif text-[#6249FF] font-normal italic">
            {siteContent.testimonials.headingItalic}
          </span>
        </h2>
        <p className="mt-4 text-[15px] md:text-[16px] text-[#8B8C96] max-w-md mx-auto leading-relaxed">
          {siteContent.testimonials.subtitle}
        </p>
      </div>

      {/* 3-Column Glass Testimonials Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
        {siteContent.testimonials.items.map((item, index) => (
          <div
            key={item.id}
            ref={(el) => (cardsRef.current[index] = el)}
            className="glass-panel rounded-[32px] p-8 md:p-9 flex flex-col justify-between group transition-all duration-300 hover:-translate-y-1.5 hover:shadow-lg will-change-transform"
          >
            <div>
              {/* Quote icon */}
              <div className="w-10 h-10 rounded-2xl bg-[#EDE9FE]/80 flex items-center justify-center text-[#6249FF] mb-6 shadow-xs group-hover:scale-105 transition-transform">
                <Quote size={18} className="rotate-180" />
              </div>

              {/* Quote paragraph */}
              <p className="text-[14px] md:text-[15px] text-[#18181B]/85 leading-relaxed font-normal mb-8">
                “{item.quote}”
              </p>
            </div>

            {/* Author details */}
            <div className="flex items-center gap-3.5 pt-5 border-t border-gray-100/80">
              <div
                className={`w-11 h-11 rounded-full flex items-center justify-center text-[13px] font-bold shadow-xs shrink-0 ${item.avatarColor}`}
              >
                {item.avatarInitial}
              </div>
              <div>
                <h4 className="text-[14px] font-semibold text-[#18181B] tracking-tight">
                  {item.author}
                </h4>
                <p className="text-[12px] text-[#8B8C96]">{item.role}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
