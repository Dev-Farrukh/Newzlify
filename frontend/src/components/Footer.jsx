import { Link } from 'react-router-dom';
import { Mail, ArrowUpRight } from 'lucide-react';
import { siteContent } from '../data/siteContent';
import NewzlifyLogo from './NewzlifyLogo';

function TwitterIcon({ className = 'w-3.5 h-3.5' }) {
  return (
    <svg className={className} fill="currentColor" viewBox="0 0 24 24">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

function GithubIcon({ className = 'w-3.5 h-3.5' }) {
  return (
    <svg className={className} fill="currentColor" viewBox="0 0 24 24">
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
      />
    </svg>
  );
}

function LinkedinIcon({ className = 'w-3.5 h-3.5' }) {
  return (
    <svg className={className} fill="currentColor" viewBox="0 0 24 24">
      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 10.9v8.37H9.2V10.9H6.46M7.83 6.45a1.64 1.64 0 1 0 0 3.28 1.64 1.64 0 0 0 0-3.28z" />
    </svg>
  );
}

export default function Footer() {
  const scrollToTop = () => {
    if (window.lenis) {
      window.lenis.scrollTo(0, { duration: 1.2 });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const scrollToAnchor = (e, href) => {
    e.preventDefault();
    const target = document.querySelector(href);
    if (!target) return;
    if (window.lenis) {
      window.lenis.scrollTo(target, { offset: -80, duration: 1.1 });
    } else {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <footer
      id="contact"
      className="relative w-full pt-16 pb-8 px-4 sm:px-6 md:px-12 lg:px-16 max-w-7xl mx-auto z-10 flex flex-col justify-between min-h-[75vh]"
    >
      <div>
        {/* Top Frosted Horizontal Contact Bar */}
        <div className="glass-panel rounded-[28px] md:rounded-4xl p-6 md:p-8 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-sm border border-white/90 mb-16">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#EDE9FE] text-[#6249FF] flex items-center justify-center shrink-0">
              <Mail size={20} />
            </div>
            <span className="text-[20px] md:text-[24px] font-semibold text-[#18181B] tracking-tight">
              {siteContent.footer.contactBar.left}
            </span>
          </div>

          <a
            href={`mailto:${siteContent.footer.contactBar.email}`}
            className="px-6 py-3 rounded-full bg-white/80 hover:bg-white text-[#6249FF] font-semibold text-[15px] border border-violet-200/80 shadow-xs hover:shadow-md transition-all duration-200 flex items-center gap-2 group"
          >
            <span>{siteContent.footer.contactBar.email}</span>
            <ArrowUpRight
              size={16}
              className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
            />
          </a>
        </div>

        {/* Main Footer Links & Info */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 lg:gap-12 pb-12 border-b border-gray-200/60">
          {/* Brand column */}
          <div className="col-span-2 md:col-span-1 pr-4">
            <div
              onClick={scrollToTop}
              className="cursor-pointer group mb-4 inline-flex"
            >
              <NewzlifyLogo size={32} />
            </div>
            <p className="text-[13px] text-[#8B8C96] leading-relaxed mb-6">
              {siteContent.footer.tagline}
            </p>

            {/* Social Icons */}
            <div className="flex items-center gap-3 text-[#8B8C96]">
              <a
                href="https://twitter.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Twitter"
                className="w-8 h-8 rounded-full bg-white/80 border border-gray-200/80 flex items-center justify-center hover:text-[#6249FF] hover:border-violet-300 transition-colors"
              >
                <TwitterIcon className="w-3.5 h-3.5" />
              </a>
              <a
                href="https://github.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub"
                className="w-8 h-8 rounded-full bg-white/80 border border-gray-200/80 flex items-center justify-center hover:text-[#6249FF] hover:border-violet-300 transition-colors"
              >
                <GithubIcon className="w-3.5 h-3.5" />
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className="w-8 h-8 rounded-full bg-white/80 border border-gray-200/80 flex items-center justify-center hover:text-[#6249FF] hover:border-violet-300 transition-colors"
              >
                <LinkedinIcon className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {/* Link Columns */}
          {siteContent.footer.columns.map((col) => (
            <div key={col.title}>
              <h4 className="text-[12px] font-bold uppercase tracking-wider text-[#18181B] mb-4">
                {col.title}
              </h4>
              <ul className="space-y-2.5">
                {col.links.map((item) => (
                  <li key={item.label}>
                    {item.to ? (
                      <Link
                        to={item.to}
                        className="text-[13px] text-[#8B8C96] hover:text-[#18181B] transition-colors"
                      >
                        {item.label}
                      </Link>
                    ) : (
                      <a
                        href={item.href}
                        onClick={(e) => scrollToAnchor(e, item.href)}
                        className="text-[13px] text-[#8B8C96] hover:text-[#18181B] transition-colors"
                      >
                        {item.label}
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Footer Bottom Bar */}
      <div className="pt-8 pb-4 flex flex-col sm:flex-row items-center justify-between gap-4 text-[12px] text-[#8B8C96]">
        <p>{siteContent.footer.copyright}</p>
        <div className="flex items-center gap-6">
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            Live Opportunities API Connected
          </span>
          <button
            type="button"
            onClick={scrollToTop}
            className="hover:text-[#18181B] transition-colors cursor-pointer"
          >
            Back to top ↑
          </button>
        </div>
      </div>
    </footer>
  );
}
