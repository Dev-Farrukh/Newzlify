import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Lock, Sparkles } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { siteContent } from '../data/siteContent';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { useAuth } from '../hooks/useAuth';

gsap.registerPlugin(ScrollTrigger);

export default function CTA() {
  const sectionRef = useRef(null);
  const contentRef = useRef(null);
  const prefersReducedMotion = useReducedMotion();
  const navigate = useNavigate();
  const { isAuthenticated, openAuthModal } = useAuth();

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

  const handlePrimary = () => {
    if (isAuthenticated) {
      navigate('/explore');
    } else {
      openAuthModal(
        'register',
        'Create your free Newzlify account to unlock live opportunities & hackathons.',
        '/explore'
      );
    }
  };

  const handleSecondary = () => {
    if (isAuthenticated) {
      navigate('/explore');
    } else {
      openAuthModal(
        'login',
        'Sign in to access the Newzlify opportunities & hackathons portal.',
        '/explore'
      );
    }
  };

  return (
    <section
      ref={sectionRef}
      id="cta"
      className="relative py-28 md:py-40 px-4 sm:px-6 md:px-12 lg:px-16 max-w-5xl mx-auto z-10 text-center"
    >
      <div ref={contentRef} className="flex flex-col items-center">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#EDE9FE]/80 border border-violet-200/60 text-[#6249FF] text-[12px] font-semibold mb-6 shadow-xs backdrop-blur-sm">
          <Sparkles size={13} />
          <span>Curated Hackathons &amp; Career Opportunities</span>
        </div>

        <h2 className="text-[40px] sm:text-[54px] md:text-[68px] font-semibold text-[#18181B] tracking-tight leading-[1.05] max-w-3xl">
          <span>{siteContent.cta.headingSans}</span>
          <br />
          <span>{siteContent.cta.headingItalicPrefix}</span>
          <span className="font-display-serif text-[#6249FF] font-normal italic">
            {siteContent.cta.headingItalic}
          </span>
          <span>{siteContent.cta.headingRest}</span>
        </h2>

        <p className="mt-6 text-[16px] md:text-[18px] text-[#8B8C96] max-w-xl leading-relaxed">
          {siteContent.cta.supporting}
        </p>

        <div className="mt-10 flex flex-col sm:flex-row items-center gap-4">
          <button
            type="button"
            onClick={handlePrimary}
            className="w-full sm:w-auto h-[52px] px-8 rounded-full bg-[#18181B] text-white text-[15px] font-medium hover:bg-[#27272A] active:scale-98 transition-all duration-200 shadow-md hover:shadow-xl flex items-center justify-center gap-2 group cursor-pointer"
          >
            <span>{isAuthenticated ? 'Open Explore Feed' : siteContent.cta.primaryButton}</span>
            <ArrowRight
              size={16}
              className="group-hover:translate-x-1 transition-transform"
            />
          </button>

          {!isAuthenticated && (
            <button
              type="button"
              onClick={handleSecondary}
              className="w-full sm:w-auto h-[52px] px-8 rounded-full bg-white/75 hover:bg-white text-[#18181B] border border-gray-200/90 text-[15px] font-medium active:scale-98 transition-all duration-200 shadow-xs hover:shadow-sm inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Lock size={14} className="text-[#6249FF]" />
              <span>{siteContent.cta.secondaryButton}</span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
