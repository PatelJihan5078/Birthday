import React from 'react';

export function RocketIllustration({ className = '' }) {
  return (
    <svg viewBox="0 0 140 200" className={`svg-rocket ${className}`} aria-hidden="true">
      <defs>
        <linearGradient id="rocketHull" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#cbd5e1" />
          <stop offset="45%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#94a3b8" />
        </linearGradient>
        <linearGradient id="rocketCone" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fb923c" />
          <stop offset="100%" stopColor="#ef4444" />
        </linearGradient>
        <linearGradient id="rocketFin" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#c084fc" />
          <stop offset="100%" stopColor="#6366f1" />
        </linearGradient>
        <linearGradient id="rocketWindow" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="100%" stopColor="#2563eb" />
        </linearGradient>
      </defs>

      {/* Left & right fins */}
      <path d="M40 112 L16 146 L42 142 Z" fill="url(#rocketFin)" />
      <path d="M100 112 L124 146 L98 142 Z" fill="url(#rocketFin)" />

      {/* Main hull */}
      <path
        d="M70 16 C92 40 100 78 98 142 L42 142 C40 78 48 40 70 16 Z"
        fill="url(#rocketHull)"
      />

      {/* Nose cone */}
      <path d="M70 14 C82 28 89 42 93 56 L47 56 C51 42 58 28 70 14 Z" fill="url(#rocketCone)" />

      {/* Stripe */}
      <rect x="44" y="124" width="52" height="8" rx="4" fill="#38bdf8" />

      {/* Porthole */}
      <circle cx="70" cy="86" r="18" fill="#1e293b" />
      <circle cx="70" cy="86" r="13.5" fill="url(#rocketWindow)" />
      <text
        x="70"
        y="91"
        textAnchor="middle"
        fill="#ffffff"
        fontSize="12"
        fontWeight="800"
        fontFamily="Orbitron, sans-serif"
      >
        12
      </text>

      {/* Center fin & nozzle */}
      <rect x="66" y="114" width="8" height="32" rx="4" fill="#6366f1" />
      <path d="M52 142 L88 142 L82 154 L58 154 Z" fill="#334155" />
    </svg>
  );
}

export function PlanetIllustration({ colorA = '#38bdf8', colorB = '#818cf8', ringColor = '#fde047' }) {
  const gradId = `planet-${colorA.replace('#', '')}`;
  return (
    <svg viewBox="0 0 120 90" className="svg-planet" aria-hidden="true">
      <defs>
        <radialGradient id={gradId} cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor={colorA} />
          <stop offset="100%" stopColor={colorB} />
        </radialGradient>
      </defs>
      <ellipse
        cx="60"
        cy="47"
        rx="48"
        ry="14"
        fill="none"
        stroke={ringColor}
        strokeWidth="4.5"
        strokeOpacity="0.65"
        transform="rotate(-14 60 47)"
      />
      <circle cx="60" cy="45" r="26" fill={`url(#${gradId})`} />
      <path
        d="M15 53 C35 64 85 60 105 38"
        fill="none"
        stroke={ringColor}
        strokeWidth="4.5"
        strokeLinecap="round"
      />
    </svg>
  );
}
