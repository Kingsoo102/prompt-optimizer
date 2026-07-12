// Brand logo: a dark rounded-square mark with an upward "optimize" spark,
// paired with a wordmark. Colors track the site theme (#0e1311 + green accent).
export function LogoMark({ size = 32, ...props }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Prompt Optimizer"
      {...props}
    >
      <defs>
        <linearGradient id="logoSpark" x1="12" y1="30" x2="28" y2="8" gradientUnits="userSpaceOnUse">
          <stop stopColor="#5ae14c" />
          <stop offset="1" stopColor="#b8ff6e" />
        </linearGradient>
      </defs>

      {/* Dark tile */}
      <rect width="40" height="40" rx="11" fill="#0e1311" />
      <rect x="0.5" y="0.5" width="39" height="39" rx="10.5" stroke="#ffffff" strokeOpacity="0.08" />

      {/* Big four-point spark — the "optimize" burst */}
      <path
        d="M20 9c.9 4.9 2.2 6.2 7.1 7.1-4.9.9-6.2 2.2-7.1 7.1-.9-4.9-2.2-6.2-7.1-7.1C17.8 15.2 19.1 13.9 20 9Z"
        fill="url(#logoSpark)"
      />

      {/* Small companion spark */}
      <path
        d="M28 24c.4 2.1.95 2.65 3 3-2.05.4-2.6.95-3 3-.4-2.05-.95-2.6-3-3 2.05-.35 2.6-.9 3-3Z"
        fill="#5ae14c"
        fillOpacity="0.85"
      />
    </svg>
  )
}

export function Logo({ markSize = 30, showWord = true }) {
  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <LogoMark size={markSize} />
      {showWord && (
        <span
          className="font-schibsted text-black"
          style={{ fontWeight: 600, fontSize: 'clamp(17px, 4.5vw, 21px)', letterSpacing: '-1px' }}
        >
          Prompt<span style={{ color: '#1a7f2e' }}>Optimizer</span>
        </span>
      )}
    </span>
  )
}
