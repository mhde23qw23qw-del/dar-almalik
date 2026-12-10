import { useState } from 'react';
import { Package } from 'lucide-react';

interface ProductArtworkProps {
  src: string;
  alt: string;
  className?: string;
}

function BespokeStudioSvg({ variant }: { variant: string }) {
  if (variant === 'svg:tea-set') {
    return (
      <svg viewBox="0 0 400 300" className="w-full h-full" aria-hidden="true">
        <defs>
          <linearGradient id="ivoryBg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#F5EFE7" />
            <stop offset="100%" stopColor="#EAE0D3" />
          </linearGradient>
          <linearGradient id="goldTrim" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#E6C76B" />
            <stop offset="100%" stopColor="#B88E26" />
          </linearGradient>
          <linearGradient id="carafeBody" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="65%" stopColor="#F8F4EE" />
            <stop offset="100%" stopColor="#E4D9CB" />
          </linearGradient>
        </defs>
        <rect width="400" height="300" fill="url(#ivoryBg)" />
        <ellipse cx="200" cy="245" rx="125" ry="18" fill="#D5C8B8" opacity="0.55" />
        <rect x="85" y="222" width="230" height="22" rx="4" fill="#DDD2C3" />
        <rect x="85" y="222" width="230" height="5" rx="2" fill="#EFE7DC" />
        {/* Thermal Carafe */}
        <path
          d="M155 102 C145 140, 138 188, 145 222 L215 222 C222 188, 215 140, 205 102 Z"
          fill="url(#carafeBody)"
          stroke="#D7CBBC"
          strokeWidth="1.5"
        />
        <path d="M148 102 L212 102 L203 78 L157 78 Z" fill="#800020" />
        <rect x="167" y="66" width="26" height="12" rx="4" fill="url(#goldTrim)" />
        {/* Handle */}
        <path
          d="M208 112 C242 112, 242 184, 214 190"
          fill="none"
          stroke="url(#goldTrim)"
          strokeWidth="8"
          strokeLinecap="round"
        />
        {/* Spout */}
        <path d="M153 108 L130 100 L147 125 Z" fill="url(#goldTrim)" />
        {/* Companion Cup */}
        <rect x="242" y="182" width="46" height="40" rx="10" fill="#FFFFFF" stroke="#D7CBBC" />
        <rect x="242" y="182" width="46" height="5" fill="url(#goldTrim)" />
        <path
          d="M288 192 C300 192, 300 212, 288 212"
          fill="none"
          stroke="url(#goldTrim)"
          strokeWidth="4"
        />
      </svg>
    );
  }

  if (variant === 'svg:air-purifier') {
    return (
      <svg viewBox="0 0 400 300" className="w-full h-full" aria-hidden="true">
        <defs>
          <linearGradient id="airBg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#F4F0EA" />
            <stop offset="100%" stopColor="#E6DFD5" />
          </linearGradient>
          <linearGradient id="cylBody" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="55%" stopColor="#F5F3EF" />
            <stop offset="100%" stopColor="#DCD6CE" />
          </linearGradient>
        </defs>
        <rect width="400" height="300" fill="url(#airBg)" />
        <rect x="90" y="228" width="220" height="18" rx="4" fill="#D4CBBF" />
        <rect x="148" y="64" width="104" height="164" rx="22" fill="url(#cylBody)" stroke="#D0C7BB" />
        <ellipse cx="200" cy="68" rx="46" ry="8" fill="#800020" opacity="0.9" />
        <rect x="162" y="135" width="76" height="72" rx="8" fill="#E8E2D9" />
        {/* Perforated grille lines */}
        <line x1="172" y1="148" x2="228" y2="148" stroke="#BEB4A6" strokeWidth="3" strokeDasharray="3 5" />
        <line x1="172" y1="162" x2="228" y2="162" stroke="#BEB4A6" strokeWidth="3" strokeDasharray="3 5" />
        <line x1="172" y1="176" x2="228" y2="176" stroke="#BEB4A6" strokeWidth="3" strokeDasharray="3 5" />
        <line x1="172" y1="190" x2="228" y2="190" stroke="#BEB4A6" strokeWidth="3" strokeDasharray="3 5" />
        {/* Gold ring control */}
        <circle cx="200" cy="100" r="14" fill="none" stroke="#D4AF37" strokeWidth="3" />
        <circle cx="200" cy="100" r="5" fill="#800020" />
      </svg>
    );
  }

  if (variant === 'svg:smart-lamp') {
    return (
      <svg viewBox="0 0 400 300" className="w-full h-full" aria-hidden="true">
        <rect width="400" height="300" fill="#F3ECE3" />
        <rect x="85" y="226" width="230" height="16" rx="4" fill="#D5C8B7" />
        {/* Wireless Charging Base */}
        <rect x="135" y="206" width="130" height="20" rx="8" fill="#2A1D21" />
        <circle cx="230" cy="206" r="18" fill="#D4AF37" opacity="0.28" />
        <circle cx="230" cy="206" r="6" fill="#D4AF37" />
        {/* Stem */}
        <path d="M168 206 L168 88 L268 88" fill="none" stroke="#800020" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M168 206 L168 88 L268 88" fill="none" stroke="#D4AF37" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        {/* Warm glow */}
        <polygon points="188,94 268,94 290,206 165,206" fill="#FBE5A2" opacity="0.32" />
        <rect x="195" y="84" width="76" height="8" rx="4" fill="#D4AF37" />
      </svg>
    );
  }

  // svg:kitchen-scale or fallback
  return (
    <svg viewBox="0 0 400 300" className="w-full h-full" aria-hidden="true">
      <rect width="400" height="300" fill="#F5EFE8" />
      <rect x="85" y="222" width="230" height="18" rx="4" fill="#D6C9B8" />
      {/* Scale base */}
      <rect x="122" y="168" width="156" height="54" rx="12" fill="#231B1E" />
      {/* Brushed steel platform */}
      <rect x="115" y="152" width="170" height="18" rx="6" fill="#D9D4CE" stroke="#B7B0A7" />
      {/* Digital display */}
      <rect x="164" y="184" width="72" height="24" rx="5" fill="#120E10" />
      <text x="200" y="201" textAnchor="middle" fill="#D4AF37" fontSize="13" fontWeight="700" fontFamily="monospace">
        018.5 g
      </text>
      {/* Accent bowl */}
      <path d="M150 105 L250 105 L235 152 L165 152 Z" fill="#800020" />
      <rect x="148" y="102" width="104" height="5" rx="2.5" fill="#D4AF37" />
    </svg>
  );
}

export function ProductArtwork({ src, alt, className = '' }: ProductArtworkProps) {
  const [hasError, setHasError] = useState(false);

  if (src.startsWith('svg:')) {
    return (
      <div className={`w-full h-full overflow-hidden bg-[#F4EFE8] ${className}`}>
        <BespokeStudioSvg variant={src} />
      </div>
    );
  }

  if (hasError || !src) {
    return (
      <div
        className={`w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#F6F1EA] to-[#EAE0D2] text-[#800020]/70 p-4 text-center ${className}`}
      >
        <Package className="w-9 h-9 mb-2 stroke-[1.5]" />
        <span className="text-xs font-medium line-clamp-2 max-w-[180px]">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      loading="lazy"
      onError={() => setHasError(true)}
      className={`w-full h-full object-cover ${className}`}
    />
  );
}
