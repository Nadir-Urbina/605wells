'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { track } from '@vercel/analytics';
import { CASH_APP_CASHTAG, CASH_APP_URL, TITHELY_GIVE_URL } from '@/lib/giving';
import { CHURCH } from '@/lib/church';

interface HeaderProps {
  /** @deprecated Giving now links out to Tithe.ly and Cash App; kept so existing callers still compile. */
  onDonateClick?: () => void;
}

const giveOptions = [
  { id: 'tithely', label: 'Give Online', detail: 'Card or bank account', href: TITHELY_GIVE_URL },
  { id: 'cashapp', label: 'Cash App', detail: CASH_APP_CASHTAG, href: CASH_APP_URL },
] as const;

const navItems = [
  { name: 'Sundays', href: '/sundays' },
  { name: 'Our story', href: '/about' },
  { name: 'Our Beliefs', href: '/beliefs' },
  { name: 'Ministries', href: '/ministries' },
  { name: 'Leadership', href: '/about#leadership' },
  { name: 'Events', href: '/events' },
];

const moreItems = [
  { name: 'Calendar', href: '/calendar' },
  { name: 'Past Events', href: '/past-events' },
  { name: 'Store', href: '/store' },
  { name: 'News', href: '/news' },
  { name: 'Contact', href: '/contact' },
];

/** The "EAST GATE / Real. Different. Church" lockup. */
export function Lockup({ compact = false }: { compact?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <Image
        src="/brand/eastgate-monogram.png"
        alt=""
        width={207}
        height={207}
        priority
        className="h-9 w-9 sm:h-11 sm:w-11"
      />
      <span className="flex flex-col leading-none">
        <span className="font-sans text-[1.35rem] sm:text-[1.6rem] font-medium tracking-[0.02em] text-white">EAST GATE</span>
        {!compact && (
          <span className="mt-1 text-[0.72rem] sm:text-[0.82rem] font-semibold text-gold">{CHURCH.tagline}</span>
        )}
      </span>
    </span>
  );
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export default function Header(_props: HeaderProps) {
  const pathname = usePathname();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isGiveMenuOpen, setIsGiveMenuOpen] = useState(false);
  const giveMenuRef = useRef<HTMLDivElement>(null);

  // Close the desktop Give menu on outside click or Escape
  useEffect(() => {
    if (!isGiveMenuOpen) return;
    const handlePointerDown = (event: MouseEvent) => {
      if (giveMenuRef.current && !giveMenuRef.current.contains(event.target as Node)) {
        setIsGiveMenuOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsGiveMenuOpen(false);
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isGiveMenuOpen]);

  // Close the mobile menu when the route changes
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [pathname]);

  const isActive = (href: string) => {
    if (href.includes('#')) return false;
    return pathname === href || (href !== '/' && !!pathname?.startsWith(href + '/'));
  };

  const handleGiveOptionClick = (option: string, location: 'header' | 'mobile-menu') => {
    track('Give Button Clicked', { location, option });
    setIsGiveMenuOpen(false);
    setIsMobileMenuOpen(false);
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-ink/95 backdrop-blur-md border-b border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16 sm:h-20 gap-4">
          <Link href="/" aria-label="East Gate home" className="shrink-0 hover:opacity-90 transition-opacity">
            <span className="hidden sm:block"><Lockup /></span>
            <span className="sm:hidden"><Lockup compact /></span>
          </Link>

          {/* Desktop navigation */}
          <nav className="hidden lg:flex items-center gap-7 xl:gap-8" aria-label="Main">
            {navItems.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className={`text-[0.95rem] font-medium transition-colors duration-200 ${
                  isActive(item.href) ? 'text-gold' : 'text-white/85 hover:text-gold'
                }`}
              >
                {item.name}
              </Link>
            ))}

            {/* Give menu */}
            <div className="relative" ref={giveMenuRef}>
              <button
                type="button"
                onClick={() => setIsGiveMenuOpen((open) => !open)}
                aria-haspopup="menu"
                aria-expanded={isGiveMenuOpen}
                className="flex items-center gap-1 text-[0.95rem] font-medium text-white/85 hover:text-gold transition-colors duration-200"
              >
                Give
                <svg
                  className={`h-3.5 w-3.5 transition-transform duration-200 ${isGiveMenuOpen ? 'rotate-180' : ''}`}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  aria-hidden="true"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              <AnimatePresence>
                {isGiveMenuOpen && (
                  <motion.div
                    role="menu"
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 mt-4 w-64 rounded-xl border border-white/10 bg-ink shadow-xl overflow-hidden"
                  >
                    <p className="px-4 pt-3 pb-2 text-xs font-semibold uppercase tracking-[0.16em] text-gold">Ways to give</p>
                    {giveOptions.map((option) => (
                      <a
                        key={option.id}
                        role="menuitem"
                        href={option.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => handleGiveOptionClick(option.id, 'header')}
                        className="block px-4 py-3 hover:bg-white/5 transition-colors duration-200"
                      >
                        <span className="block font-semibold text-white">{option.label}</span>
                        <span className="block text-sm text-white/60">{option.detail}</span>
                      </a>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              href="/prayer"
              className="inline-flex items-center gap-2 rounded-full border border-white/50 px-4 sm:px-5 py-2 sm:py-2.5 text-sm sm:text-[0.95rem] font-semibold text-white hover:bg-white hover:text-ink transition-colors duration-200"
            >
              <svg className="hidden sm:block h-4 w-4" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10Z" />
              </svg>
              Request prayer
            </Link>

            <button
              onClick={() => setIsMobileMenuOpen((open) => !open)}
              className="lg:hidden p-1.5 text-white hover:text-gold transition-colors"
              aria-label={isMobileMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={isMobileMenuOpen}
            >
              <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                {isMobileMenuOpen ? (
                  <path strokeLinecap="round" strokeWidth={1.6} d="M6 18 18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeWidth={1.6} d="M4 9h16M4 15h16" />
                )}
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile navigation */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.nav
            aria-label="Mobile"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
            className="lg:hidden overflow-hidden bg-ink border-t border-white/10"
          >
            <div className="max-h-[calc(100vh-64px)] overflow-y-auto px-5 py-5 space-y-1">
              {navItems.map((item) => (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`block py-2.5 font-display text-3xl ${isActive(item.href) ? 'text-gold' : 'text-white'}`}
                >
                  {item.name}
                </Link>
              ))}

              <div className="pt-4 mt-3 border-t border-white/10">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-gold mb-2">Ways to give</p>
                <div className="grid grid-cols-2 gap-2">
                  {giveOptions.map((option) => (
                    <a
                      key={option.id}
                      href={option.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => handleGiveOptionClick(option.id, 'mobile-menu')}
                      className="rounded-xl border border-white/15 px-3 py-3 hover:bg-white/5"
                    >
                      <span className="block font-semibold text-white">{option.label}</span>
                      <span className="block text-sm text-white/60">{option.detail}</span>
                    </a>
                  ))}
                </div>
              </div>

              <div className="pt-4 mt-3 border-t border-white/10 flex flex-wrap gap-x-5 gap-y-2">
                {moreItems.map((item) => (
                  <Link
                    key={item.name}
                    href={item.href}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="text-white/75 hover:text-gold text-[0.95rem]"
                  >
                    {item.name}
                  </Link>
                ))}
              </div>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
