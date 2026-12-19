import React, { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { PageRoute } from '../types/clinic';
import { ClinicLogo } from './ClinicLogo';

interface NavbarProps {
  currentPage: PageRoute;
  onNavigate: (page: PageRoute) => void;
}

const NAV_ITEMS: { id: PageRoute; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'services', label: 'Services' },
  { id: 'doctors', label: 'Doctors' },
  { id: 'testimonials', label: 'Testimonials' },
  { id: 'contact', label: 'Contact' },
];

export const Navbar: React.FC<NavbarProps> = ({ currentPage, onNavigate }) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [currentPage]);

  const handleLinkClick = (page: PageRoute) => {
    onNavigate(page);
    setMobileOpen(false);
  };

  return (
    <header
      className={`sticky top-0 z-40 w-full transition-colors duration-200 ${
        scrolled
          ? 'bg-white/95 backdrop-blur-md border-b border-[#DCE8EF]'
          : 'bg-white/90 backdrop-blur-sm border-b border-[#EBF3F7]'
      }`}
    >
      <div className="mx-auto flex h-[68px] max-w-[1200px] items-center justify-between gap-8 px-5 sm:px-6 lg:px-8">
        {/* Zone 1: Brand Logo */}
        <button
          type="button"
          onClick={() => handleLinkClick('home')}
          className="cursor-pointer rounded-lg py-1 focus-visible:outline-2 whitespace-nowrap shrink-0"
          aria-label="BrightSmile Dental Clinic Home"
        >
          <ClinicLogo />
        </button>

        {/* Zone 2: Primary navigation links */}
        <nav
          className="hidden lg:flex items-center gap-6"
          aria-label="Primary Navigation"
        >
          {NAV_ITEMS.map((item) => {
            const active = currentPage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleLinkClick(item.id)}
                className={`relative cursor-pointer py-1.5 text-[14px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'text-[#0D7F87]'
                    : 'text-[#3C5666] hover:text-[#0F2736]'
                }`}
              >
                {item.label}
                <span
                  className={`absolute inset-x-0 -bottom-0.5 h-[2px] rounded-full bg-[#0D7F87] transition-transform duration-200 origin-center ${
                    active ? 'scale-x-100' : 'scale-x-0'
                  }`}
                  aria-hidden="true"
                />
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Admin link + Primary CTA */}
        <div className="hidden lg:flex items-center gap-5 shrink-0">
          <button
            type="button"
            onClick={() => handleLinkClick('admin')}
            className={`cursor-pointer text-[14px] font-medium transition-colors whitespace-nowrap shrink-0 ${
              currentPage === 'admin'
                ? 'text-[#0D7F87] underline underline-offset-4'
                : 'text-[#4A6475] hover:text-[#0F2736]'
            }`}
          >
            Admin
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('booking')}
            className="cursor-pointer rounded-xl bg-[#0D7F87] px-4 py-2.5 text-[14px] font-semibold text-white shadow-sm shadow-[#0D7F87]/20 transition-all duration-150 hover:bg-[#09656C] active:scale-[0.99] whitespace-nowrap shrink-0"
          >
            Book Appointment
          </button>
        </div>

        {/* Mobile menu button */}
        <div className="flex items-center gap-2 lg:hidden shrink-0">
          <button
            type="button"
            onClick={() => handleLinkClick('booking')}
            className="cursor-pointer rounded-lg bg-[#0D7F87] px-3 py-2 text-[13px] font-semibold text-white transition-colors hover:bg-[#09656C] whitespace-nowrap shrink-0"
          >
            Book
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#DCE8EF] text-[#0F2736] transition-colors hover:bg-[#F5FAFD]"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <div className="border-t border-[#DCE8EF] bg-white lg:hidden animate-page-enter">
          <nav
            className="mx-auto flex max-w-[1200px] flex-col gap-1 px-5 py-4"
            aria-label="Mobile Navigation"
          >
            {NAV_ITEMS.map((item) => {
              const active = currentPage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleLinkClick(item.id)}
                  className={`flex min-h-[44px] w-full items-center rounded-lg px-3.5 text-left text-[15px] font-medium transition-colors ${
                    active
                      ? 'bg-[#E6F5F6] text-[#0D7F87]'
                      : 'text-[#2D4757] hover:bg-[#F5FAFD]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => handleLinkClick('admin')}
              className={`flex min-h-[44px] w-full items-center rounded-lg px-3.5 text-left text-[15px] font-medium transition-colors ${
                currentPage === 'admin'
                  ? 'bg-[#E6F5F6] text-[#0D7F87]'
                  : 'text-[#4A6475] hover:bg-[#F5FAFD]'
              }`}
            >
              Admin Dashboard (Demo)
            </button>
            <div className="pt-3 mt-2 border-t border-[#EBF3F7]">
              <button
                type="button"
                onClick={() => handleLinkClick('booking')}
                className="flex min-h-[46px] w-full items-center justify-center rounded-xl bg-[#0D7F87] px-5 text-[15px] font-semibold text-white transition-colors hover:bg-[#09656C]"
              >
                Book Appointment
              </button>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
};
