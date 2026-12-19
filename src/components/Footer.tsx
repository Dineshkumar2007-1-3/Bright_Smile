import React from 'react';
import { Mail, MapPin, Phone, Clock } from 'lucide-react';
import { CLINIC_INFO } from '../data/clinicData';
import { PageRoute } from '../types/clinic';
import { ClinicLogo } from './ClinicLogo';

interface FooterProps {
  onNavigate: (page: PageRoute) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-[#DCE8EF] bg-[#0F2736] text-[#E6F0F5]">
      <div className="mx-auto max-w-[1200px] px-5 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand column */}
          <div className="lg:col-span-4">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="cursor-pointer rounded-lg focus-visible:outline-white"
            >
              <ClinicLogo inverted />
            </button>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-[#B5CCD9]">
              Thoughtful preventive, restorative, and cosmetic dental care in a calm modern clinic. Demonstration website showcasing full appointment and admin workflows.
            </p>
            <div className="mt-6 flex items-center gap-3">
              {CLINIC_INFO.socialLinks.map((social) => (
                <button
                  key={social.label}
                  type="button"
                  onClick={() => onNavigate('contact')}
                  className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-white/15 bg-white/5 text-[#D2E3EC] transition-colors hover:border-[#4CC2CB] hover:bg-white/10 hover:text-white"
                  aria-label={`${social.label} (${social.handle})`}
                >
                  {social.label === 'Instagram' && (
                    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <rect x="3" y="3" width="18" height="18" rx="5" />
                      <circle cx="12" cy="12" r="4" />
                      <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" />
                    </svg>
                  )}
                  {social.label === 'Facebook' && (
                    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
                    </svg>
                  )}
                  {social.label === 'LinkedIn' && (
                    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z" />
                      <rect x="2" y="9" width="4" height="12" />
                      <circle cx="4" cy="4" r="2" />
                    </svg>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Navigation column */}
          <div className="lg:col-span-2">
            <h3 className="text-sm font-semibold text-white">Clinic</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#B5CCD9]">
              {(
                [
                  ['home', 'Home'],
                  ['about', 'About Us'],
                  ['services', 'Services'],
                  ['doctors', 'Our Doctors'],
                  ['testimonials', 'Testimonials'],
                  ['contact', 'Contact'],
                ] as [PageRoute, string][]
              ).map(([id, label]) => (
                <li key={id}>
                  <button
                    type="button"
                    onClick={() => onNavigate(id)}
                    className="cursor-pointer transition-colors hover:text-white"
                  >
                    {label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Quick Actions & Demo Portal */}
          <div className="lg:col-span-2">
            <h3 className="text-sm font-semibold text-white">Patients & Demo</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#B5CCD9]">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('booking')}
                  className="cursor-pointer transition-colors hover:text-white"
                >
                  Book Appointment
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('services')}
                  className="cursor-pointer transition-colors hover:text-white"
                >
                  Explore Treatments
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('admin')}
                  className="cursor-pointer font-medium text-[#8FD6DC] transition-colors hover:text-white"
                >
                  Admin Dashboard
                </button>
              </li>
            </ul>
          </div>

          {/* Contact & Hours */}
          <div className="lg:col-span-4">
            <h3 className="text-sm font-semibold text-white">Contact & Hours</h3>
            <div className="mt-4 space-y-3 text-sm text-[#B5CCD9]">
              <p className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#6BC5CC]" aria-hidden="true" />
                <span>
                  {CLINIC_INFO.addressLine1}, {CLINIC_INFO.addressLine2}
                </span>
              </p>
              <p className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[#6BC5CC]" aria-hidden="true" />
                <a href={`tel:${CLINIC_INFO.phoneHref}`} className="transition-colors hover:text-white tabular-nums">
                  {CLINIC_INFO.phoneDisplay}
                </a>
              </p>
              <p className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-[#6BC5CC]" aria-hidden="true" />
                <a href={`mailto:${CLINIC_INFO.email}`} className="transition-colors hover:text-white">
                  {CLINIC_INFO.email}
                </a>
              </p>
              <div className="flex items-start gap-2.5 pt-1">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#6BC5CC]" aria-hidden="true" />
                <div className="space-y-1 text-xs text-[#A5C0D0]">
                  {CLINIC_INFO.hours.map((entry) => (
                    <div key={entry.days} className="flex justify-between gap-4">
                      <span>{entry.days}</span>
                      <span className="tabular-nums text-[#D2E3EC]">{entry.time}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-white/12 pt-6 text-xs text-[#9BB7C7] sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} {CLINIC_INFO.name}. Portfolio demonstration site.</p>
          <p>
            Sample clinic profiles &amp; testimonials · Live bookings powered by Cloud Firestore.
          </p>
        </div>
      </div>
    </footer>
  );
};
