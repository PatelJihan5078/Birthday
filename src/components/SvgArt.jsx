import React from 'react';

export function RoyalCrestIllustration({ ignited = false }) {
  return (
    <svg viewBox="0 0 220 220" className={`svg-crest ${ignited ? 'is-ignited' : ''}`} aria-hidden="true">
      <defs>
        <linearGradient id="goldGradMain" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fffbeb" />
          <stop offset="30%" stopColor="#fde68a" />
          <stop offset="65%" stopColor="#d4a243" />
          <stop offset="100%" stopColor="#926619" />
        </linearGradient>
        <linearGradient id="goldDark" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#f7d06b" />
          <stop offset="100%" stopColor="#7c5412" />
        </linearGradient>
        <radialGradient id="obsidianCore" cx="40%" cy="35%" r="70%">
          <stop offset="0%" stopColor="#26221b" />
          <stop offset="65%" stopColor="#0d0c0f" />
          <stop offset="100%" stopColor="#050507" />
        </radialGradient>
      </defs>

      {/* Outer astrolabe halo */}
      <circle
        cx="110"
        cy="118"
        r="88"
        fill="none"
        stroke="url(#goldGradMain)"
        strokeWidth="1.4"
        strokeDasharray="6 6"
        opacity="0.6"
      />
      <circle
        cx="110"
        cy="118"
        r="74"
        fill="none"
        stroke="url(#goldGradMain)"
        strokeWidth="2.2"
        opacity="0.85"
      />

      {/* Side diamond accents */}
      <polygon points="22,118 30,110 38,118 30,126" fill="url(#goldGradMain)" />
      <polygon points="182,118 190,110 198,118 190,126" fill="url(#goldGradMain)" />
      <polygon points="110,200 117,192 124,200 117,208" fill="url(#goldGradMain)" opacity="0.85" />

      {/* Royal Crown perched above medallion */}
      <g transform="translate(0, -4)">
        <path
          d="M72 62 L64 34 L90 48 L110 24 L130 48 L156 34 L148 62 Z"
          fill="url(#goldGradMain)"
          stroke="#fffbeb"
          strokeWidth="1"
          strokeLinejoin="round"
        />
        <rect x="71" y="62" width="78" height="9" rx="4" fill="url(#goldDark)" />
        <circle cx="64" cy="31" r="4" fill="#fffbeb" />
        <circle cx="110" cy="21" r="5" fill="#fffbeb" />
        <circle cx="156" cy="31" r="4" fill="#fffbeb" />
      </g>

      {/* Central Obsidian Shield/Medallion */}
      <circle cx="110" cy="126" r="56" fill="url(#obsidianCore)" stroke="url(#goldGradMain)" strokeWidth="3.5" />
      <circle cx="110" cy="126" r="48" fill="none" stroke="url(#goldGradMain)" strokeWidth="1" strokeOpacity="0.45" />

      {/* "LEVEL" & "12" */}
      <text
        x="110"
        y="102"
        textAnchor="middle"
        fill="#fde68a"
        fontSize="10"
        fontWeight="700"
        letterSpacing="3.5"
        fontFamily="Orbitron, sans-serif"
      >
        LEVEL
      </text>
      <text
        x="110"
        y="148"
        textAnchor="middle"
        fill="url(#goldGradMain)"
        fontSize="48"
        fontWeight="800"
        fontFamily="Orbitron, sans-serif"
      >
        12
      </text>
      <text
        x="110"
        y="167"
        textAnchor="middle"
        fill="#d4a243"
        fontSize="9"
        fontWeight="700"
        letterSpacing="2.5"
        fontFamily="Space Grotesk, sans-serif"
      >
        VIP EDITION
      </text>
    </svg>
  );
}

export function GoldMedallionIllustration({ number = '01' }) {
  return (
    <svg viewBox="0 0 110 110" className="svg-medallion" aria-hidden="true">
      <defs>
        <linearGradient id="sealGold" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fffbeb" />
          <stop offset="45%" stopColor="#f7d06b" />
          <stop offset="100%" stopColor="#926619" />
        </linearGradient>
      </defs>
      <circle cx="55" cy="55" r="44" fill="#0d0c10" stroke="url(#sealGold)" strokeWidth="2.5" />
      <circle cx="55" cy="55" r="36" fill="none" stroke="url(#sealGold)" strokeWidth="1" strokeDasharray="4 4" />
      <path d="M40 44 L36 33 L48 39 L55 29 L62 39 L74 33 L70 44 Z" fill="url(#sealGold)" />
      <text
        x="55"
        y="71"
        textAnchor="middle"
        fill="url(#sealGold)"
        fontSize="20"
        fontWeight="800"
        fontFamily="Orbitron, sans-serif"
      >
        {number}
      </text>
    </svg>
  );
}
