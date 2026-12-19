import React from 'react';

interface ClinicLogoProps {
  inverted?: boolean;
  className?: string;
}

export const ClinicLogo: React.FC<ClinicLogoProps> = ({
  inverted = false,
  className = '',
}) => {
  return (
    <span className={`inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 ${className}`}>
      <span
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors ${
          inverted
            ? 'bg-white/15 text-white border border-white/25'
            : 'bg-gradient-to-br from-[#0D7F87] to-[#1A9FA8] text-white shadow-sm shadow-[#0D7F87]/20'
        }`}
        aria-hidden="true"
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M12 5.2C10.4 3.7 7.7 3.1 5.9 4.7C4.2 6.2 4.1 9.1 5.1 11.7C5.8 13.5 6.3 15.6 6.8 18.1C7.1 19.6 8.3 20.4 9.3 20.1C10.3 19.8 10.6 17.6 11.1 15.9C11.3 15.2 11.6 14.8 12 14.8C12.4 14.8 12.7 15.2 12.9 15.9C13.4 17.6 13.7 19.8 14.7 20.1C15.7 20.4 16.9 19.6 17.2 18.1C17.7 15.6 18.2 13.5 18.9 11.7C19.9 9.1 19.8 6.2 18.1 4.7C16.3 3.1 13.6 3.7 12 5.2Z"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M8.8 7.9C9.3 7.1 10.2 6.6 11.1 6.7"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      </span>
      <span
        className={`font-[var(--font-display)] text-[19px] font-bold tracking-[-0.025em] leading-none ${
          inverted ? 'text-white' : 'text-[#0F2736]'
        }`}
      >
        Bright<span className={inverted ? 'text-[#A8E3E6]' : 'text-[#0D7F87]'}>Smile</span>
      </span>
    </span>
  );
};
