/* Custom Lintel double-peak roofline mark matching the brand reference */
export function LintelLogo({ size = 34, className = '' }) {
  return (
    <svg
      width={Math.round(size * 1.28)}
      height={size}
      viewBox="0 0 56 44"
      fill="none" 
      aria-hidden="true"
      className={className}
    >
      {/* Left main roof peak & inner gable */}
      <path
        d="M4 27.5L22.5 9L34 20.5"
        stroke="currentColor"
        strokeWidth="3.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M11 26.5V36.5H20.5V28.5C20.5 27.4 21.4 26.5 22.5 26.5C23.6 26.5 24.5 27.4 24.5 28.5V36.5"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Interlocking right peak & base */}
      <path
        d="M27.5 21L38 10.5L52 25.5"
        stroke="currentColor"
        strokeWidth="3.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M34 18.5L28 24.5V36.5H45.5V24.5"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M20.5 22.5L25 18L30.5 23.5"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function BrandLockup({ compact = false }) {
  return (
    <span className={`brand-lockup ${compact ? 'compact' : ''}`}>
      <LintelLogo size={compact ? 28 : 34} className="brand-mark" />
      <span className="brand-text">
        <span className="brand-name">Lintel</span>
        <span className="brand-tag">Live Better</span>
      </span>
    </span>
  );
}

const iconProps = (size) => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.75,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
});

export const PinIcon = ({ size = 18 }) => (
  <svg {...iconProps(size)}>
    <path d="M12 21s7-5.6 7-11a7 7 0 1 0-14 0c0 5.4 7 11 7 11Z" />
    <circle cx="12" cy="10" r="2.6" />
  </svg>
);

export const HomeIcon = ({ size = 18 }) => (
  <svg {...iconProps(size)}>
    <path d="M3 10.8 12 3l9 7.8" />
    <path d="M5.5 9.8V20h13V9.8" />
    <path d="M10 20v-5.5h4V20" />
  </svg>
);

export const BedIcon = ({ size = 18 }) => (
  <svg {...iconProps(size)}>
    <path d="M3 18v-9" />
    <path d="M3 14h18v4" />
    <path d="M21 14v-2a3 3 0 0 0-3-3h-7v5" />
    <circle cx="7" cy="11" r="1.5" />
  </svg>
);

export const RupeeIcon = ({ size = 18 }) => (
  <svg {...iconProps(size)}>
    <path d="M6 5h12" />
    <path d="M6 9.5h12" />
    <path d="M6 5h4.5a4.5 4.5 0 0 1 0 9H6l8.5 6" />
  </svg>
);

export const SearchIcon = ({ size = 18 }) => (
  <svg {...iconProps(size)}>
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-4.2-4.2" />
  </svg>
);

export const ChevronDownIcon = ({ size = 15 }) => (
  <svg {...iconProps(size)}>
    <path d="m6 9 6 6 6-6" />
  </svg>
);

export const ArrowRightIcon = ({ size = 16 }) => (
  <svg {...iconProps(size)}>
    <path d="M5 12h14" />
    <path d="m13 6 6 6-6 6" />
  </svg>
);

export const PlayIcon = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M7 5.5v13l11-6.5L7 5.5Z" />
  </svg>
);

export const SunIcon = ({ size = 18 }) => (
  <svg {...iconProps(size)}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2.5v2.2M12 19.3v2.2M4.7 4.7l1.6 1.6M17.7 17.7l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.7 19.3l1.6-1.6M17.7 6.3l1.6-1.6" />
  </svg>
);

export const MoonIcon = ({ size = 18 }) => (
  <svg {...iconProps(size)}>
    <path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z" />
  </svg>
);

export const HeartIcon = ({ size = 17, filled = false }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill={filled ? 'currentColor' : 'none'}
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M12 20.5s-7.5-4.8-9.2-9.2A5.3 5.3 0 0 1 12 6.2a5.3 5.3 0 0 1 9.2 5.1c-1.7 4.4-9.2 9.2-9.2 9.2Z" />
  </svg>
);

export const ShieldCheckIcon = ({ size = 26 }) => (
  <svg {...iconProps(size)}>
    <path d="M12 3 4.5 6.2v5.4c0 4.8 3.2 8.2 7.5 9.6 4.3-1.4 7.5-4.8 7.5-9.6V6.2L12 3Z" />
    <path d="m8.8 12.2 2.2 2.2 4.4-4.6" />
  </svg>
);

export const BoltIcon = ({ size = 26 }) => (
  <svg {...iconProps(size)}>
    <path d="M13 2 4.5 13.5H11l-1 8.5L19.5 10.5H13L13 2Z" />
  </svg>
);

export const AiChipIcon = ({ size = 26 }) => (
  <svg {...iconProps(size)}>
    <rect x="6.5" y="6.5" width="11" height="11" rx="2" />
    <path d="M9.5 3.5v3M14.5 3.5v3M9.5 17.5v3M14.5 17.5v3M3.5 9.5h3M3.5 14.5h3M17.5 9.5h3M17.5 14.5h3" />
    <text x="12" y="14.1" textAnchor="middle" fill="currentColor" stroke="none" fontSize="6.4" fontWeight="700" fontFamily="Plus Jakarta Sans, sans-serif">AI</text>
  </svg>
);

export const HeadsetIcon = ({ size = 26 }) => (
  <svg {...iconProps(size)}>
    <path d="M4.5 13.5v-1.5a7.5 7.5 0 0 1 15 0v1.5" />
    <rect x="3.5" y="12" width="3.5" height="6" rx="1.5" />
    <rect x="17" y="12" width="3.5" height="6" rx="1.5" />
    <path d="M19 18c0 1.8-2.2 3-5.5 3" />
    <circle cx="12.5" cy="21" r="1" fill="currentColor" />
  </svg>
);

export const SkylineAccent = () => (
  <svg className="skyline-art" viewBox="0 0 280 96" fill="none" aria-hidden="true">
    <g stroke="currentColor" strokeWidth="1" opacity="0.52">
      <path d="M0 95h280" />
      <path d="M22 95V62h24v33M50 95V48h28v47M84 95V28l18-10 18 10v67M124 95V56h22v39" />
      <path d="M150 95V20l14-12 14 12v75M182 95V44h30v51M218 95V34l16-8 16 8v61M254 95V60h22v35" />
      <path d="M164 8V2M102 18v-6M56 58h4M64 58h4M56 68h4M64 68h4M92 38h5M104 38h5M92 50h5M104 50h5M157 32h4M167 32h4M157 44h4M167 44h4M190 54h4M200 54h4M228 46h4M238 46h4" />
    </g>
  </svg>
);

export const BuildingsIcon = ({ size = 28 }) => (
  <svg {...iconProps(size)}>
    <path d="M4 20h16" />
    <path d="M6 20V8l5-3v15" />
    <path d="M11 20V11h7v9" />
    <path d="M8.5 11v.01M8.5 14v.01M14 14v.01M16 14v.01M14 17v.01M16 17v.01" strokeWidth="2.1" />
  </svg>
);

export const PercentIcon = ({ size = 26 }) => (
  <svg {...iconProps(size)}>
    <path d="M19 5 5 19" strokeWidth="1.9" />
    <circle cx="7.5" cy="7.5" r="2.7" />
    <circle cx="16.5" cy="16.5" r="2.7" />
  </svg>
);

export const HomeKeyIcon = ({ size = 28 }) => (
  <svg {...iconProps(size)}>
    <path d="M3 11 12 3.5l9 7.5" />
    <path d="M5.5 9.8V20h13V9.8" />
    <circle cx="12" cy="13.2" r="2" />
    <path d="M9.5 19v-1.2a2.5 2.5 0 0 1 5 0V19" />
  </svg>
);

export const LinkedInIcon = ({ size = 15 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M6.9 8.5V19H3.5V8.5h3.4ZM5.2 3.8a2 2 0 1 1 0 4 2 2 0 0 1 0-4ZM20.5 19H17v-5.3c0-1.3 0-2.9-1.8-2.9s-2 1.4-2 2.8V19H9.8V8.5h3.2v1.4h.1c.5-.9 1.6-1.8 3.3-1.8 3.5 0 4.1 2.3 4.1 5.3V19Z" />
  </svg>
);

export const XIcon = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M18.2 2.5h3.3l-7.2 8.2 8.5 10.8h-6.6l-5.2-6.7-5.9 6.7H1.8l7.7-8.8L1.3 2.5h6.8l4.7 6.1 5.4-6.1Zm-1.2 17h1.8L7.2 4.3H5.3L17 19.5Z" />
  </svg>
);

export const InstagramIcon = ({ size = 15 }) => (
  <svg {...iconProps(size)}>
    <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="17.3" cy="6.7" r="0.8" fill="currentColor" stroke="none" />
  </svg>
);

export const YouTubeIcon = ({ size = 15 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" aria-hidden="true">
    <rect x="2.5" y="5.5" width="19" height="13" rx="4" />
    <path d="m10 9.2 5.2 2.8L10 14.8V9.2Z" fill="currentColor" stroke="none" />
  </svg>
);

export const GridIcon = ({ size = 15 }) => (
  <svg {...iconProps(size)}>
    <rect x="3.5" y="3.5" width="6.5" height="6.5" rx="1.4" />
    <rect x="14" y="3.5" width="6.5" height="6.5" rx="1.4" />
    <rect x="3.5" y="14" width="6.5" height="6.5" rx="1.4" />
    <rect x="14" y="14" width="6.5" height="6.5" rx="1.4" />
  </svg>
);

export const StarIcon = ({ size = 25 }) => (
  <svg {...iconProps(size)}>
    <path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9L12 3Z" />
  </svg>
);

export const ArrowLeftIcon = ({ size = 17 }) => (
  <svg {...iconProps(size)}>
    <path d="M19 12H5" />
    <path d="m11 6-6 6 6 6" />
  </svg>
);

export const MailIcon = ({ size = 15 }) => (
  <svg {...iconProps(size)}>
    <rect x="3" y="5" width="18" height="14" rx="2.5" />
    <path d="m3.5 7 8.5 6 8.5-6" />
  </svg>
);

export const LockIcon = ({ size = 15 }) => (
  <svg {...iconProps(size)}>
    <rect x="4.5" y="11" width="15" height="10" rx="2.5" />
    <path d="M8 11V7.5a4 4 0 0 1 8 0V11" />
  </svg>
);

export const UserIcon = ({ size = 15 }) => (
  <svg {...iconProps(size)}>
    <circle cx="12" cy="8.2" r="3.6" />
    <path d="M5 19.5c0-3.3 3.1-5.6 7-5.6s7 2.3 7 5.6" />
  </svg>
);

export const PhoneIcon = ({ size = 15 }) => (
  <svg {...iconProps(size)}>
    <path d="M6.8 3.8h2.6l1.3 4.1-2 1.6a13 13 0 0 0 5.8 5.8l1.6-2 4.1 1.3v2.6a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.8 6a2 2 0 0 1 2-2.2Z" />
  </svg>
);

export const MessageIcon = ({ size = 15 }) => (
  <svg {...iconProps(size)}>
    <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-4.5 3.6V16h-0a1.5 1.5 0 0 1-1.5-1.5v-9Z" />
    <path d="M8 8.5h8M8 11.8h5" />
  </svg>
);

export const ClockIcon = ({ size = 20 }) => (
  <svg {...iconProps(size)}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M12 7.5V12l3 2" />
  </svg>
);

export const CheckCircleIcon = ({ size = 20 }) => (
  <svg {...iconProps(size)}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="m8.5 12.2 2.4 2.4 4.8-5" />
  </svg>
);

export const EditIcon = ({ size = 14 }) => (
  <svg {...iconProps(size)}>
    <path d="M12 20h8" />
    <path d="m16.2 3.8 4 4L8 20H4v-4L16.2 3.8Z" />
  </svg>
);

export const EyeIcon = ({ size = 14 }) => (
  <svg {...iconProps(size)}>
    <path d="M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12Z" />
    <circle cx="12" cy="12" r="2.7" />
  </svg>
);

export const EyeOffIcon = ({ size = 14 }) => (
  <svg {...iconProps(size)}>
    <path d="M3 3l18 18" />
    <path d="M10.6 5.6A9.8 9.8 0 0 1 12 5.5c6 0 9.5 6.5 9.5 6.5a16.8 16.8 0 0 1-3.2 4.1" />
    <path d="M6.2 6.8A16.5 16.5 0 0 0 2.5 12s3.5 6.5 9.5 6.5a9.4 9.4 0 0 0 4.3-1" />
  </svg>
);

export const TrashIcon = ({ size = 14 }) => (
  <svg {...iconProps(size)}>
    <path d="M4 7h16" />
    <path d="M9 7V4.5h6V7" />
    <path d="M6.5 7l.8 12a2 2 0 0 0 2 1.8h5.4a2 2 0 0 0 2-1.8l.8-12" />
    <path d="M10 11v6M14 11v6" />
  </svg>
);
