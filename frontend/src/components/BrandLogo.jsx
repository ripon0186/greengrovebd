export function BrandLogo({ light = false, className = '' }) {
  const strokeColor = light ? '#F7F5EF' : '#183D32';
  const accentColor = '#B49A65';

  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <svg
        width="30"
        height="30"
        viewBox="0 0 36 36"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <circle cx="18" cy="18" r="16.5" stroke={strokeColor} strokeOpacity="0.32" strokeWidth="1" />
        <path
          d="M18 28V12M18 19C18 14 23 10.5 27 10.5C27 15.5 23.5 19.5 18 19ZM18 22.5C18 18 13.5 14.5 9.5 14.5C9.5 19 13 22.5 18 22.5Z"
          stroke={strokeColor}
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="18" cy="8.5" r="1.4" fill={accentColor} />
      </svg>
      <span className="flex flex-col leading-none">
        <span
          className={`text-sm sm:text-base font-semibold tracking-[0.22em] uppercase ${
            light ? 'text-[#F7F5EF]' : 'text-[#183D32]'
          }`}
        >
          GREEN GROVE
        </span>
        <span
          className={`text-[9px] tracking-[0.34em] uppercase mt-1 ${
            light ? 'text-[#A8B5A0]' : 'text-[#557A5C]'
          }`}
        >
          BANGLADESH
        </span>
      </span>
    </span>
  );
}

export function formatBDT(amount) {
  return `৳${Number(amount || 0).toLocaleString('en-BD')}`;
}
