interface BrandMarkProps {
  className?: string;
}

export function BrandMark({ className = 'w-7 h-7' }: BrandMarkProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="32" height="32" rx="7" fill="#0D4F3C" />
      <path
        d="M16 6.2L18.65 13.35L25.8 16L18.65 18.65L16 25.8L13.35 18.65L6.2 16L13.35 13.35L16 6.2Z"
        fill="#FAF9F6"
      />
      <circle cx="16" cy="16" r="2.2" fill="#0D4F3C" />
    </svg>
  );
}
