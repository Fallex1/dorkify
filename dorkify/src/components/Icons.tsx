import type { SVGProps } from 'react';

const shape: SVGProps<SVGSVGElement> = {
  width: 16,
  height: 16,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.7,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
  focusable: false,
};

export const CopyIcon = () => (
  <svg {...shape}>
    <rect x="9" y="9" width="11" height="11" rx="2" />
    <path d="M5 15V6a1 1 0 0 1 1-1h9" />
  </svg>
);

export const CheckIcon = () => (
  <svg {...shape}>
    <path d="m5 12.5 4.2 4.2L19 7" />
  </svg>
);

export const OpenIcon = () => (
  <svg {...shape}>
    <path d="M8 16 16 8" />
    <path d="M9 8h7v7" />
  </svg>
);

export const CloseIcon = () => (
  <svg {...shape}>
    <path d="m6 6 12 12M18 6 6 18" />
  </svg>
);

export const SunIcon = () => (
  <svg {...shape}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4" />
  </svg>
);

export const MoonIcon = () => (
  <svg {...shape}>
    <path d="M20 14.5A8 8 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" />
  </svg>
);

export const SlidersIcon = () => (
  <svg {...shape}>
    <path d="M4 7h16M4 12h16M4 17h16" />
    <circle cx="9" cy="7" r="2" fill="currentColor" stroke="none" />
    <circle cx="15" cy="12" r="2" fill="currentColor" stroke="none" />
    <circle cx="8" cy="17" r="2" fill="currentColor" stroke="none" />
  </svg>
);

export const ArrowDownIcon = () => (
  <svg {...shape}>
    <path d="M12 5v13" />
    <path d="m6 12.5 6 6 6-6" />
  </svg>
);
