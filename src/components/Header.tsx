'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { track } from '@vercel/analytics';
import { CASH_APP_CASHTAG, CASH_APP_URL, TITHELY_GIVE_URL } from '@/lib/giving';

interface HeaderProps {
  /** @deprecated Giving now links out to Tithe.ly and Cash App; kept so existing callers still compile. */
  onDonateClick?: () => void;
}

const giveOptions = [
  {
    id: 'tithely',
    label: 'Give Online',
    detail: 'Card or bank account',
    href: TITHELY_GIVE_URL,
  },
  {
    id: 'cashapp',
    label: 'Cash App',
    detail: CASH_APP_CASHTAG,
    href: CASH_APP_URL,
  },
] as const;

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export default function Header(_props: HeaderProps) {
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

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const handleNavClick = (sectionId: string) => {
    // Close mobile menu
    setIsMobileMenuOpen(false);
    
    // Navigate to the page or scroll to home section
    if (sectionId === 'home') {
      window.location.href = '/';
    } else if (sectionId === 'about') {
      // Navigate to homepage and scroll to about section
      if (window.location.pathname === '/') {
        // Already on homepage, just scroll to about section
        const aboutSection = document.getElementById('about-east-gate');
        if (aboutSection) {
          aboutSection.scrollIntoView({ behavior: 'smooth' });
        }
      } else {
        // Navigate to homepage with about section hash
        window.location.href = '/#about-east-gate';
      }
    } else {
      window.location.href = `/${sectionId}`;
    }
  };

  const handleGiveOptionClick = (option: string, location: 'header' | 'mobile-menu') => {
    // Track which way to give was chosen
    track('Give Button Clicked', { location, option });
    setIsGiveMenuOpen(false);
    setIsMobileMenuOpen(false);
  };

  const navItems = [
    { name: 'About', id: 'about' },
    { name: 'Events', id: 'events' },
    { name: 'Past Events', id: 'past-events' },
    { name: 'Store', id: 'store' },
    { name: 'Calendar', id: 'calendar' },
    { name: 'News', id: 'news' },
    { name: 'Contact', id: 'contact' },
  ];

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-gray-900/95 backdrop-blur-md border-b border-gray-700 shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16 sm:h-20">
          {/* Logo */}
          <div className="flex items-center">
            <button
              onClick={() => handleNavClick('home')}
              className="hover:opacity-80 transition-opacity duration-300"
              aria-label="East Gate Revival Hub home"
            >
              <Image
                src="/brand/eastgate-logo-light.png"
                alt="East Gate Revival Hub"
                width={858}
                height={196}
                priority
                className="h-10 sm:h-12 w-auto"
              />
            </button>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-8">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className="text-gray-300 hover:text-purple-400 font-medium transition-colors duration-300 relative group"
              >
                {item.name}
                <span className="absolute inset-x-0 -bottom-1 h-0.5 bg-purple-400 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left"></span>
              </button>
            ))}
            
            {/* Desktop Give Menu */}
            <div className="relative" ref={giveMenuRef}>
              <motion.button
                type="button"
                onClick={() => setIsGiveMenuOpen((open) => !open)}
                aria-haspopup="menu"
                aria-expanded={isGiveMenuOpen}
                className="flex items-center gap-2 bg-gradient-to-r from-purple-600 via-blue-600 to-purple-700 text-white font-bold py-3 px-6 rounded-lg hover:from-purple-700 hover:via-blue-700 hover:to-purple-800 transition-all duration-300 shadow-lg hover:shadow-xl"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                Give
                <svg
                  className={`h-4 w-4 transition-transform duration-200 ${isGiveMenuOpen ? 'rotate-180' : ''}`}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  aria-hidden="true"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </motion.button>

              <AnimatePresence>
                {isGiveMenuOpen && (
                  <motion.div
                    role="menu"
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 mt-3 w-64 rounded-lg border border-gray-700 bg-gray-900 shadow-xl overflow-hidden"
                  >
                    <p className="px-4 pt-3 pb-2 text-xs font-semibold uppercase tracking-wide text-gray-400">
                      Ways to Give
                    </p>
                    {giveOptions.map((option) => (
                      <a
                        key={option.id}
                        role="menuitem"
                        href={option.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => handleGiveOptionClick(option.id, 'header')}
                        className="block px-4 py-3 hover:bg-gray-800 transition-colors duration-200"
                      >
                        <span className="block font-semibold text-white">{option.label}</span>
                        <span className="block text-sm text-gray-400">{option.detail}</span>
                      </a>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </nav>

          {/* Mobile Menu Button */}
          <div className="md:hidden">
            <button
              onClick={toggleMobileMenu}
              className="text-gray-300 hover:text-purple-400 focus:outline-none focus:text-purple-400 transition-colors duration-300"
              aria-label="Toggle mobile menu"
            >
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                {isMobileMenuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
                         className="md:hidden bg-gray-900/95 backdrop-blur-md border-t border-gray-700 shadow-lg"
          >
            <div className="px-4 pt-2 pb-4 space-y-1">
              {navItems.map((item, index) => (
                <motion.button
                  key={item.id}
                  onClick={() => handleNavClick(item.id)}
                  className="block w-full text-left px-4 py-3 text-gray-300 hover:text-purple-400 hover:bg-gray-800 rounded-lg font-medium transition-all duration-300"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.1 }}
                >
                  {item.name}
                </motion.button>
              ))}
              
              {/* Mobile Ways to Give */}
              <motion.div
                className="pt-4"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: navItems.length * 0.1 }}
              >
                <p className="px-1 pb-2 text-xs font-semibold uppercase tracking-wide text-gray-400">
                  Ways to Give
                </p>
                <div className="grid grid-cols-2 gap-3">
                  {giveOptions.map((option) => (
                    <motion.a
                      key={option.id}
                      href={option.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => handleGiveOptionClick(option.id, 'mobile-menu')}
                      className="block text-center bg-gradient-to-r from-purple-600 via-blue-600 to-purple-700 text-white rounded-lg py-3 px-3 shadow-lg hover:from-purple-700 hover:via-blue-700 hover:to-purple-800 transition-all duration-300"
                      whileTap={{ scale: 0.95 }}
                    >
                      <span className="block font-bold">{option.label}</span>
                      <span className="block text-xs text-purple-100">{option.detail}</span>
                    </motion.a>
                  ))}
                </div>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
} 