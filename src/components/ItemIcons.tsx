import React from 'react';

// ============================================================================
// BESPOKE BSS ITEM ICONS (Unique visual appearance for every Tool, Bag & Mask)
// ============================================================================

interface IconProps {
  className?: string;
  primaryColor?: string;
  accentColor?: string;
}

interface ToolIconProps extends IconProps {
  toolId: string;
}

interface BagIconProps extends IconProps {
  bagId: string;
}

interface MaskIconProps extends IconProps {
  maskId: string;
}

interface BootIconProps {
  bootId: string;
  color?: string;
  className?: string;
}

// ----------------------------------------------------------------------------
// TOOL / COLLECTOR / WAND ICONS
// ----------------------------------------------------------------------------
export const ToolVisualIcon: React.FC<ToolIconProps> = ({
  toolId,
  primaryColor = '#a16207',
  accentColor = '#fef3c7',
  className = 'h-7 w-7',
}) => {
  switch (toolId) {
    case 'starter_shovel':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <line x1="7" y1="25" x2="20" y2="12" stroke="#854d0e" strokeWidth="3" strokeLinecap="round" />
          <path d="M5 27L9 23" stroke="#5c3308" strokeWidth="3" strokeLinecap="round" />
          <rect x="18" y="10" width="3" height="3" fill="#cbd5e1" transform="rotate(-45 18 10)" />
          <path d="M19 13L26 6C28 4 30 6 28 8L21 15Z" fill="#94a3b8" stroke="#475569" strokeWidth="1.2" />
          <path d="M22 10L25 7" stroke="#e2e8f0" strokeWidth="1.2" strokeLinecap="round" />
        </svg>
      );

    case 'old_shovel':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <line x1="7" y1="25" x2="19" y2="13" stroke="#52525b" strokeWidth="3" strokeLinecap="round" />
          <line x1="10" y1="22" x2="13" y2="19" stroke="#d4d4d8" strokeWidth="1.5" />
          <path d="M18 14L25 7C27 5 29 7 27 9L23 13L22 15L20 16Z" fill="#78716c" stroke="#292524" strokeWidth="1.4" />
          <circle cx="24" cy="9" r="1" fill="#fde68a" />
        </svg>
      );

    case 'basic_shovel':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <line x1="7" y1="25" x2="19" y2="13" stroke="#854d0e" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M18 14L22 10C24 8 28 7 28 11C28 15 25 18 21 17L18 14Z" fill="#16a34a" stroke="#14532d" strokeWidth="1.4" />
          <path d="M20 15L26 9" stroke="#86efac" strokeWidth="1.2" strokeLinecap="round" />
        </svg>
      );

    case 'super_shovel':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <line x1="6" y1="26" x2="18" y2="14" stroke="#0369a1" strokeWidth="3" strokeLinecap="round" />
          <circle cx="12" cy="20" r="1.5" fill="#38bdf8" />
          <path d="M17 15L22 10L27 6C28 8 27 11 25 12L28 15C26 17 23 16 21 15L17 18Z" fill="#2563eb" stroke="#1d4ed8" strokeWidth="1.4" />
          <circle cx="23" cy="12" r="2.2" fill="#38bdf8" stroke="#ffffff" strokeWidth="0.8" />
        </svg>
      );

    case 'strong_shovel':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <line x1="6" y1="26" x2="17" y2="15" stroke="#7f1d1d" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M16 16L21 11L24 13L26 9L29 12L25 16L27 18L21 21L16 16Z" fill="#dc2626" stroke="#450a0a" strokeWidth="1.4" />
          <path d="M20 15L25 11" stroke="#fca5a5" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );

    case 'reinforced_shovel':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <line x1="6" y1="26" x2="17" y2="15" stroke="#334155" strokeWidth="3.6" strokeLinecap="round" />
          <rect x="15" y="7" width="12" height="12" rx="2" transform="rotate(-45 15 7)" fill="#475569" stroke="#0f172a" strokeWidth="1.6" />
          <circle cx="23.5" cy="8.5" r="1.2" fill="#cbd5e1" />
          <circle cx="27.5" cy="12.5" r="1.2" fill="#cbd5e1" />
          <circle cx="19.5" cy="12.5" r="1.2" fill="#cbd5e1" />
        </svg>
      );

    case 'golden_shovel':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <line x1="6" y1="26" x2="18" y2="14" stroke="#b45309" strokeWidth="3" strokeLinecap="round" />
          <path d="M17 15L23 9C26 6 30 7 29 11L25 16C24 19 20 19 18 16Z" fill="#facc15" stroke="#78350f" strokeWidth="1.5" />
          <polygon points="24,9 25.5,12 28.5,12 26,14 27,17 24,15 21,17 22,14 19.5,12 22.5,12" fill="#fef08a" stroke="#b45309" strokeWidth="0.6" />
        </svg>
      );

    case 'elite_shovel':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <line x1="6" y1="26" x2="18" y2="14" stroke="#3b0764" strokeWidth="3" strokeLinecap="round" />
          <path d="M17 15C19 11 23 8 28 6C27 12 25 16 20 19C18 20 16 18 17 15Z" fill="#9333ea" stroke="#581c87" strokeWidth="1.5" />
          <path d="M21 14L25 10" stroke="#f3e8ff" strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="23" cy="12" r="1.8" fill="#d8b4fe" />
        </svg>
      );

    case 'royal_shovel':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <line x1="6" y1="26" x2="18" y2="14" stroke="#881337" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M17 15L22 10L24 7L26 10L29 7L29 13L26 16L22 18Z" fill="#be123c" stroke="#4c0519" strokeWidth="1.4" />
          <polygon points="23,5 24.5,8 26.5,5 28.5,8 30,5 29,11 23,11" fill="#facc15" stroke="#854d0e" strokeWidth="0.8" />
          <circle cx="26" cy="12" r="1.5" fill="#f43f5e" stroke="#ffe4e6" strokeWidth="0.6" />
        </svg>
      );

    case 'celestial_shovel':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <line x1="5" y1="27" x2="18" y2="14" stroke="#0284c7" strokeWidth="3" strokeLinecap="round" />
          <path d="M17 15L23 8L30 3L25 10L27 15L21 17Z" fill="#f8fafc" stroke="#38bdf8" strokeWidth="1.5" />
          <circle cx="24" cy="9" r="2.5" fill="#38bdf8" />
          <circle cx="16" cy="12" r="1" fill="#7dd3fc" />
          <circle cx="27" cy="6" r="1.2" fill="#ffffff" />
        </svg>
      );

    case 'squize_wand':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <line x1="6" y1="26" x2="19" y2="13" stroke="#b45309" strokeWidth="3" strokeLinecap="round" />
          <circle cx="23" cy="9" r="6" fill="#ea580c" stroke="#7c2d12" strokeWidth="1.4" />
          <path d="M23 5C25 5 27 7 27 9C27 11 25 13 23 13C21 13 20 11 20 9C20 7.5 21 6.5 22 6.5" stroke="#fef08a" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );

    case 'super_wand':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <line x1="6" y1="26" x2="19" y2="13" stroke="#075985" strokeWidth="3" strokeLinecap="round" />
          <path d="M18 14L22 8L25 5M21 16L26 12L29 9" stroke="#0284c7" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="24" cy="8" r="3.2" fill="#38bdf8" stroke="#ffffff" strokeWidth="1" />
          <path d="M22 8L24 6L23 9L26 8" stroke="#ffffff" strokeWidth="1.2" strokeLinecap="round" />
        </svg>
      );

    case 'spirit_wand':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <line x1="6" y1="26" x2="18" y2="14" stroke="#831843" strokeWidth="3" strokeLinecap="round" />
          {/* 5 Petal Sakura Blossom */}
          <circle cx="24" cy="6" r="3.2" fill="#f472b6" opacity="0.9" />
          <circle cx="28" cy="10" r="3.2" fill="#f472b6" opacity="0.9" />
          <circle cx="26" cy="15" r="3.2" fill="#f472b6" opacity="0.9" />
          <circle cx="20" cy="13" r="3.2" fill="#f472b6" opacity="0.9" />
          <circle cx="19" cy="8" r="3.2" fill="#f472b6" opacity="0.9" />
          <circle cx="24" cy="10" r="2.5" fill="#fef08a" stroke="#db2777" strokeWidth="1" />
        </svg>
      );

    case 'red_wand':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <line x1="6" y1="26" x2="19" y2="13" stroke="#450a0a" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M16 15L23 8L30 3M19 17L27 12L29 17" stroke="#dc2626" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="24" cy="9" r="3.5" fill="#b91c1c" stroke="#fca5a5" strokeWidth="1.2" />
          <path d="M23 7C24 6 25 8 26 9C25 10 23 10 23 7Z" fill="#fef08a" />
        </svg>
      );

    case 'blue_wand':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <line x1="6" y1="26" x2="19" y2="13" stroke="#172554" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M17 15C19 12 22 9 27 7C25 11 25 14 22 17Z" fill="#1d4ed8" />
          <path d="M20 18C23 16 26 16 30 14C28 19 25 21 21 19Z" fill="#2563eb" />
          <path d="M24 5C26 7 28 10 27 12C25 14 22 13 22 11C22 9 24 5 24 5Z" fill="#60a5fa" stroke="#dbeafe" strokeWidth="1" />
        </svg>
      );

    case 'green_wand':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <line x1="6" y1="26" x2="19" y2="13" stroke="#052e16" strokeWidth="3" strokeLinecap="round" />
          {/* Clover Head */}
          <circle cx="21" cy="7" r="3" fill="#22c55e" />
          <circle cx="27" cy="7" r="3" fill="#22c55e" />
          <circle cx="21" cy="13" r="3" fill="#16a34a" />
          <circle cx="27" cy="13" r="3" fill="#16a34a" />
          <circle cx="24" cy="10" r="1.8" fill="#86efac" />
        </svg>
      );

    case 'white_wand':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <line x1="6" y1="26" x2="19" y2="13" stroke="#cbd5e1" strokeWidth="3" strokeLinecap="round" />
          {/* Angel Wings */}
          <path d="M18 12C16 8 18 5 22 5C21 8 20 11 18 12Z" fill="#fef08a" stroke="#eab308" strokeWidth="0.8" />
          <path d="M27 15C29 11 29 7 26 7C25 10 25 13 27 15Z" fill="#fef08a" stroke="#eab308" strokeWidth="0.8" />
          <polygon points="24,4 26,8 30,10 26,12 24,16 22,12 18,10 22,8" fill="#ffffff" stroke="#94a3b8" strokeWidth="1" />
        </svg>
      );

    case 'black_wand':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <line x1="6" y1="26" x2="19" y2="13" stroke="#09090b" strokeWidth="3.4" strokeLinecap="round" />
          <path d="M18 14C20 9 24 5 30 4C27 10 25 15 19 18Z" fill="#18181b" stroke="#7e22ce" strokeWidth="1.4" />
          <circle cx="22" cy="11" r="3.2" fill="#581c87" />
          <circle cx="22" cy="11" r="1.6" fill="#c084fc" />
        </svg>
      );

    case 'rainbow_shovel':
      return (
        <svg viewBox="0 0 32 32" className={`${className} animate-rainbow-shift`} fill="none">
          <defs>
            <linearGradient id="rbShovelStaff" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#ec4899" />
              <stop offset="25%" stopColor="#8b5cf6" />
              <stop offset="50%" stopColor="#3b82f6" />
              <stop offset="75%" stopColor="#10b981" />
              <stop offset="100%" stopColor="#f59e0b" />
            </linearGradient>
            <linearGradient id="rbShovelBlade" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#f43f5e" />
              <stop offset="20%" stopColor="#fb923c" />
              <stop offset="40%" stopColor="#facc15" />
              <stop offset="60%" stopColor="#4ade80" />
              <stop offset="80%" stopColor="#38bdf8" />
              <stop offset="100%" stopColor="#c084fc" />
            </linearGradient>
          </defs>
          <line x1="6" y1="26" x2="18" y2="14" stroke="url(#rbShovelStaff)" strokeWidth="3.6" strokeLinecap="round" />
          <path d="M16 14L23 6L30 3L27 12L19 18Z" fill="url(#rbShovelBlade)" stroke="#ffffff" strokeWidth="1.6" />
          <polygon points="24,7 26,10 23,12 21,9" fill="#ffffff" opacity="0.9" />
          <polygon points="25,4 27,6 25,7 23,5" fill="#fef08a" />
          <circle cx="23" cy="9" r="1.5" fill="#ffffff" />
          <circle cx="8" cy="24" r="2.2" fill="#f43f5e" stroke="#ffffff" strokeWidth="0.8" />
        </svg>
      );

    case 'peak_shovel':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <line x1="6" y1="26" x2="18" y2="14" stroke="#881337" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M16 14L22 5L29 3L27 10L18 16Z" fill="#f43f5e" stroke="#fde047" strokeWidth="1.6" />
          <polygon points="23,7 25,9 23,11 21,9" fill="#fef08a" />
          <path d="M24 2L25 4L27 5L25 6L24 8L23 6L21 5L23 4Z" fill="#fde047" />
        </svg>
      );

    default:
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <line x1="7" y1="25" x2="20" y2="12" stroke="#854d0e" strokeWidth="3" strokeLinecap="round" />
          <circle cx="23" cy="9" r="5" fill={primaryColor} stroke={accentColor} strokeWidth="1.5" />
        </svg>
      );
  }
};

// ----------------------------------------------------------------------------
// BACKPACK / CONTAINER ICONS
// ----------------------------------------------------------------------------
export const BagVisualIcon: React.FC<BagIconProps> = ({
  bagId,
  primaryColor = '#a16207',
  accentColor = '#fde68a',
  className = 'h-7 w-7',
}) => {
  switch (bagId) {
    case 'starter_bag':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <rect x="7" y="9" width="18" height="18" rx="4" fill="#a16207" stroke="#451a03" strokeWidth="1.8" />
          <path d="M11 9V6C11 4.9 11.9 4 13 4H19C20.1 4 21 4.9 21 6V9" stroke="#451a03" strokeWidth="1.8" />
          <line x1="11" y1="9" x2="11" y2="27" stroke="#78350f" strokeWidth="1.5" />
          <line x1="21" y1="9" x2="21" y2="27" stroke="#78350f" strokeWidth="1.5" />
          <rect x="13" y="14" width="6" height="5" rx="1" fill="#facc15" stroke="#854d0e" strokeWidth="1" />
        </svg>
      );

    case 'old_bag':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <path d="M8 11C8 9 9.5 8 11.5 8H20.5C22.5 8 24 9 24 11V24C24 26 22 27 20 27H12C10 27 8 26 8 24Z" fill="#78716c" stroke="#292524" strokeWidth="1.8" />
          <path d="M12 7V5H20V7" stroke="#292524" strokeWidth="1.6" />
          <path d="M14 16L18 20M18 16L14 20" stroke="#e7e5e4" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );

    case 'basic_bag':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          {/* Canister with glass gauge */}
          <rect x="9" y="8" width="14" height="20" rx="4" fill="#16a34a" stroke="#052e16" strokeWidth="1.8" />
          <rect x="11" y="5" width="10" height="3" rx="1.5" fill="#cbd5e1" stroke="#052e16" strokeWidth="1.2" />
          <rect x="14" y="11" width="4" height="13" rx="2" fill="#bbf7d0" stroke="#15803d" strokeWidth="1" />
        </svg>
      );

    case 'super_bag':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <rect x="8" y="8" width="16" height="20" rx="5" fill="#2563eb" stroke="#1e3a8a" strokeWidth="1.8" />
          <circle cx="12" cy="5" r="2" fill="#94a3b8" stroke="#1e3a8a" strokeWidth="1" />
          <circle cx="20" cy="5" r="2" fill="#94a3b8" stroke="#1e3a8a" strokeWidth="1" />
          <rect x="11" y="12" width="10" height="12" rx="2" fill="#60a5fa" />
          <line x1="8" y1="17" x2="24" y2="17" stroke="#93c5fd" strokeWidth="1.4" />
        </svg>
      );

    case 'strong_bag':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <rect x="7" y="8" width="18" height="19" rx="2" fill="#dc2626" stroke="#450a0a" strokeWidth="2" />
          <rect x="5" y="6" width="5" height="5" fill="#18181b" />
          <rect x="22" y="6" width="5" height="5" fill="#18181b" />
          <rect x="5" y="24" width="5" height="5" fill="#18181b" />
          <rect x="22" y="24" width="5" height="5" fill="#18181b" />
          <line x1="10" y1="14" x2="22" y2="14" stroke="#fecaca" strokeWidth="1.5" />
          <line x1="10" y1="20" x2="22" y2="20" stroke="#fecaca" strokeWidth="1.5" />
        </svg>
      );

    case 'reinforced_bag':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <polygon points="16,6 25,11 25,23 16,28 7,23 7,11" fill="#475569" stroke="#0f172a" strokeWidth="2" />
          <circle cx="16" cy="17" r="4.5" fill="#1e293b" stroke="#cbd5e1" strokeWidth="1.2" />
          <circle cx="16" cy="17" r="2" fill="#38bdf8" />
        </svg>
      );

    case 'golden_bag':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <rect x="8" y="7" width="16" height="21" rx="4" fill="#eab308" stroke="#713f12" strokeWidth="1.8" />
          <line x1="8" y1="12" x2="24" y2="12" stroke="#fef08a" strokeWidth="1.8" />
          <line x1="8" y1="22" x2="24" y2="22" stroke="#fef08a" strokeWidth="1.8" />
          <polygon points="16,14 19,16 19,19 16,21 13,19 13,16" fill="#fef08a" stroke="#854d0e" strokeWidth="1" />
        </svg>
      );

    case 'elite_bag':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <path d="M10 9C10 6 13 4 16 4C19 4 22 6 22 9V23C22 26 19 28 16 28C13 28 10 26 10 23Z" fill="#9333ea" stroke="#3b0764" strokeWidth="1.8" />
          <polygon points="16,10 20,16 16,22 12,16" fill="#d8b4fe" stroke="#ffffff" strokeWidth="1" />
        </svg>
      );

    case 'royal_bag':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <rect x="7" y="10" width="18" height="17" rx="3" fill="#be123c" stroke="#4c0519" strokeWidth="2" />
          <path d="M7 10C7 7 10 5 16 5C22 5 25 7 25 10" fill="#e11d48" stroke="#4c0519" strokeWidth="1.6" />
          <rect x="13" y="15" width="6" height="6" rx="1" fill="#facc15" stroke="#78350f" strokeWidth="1.2" />
          <circle cx="16" cy="18" r="1.2" fill="#881337" />
        </svg>
      );

    case 'celestial_bag':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          {/* Wings */}
          <path d="M9 13C4 11 3 17 8 20Z" fill="#fde047" stroke="#b45309" strokeWidth="1" />
          <path d="M23 13C28 11 29 17 24 20Z" fill="#fde047" stroke="#b45309" strokeWidth="1" />
          <rect x="10" y="7" width="12" height="20" rx="4" fill="#f8fafc" stroke="#0284c7" strokeWidth="1.8" />
          <circle cx="16" cy="16" r="3.5" fill="#38bdf8" />
        </svg>
      );

    case 'squize_bag':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <rect x="9" y="8" width="14" height="20" rx="3" fill="#ea580c" stroke="#7c2d12" strokeWidth="1.8" />
          <path d="M7 12C6 15 6 19 7 22" stroke="#fdba74" strokeWidth="2" strokeLinecap="round" />
          <circle cx="16" cy="17" r="4" fill="#ffedd5" stroke="#c2410c" strokeWidth="1.2" />
          <line x1="16" y1="17" x2="18" y2="15" stroke="#ea580c" strokeWidth="1.4" />
        </svg>
      );

    case 'super_bag_25':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <rect x="6" y="8" width="9" height="19" rx="3" fill="#0284c7" stroke="#0c4a6e" strokeWidth="1.6" />
          <rect x="17" y="8" width="9" height="19" rx="3" fill="#0284c7" stroke="#0c4a6e" strokeWidth="1.6" />
          <line x1="13" y1="13" x2="19" y2="13" stroke="#facc15" strokeWidth="2" />
          <line x1="13" y1="21" x2="19" y2="21" stroke="#facc15" strokeWidth="2" />
        </svg>
      );

    case 'spirit_bag':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <path d="M16 5C11 8 8 14 8 20C8 25 11 27 16 27C21 27 24 25 24 20C24 14 21 8 16 5Z" fill="#ec4899" stroke="#831843" strokeWidth="1.8" />
          <path d="M16 11C13 14 13 18 16 21C19 18 19 14 16 11Z" fill="#fbcfe8" stroke="#db2777" strokeWidth="1" />
          <circle cx="16" cy="16" r="2" fill="#fde047" />
        </svg>
      );

    case 'cloud_bag':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <path d="M12 25H20C23 25 25 23 25 20C25 17 23 15 20 15C20 11 16 9 13 11C10 11 8 14 8 17C6 17 5 19 5 21C5 23 7 25 10 25" fill="#bae6fd" stroke="#0284c7" strokeWidth="1.8" />
          <circle cx="14" cy="17" r="1.5" fill="#ffffff" />
          <circle cx="19" cy="19" r="1.5" fill="#ffffff" />
        </svg>
      );

    case 'mythic_bag':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          {/* Astral wings */}
          <path d="M8 12C3 9 2 17 7 21Z" fill="#facc15" stroke="#78350f" strokeWidth="1" />
          <path d="M24 12C29 9 30 17 25 21Z" fill="#facc15" stroke="#78350f" strokeWidth="1" />
          <rect x="9" y="7" width="14" height="20" rx="3" fill="#8b5cf6" stroke="#3b0764" strokeWidth="2" />
          <circle cx="16" cy="16" r="4.5" fill="#2e1065" stroke="#fde047" strokeWidth="1.2" />
          <polygon points="16,13 17,15.5 19.5,16 17,16.5 16,19 15,16.5 12.5,16 15,15.5" fill="#fef08a" />
        </svg>
      );

    case 'rainbow_bag':
      return (
        <svg viewBox="0 0 32 32" className={`${className} animate-rainbow-shift`} fill="none">
          <defs>
            <linearGradient id="rbBagGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#f43f5e" />
              <stop offset="20%" stopColor="#fb923c" />
              <stop offset="40%" stopColor="#facc15" />
              <stop offset="60%" stopColor="#22c55e" />
              <stop offset="80%" stopColor="#06b6d4" />
              <stop offset="100%" stopColor="#a855f7" />
            </linearGradient>
            <linearGradient id="rbBagWings" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#ec4899" />
              <stop offset="50%" stopColor="#38bdf8" />
              <stop offset="100%" stopColor="#fde047" />
            </linearGradient>
          </defs>
          <path d="M7 11C2 8 2 18 7 22Z" fill="url(#rbBagWings)" stroke="#ffffff" strokeWidth="1" />
          <path d="M25 11C30 8 30 18 25 22Z" fill="url(#rbBagWings)" stroke="#ffffff" strokeWidth="1" />
          <rect x="8" y="6" width="16" height="21" rx="4" fill="url(#rbBagGrad)" stroke="#ffffff" strokeWidth="1.8" />
          <rect x="11" y="9" width="10" height="13" rx="2" fill="rgba(255,255,255,0.25)" stroke="#ffffff" strokeWidth="1" />
          <polygon points="16,11 18,14.5 21,15 18.5,17 19,20 16,18 13,20 13.5,17 11,15 14,14.5" fill="#ffffff" />
          <path d="M12 6V4H20V6" stroke="#ffffff" strokeWidth="1.8" />
        </svg>
      );

    case 'peak_bag':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <path d="M7 12L4 9V19L7 21Z" fill="#fde047" stroke="#881337" strokeWidth="1" />
          <path d="M25 12L28 9V19L25 21Z" fill="#fde047" stroke="#881337" strokeWidth="1" />
          <rect x="8" y="6" width="16" height="21" rx="3.5" fill="#e11d48" stroke="#fde047" strokeWidth="1.8" />
          <polygon points="16,10 19,16 16,22 13,16" fill="#fef08a" stroke="#881337" strokeWidth="1" />
          <path d="M12 6V4H20V6" stroke="#fde047" strokeWidth="1.8" />
        </svg>
      );

    default:
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <rect x="8" y="8" width="16" height="19" rx="3" fill={primaryColor} stroke={accentColor} strokeWidth="1.8" />
        </svg>
      );
  }
};

// ----------------------------------------------------------------------------
// MASK ICONS
// ----------------------------------------------------------------------------
export const MaskVisualIcon: React.FC<MaskIconProps> = ({
  maskId,
  primaryColor = '#2563eb',
  accentColor = '#7dd3fc',
  className = 'h-7 w-7',
}) => {
  switch (maskId) {
    case 'blue_mask':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          {/* Cobalt visor with aerodynamic side fins and glowing cyan eyes */}
          <path d="M7 11L11 8H21L25 11L24 21L16 27L8 21Z" fill="#2563eb" stroke="#172554" strokeWidth="1.8" />
          <path d="M5 12L8 10L8 16L5 18Z" fill="#1d4ed8" />
          <path d="M27 12L24 10L24 16L27 18Z" fill="#1d4ed8" />
          <rect x="11" y="13" width="3.5" height="2.5" rx="1" fill="#7dd3fc" />
          <rect x="17.5" y="13" width="3.5" height="2.5" rx="1" fill="#7dd3fc" />
          <polygon points="16,8 18,11 14,11" fill="#93c5fd" />
        </svg>
      );

    case 'red_mask':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          {/* Crimson Oni / Demon Mask with curved sharp horns */}
          <path d="M6 5C7 8 8 11 9 13L8 21L16 27L24 21L23 13C24 11 25 8 26 5C24 7 22 9 20 10H12C10 9 8 7 6 5Z" fill="#dc2626" stroke="#450a0a" strokeWidth="1.8" />
          {/* Angry eye slits */}
          <polygon points="10,13 14,15 11,17" fill="#fef08a" />
          <polygon points="22,13 18,15 21,17" fill="#fef08a" />
          <path d="M14 21L16 23L18 21" stroke="#fca5a5" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );

    case 'black_mask':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          {/* Void shadow mask with jagged obsidian horns and sinister purple eyes */}
          <path d="M5 6L9 11L7 16L9 22L16 27L23 22L25 16L23 11L27 6L21 9L16 6L11 9Z" fill="#18181b" stroke="#6b21a8" strokeWidth="1.8" />
          <line x1="10" y1="15" x2="14" y2="14" stroke="#c084fc" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="22" y1="15" x2="18" y2="14" stroke="#c084fc" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="16" cy="11" r="1.5" fill="#a855f7" />
        </svg>
      );

    case 'green_mask':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          {/* Living forest wood mask with leaf antler horns and emerald slits */}
          <path d="M7 6C8 9 9 11 10 12L8 20L16 26L24 20L22 12C23 11 24 9 25 6C23 7 21 8 19 9H13C11 8 9 7 7 6Z" fill="#16a34a" stroke="#052e16" strokeWidth="1.8" />
          <path d="M10 14C11 13 14 13 14 15C13 16 11 16 10 14Z" fill="#86efac" />
          <path d="M22 14C21 13 18 13 18 15C19 16 21 16 22 14Z" fill="#86efac" />
          <path d="M16 10V18" stroke="#14532d" strokeWidth="1.2" strokeLinecap="round" />
        </svg>
      );

    case 'white_mask':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          {/* Angelic porcelain mask with golden 3-pointed crown */}
          <path d="M11 6L13 9L16 4L19 9L21 6L21 10H11Z" fill="#facc15" stroke="#854d0e" strokeWidth="1" />
          <path d="M9 10H23L24 20L16 26L8 20Z" fill="#f8fafc" stroke="#94a3b8" strokeWidth="1.8" />
          <circle cx="12.5" cy="15" r="1.8" fill="#facc15" stroke="#854d0e" strokeWidth="0.8" />
          <circle cx="19.5" cy="15" r="1.8" fill="#facc15" stroke="#854d0e" strokeWidth="0.8" />
          <polygon points="16,11 17,13 19,13.5 17,14 16,16 15,14 13,13.5 15,13" fill="#fef08a" />
        </svg>
      );

    case 'ocean_mask':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <path d="M6 10L10 6H22L26 10L24 22L16 28L8 22Z" fill="#0284c7" stroke="#082f49" strokeWidth="1.8" />
          <path d="M10 11L16 7L22 11" stroke="#7dd3fc" strokeWidth="1.6" strokeLinecap="round" />
          <polygon points="10,14 14.5,15.5 11.5,17.5" fill="#bae6fd" />
          <polygon points="22,14 17.5,15.5 20.5,17.5" fill="#bae6fd" />
          <path d="M12 21Q16 24 20 21" stroke="#38bdf8" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );

    case 'demon_mask':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <path d="M5 4C7 8 8 10 9 12L7 21L16 28L25 21L23 12C24 10 25 8 27 4C24 6 22 8 19 9H13C10 8 8 6 5 4Z" fill="#991b1b" stroke="#facc15" strokeWidth="1.6" />
          <polygon points="10,13 14.5,15.5 11,17.5" fill="#fef08a" />
          <polygon points="22,13 17.5,15.5 21,17.5" fill="#fef08a" />
          <path d="M13 21L16 24L19 21" stroke="#fca5a5" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );

    case 'ginger_mask':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <path d="M7 7L11 5L16 8L21 5L25 7L24 21L16 27L8 21Z" fill="#15803d" stroke="#fde047" strokeWidth="1.6" />
          <circle cx="12" cy="14.5" r="2.2" fill="#bef264" />
          <circle cx="20" cy="14.5" r="2.2" fill="#bef264" />
          <path d="M13 20H19" stroke="#fde047" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );

    case 'obsidian_mask':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <path d="M5 7L10 10L16 5L22 10L27 7L24 22L16 28L8 22Z" fill="#09090b" stroke="#a855f7" strokeWidth="1.8" />
          <polygon points="10,14 14.5,15 11.5,17" fill="#d8b4fe" />
          <polygon points="22,14 17.5,15 20.5,17" fill="#d8b4fe" />
          <polygon points="16,10 18,13 16,16 14,13" fill="#9333ea" />
        </svg>
      );

    case 'cloud_mask':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <path d="M10 8L13 5L16 3L19 5L22 8H10Z" fill="#38bdf8" stroke="#0284c7" strokeWidth="1" />
          <path d="M7 11C7 9 9 8 11 8H21C23 8 25 9 25 11L24 21L16 27L8 21Z" fill="#f8fafc" stroke="#38bdf8" strokeWidth="1.8" />
          <circle cx="12.5" cy="15" r="2" fill="#0ea5e9" />
          <circle cx="19.5" cy="15" r="2" fill="#0ea5e9" />
          <path d="M13 20.5Q16 22.5 19 20.5" stroke="#38bdf8" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );

    case 'rainbow_mask':
      return (
        <svg viewBox="0 0 32 32" className={`${className} animate-rainbow-shift`} fill="none">
          <defs>
            <linearGradient id="rbMaskGrad" x1="4" y1="6" x2="28" y2="28" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#f43f5e" />
              <stop offset="25%" stopColor="#facc15" />
              <stop offset="50%" stopColor="#4ade80" />
              <stop offset="75%" stopColor="#38bdf8" />
              <stop offset="100%" stopColor="#c084fc" />
            </linearGradient>
          </defs>
          <path d="M9 8L12.5 4.5L16 2.5L19.5 4.5L23 8H9Z" fill="#fde047" stroke="#f43f5e" strokeWidth="1.2" />
          <path d="M6 10L11 8H21L26 10L24 22L16 28.5L8 22Z" fill="url(#rbMaskGrad)" stroke="#ffffff" strokeWidth="1.6" strokeLinejoin="round" />
          <polygon points="10.5,14.5 14.5,15.5 11.5,17.5" fill="#fef08a" />
          <polygon points="21.5,14.5 17.5,15.5 20.5,17.5" fill="#fef08a" />
          <polygon points="16,10.5 18,13.5 16,16.5 14,13.5" fill="#ffffff" />
          <path d="M12.5 21Q16 23.5 19.5 21" stroke="#ffffff" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );

    default:
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <path d="M8 10H24L24 21L16 27L8 21Z" fill={primaryColor} stroke={accentColor} strokeWidth="1.8" />
        </svg>
      );
  }
};

// ----------------------------------------------------------------------------
// BOOTS ICONS
// ----------------------------------------------------------------------------
export const BootVisualIcon: React.FC<BootIconProps> = ({
  bootId,
  color = '#78350f',
  className = 'h-7 w-7',
}) => {
  switch (bootId) {
    case 'old_boots':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <path d="M8 7H17V17L24 19C26 19.6 27 21 27 23V25H7V7Z" fill="#78350f" stroke="#292524" strokeWidth="1.8" strokeLinejoin="round" />
          <rect x="7" y="23" width="20" height="3.2" rx="1" fill="#44403c" stroke="#1c1917" strokeWidth="1.2" />
          <path d="M11 11L15 15M15 11L11 15" stroke="#d6d3d1" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );

    case 'beekeeper_boots':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <path d="M8 6H17V17L24 19C26 19.6 27 21 27 23V25H7V6Z" fill="#d97706" stroke="#451a03" strokeWidth="1.8" strokeLinejoin="round" />
          <rect x="7.5" y="6" width="10" height="4" rx="1" fill="#fef08a" stroke="#78350f" strokeWidth="1.2" />
          <rect x="7" y="23" width="20" height="3.2" rx="1" fill="#78350f" stroke="#451a03" strokeWidth="1.2" />
          <line x1="15" y1="12" x2="18" y2="12" stroke="#fef3c7" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="15" y1="15" x2="18" y2="15" stroke="#fef3c7" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );

    case 'pollen_boots':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <path d="M8 6H17V17L24 19C26 19.6 27 21 27 23V25H7V6Z" fill="#eab308" stroke="#713f12" strokeWidth="1.8" strokeLinejoin="round" />
          <rect x="7.5" y="6" width="10" height="4" rx="1" fill="#fef9c3" stroke="#854d0e" strokeWidth="1.2" />
          <rect x="7" y="23" width="20" height="3.2" rx="1" fill="#854d0e" />
          <circle cx="13" cy="15" r="2.6" fill="#fef08a" stroke="#a16207" strokeWidth="0.9" />
          <circle cx="21" cy="21" r="1.4" fill="#fef08a" />
        </svg>
      );

    case 'red_boots':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <path d="M8 6H17V17L24 19C26 19.6 27 21 27 23V25H7V6Z" fill="#dc2626" stroke="#450a0a" strokeWidth="1.8" strokeLinejoin="round" />
          <rect x="7.5" y="6" width="10" height="4" rx="1" fill="#fca5a5" stroke="#7f1d1d" strokeWidth="1.2" />
          <rect x="7" y="23" width="20" height="3.2" rx="1" fill="#7f1d1d" />
          <path d="M12 19C11 15 13 13 15 12C14.5 14.5 16 15.5 16 18C14.5 19.5 13 19.5 12 19Z" fill="#fef08a" />
        </svg>
      );

    case 'blue_boots':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <path d="M8 6H17V17L24 19C26 19.6 27 21 27 23V25H7V6Z" fill="#2563eb" stroke="#172554" strokeWidth="1.8" strokeLinejoin="round" />
          <rect x="7.5" y="6" width="10" height="4" rx="1" fill="#7dd3fc" stroke="#1e3a8a" strokeWidth="1.2" />
          <rect x="7" y="23" width="20" height="3.2" rx="1" fill="#1e3a8a" />
          <path d="M10 17Q13 14 16 17T22 19" stroke="#bae6fd" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );

    case 'green_boots':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <path d="M8 6H17V17L24 19C26 19.6 27 21 27 23V25H7V6Z" fill="#16a34a" stroke="#052e16" strokeWidth="1.8" strokeLinejoin="round" />
          <rect x="7.5" y="6" width="10" height="4" rx="1" fill="#86efac" stroke="#14532d" strokeWidth="1.2" />
          <rect x="7" y="23" width="20" height="3.2" rx="1" fill="#14532d" />
          <path d="M10 17C12 13 16 12 17 15C15 17 12 18 10 17Z" fill="#bbf7d0" />
        </svg>
      );

    case 'white_boots':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <path d="M8 6H17V17L24 19C26 19.6 27 21 27 23V25H7V6Z" fill="#f8fafc" stroke="#64748b" strokeWidth="1.8" strokeLinejoin="round" />
          <rect x="7.5" y="6" width="10" height="4" rx="1" fill="#e2e8f0" stroke="#64748b" strokeWidth="1.2" />
          <rect x="7" y="23" width="20" height="3.2" rx="1" fill="#94a3b8" />
          <polygon points="13,12 14,14 16,14.5 14,15 13,17 12,15 10,14.5 12,14" fill="#facc15" />
        </svg>
      );

    case 'black_boots':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <path d="M8 6H17V17L24 19C26 19.6 27 21 27 23V25H7V6Z" fill="#18181b" stroke="#9333ea" strokeWidth="1.8" strokeLinejoin="round" />
          <rect x="7.5" y="6" width="10" height="4" rx="1" fill="#581c87" stroke="#c084fc" strokeWidth="1.2" />
          <rect x="7" y="23" width="20" height="3.2" rx="1" fill="#3b0764" />
          <polygon points="13,14 15.5,16.5 13,19 10.5,16.5" fill="#d8b4fe" />
        </svg>
      );

    case 'shiny_boots':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <path d="M8 6H17V17L24 19C26 19.6 27 21 27 23V25H7V6Z" fill="#fde047" stroke="#b45309" strokeWidth="1.8" strokeLinejoin="round" />
          <rect x="7.5" y="6" width="10" height="4" rx="1" fill="#ffffff" stroke="#d97706" strokeWidth="1.2" />
          <rect x="7" y="23" width="20" height="3.2" rx="1" fill="#ca8a04" />
          <polygon points="13,12 14.2,14.5 17,15.5 14.2,16.5 13,19 11.8,16.5 9,15.5 11.8,14.5" fill="#ffffff" stroke="#b45309" strokeWidth="0.6" />
          <polygon points="23,9 24,11 26,12 24,13 23,15 22,13 20,12 22,11" fill="#fef08a" />
        </svg>
      );

    case 'rainbow_boots':
      return (
        <svg viewBox="0 0 32 32" className={`${className} animate-rainbow-shift`} fill="none">
          <defs>
            <linearGradient id="rbBootGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ec4899" />
              <stop offset="30%" stopColor="#facc15" />
              <stop offset="65%" stopColor="#22c55e" />
              <stop offset="85%" stopColor="#38bdf8" />
              <stop offset="100%" stopColor="#a855f7" />
            </linearGradient>
          </defs>
          <path d="M8 6H17V17L24 19C26 19.6 27 21 27 23V25H7V6Z" fill="url(#rbBootGrad)" stroke="#14100c" strokeWidth="1.8" strokeLinejoin="round" />
          <rect x="7.5" y="6" width="10" height="4" rx="1" fill="#fff5dc" stroke="#854d0e" strokeWidth="1.1" />
          <rect x="7" y="23" width="20" height="3.2" rx="1" fill="#18181b" stroke="#f472b6" strokeWidth="0.8" />
          <path d="M12 13L15 10.5L18 13" stroke="#ffffff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="21" cy="11" r="1.5" fill="#fde047" />
          <circle cx="24" cy="15" r="1.2" fill="#38bdf8" />
        </svg>
      );

    default:
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <path d="M8 6H17V17L24 19C26 19.6 27 21 27 23V25H7V6Z" fill={color} stroke="#14100c" strokeWidth="1.8" strokeLinejoin="round" />
          <rect x="7" y="23" width="20" height="3.2" rx="1" fill="#18181b" />
        </svg>
      );
  }
};

export const JumperVisualIcon: React.FC<{
  jumperId: string;
  color?: string;
  className?: string;
}> = ({ jumperId, color = '#f43f5e', className = 'h-6 w-6' }) => {
  switch (jumperId) {
    case 'rainbow_jumper':
      return (
        <svg viewBox="0 0 32 32" className={`${className} animate-rainbow-shift`} fill="none">
          <defs>
            <linearGradient id="rbJumperGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#f43f5e" />
              <stop offset="25%" stopColor="#facc15" />
              <stop offset="50%" stopColor="#22c55e" />
              <stop offset="75%" stopColor="#38bdf8" />
              <stop offset="100%" stopColor="#a855f7" />
            </linearGradient>
          </defs>
          {/* Rainbow Wings & High-tech Jump Booster Belt */}
          <path d="M4 11C2 7 8 5 12 8L15 13L10 16L4 11Z" fill="#38bdf8" stroke="#0369a1" strokeWidth="1.2" strokeLinejoin="round" />
          <path d="M28 11C30 7 24 5 20 8L17 13L22 16L28 11Z" fill="#ec4899" stroke="#9d174d" strokeWidth="1.2" strokeLinejoin="round" />
          <rect x="9" y="12" width="14" height="12" rx="3" fill="url(#rbJumperGrad)" stroke="#14100c" strokeWidth="1.8" />
          <circle cx="16" cy="18" r="3.2" fill="#fff5dc" stroke="#854d0e" strokeWidth="1.1" />
          <path d="M16 16L17 17.5L16 19.5" stroke="#ec4899" strokeWidth="1.2" strokeLinecap="round" />
          {/* Jump Upward Energy Arrow Chevrons */}
          <path d="M13 27L16 23L19 27" stroke="#38bdf8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M14 30L16 27L18 30" stroke="#facc15" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'peak_jumper':
    default:
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          {/* Crimson & gold Peak Jumper with upward thruster wings */}
          <path d="M3 13C1 9 7 7 11 10L14 14L9 17L3 13Z" fill="#fde047" stroke="#854d0e" strokeWidth="1.2" strokeLinejoin="round" />
          <path d="M29 13C31 9 25 7 21 10L18 14L23 17L29 13Z" fill="#fde047" stroke="#854d0e" strokeWidth="1.2" strokeLinejoin="round" />
          <rect x="9" y="11" width="14" height="13" rx="3" fill="#e11d48" stroke="#4c0519" strokeWidth="1.8" />
          <circle cx="16" cy="17" r="3.5" fill="#fde047" stroke="#854d0e" strokeWidth="1.1" />
          <polygon points="16,14.5 17.2,17 19.5,17 17.5,18.5 18.2,20.5 16,19 13.8,20.5 14.5,18.5 12.5,17 14.8,17" fill="#ffffff" />
          {/* Jump Upward Golden Chevrons */}
          <path d="M13 27L16 23L19 27" stroke="#facc15" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M14 30L16 27L18 30" stroke="#fb923c" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
  }
};

