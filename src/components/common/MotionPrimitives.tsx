import React, { useEffect, useRef, useState } from 'react';
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  useReducedMotion,
  HTMLMotionProps,
} from 'motion/react';

/* Shared premium spring physics */
export const SPRING_SMOOTH = { type: 'spring' as const, stiffness: 280, damping: 28, mass: 0.9 };
export const SPRING_SNAPPY = { type: 'spring' as const, stiffness: 420, damping: 30, mass: 0.7 };
export const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

/**
 * PageTransition: Orchestrates crisp page entrances across all routes.
 */
interface PageTransitionProps {
  children: React.ReactNode;
  className?: string;
}

export const PageTransition: React.FC<PageTransitionProps> = ({ children, className = '' }) => {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 14, filter: 'blur(4px)' }}
      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      exit={{ opacity: 0, y: -10, filter: 'blur(2px)' }}
      transition={{ duration: 0.36, ease: EASE_OUT_EXPO }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

/**
 * StaggerGrid / StaggerItem: Coordinated staggered entrance for card grids & lists.
 */
interface StaggerGridProps {
  children: React.ReactNode;
  className?: string;
  staggerDelay?: number;
}

export const StaggerGrid: React.FC<StaggerGridProps> = ({
  children,
  className = '',
  staggerDelay = 0.06,
}) => {
  const prefersReduced = useReducedMotion();
  return (
    <motion.div
      initial={prefersReduced ? false : 'hidden'}
      animate="visible"
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: staggerDelay,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

interface StaggerItemProps extends HTMLMotionProps<'div'> {
  children: React.ReactNode;
  className?: string;
}

export const StaggerItem: React.FC<StaggerItemProps> = ({
  children,
  className = '',
  ...props
}) => {
  const prefersReduced = useReducedMotion();

  return (
    <motion.div
      variants={
        prefersReduced
          ? undefined
          : {
              hidden: { opacity: 0, y: 18, scale: 0.98 },
              visible: {
                opacity: 1,
                y: 0,
                scale: 1,
                transition: { duration: 0.44, ease: EASE_OUT_EXPO },
              },
            }
      }
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
};

/**
 * SectionReveal: Smooth viewport-triggered reveal for lower sections.
 */
export const SectionReveal: React.FC<{
  children: React.ReactNode;
  className?: string;
  delay?: number;
}> = ({ children, className = '', delay = 0 }) => {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.5, delay, ease: EASE_OUT_EXPO }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

/**
 * TiltCard: 3D perspective tilt card with dynamic specular spotlight following cursor.
 */
interface TiltCardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  maxTilt?: number;
  glowColor?: string;
  enableGradientBorder?: boolean;
}

export const TiltCard: React.FC<TiltCardProps> = ({
  children,
  className = '',
  onClick,
  maxTilt = 6,
  glowColor = 'rgba(139, 92, 246, 0.22)',
  enableGradientBorder = false,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();

  const x = useMotionValue(0.5);
  const y = useMotionValue(0.5);
  const isHovered = useMotionValue(0);

  const rotateX = useSpring(useTransform(y, [0, 1], [maxTilt, -maxTilt]), SPRING_SNAPPY);
  const rotateY = useSpring(useTransform(x, [0, 1], [-maxTilt, maxTilt]), SPRING_SNAPPY);
  const spotlightOpacity = useSpring(isHovered, { stiffness: 300, damping: 30 });

  const spotBackground = useTransform([x, y], ([latestX, latestY]) => {
    const px = Number(latestX) * 100;
    const py = Number(latestY) * 100;
    return `radial-gradient(380px circle at ${px}% ${py}%, ${glowColor}, transparent 62%)`;
  });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReduced || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    x.set((e.clientX - rect.left) / rect.width);
    y.set((e.clientY - rect.top) / rect.height);
  };

  const handleMouseEnter = () => {
    if (!prefersReduced) isHovered.set(1);
  };

  const handleMouseLeave = () => {
    x.set(0.5);
    y.set(0.5);
    isHovered.set(0);
  };

  return (
    <div style={{ perspective: prefersReduced ? undefined : 1100 }} className="h-full">
      <motion.div
        ref={ref}
        onClick={onClick}
        onMouseMove={handleMouseMove}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        style={
          prefersReduced
            ? undefined
            : {
                rotateX,
                rotateY,
                transformStyle: 'preserve-3d',
              }
        }
        whileTap={onClick && !prefersReduced ? { scale: 0.985 } : undefined}
        className={`relative rounded-2xl overflow-hidden glass-surface-interactive ${
          enableGradientBorder ? 'animated-gradient-border' : ''
        } ${onClick ? 'cursor-pointer' : ''} ${className}`}
      >
        {/* Dynamic cursor spotlight reflection */}
        {!prefersReduced && (
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0 transition-opacity"
            style={{
              background: spotBackground,
              opacity: spotlightOpacity,
            }}
          />
        )}
        <div className="relative z-10 h-full">{children}</div>
      </motion.div>
    </div>
  );
};

/**
 * MagneticButton: Wraps an action button with subtle cursor-attracting spring pull.
 */
interface MagneticButtonProps {
  children: React.ReactNode;
  className?: string;
  strength?: number;
}

export const MagneticButton: React.FC<MagneticButtonProps> = ({
  children,
  className = '',
  strength = 0.22,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const springX = useSpring(mx, SPRING_SNAPPY);
  const springY = useSpring(my, SPRING_SNAPPY);

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReduced || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    mx.set(dx * strength);
    my.set(dy * strength);
  };

  const handleLeave = () => {
    mx.set(0);
    my.set(0);
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={prefersReduced ? undefined : { x: springX, y: springY }}
      className={`inline-block ${className}`}
    >
      {children}
    </motion.div>
  );
};

/**
 * AnimatedCounter: Smooth spring count-up for numeric KPI values.
 */
interface AnimatedCounterProps {
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  duration?: number;
  className?: string;
}

export const AnimatedCounter: React.FC<AnimatedCounterProps> = ({
  value,
  decimals = 0,
  prefix = '',
  suffix = '',
  duration = 1.1,
  className = '',
}) => {
  const prefersReduced = useReducedMotion();
  const [display, setDisplay] = useState(prefersReduced ? value : 0);

  useEffect(() => {
    if (prefersReduced) {
      setDisplay(value);
      return;
    }

    let rafId = 0;
    const startTime = performance.now();
    const startVal = 0;

    const tick = (now: number) => {
      const elapsed = Math.min((now - startTime) / (duration * 1000), 1);
      // Cubic ease-out
      const eased = 1 - Math.pow(1 - elapsed, 3);
      setDisplay(startVal + (value - startVal) * eased);
      if (elapsed < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setDisplay(value);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [value, duration, prefersReduced]);

  const formatted =
    decimals > 0
      ? display.toFixed(decimals)
      : Math.round(display).toLocaleString();

  return (
    <span className={`tabular-nums ${className}`}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
};

/**
 * AnimatedProgress: GPU-accelerated horizontal progress bar with smooth shimmer.
 */
interface AnimatedProgressProps {
  percent: number;
  gradientClass?: string;
  heightClass?: string;
  delay?: number;
}

export const AnimatedProgress: React.FC<AnimatedProgressProps> = ({
  percent,
  gradientClass = 'from-violet-500 via-indigo-500 to-sky-400',
  heightClass = 'h-2',
  delay = 0.15,
}) => {
  const clamped = Math.max(0, Math.min(100, percent));
  const prefersReduced = useReducedMotion();

  return (
    <div className={`w-full rounded-full bg-white/[0.07] overflow-hidden relative ${heightClass}`}>
      <motion.div
        initial={prefersReduced ? false : { scaleX: 0 }}
        animate={{ scaleX: clamped / 100 }}
        transition={{ duration: 0.9, delay, ease: EASE_OUT_EXPO }}
        style={{ transformOrigin: 'left center' }}
        className={`h-full w-full rounded-full bg-gradient-to-r ${gradientClass} relative overflow-hidden shimmer-overlay`}
      />
    </div>
  );
};

/**
 * FloatingIcon: Gentle vertical drift for decorative hero/accent icons.
 */
export const FloatingIcon: React.FC<{
  children: React.ReactNode;
  className?: string;
  distance?: number;
  duration?: number;
  delay?: number;
}> = ({ children, className = '', distance = 7, duration = 4.5, delay = 0 }) => {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      animate={{ y: [-distance / 2, distance / 2, -distance / 2] }}
      transition={{ duration, delay, repeat: Infinity, ease: 'easeInOut' }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

/**
 * AvatarWithFallback: Zero-broken-image avatar with midnight gradient initials fallback.
 */
export const AvatarWithFallback: React.FC<{
  src?: string;
  name: string;
  className?: string;
}> = ({ src, name, className = 'w-10 h-10 rounded-full' }) => {
  const [failed, setFailed] = useState(false);

  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');

  if (!src || failed) {
    return (
      <div
        className={`${className} bg-gradient-to-br from-violet-600 via-indigo-600 to-blue-600 flex items-center justify-center text-white font-bold text-xs shrink-0 ring-1 ring-white/15`}
        aria-label={name}
      >
        {initials || 'SC'}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={name}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${className} object-cover shrink-0 bg-indigo-950`}
    />
  );
};
