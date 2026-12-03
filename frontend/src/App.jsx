import { useRef, useEffect } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Benefits from './components/Benefits';
import Workspace from './components/Workspace';
import Features from './components/Features';
import Adoption from './components/Adoption';
import Pricing from './components/Pricing';
import Testimonials from './components/Testimonials';
import FAQ from './components/FAQ';
import CTA from './components/CTA';
import Footer from './components/Footer';
import Ribbon3D from './components/Ribbon3D';
import Router from './Router';
import AuthModal from './components/auth/AuthModal';
import { useLenis } from './hooks/useLenis';

function LandingPage() {
  const scrollProgressRef = useRef(0);

  // Initialize Lenis smooth scroll synchronized directly with scrollProgressRef & GSAP
  useLenis((progress) => {
    scrollProgressRef.current = progress;
  });

  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY || window.pageYOffset;
      const maxScroll = Math.max(
        document.documentElement.scrollHeight - window.innerHeight,
        1
      );
      scrollProgressRef.current = Math.min(Math.max(scrollY / maxScroll, 0), 1);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="relative min-h-screen bg-[#F6F7FA] text-[#18181B] selection:bg-[#D9C7FA] selection:text-[#6249FF] overflow-x-hidden font-sans-main">
      {/* Central Procedural 3D Ribbon - Fixed WebGL Canvas behind interface */}
      <Ribbon3D scrollProgressRef={scrollProgressRef} />

      {/* Floating Header */}
      <Navbar />

      {/* Main Page Flow */}
      <main className="relative z-10">
        <Hero />
        <Benefits />
        <Workspace />
        <Features />
        <Adoption />
        <Pricing />
        <Testimonials />
        <FAQ />
        <CTA />
      </main>

      {/* Footer */}
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <>
      <Router homeElement={<LandingPage />} />
      <AuthModal />
    </>
  );
}
