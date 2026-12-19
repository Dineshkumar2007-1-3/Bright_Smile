import React from 'react';
import {
  Activity,
  Award,
  HeartPulse,
  Shield,
  Smile,
  Sparkles,
  Stethoscope,
  Sun,
  UserCheck,
} from 'lucide-react';
import { DentalService } from '../types/clinic';
import { SafeImage } from './SafeImage';

interface ServiceArtworkProps {
  service: DentalService;
  preferPhoto?: boolean;
  className?: string;
}

const TONE_MAP = {
  teal: {
    bg: 'bg-gradient-to-br from-[#E4F4F5] via-[#F0F9FA] to-[#DCEEF5]',
    iconBg: 'bg-white text-[#0D7F87] border-[#CBE5E7]',
    stroke: '#0D7F87',
    ring: 'border-[#0D7F87]/12',
  },
  sky: {
    bg: 'bg-gradient-to-br from-[#E6F1FA] via-[#F2F8FD] to-[#E3F4F4]',
    iconBg: 'bg-white text-[#156C9E] border-[#CBE0F0]',
    stroke: '#156C9E',
    ring: 'border-[#156C9E]/12',
  },
  aqua: {
    bg: 'bg-gradient-to-br from-[#E2F5F3] via-[#EEF9F9] to-[#E4F1FA]',
    iconBg: 'bg-white text-[#0C827D] border-[#C5E5E2]',
    stroke: '#0C827D',
    ring: 'border-[#0C827D]/12',
  },
  slate: {
    bg: 'bg-gradient-to-br from-[#EBF2F7] via-[#F4F8FB] to-[#E3EEF2]',
    iconBg: 'bg-white text-[#1E4B63] border-[#CDDCE6]',
    stroke: '#1E4B63',
    ring: 'border-[#1E4B63]/12',
  },
};

function renderServiceIcon(key: DentalService['iconKey']) {
  const cls = 'h-7 w-7 stroke-[1.7]';
  switch (key) {
    case 'checkup':
      return <Stethoscope className={cls} />;
    case 'cleaning':
      return <Shield className={cls} />;
    case 'whitening':
      return <Sun className={cls} />;
    case 'root-canal':
      return <Activity className={cls} />;
    case 'implant':
      return <Award className={cls} />;
    case 'braces':
      return <Smile className={cls} />;
    case 'extraction':
      return <HeartPulse className={cls} />;
    case 'pediatric':
      return <UserCheck className={cls} />;
    case 'cosmetic':
      return <Sparkles className={cls} />;
  }
}

export const ServiceArtwork: React.FC<ServiceArtworkProps> = ({
  service,
  preferPhoto = true,
  className = 'h-48 w-full',
}) => {
  const tone = TONE_MAP[service.accentTone];

  if (preferPhoto && service.image) {
    return (
      <div className={`relative overflow-hidden ${className}`}>
        <SafeImage
          src={service.image}
          alt={service.name}
          fallbackTitle={service.name}
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
          objectPosition={service.id === 'teeth-whitening' || service.id === 'cosmetic-dentistry' ? 'object-[center_28%]' : 'object-center'}
        />
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0F2736]/25 via-transparent to-transparent"
          aria-hidden="true"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden ${tone.bg} ${className}`}
      aria-hidden="true"
    >
      {/* Subtle geometric clinical grid pattern */}
      <svg
        className="absolute inset-0 h-full w-full opacity-[0.35]"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern
            id={`grid-${service.id}`}
            width="28"
            height="28"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 28 0 L 0 0 0 28"
              fill="none"
              stroke={tone.stroke}
              strokeOpacity="0.1"
              strokeWidth="1"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#grid-${service.id})`} />
      </svg>

      {/* Concentric soft arcs */}
      <div
        className={`absolute h-44 w-44 rounded-full border ${tone.ring} transition-transform duration-500 ease-out group-hover:scale-110`}
      />
      <div
        className={`absolute h-28 w-28 rounded-full border ${tone.ring} transition-transform duration-500 ease-out group-hover:scale-105`}
      />

      {/* Focused clinical icon medallion */}
      <div
        className={`relative flex h-16 w-16 items-center justify-center rounded-2xl border shadow-sm transition-transform duration-300 ease-out group-hover:-translate-y-0.5 ${tone.iconBg}`}
      >
        {renderServiceIcon(service.iconKey)}
      </div>
    </div>
  );
};
