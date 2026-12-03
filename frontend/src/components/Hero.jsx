import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowDown, ArrowRight, Lock } from 'lucide-react';
import gsap from 'gsap';
import { siteContent } from '../data/siteContent';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { useAuth } from '../hooks/useAuth';

export default function Hero() {
  const containerRef = useRef(null);
  const headlineLine1Ref = useRef(null);
  const headlineLine2Ref = useRef(null);
  const supportingRef = useRef(null);
  const actionsRef = useRef(null);
  const scrollIndicatorRef = useRef(null);
  const prefersReducedMotion = useReducedMotion();
  const navigate = useNavigate();
  const { isAuthenticated, openAuthModal } = useAuth();

  useEffect(() => {
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

      tl.fromTo(
        supportingRef.current,
        { opacity: 0, y: -16 },
        { opacity: 1, y: 0, duration: 1.0, delay: 0.3 }
      );

      tl.fromTo(
        headlineLine1Ref.current,
        { y: '100%', opacity: 0 },
        { y: '0%', opacity: 1, duration: 1.1 },
        '-=0.7'
      );

      tl.fromTo(
        headlineLine2Ref.current,
        { y: '100%', opacity: 0 },
        { y: '0%', opacity: 1, duration: 1.15 },
        '-=0.85'
      );

      tl.fromTo(
        actionsRef.current,
        { opacity: 0, y: 16 },
        { opacity: 1, y: 0, duration: 0.8 },
        '-=0.6'
      );

      tl.fromTo(
        scrollIndicatorRef.current,
        { opacity: 0, y: 12 },
        { opacity: 1, y: 0, duration: 0.8 },
        '-=0.4'
      );
    }, containerRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  const handleScrollDown = () => {
    const nextSection = document.querySelector('#benefits');
    if (!nextSection) return;

    if (window.lenis) {
      window.lenis.scrollTo(nextSection, { offset: -40, duration: 1.2 });
    } else {
      nextSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section
      ref={containerRef}
      id="hero"
      className="relative min-h-screen flex flex-col justify-between pt-36 pb-10 px-6 md:px-12 lg:px-16 max-w-7xl mx-auto z-10 select-none"
    >
      {/* Top right supporting copy */}
      <div className="flex justify-end pt-4 md:pt-12">
        <div ref={supportingRef} className="text-right max-w-xs md:max-w-sm">
          <p className="text-[14px] md:text-[15px] leading-relaxed text-[#8B8C96] font-normal tracking-wide whitespace-pre-line">
            {siteContent.hero.supportingCopy}
          </p>
        </div>
      </div>

      {/* Lower left oversized headline + primary auth-gated CTA */}
      <div className="my-auto md:my-0 pb-8 md:pb-14 pt-8">
        <div className="overflow-hidden py-1">
          <h1
            ref={headlineLine1Ref}
            className="text-[44px] sm:text-[64px] md:text-[84px] lg:text-[106px] font-semibold text-[#18181B] tracking-tight leading-[0.96] will-change-transform"
          >
            {siteContent.hero.headlineSans}
          </h1>
        </div>

        <div className="overflow-hidden py-1.5 -mt-1 md:-mt-3">
          <div
            ref={headlineLine2Ref}
            className="flex items-baseline gap-2 md:gap-4 flex-wrap will-change-transform leading-[0.98]"
          >
            <span className="font-display-serif text-[48px] sm:text-[70px] md:text-[92px] lg:text-[118px] text-[#18181B] tracking-tight">
              {siteContent.hero.headlineItalicDark}
            </span>
            <span className="font-display-serif text-[48px] sm:text-[70px] md:text-[92px] lg:text-[118px] text-[#6249FF] tracking-tight bg-gradient-to-r from-[#6249FF] via-[#7B61FF] to-[#9878FF] bg-clip-text text-transparent">
              {siteContent.hero.headlineItalicViolet}
            </span>
          </div>
        </div>

        <div ref={actionsRef} className="mt-7 flex flex-wrap items-center gap-3">
          {isAuthenticated ? (
            <button
              type="button"
              onClick={() => navigate('/explore')}
              className="h-[48px] px-7 rounded-full bg-[#18181B] hover:bg-[#27272A] text-white text-[14px] font-medium inline-flex items-center gap-2 shadow-md transition-all cursor-pointer"
            >
              <span>Open Explore Feed</span>
              <ArrowRight size={16} />
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() =>
                  openAuthModal(
                    'register',
                    'Create a free Newzlify account to unlock live opportunities & hackathons.',
                    '/explore'
                  )
                }
                className="h-[48px] px-7 rounded-full bg-[#18181B] hover:bg-[#27272A] text-white text-[14px] font-medium inline-flex items-center gap-2 shadow-md transition-all cursor-pointer"
              >
                <span>Create Free Account</span>
                <ArrowRight size={16} />
              </button>
              <button
                type="button"
                onClick={() =>
                  openAuthModal(
                    'login',
                    'Sign in to access the Newzlify opportunities & hackathons portal.',
                    '/explore'
                  )
                }
                className="h-[48px] px-6 rounded-full bg-white/85 hover:bg-white border border-gray-200/90 text-[#18181B] text-[14px] font-medium inline-flex items-center gap-2 shadow-xs transition-all cursor-pointer"
              >
                <Lock size={14} className="text-[#6249FF]" />
                <span>Sign In to Explore</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Bottom center scroll indicator */}
      <div
        ref={scrollIndicatorRef}
        className="flex flex-col items-center justify-center gap-2 cursor-pointer group pb-2"
        onClick={handleScrollDown}
      >
        <span className="text-[11px] font-semibold tracking-[0.24em] text-[#8B8C96] group-hover:text-[#18181B] transition-colors">
          {siteContent.hero.scrollIndicator}
        </span>
        <div className="w-6 h-6 rounded-full flex items-center justify-center text-[#8B8C96] group-hover:text-[#6249FF] transition-all transform group-hover:translate-y-1">
          <ArrowDown size={14} className="animate-bounce" />
        </div>
      </div>
    </section>
  );
}
