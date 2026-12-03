import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X, ArrowUpRight, LogOut, ShieldOff } from 'lucide-react';
import { siteContent } from '../data/siteContent';
import { useAuth } from '../hooks/useAuth';
import UserMenu from './auth/UserMenu';

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, isAuthenticated, openAuthModal, logout, logoutAll } = useAuth();

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleNavClick = (e, href) => {
    e.preventDefault();
    setMobileMenuOpen(false);

    const target = document.querySelector(href);
    if (!target) return;

    if (window.lenis) {
      window.lenis.scrollTo(target, { offset: -100, duration: 1.2 });
    } else {
      const top = target.getBoundingClientRect().top + window.pageYOffset - 100;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  };

  return (
    <header className="fixed top-5 md:top-8 left-0 right-0 z-50 px-4 md:px-8 max-w-7xl mx-auto transition-all duration-300">
      <nav
        className={`w-full h-[70px] md:h-[76px] rounded-[24px] px-6 md:px-8 flex items-center justify-between transition-all duration-300 ${
          scrolled
            ? 'bg-white/80 backdrop-blur-xl border border-white/90 shadow-[0_12px_36px_-12px_rgba(0,0,0,0.08)]'
            : 'bg-white/60 backdrop-blur-lg border border-white/70 shadow-[0_8px_24px_-8px_rgba(0,0,0,0.04)]'
        }`}
        aria-label="Main Navigation"
      >
        {/* Brand Logo */}
        <a
          href="#"
          onClick={(e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="flex items-center gap-2.5 group"
        >
          {/* Abstract geometric logo */}
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#6249FF] via-[#8B5CF6] to-[#A9DFF0] p-[2px] shadow-sm transition-transform duration-300 group-hover:scale-105">
            <div className="w-full h-full bg-white rounded-[10px] flex items-center justify-center">
              <div className="w-3.5 h-3.5 rounded-full bg-gradient-to-br from-[#6249FF] to-[#D9C7FA]" />
            </div>
          </div>
          <span className="font-semibold text-[19px] tracking-tight text-[#18181B]">
            {siteContent.brand.name}
          </span>
        </a>

        {/* Desktop Navigation Links */}
        <div className="hidden md:flex items-center gap-8 lg:gap-10">
          {siteContent.navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              onClick={(e) => handleNavClick(e, link.href)}
              className="text-[14px] font-medium text-[#18181B]/75 hover:text-[#18181B] transition-colors relative py-1 after:absolute after:bottom-0 after:left-0 after:w-0 after:h-[1.5px] after:bg-[#6249FF] hover:after:w-full after:transition-all after:duration-300"
            >
              {link.label}
            </a>
          ))}
          <Link
            to="/explore"
            className="text-[14px] font-medium text-[#6249FF] hover:text-[#4F39E8] transition-colors relative py-1"
          >
            Explore
          </Link>
        </div>

        {/* Right Auth & Profile Controls */}
        <div className="hidden md:flex items-center gap-3">
          <UserMenu />
        </div>

        {/* Mobile Menu Toggle */}
        <div className="flex md:hidden items-center">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 text-[#18181B] hover:text-[#6249FF] transition-colors focus:outline-none"
            aria-label="Toggle Navigation Menu"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </nav>

      {/* Mobile Dropdown Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden mt-3 p-5 rounded-[24px] bg-white/95 backdrop-blur-2xl border border-white/90 shadow-xl flex flex-col gap-3 animate-in fade-in slide-in-from-top-3 duration-200">
          {siteContent.navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              onClick={(e) => handleNavClick(e, link.href)}
              className="px-3 py-2.5 rounded-xl text-[16px] font-medium text-[#18181B] hover:bg-[#F6F7FA] transition-colors flex items-center justify-between"
            >
              <span>{link.label}</span>
              <ArrowUpRight size={16} className="text-[#8B8C96]" />
            </a>
          ))}
          <Link
            to="/explore"
            onClick={() => setMobileMenuOpen(false)}
            className="px-3 py-2.5 rounded-xl text-[16px] font-medium text-[#6249FF] hover:bg-[#F6F7FA] transition-colors flex items-center justify-between"
          >
            <span>Explore Opportunities</span>
            <ArrowUpRight size={16} />
          </Link>
          <div className="pt-2 border-t border-gray-100 mt-1">
            {isAuthenticated ? (
              <div className="space-y-2">
                <p className="px-2 text-[13px] text-[#6B7280] truncate">
                  Signed in as <span className="font-semibold text-[#18181B]">{user?.fullName}</span>
                </p>
                <button
                  type="button"
                  onClick={async () => {
                    setMobileMenuOpen(false);
                    await logout();
                  }}
                  className="w-full h-[42px] rounded-full bg-[#F6F7FA] text-[#18181B] text-[14px] font-medium hover:bg-[#ECEEF5] transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <LogOut size={15} />
                  <span>Sign Out</span>
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    setMobileMenuOpen(false);
                    await logoutAll();
                  }}
                  className="w-full h-[42px] rounded-full bg-red-50 text-red-600 text-[14px] font-medium hover:bg-red-100 transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <ShieldOff size={15} />
                  <span>Sign Out All Devices</span>
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    openAuthModal('login');
                  }}
                  className="w-full h-[46px] rounded-full bg-[#18181B] text-white text-[15px] font-medium hover:bg-[#27272A] transition-colors cursor-pointer"
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    openAuthModal('register');
                  }}
                  className="w-full h-[44px] rounded-full border border-gray-200 text-[#18181B] text-[14px] font-medium hover:bg-[#F6F7FA] transition-colors cursor-pointer"
                >
                  Create Account
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
