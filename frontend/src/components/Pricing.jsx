import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, Sparkles } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { siteContent } from '../data/siteContent';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { useAuth } from '../hooks/useAuth';

gsap.registerPlugin(ScrollTrigger);

export default function Pricing() {
  const [billingCycle, setBillingCycle] = useState('monthly'); // 'monthly' | 'yearly'
  const sectionRef = useRef(null);
  const headingRef = useRef(null);
  const cardsRef = useRef([]);
  const prefersReducedMotion = useReducedMotion();
  const navigate = useNavigate();
  const { isAuthenticated, openAuthModal } = useAuth();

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

  const handlePlanAction = () => {
    if (isAuthenticated) {
      navigate('/explore');
    } else {
      openAuthModal(
        'register',
        'Create a free Newzlify account to access opportunities and hackathons.',
        '/explore'
      );
    }
  };

  return (
    // <section
    //   ref={sectionRef}
    //   id="pricing"
    //   className="relative py-24 md:py-36 px-4 sm:px-6 md:px-12 lg:px-16 max-w-7xl mx-auto z-10"
    // >
    //   {/* Section Heading & Subtitle */}
    //   <div ref={headingRef} className="text-center max-w-2xl mx-auto mb-12 md:mb-16">
    //     <h2 className="text-[36px] sm:text-[46px] md:text-[56px] font-semibold text-[#18181B] tracking-tight leading-[1.08]">
    //       <span>{siteContent.pricing.headingSans}</span>
    //       <span className="font-display-serif text-[#6249FF] font-normal italic">
    //         {siteContent.pricing.headingItalic}
    //       </span>
    //       <br className="hidden sm:inline" />
    //       <span>{siteContent.pricing.headingRest}</span>
    //     </h2>
    //     <p className="mt-4 text-[15px] md:text-[16px] text-[#8B8C96] max-w-md mx-auto leading-relaxed">
    //       {siteContent.pricing.subtitle}
    //     </p>

    //     {/* Monthly / Yearly Billing Toggle */}
    //     <div className="mt-8 inline-flex items-center gap-2 p-1.5 rounded-full bg-white/80 backdrop-blur-md border border-white/90 shadow-sm">
    //       <button
    //         onClick={() => setBillingCycle('monthly')}
    //         className={`px-5 py-2 rounded-full text-[13px] font-medium transition-all ${
    //           billingCycle === 'monthly'
    //             ? 'bg-[#18181B] text-white shadow-xs'
    //             : 'text-[#8B8C96] hover:text-[#18181B]'
    //         }`}
    //       >
    //         Monthly
    //       </button>
    //       <button
    //         onClick={() => setBillingCycle('yearly')}
    //         className={`px-5 py-2 rounded-full text-[13px] font-medium transition-all flex items-center gap-2 ${
    //           billingCycle === 'yearly'
    //             ? 'bg-[#18181B] text-white shadow-xs'
    //             : 'text-[#8B8C96] hover:text-[#18181B]'
    //         }`}
    //       >
    //         <span>Yearly</span>
    //         <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#EDE9FE] text-[#6249FF]">
    //           -20%
    //         </span>
    //       </button>
    //     </div>
    //   </div>

    //   {/* 3 Pricing Cards Grid */}
    //   <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8 items-stretch">
    //     {siteContent.pricing.plans.map((plan, index) => {
    //       const isPopular = plan.popular;
    //       const displayPrice =
    //         billingCycle === 'yearly' ? plan.priceYearly : plan.priceMonthly;

    //       return (
    //         <div
    //           key={plan.id}
    //           ref={(el) => (cardsRef.current[index] = el)}
    //           className={`rounded-[32px] p-8 md:p-10 flex flex-col justify-between transition-all duration-300 relative will-change-transform ${
    //             isPopular
    //               ? 'glass-panel-elevated lg:-translate-y-2.5 shadow-[0_30px_70px_-20px_rgba(98,73,255,0.14)] border-violet-200/80 z-20'
    //               : 'glass-panel hover:-translate-y-1.5 hover:shadow-lg z-10'
    //           }`}
    //         >
    //           {/* Popular Badge */}
    //           {isPopular && (
    //             <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-gradient-to-r from-[#6249FF] to-[#8B5CF6] text-white text-[11px] font-semibold tracking-wide shadow-md flex items-center gap-1.5">
    //               <Sparkles size={12} />
    //               <span>{plan.badge}</span>
    //             </div>
    //           )}

    //           <div>
    //             {/* Plan Name */}
    //             <h3 className="text-[20px] font-semibold text-[#18181B] tracking-tight mb-2">
    //               {plan.name}
    //             </h3>
    //             <p className="text-[13px] text-[#8B8C96] leading-relaxed mb-6">
    //               {plan.description}
    //             </p>

    //             {/* Price Display */}
    //             <div className="flex items-baseline gap-1.5 pb-6 mb-6 border-b border-gray-100">
    //               <span className="text-[44px] md:text-[50px] font-bold text-[#18181B] tracking-tight">
    //                 ${displayPrice}
    //               </span>
    //               <span className="text-[13px] font-normal text-[#8B8C96]">
    //                 {plan.period}
    //               </span>
    //             </div>

    //             {/* Features List */}
    //             <ul className="space-y-3.5 mb-8">
    //               {plan.features.map((feature) => (
    //                 <li key={feature} className="flex items-start gap-3 text-[13px] text-[#18181B]/85">
    //                   <div className="w-4 h-4 rounded-full bg-[#EDE9FE] text-[#6249FF] flex items-center justify-center shrink-0 mt-0.5">
    //                     <Check size={11} strokeWidth={2.5} />
    //                   </div>
    //                   <span>{feature}</span>
    //                 </li>
    //               ))}
    //             </ul>
    //           </div>

    //           {/* Call to action button */}
    //           <button
    //             onClick={() => handlePlanAction(plan.id)}
    //             className={`w-full h-[48px] rounded-full text-[14px] font-medium transition-all duration-200 active:scale-98 ${
    //               isPopular
    //                 ? 'bg-[#18181B] text-white hover:bg-[#27272A] shadow-md hover:shadow-lg'
    //                 : 'bg-white/80 hover:bg-white text-[#18181B] border border-gray-200/80 shadow-xs'
    //             }`}
    //           >
    //             {plan.buttonText}
    //           </button>
    //         </div>
    //       );
    //     })}
    //   </div>
    // </section>
    <></>
  );
}
