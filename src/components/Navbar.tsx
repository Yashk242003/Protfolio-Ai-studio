import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, X, ArrowUpRight } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { usePortfolio } from '../context/PortfolioContext';

const NAV_ITEMS = [
  { label: 'Home', to: '/' },
  { label: 'Work', to: '/work' },
  { label: 'About', to: '/about' },
  { label: 'Services', to: '/services' },
  { label: 'Contact', to: '/contact' },
];

export function Navbar() {
  const { data } = usePortfolio();
  const [mobileOpen, setMobileOpen] = useState(false);
  const brandName = data?.settings?.brandName || 'Maya Linwood';
  const logoUrl = data?.settings?.logoUrl || '';

  return (
    <header className="sticky top-0 z-40 border-b border-[#151515]/10 bg-[#F7F7F5]/92 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1400px] items-center justify-between gap-8 px-6 md:h-20 md:px-10">
        {/* Zone 1: Single text wordmark (plus optional CMS logo) */}
        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          className="inline-flex items-center gap-2.5 font-display text-lg font-bold tracking-tight text-[#151515] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#151515]"
        >
          {logoUrl && (
            <img
              src={logoUrl}
              alt=""
              className="h-7 w-7 object-contain"
              aria-hidden="true"
            />
          )}
          <span>{brandName}</span>
        </Link>

        {/* Zone 2: 5 clean single-line navigation links */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-8">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#151515] ${
                  isActive
                    ? 'text-[#151515] after:absolute after:bottom-0 after:left-0 after:h-[2px] after:w-full after:bg-[#151515]'
                    : 'text-[#555552] hover:text-[#151515]'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Zone 3: 1 primary CTA action */}
        <div className="hidden md:flex items-center shrink-0">
          <Link
            to="/contact"
            className="inline-flex items-center gap-2 rounded-sm bg-[#151515] px-5 py-2.5 text-sm font-semibold text-[#F7F7F5] whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#D5FF3F] hover:text-[#151515] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#151515]"
          >
            <span>Let&apos;s Talk</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {/* Mobile menu trigger */}
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="inline-flex h-11 w-11 items-center justify-center rounded-sm border border-[#151515]/15 text-[#151515] md:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
            className="border-t border-[#151515]/10 bg-[#F7F7F5] px-6 py-6 md:hidden"
          >
            <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `py-3 font-display text-2xl font-semibold tracking-tight transition-colors ${
                      isActive ? 'text-[#151515]' : 'text-[#555552] hover:text-[#151515]'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              <div className="mt-4 flex flex-col gap-3 border-t border-[#151515]/10 pt-5">
                <Link
                  to="/contact"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex items-center justify-center gap-2 rounded-sm bg-[#151515] px-5 py-3.5 text-sm font-semibold text-[#F7F7F5]"
                >
                  <span>Let&apos;s Talk</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  to="/admin"
                  onClick={() => setMobileOpen(false)}
                  className="py-2 text-center text-xs font-medium text-[#555552] underline underline-offset-4"
                >
                  Admin Dashboard
                </Link>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
