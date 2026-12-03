import React, { useState, useEffect, useRef } from 'react';
import { Plus, Minus } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { siteContent } from '../data/siteContent';
import { useReducedMotion } from '../hooks/useReducedMotion';

gsap.registerPlugin(ScrollTrigger);

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState(0); // First item open by default
  const sectionRef = useRef(null);
  const headingRef = useRef(null);
  const itemsRef = useRef([]);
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

      // Accordion items reveal
      gsap.fromTo(
        itemsRef.current,
        { opacity: 0, y: 30 },
        {
          opacity: 1,
          y: 0,
          duration: 0.8,
          stagger: 0.12,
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

  const toggleItem = (index) => {
    setOpenIndex(openIndex === index ? -1 : index);
  };

  return (
    <section
      ref={sectionRef}
      id="faq"
      className="relative py-24 md:py-36 px-4 sm:px-6 md:px-12 lg:px-16 max-w-5xl mx-auto z-10"
    >
      {/* Section Heading */}
      <div ref={headingRef} className="text-center max-w-2xl mx-auto mb-16 md:mb-20">
        <h2 className="text-[36px] sm:text-[46px] md:text-[56px] font-semibold text-[#18181B] tracking-tight leading-[1.08]">
          <span>{siteContent.faq.headingSans}</span>
          <br className="hidden sm:inline" />
          <span className="font-display-serif text-[#6249FF] font-normal italic">
            {siteContent.faq.headingItalic}
          </span>
          <span>{siteContent.faq.headingRest}</span>
        </h2>
        <p className="mt-4 text-[15px] md:text-[16px] text-[#8B8C96] max-w-md mx-auto leading-relaxed">
          {siteContent.faq.subtitle}
        </p>
      </div>

      {/* Accordion Container */}
      <div className="glass-panel rounded-[32px] p-6 md:p-10 divide-y divide-gray-200/50 shadow-sm">
        {siteContent.faq.items.map((item, index) => {
          const isOpen = openIndex === index;

          return (
            <div
              key={item.question}
              ref={(el) => (itemsRef.current[index] = el)}
              className="py-5 first:pt-2 last:pb-2 transition-colors"
            >
              <button
                onClick={() => toggleItem(index)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    toggleItem(index);
                  }
                }}
                className="w-full flex items-center justify-between text-left gap-4 group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#6249FF] rounded-lg py-1"
                aria-expanded={isOpen}
              >
                <span className="text-[17px] md:text-[19px] font-semibold text-[#18181B] group-hover:text-[#6249FF] transition-colors tracking-tight">
                  {item.question}
                </span>

                <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition-all duration-300 ${
                    isOpen
                      ? 'bg-[#18181B] text-white rotate-180'
                      : 'bg-[#EDE9FE] text-[#6249FF] group-hover:bg-[#E5DEFF]'
                  }`}
                >
                  {isOpen ? <Minus size={16} /> : <Plus size={16} />}
                </div>
              </button>

              {/* Collapsible Answer */}
              <div
                className={`grid transition-all duration-300 ease-in-out ${
                  isOpen ? 'grid-rows-[1fr] opacity-100 mt-3' : 'grid-rows-[0fr] opacity-0 mt-0'
                }`}
              >
                <div className="overflow-hidden">
                  <p className="text-[14px] md:text-[15px] text-[#8B8C96] leading-relaxed max-w-3xl pr-6 pb-2">
                    {item.answer}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
