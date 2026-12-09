import { Link } from 'react-router-dom';
import { ArrowUp, ArrowUpRight } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';

export function Footer() {
  const { data } = usePortfolio();
  const year = new Date().getFullYear();
  const brandName = data?.settings?.brandName || 'Maya Linwood';
  const footerNote =
    data?.settings?.footerNote || 'Independent Graphic & UI/UX Design Practice.';
  const socialLinks = data?.socialLinks ?? [];
  const email = data?.profile?.email || 'studio@mayalinwood.design';

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="border-t border-[#151515]/12 bg-[#151515] text-[#F7F7F5]">
      <div className="mx-auto max-w-[1400px] px-6 py-16 md:px-10 md:py-20">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-12">
          {/* Brand Column */}
          <div className="md:col-span-5 flex flex-col justify-between gap-6">
            <div>
              <Link
                to="/"
                className="inline-block font-display text-2xl font-bold tracking-tight text-[#F7F7F5]"
              >
                {brandName}
              </Link>
              <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#F7F7F5]/70">
                {footerNote}
              </p>
            </div>
            <a
              href={`mailto:${email}`}
              className="inline-flex items-center gap-2 text-base font-medium text-[#D5FF3F] hover:underline underline-offset-4 w-fit"
            >
              <span>{email}</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>

          {/* Navigation Column */}
          <div className="md:col-span-3">
            <h2 className="font-mono text-xs tracking-wide text-[#F7F7F5]/50">Navigation</h2>
            <ul className="mt-4 space-y-3 text-sm">
              <li>
                <Link to="/" className="text-[#F7F7F5]/85 hover:text-[#D5FF3F] transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/work" className="text-[#F7F7F5]/85 hover:text-[#D5FF3F] transition-colors">
                  Selected Work
                </Link>
              </li>
              <li>
                <Link to="/about" className="text-[#F7F7F5]/85 hover:text-[#D5FF3F] transition-colors">
                  About & Experience
                </Link>
              </li>
              <li>
                <Link to="/services" className="text-[#F7F7F5]/85 hover:text-[#D5FF3F] transition-colors">
                  Services
                </Link>
              </li>
              <li>
                <Link to="/contact" className="text-[#F7F7F5]/85 hover:text-[#D5FF3F] transition-colors">
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          {/* Social Column */}
          <div className="md:col-span-2">
            <h2 className="font-mono text-xs tracking-wide text-[#F7F7F5]/50">Social</h2>
            <ul className="mt-4 space-y-3 text-sm">
              {socialLinks.map((social) => (
                <li key={social.id}>
                  <a
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-[#F7F7F5]/85 hover:text-[#D5FF3F] transition-colors"
                  >
                    <span>{social.label}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 opacity-60" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Back to top */}
          <div className="md:col-span-2 flex md:justify-end items-start">
            <button
              type="button"
              onClick={scrollToTop}
              className="inline-flex items-center gap-2 rounded-sm border border-[#F7F7F5]/20 px-4 py-2.5 text-xs font-medium text-[#F7F7F5] whitespace-nowrap shrink-0 transition-colors hover:border-[#D5FF3F] hover:bg-[#D5FF3F] hover:text-[#151515]"
            >
              <span>Back to Top</span>
              <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-4 border-t border-[#F7F7F5]/12 pt-8 text-xs text-[#F7F7F5]/55 sm:flex-row sm:items-center sm:justify-between">
          <p className="tabular-nums">
            &copy; {year} {brandName}. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            <Link to="/admin" className="hover:text-[#D5FF3F] transition-colors">
              Admin Dashboard
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
