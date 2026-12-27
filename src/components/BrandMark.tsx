export function BrandMark({ size = 28 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect width="32" height="32" rx="9" fill="var(--accent)" />
      <rect
        x="7"
        y="9.5"
        width="18"
        height="13"
        rx="3"
        stroke="white"
        strokeWidth="1.75"
      />
      <path d="M7 14h18" stroke="white" strokeWidth="1.75" />
      <circle cx="21" cy="18.25" r="1.4" fill="white" />
    </svg>
  );
}
