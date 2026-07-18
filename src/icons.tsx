import React from 'react';

type IconProps = { size?: number };

function base(paths: React.ReactNode) {
  return function IconCmp({ size = 16 }: IconProps) {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        {paths}
      </svg>
    );
  };
}

export const CalendarIcon = base(
  <>
    <rect x="3" y="5" width="18" height="16" rx="2" />
    <path d="M3 10h18M8 3v4M16 3v4" />
  </>
);

export const MailIcon = base(
  <>
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="M3 7l9 6 9-6" />
  </>
);

export const PinIcon = base(
  <>
    <path d="M12 21s7-6.1 7-11a7 7 0 10-14 0c0 4.9 7 11 7 11z" />
    <circle cx="12" cy="10" r="2.4" />
  </>
);

export const PlaneIcon = base(
  <path d="M3 13l7-1 4-8 2 .5-2 8 5 3-.3 1.6-5.7-1.6-3 5-2-.4.9-5-6-.6z" />
);

export const HotelIcon = base(
  <>
    <path d="M3 21V8l9-5 9 5v13" />
    <path d="M9 21v-6h6v6M3 21h18" />
  </>
);

export const IdIcon = base(
  <>
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <circle cx="9" cy="12" r="2" />
    <path d="M14 10h5M14 14h5M6 17c.6-1.4 1.8-2 3-2s2.4.6 3 2" />
  </>
);

export const LeafIcon = base(
  <path d="M5 13c0-6 5-9 14-9-1 8-4 13-11 13-1.7 0-3-.3-3-3zM5 13c2-1 4-3 9-8" />
);

export const BusIcon = base(
  <>
    <rect x="3" y="5" width="18" height="12" rx="2" />
    <path d="M3 11h18M7 17v2M17 17v2" />
    <circle cx="7.5" cy="14.2" r="0.6" fill="currentColor" />
    <circle cx="16.5" cy="14.2" r="0.6" fill="currentColor" />
  </>
);

export const CardIcon = base(
  <>
    <rect x="3" y="6" width="18" height="12" rx="2" />
    <path d="M3 10h18" />
  </>
);

export const ForkKnifeIcon = base(
  <path d="M7 3v7a2 2 0 002 2v9M7 3v5M9 3v5M17 3c-1.6 0-3 1.8-3 4s1.4 4 3 4v10" />
);

export const PhoneIcon = base(
  <path d="M6 3h3l2 5-2.5 1.5a11 11 0 005 5L15 12l5 2v3a2 2 0 01-2 2C10.5 19 4 12.5 4 5a2 2 0 012-2z" />
);

export const MessageIcon = base(
  <path d="M4 5h16v11H8l-4 4V5z" />
);

export const WifiIcon = base(
  <>
    <path d="M3 9a15 15 0 0118 0M6.5 12.5a10 10 0 0111 0M10 16a5 5 0 014 0" />
    <circle cx="12" cy="19.5" r="0.8" fill="currentColor" />
  </>
);

export const CloudIcon = base(
  <path d="M7 18a4 4 0 01-.5-8 5 5 0 019.6-1.5A4.5 4.5 0 0117 18H7z" />
);

export const ShieldIcon = base(
  <path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3z" />
);

export const BriefcaseIcon = base(
  <>
    <rect x="3" y="8" width="18" height="12" rx="2" />
    <path d="M9 8V6a2 2 0 012-2h2a2 2 0 012 2v2M3 13h18" />
  </>
);

export const AlertIcon = base(
  <>
    <path d="M12 3l10 18H2L12 3z" />
    <path d="M12 10v4M12 17.5h.01" />
  </>
);

export const CompassIcon = base(
  <>
    <circle cx="12" cy="12" r="9" />
    <path d="M15 9l-2 6-6 2 2-6 6-2z" />
  </>
);

export const SparkleIcon = base(
  <path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3z" />
);

export const LayersIcon = base(
  <path d="M12 3l9 5-9 5-9-5 9-5zM3 13l9 5 9-5M3 8l9 5 9-5" />
);

export const CheckIcon = base(<path d="M20 6L9 17l-5-5" />);

export const ClockIcon = base(
  <>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3.5 2" />
  </>
);
