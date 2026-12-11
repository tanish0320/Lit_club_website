import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';

export const Header = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  const navItems = [
    { label: 'HOME', path: '/' },
    { label: 'ABOUT', path: '/about' },
    { label: 'ACTIVITIES', path: '/activities' },
    { label: 'EVENTS', path: '/events' },
    { label: 'INITIUM', path: '/initium' },
    { label: 'NHMUN', path: '/nhmun' },
    { label: 'ACHIEVEMENTS', path: '/achievements' },
    { label: 'LITERARY WALL', path: '/literary-wall' },
    { label: 'COMMITTEE', path: '/committee' },
    { label: 'GALLERY', path: '/gallery' },
    { label: 'WORDPLAY', path: '/wordplay' }
  ];

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-[#FAF3E0] border-b-2 border-[#111111] shadow-[0_3px_0px_#111111]">
      <div className="max-w-[1440px] mx-auto h-20 sm:h-24 px-4 sm:px-8 flex items-center justify-between gap-6">
        
        {/* LEFT: Publication Masthead Brand */}
        <Link to="/" className="flex items-center gap-3.5 group shrink-0">
          <img
            src="/uploads/club-logo.png"
            alt="Literary Club Logo"
            className="h-11 sm:h-12 w-auto object-contain border-2 border-[#111111] shadow-[3px_3px_0px_#111111] bg-black transition-transform group-hover:scale-105"
          />
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <span className="font-serif text-xl sm:text-2xl font-black leading-none text-[#111111] group-hover:text-[#E53A27] uppercase tracking-tight transition-colors">
                Literary Club
              </span>
              <span className="hidden sm:inline-block px-2 py-0.5 border border-[#111111] bg-[#F5B800] text-[#111111] font-mono text-[10px] uppercase font-bold -rotate-2 shadow-[1px_1px_0px_#111111]">
                EST. NHCE
              </span>
            </div>
            <span className="font-mono text-xs text-[#00B4E6] uppercase tracking-widest mt-1 font-bold">
              WORDS • EMOTIONS • LITERATURE
            </span>
          </div>
        </Link>

        {/* CENTER: Desktop Navigation Links */}
        <nav className="hidden xl:flex items-center gap-1">
          {navItems.map((item) => {
            const isActive =
              location.pathname === item.path ||
              (item.path === '/committee' && location.pathname === '/people');
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`px-2 py-2 font-mono text-[11px] uppercase font-extrabold tracking-wide whitespace-nowrap transition-all ${
                  isActive
                    ? 'bg-[#E53A27] text-white shadow-[2px_2px_0px_#111111] border-2 border-[#111111]'
                    : 'text-[#111111] hover:bg-[#EBDCBF] hover:text-[#E53A27] rounded-none'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* RIGHT: Publication Badges */}
        <div className="hidden lg:flex items-center gap-3.5 shrink-0">
          <span className="px-3 py-1.5 bg-[#FF4D97] text-white font-mono text-xs font-black border-2 border-[#111111] uppercase rotate-1 shadow-[2px_2px_0px_#111111]">
            100% STUDENT RUN ★
          </span>
        </div>

        {/* MOBILE MENU TOGGLE BUTTON */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="xl:hidden p-2.5 bg-[#EBDCBF] border-2 border-[#111111] shadow-[2px_2px_0px_#111111] text-[#111111]"
          aria-label="Toggle Navigation Menu"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* MOBILE MENU DRAWER */}
      {mobileMenuOpen && (
        <div className="xl:hidden bg-[#FAF3E0] border-b-2 border-[#111111] px-6 py-6 shadow-2xl space-y-4 animate-fadeIn">
          <div className="grid grid-cols-2 gap-2.5">
            {navItems.map((item) => {
              const isActive =
                location.pathname === item.path ||
                (item.path === '/committee' && location.pathname === '/people');
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`p-3 font-mono text-xs uppercase font-bold border-2 border-[#111111] text-center ${
                    isActive ? 'bg-[#E53A27] text-white shadow-[2px_2px_0px_#111111]' : 'bg-[#EBDCBF] text-[#111111]'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </header>
  );
};
