import React, { useId } from 'react';
import { motion, useReducedMotion } from 'motion/react';

export interface SkillSwapLogoProps {
  /** 'mark' = icon only, 'horizontal' = icon + wordmark row, 'stacked' = large centered lockup */
  variant?: 'mark' | 'horizontal' | 'stacked';
  /** Controls mark sizing and crispness simplifications for tiny displays */
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  /** Enables subtle animated neon glow and smooth floating effect */
  animated?: boolean;
  /** Shows diagonal neon orbital ring around the infinity mark */
  showOrbit?: boolean;
  /** Shows "Learn · Collaborate · Grow" tagline under stacked lockup */
  showTagline?: boolean;
  className?: string;
}

const MARK_DIMENSIONS: Record<NonNullable<SkillSwapLogoProps['size']>, { w: number; h: number }> = {
  xs: { w: 30, h: 24 },
  sm: { w: 42, h: 32 },
  md: { w: 58, h: 44 },
  lg: { w: 96, h: 72 },
  xl: { w: 148, h: 110 },
};

/**
 * Transparent-background SkillSwap Campus infinity student collaboration logo.
 * Crisp at all resolutions (16px favicon -> 150px hero mark) with purple, violet, and cyan branding.
 */
export const SkillSwapLogo: React.FC<SkillSwapLogoProps> = ({
  variant = 'horizontal',
  size = 'sm',
  animated = true,
  showOrbit,
  showTagline = false,
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const prefersReduced = useReducedMotion();
  const shouldAnimate = animated && !prefersReduced;

  const isCompact = size === 'xs' || size === 'sm';
  const renderOrbit = showOrbit ?? !isCompact;
  const dim = MARK_DIMENSIONS[size];

  const ribbonGradId = `${uid}-ribbon`;
  const leftHeadGradId = `${uid}-leftHead`;
  const rightHeadGradId = `${uid}-rightHead`;
  const orbitGradId = `${uid}-orbit`;
  const glossLeftId = `${uid}-glossLeft`;
  const glossRightId = `${uid}-glossRight`;
  const starGradId = `${uid}-star`;

  const symbol = (
    <motion.div
      className={`relative inline-flex items-center justify-center shrink-0 select-none ${
        shouldAnimate ? 'brand-logo-float' : ''
      }`}
      style={{ width: dim.w, height: dim.h }}
      whileHover={shouldAnimate ? { scale: 1.06 } : undefined}
      transition={{ type: 'spring', stiffness: 360, damping: 24 }}
    >
      <svg
        width={dim.w}
        height={dim.h}
        viewBox="0 0 180 128"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`w-full h-full overflow-visible ${shouldAnimate ? 'brand-logo-glow' : ''}`}
        role="img"
        aria-label="SkillSwap Campus infinity student collaboration symbol"
      >
        <defs>
          {/* Signature Purple -> Violet -> Electric Cyan Ribbon */}
          <linearGradient id={ribbonGradId} x1="16" y1="68" x2="164" y2="68" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#e879f9" />
            <stop offset="22%" stopColor="#c084fc" />
            <stop offset="46%" stopColor="#7c3aed" />
            <stop offset="68%" stopColor="#3b82f6" />
            <stop offset="88%" stopColor="#38bdf8" />
            <stop offset="100%" stopColor="#22d3ee" />
          </linearGradient>

          {/* Left Student Magenta-Purple Volume */}
          <radialGradient id={leftHeadGradId} cx="35%" cy="30%" r="75%">
            <stop offset="0%" stopColor="#f5d0fe" />
            <stop offset="45%" stopColor="#d946ef" />
            <stop offset="100%" stopColor="#7e22ce" />
          </radialGradient>

          {/* Right Student Electric Cyan-Blue Volume */}
          <radialGradient id={rightHeadGradId} cx="35%" cy="30%" r="75%">
            <stop offset="0%" stopColor="#cffafe" />
            <stop offset="45%" stopColor="#22d3ee" />
            <stop offset="100%" stopColor="#0369a1" />
          </radialGradient>

          {/* Specular Top Sheen Left / Right */}
          <linearGradient id={glossLeftId} x1="22" y1="54" x2="88" y2="96" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#fdf4ff" stopOpacity="0.8" />
            <stop offset="55%" stopColor="#e879f9" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#7c3aed" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={glossRightId} x1="158" y1="54" x2="92" y2="96" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#ecfeff" stopOpacity="0.85" />
            <stop offset="55%" stopColor="#22d3ee" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#2563eb" stopOpacity="0" />
          </linearGradient>

          {/* Orbital Ring */}
          <linearGradient id={orbitGradId} x1="8" y1="88" x2="172" y2="48" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#c084fc" stopOpacity="0.05" />
            <stop offset="30%" stopColor="#a855f7" stopOpacity="0.8" />
            <stop offset="68%" stopColor="#22d3ee" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#67e8f9" stopOpacity="0.08" />
          </linearGradient>

          {/* Four-Point Sparkle */}
          <linearGradient id={starGradId} x1="80" y1="10" x2="100" y2="34" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="55%" stopColor="#e9d5ff" />
            <stop offset="100%" stopColor="#67e8f9" />
          </linearGradient>
        </defs>

        {/* Back Orbital Energy Ring (medium/large displays only) */}
        {renderOrbit && (
          <ellipse
            cx="90"
            cy="74"
            rx="80"
            ry="23"
            transform="rotate(-14 90 74)"
            stroke={`url(#${orbitGradId})`}
            strokeWidth="2.2"
            strokeLinecap="round"
            className={shouldAnimate ? 'brand-orbit-shimmer' : ''}
            opacity="0.85"
          />
        )}

        {/* Left Student Graduation Cap & Tassel */}
        <g>
          <polygon points="33,31 54,19 72,28 51,40" fill={`url(#${leftHeadGradId})`} />
          <path d="M40,36 L40,46" stroke="#f0abfc" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="40" cy="47.5" r="2.1" fill="#f5d0fe" />
        </g>

        {/* Right Student Graduation Cap & Tassel */}
        <g>
          <polygon points="147,31 126,19 108,28 129,40" fill={`url(#${rightHeadGradId})`} />
          <path d="M140,36 L140,46" stroke="#67e8f9" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="140" cy="47.5" r="2.1" fill="#cffafe" />
        </g>

        {/* Two Stylized Student Heads */}
        <circle cx="62" cy="43" r="11.5" fill={`url(#${leftHeadGradId})`} />
        <circle cx="118" cy="43" r="11.5" fill={`url(#${rightHeadGradId})`} />

        {/* Subtle Inner Head Specular Highlights */}
        <ellipse cx="58.5" cy="39" rx="3.5" ry="2.2" fill="#fdf4ff" opacity="0.55" transform="rotate(-24 58.5 39)" />
        <ellipse cx="114.5" cy="39" rx="3.5" ry="2.2" fill="#ecfeff" opacity="0.55" transform="rotate(-24 114.5 39)" />

        {/* Primary Sculptural Infinity Collaboration Loop */}
        <path
          d="M90 79 C77 59, 55 54, 41 61 C26 68, 24 91, 38 100 C52 109, 73 103, 90 79 C107 55, 128 49, 142 58 C156 67, 154 90, 140 99 C126 108, 104 103, 90 79 Z"
          stroke={`url(#${ribbonGradId})`}
          strokeWidth={isCompact ? '16' : '15'}
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Ribbon Depth Crossover Shadow + Highlight Arc */}
        <path
          d="M41 61 C55 54, 75 59, 88 76"
          stroke={`url(#${glossLeftId})`}
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <path
          d="M142 58 C128 49, 108 54, 92 76"
          stroke={`url(#${glossRightId})`}
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        {/* Bottom-right cyan inner sheen */}
        <path
          d="M104 97 C118 105, 136 103, 144 92"
          stroke="#67e8f9"
          strokeWidth="2"
          strokeLinecap="round"
          opacity="0.7"
        />
        {/* Bottom-left purple inner sheen */}
        <path
          d="M36 93 C44 104, 62 106, 76 98"
          stroke="#f0abfc"
          strokeWidth="2"
          strokeLinecap="round"
          opacity="0.65"
        />

        {/* Crisp </> Collaboration Code Symbol Inside Right Loop (shown at sm+ for clarity) */}
        {size !== 'xs' && (
          <g
            stroke="#e0f2fe"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.95"
          >
            <polyline points="116,74 110,80 116,86" />
            <line x1="125" y1="71" x2="119" y2="89" />
            <polyline points="128,74 134,80 128,86" />
          </g>
        )}

        {/* Glowing Four-Point Star Sparkle Above Center */}
        <path
          d="M90 10 L92.6 18.8 L101.5 21.5 L92.6 24.2 L90 33 L87.4 24.2 L78.5 21.5 L87.4 18.8 Z"
          fill={`url(#${starGradId})`}
          className={shouldAnimate ? 'brand-star-twinkle' : ''}
        />

        {/* Subtle Orbit Highlight Node */}
        {renderOrbit && (
          <circle cx="155" cy="56" r="3" fill="#e0f2fe" opacity="0.9" />
        )}
      </svg>
    </motion.div>
  );

  if (variant === 'mark') {
    return <span className={`inline-flex items-center justify-center ${className}`}>{symbol}</span>;
  }

  if (variant === 'stacked') {
    return (
      <div className={`flex flex-col items-center text-center gap-2 ${className}`}>
        {symbol}
        <div className="space-y-1">
          <div className="font-display font-extrabold tracking-tight leading-none text-3xl sm:text-4xl text-gradient-brand">
            SkillSwap
          </div>
          <div className="flex items-center justify-center gap-3">
            <span className="h-px w-8 bg-gradient-to-r from-transparent to-purple-400/80" aria-hidden="true" />
            <span className="font-display font-semibold tracking-wide text-base sm:text-lg text-gradient-campus">
              Campus
            </span>
            <span className="h-px w-8 bg-gradient-to-l from-transparent to-cyan-400/80" aria-hidden="true" />
          </div>
          {showTagline && (
            <p className="pt-1 text-xs tracking-[0.18em] text-slate-300/80 font-medium">
              Learn · Collaborate · Grow
            </p>
          )}
        </div>
      </div>
    );
  }

  /* Horizontal Lockup (Navbar / Sidebar) */
  return (
    <div className={`inline-flex items-center gap-2.5 min-w-0 ${className}`}>
      {symbol}
      <div className="min-w-0 leading-tight">
        <div className="font-display font-bold text-[15px] tracking-tight whitespace-nowrap text-gradient-brand">
          SkillSwap <span className="text-cyan-300">Campus</span>
        </div>
        <p className="text-2xs text-slate-400 font-medium whitespace-nowrap truncate">
          Learn · Collaborate · Grow
        </p>
      </div>
    </div>
  );
};
