import React, { useEffect, useMemo } from 'react';
import { motion, useMotionValue, useSpring, useTransform, useReducedMotion } from 'motion/react';

/**
 * Interactive midnight cosmic background built purely with CSS, SVG, and Motion.
 * Features animated mesh gradients, mouse-reactive parallax 3D glass orbs,
 * glowing light trails, and drifting micro-particles.
 */
export const CosmicWaveBackground: React.FC = () => {
  const prefersReduced = useReducedMotion();

  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);

  const smoothX = useSpring(pointerX, { stiffness: 45, damping: 24, mass: 1.2 });
  const smoothY = useSpring(pointerY, { stiffness: 45, damping: 24, mass: 1.2 });

  // Parallax depth layers
  const orbSlowX = useTransform(smoothX, [-1, 1], [-22, 22]);
  const orbSlowY = useTransform(smoothY, [-1, 1], [-18, 18]);
  const orbFastX = useTransform(smoothX, [-1, 1], [34, -34]);
  const orbFastY = useTransform(smoothY, [-1, 1], [28, -28]);
  const cursorGlowX = useTransform(smoothX, [-1, 1], ['-18%', '18%']);
  const cursorGlowY = useTransform(smoothY, [-1, 1], ['-18%', '18%']);

  useEffect(() => {
    if (prefersReduced) return;
    const handleMove = (e: MouseEvent) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      pointerX.set(nx);
      pointerY.set(ny);
    };
    window.addEventListener('mousemove', handleMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMove);
  }, [pointerX, pointerY, prefersReduced]);

  // Deterministic particle positions (no Math.random flicker on re-render)
  const particles = useMemo(
    () => [
      { top: '12%', left: '16%', size: 2.5, delay: '0s', dur: '5.2s', color: '#c4b5fd' },
      { top: '24%', left: '72%', size: 3, delay: '1.1s', dur: '6.4s', color: '#60a5fa' },
      { top: '38%', left: '34%', size: 2, delay: '2.3s', dur: '5.8s', color: '#e879f9' },
      { top: '52%', left: '84%', size: 2.5, delay: '0.6s', dur: '7s', color: '#38bdf8' },
      { top: '68%', left: '18%', size: 3, delay: '1.8s', dur: '6s', color: '#a78bfa' },
      { top: '78%', left: '62%', size: 2, delay: '3.1s', dur: '5.5s', color: '#c084fc' },
      { top: '15%', left: '48%', size: 2, delay: '0.9s', dur: '6.8s', color: '#93c5fd' },
      { top: '86%', left: '38%', size: 2.5, delay: '2.7s', dur: '6.2s', color: '#f0abfc' },
      { top: '44%', left: '9%', size: 2, delay: '1.4s', dur: '5.4s', color: '#7dd3fc' },
      { top: '30%', left: '91%', size: 2, delay: '2s', dur: '6.6s', color: '#c4b5fd' },
      { top: '62%', left: '47%', size: 1.8, delay: '3.4s', dur: '7.2s', color: '#e0e7ff' },
      { top: '8%', left: '82%', size: 2.2, delay: '0.4s', dur: '5.9s', color: '#818cf8' },
      { top: '92%', left: '82%', size: 2.5, delay: '1.7s', dur: '6.3s', color: '#60a5fa' },
      { top: '72%', left: '93%', size: 2, delay: '2.9s', dur: '5.6s', color: '#c084fc' },
    ],
    []
  );

  return (
    <div
      className="fixed inset-0 pointer-events-none z-0 overflow-hidden select-none bg-[#06040f]"
      aria-hidden="true"
    >
      {/* 1. Deep Obsidian & Midnight Purple-Blue Gradient Canvas */}
      <div
        className="absolute inset-0"
        style={{
          background: `
            radial-gradient(ellipse 80% 60% at 15% 10%, rgba(109, 40, 217, 0.34) 0%, transparent 58%),
            radial-gradient(ellipse 75% 55% at 88% 18%, rgba(37, 99, 235, 0.28) 0%, transparent 56%),
            radial-gradient(ellipse 65% 50% at 72% 88%, rgba(168, 85, 247, 0.24) 0%, transparent 60%),
            radial-gradient(ellipse 55% 45% at 12% 86%, rgba(14, 165, 233, 0.16) 0%, transparent 55%),
            linear-gradient(155deg, #05030d 0%, #0b061d 35%, #11092b 68%, #05030b 100%)
          `,
        }}
      />

      {/* 2. Animated Mesh Gradient Blobs */}
      <div className="absolute -top-32 -left-24 w-[620px] h-[620px] rounded-full opacity-45 blur-[110px] animate-mesh-1"
        style={{
          background: 'radial-gradient(circle, rgba(124, 58, 237, 0.72) 0%, rgba(76, 29, 149, 0.32) 48%, transparent 74%)',
        }}
      />
      <div className="absolute top-[12%] -right-32 w-[560px] h-[560px] rounded-full opacity-40 blur-[110px] animate-mesh-2"
        style={{
          background: 'radial-gradient(circle, rgba(59, 130, 246, 0.68) 0%, rgba(67, 56, 202, 0.32) 50%, transparent 74%)',
        }}
      />
      <div className="absolute -bottom-40 left-[22%] w-[640px] h-[640px] rounded-full opacity-30 blur-[120px] animate-mesh-1"
        style={{
          background: 'radial-gradient(circle, rgba(192, 38, 211, 0.48) 0%, rgba(88, 28, 135, 0.26) 48%, transparent 74%)',
        }}
      />

      {/* 3. Subtle Interactive Cursor Ambient Halo */}
      {!prefersReduced && (
        <motion.div
          style={{ x: cursorGlowX, y: cursorGlowY }}
          className="absolute inset-0 flex items-center justify-center opacity-35"
        >
          <div
            className="w-[700px] h-[700px] rounded-full blur-[120px]"
            style={{
              background:
                'radial-gradient(circle, rgba(99, 102, 241, 0.32) 0%, rgba(56, 189, 248, 0.14) 40%, transparent 72%)',
            }}
          />
        </motion.div>
      )}

      {/* 4. Subtle Architectural Grid Pattern Masked Radially */}
      <div
        className="absolute inset-0 opacity-[0.14]"
        style={{
          backgroundImage: `
            linear-gradient(to right, rgba(167, 139, 250, 0.16) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(167, 139, 250, 0.16) 1px, transparent 1px)
          `,
          backgroundSize: '64px 64px',
          maskImage: 'radial-gradient(ellipse 85% 70% at 50% 40%, #000 10%, transparent 78%)',
          WebkitMaskImage: 'radial-gradient(ellipse 85% 70% at 50% 40%, #000 10%, transparent 78%)',
        }}
      />

      {/* 5. Flowing SVG Aurora & Traveling Light Trails */}
      <svg
        className="absolute inset-0 w-full h-full opacity-55"
        preserveAspectRatio="none"
        viewBox="0 0 1440 900"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="auroraLine1" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#7c3aed" stopOpacity="0" />
            <stop offset="45%" stopColor="#8b5cf6" stopOpacity="0.65" />
            <stop offset="75%" stopColor="#38bdf8" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="auroraLine2" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#d946ef" stopOpacity="0" />
            <stop offset="50%" stopColor="#a855f7" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#6366f1" stopOpacity="0" />
          </linearGradient>
          <filter id="trailGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Base subtle ribbons */}
        <path
          d="M-80 280 C260 440, 580 120, 960 320 C1220 455, 1380 240, 1540 290"
          stroke="url(#auroraLine1)"
          strokeWidth="1.25"
          opacity="0.35"
        />
        <path
          d="M-60 660 C280 510, 620 790, 1020 610 C1260 500, 1410 640, 1540 590"
          stroke="url(#auroraLine2)"
          strokeWidth="1.25"
          opacity="0.3"
        />

        {/* Animated glowing light pulses along paths */}
        <path
          d="M-80 280 C260 440, 580 120, 960 320 C1220 455, 1380 240, 1540 290"
          stroke="url(#auroraLine1)"
          strokeWidth="2.4"
          strokeLinecap="round"
          filter="url(#trailGlow)"
          className="animate-beam"
        />
        <path
          d="M-60 660 C280 510, 620 790, 1020 610 C1260 500, 1410 640, 1540 590"
          stroke="url(#auroraLine2)"
          strokeWidth="2.2"
          strokeLinecap="round"
          filter="url(#trailGlow)"
          className="animate-beam"
          style={{ animationDelay: '-4.5s', animationDuration: '12s' }}
        />
      </svg>

      {/* 6. Mouse-Reactive Floating 3D Glass Orbs & Rings */}
      <motion.div
        style={prefersReduced ? undefined : { x: orbSlowX, y: orbSlowY }}
        className="absolute inset-0"
      >
        {/* Top-left translucent 3D glass ring */}
        <div
          className="absolute top-[14%] left-[8%] w-44 h-44 rounded-full animate-float-slow opacity-50 hidden sm:block"
          style={{
            background:
              'radial-gradient(circle at 30% 25%, rgba(255,255,255,0.16) 0%, rgba(139,92,246,0.14) 38%, rgba(15,10,38,0.02) 72%)',
            border: '1px solid rgba(196, 181, 253, 0.22)',
            boxShadow: 'inset 0 2px 24px rgba(255,255,255,0.08), 0 25px 60px -15px rgba(124,58,237,0.35)',
            backdropFilter: 'blur(6px)',
          }}
        />

        {/* Right glass orbital prism */}
        <div
          className="absolute top-[42%] right-[6%] w-28 h-28 rounded-3xl rotate-45 animate-float-reverse opacity-45 hidden md:block"
          style={{
            background:
              'linear-gradient(135deg, rgba(56,189,248,0.18) 0%, rgba(124,58,237,0.12) 55%, rgba(10,6,26,0.05) 100%)',
            border: '1px solid rgba(125, 211, 252, 0.25)',
            boxShadow: 'inset 0 1px 16px rgba(255,255,255,0.12), 0 20px 50px -12px rgba(59,130,246,0.38)',
            backdropFilter: 'blur(8px)',
          }}
        />
      </motion.div>

      <motion.div
        style={prefersReduced ? undefined : { x: orbFastX, y: orbFastY }}
        className="absolute inset-0"
      >
        {/* Bottom-left electric blue glass sphere */}
        <div
          className="absolute bottom-[12%] left-[20%] w-16 h-16 rounded-full animate-float-reverse opacity-65 hidden sm:block"
          style={{
            background:
              'radial-gradient(circle at 32% 28%, rgba(224,242,254,0.65) 0%, rgba(56,189,248,0.35) 40%, rgba(49,46,129,0.2) 78%, transparent 100%)',
            boxShadow: '0 0 32px rgba(56, 189, 248, 0.35), inset -4px -6px 14px rgba(10,6,30,0.6)',
          }}
        />

        {/* Upper-right violet satellite orb */}
        <div
          className="absolute top-[18%] right-[19%] w-12 h-12 rounded-full animate-float-slow opacity-70"
          style={{
            background:
              'radial-gradient(circle at 32% 28%, rgba(245,208,254,0.7) 0%, rgba(168,85,247,0.4) 42%, rgba(46,16,101,0.25) 82%, transparent 100%)',
            boxShadow: '0 0 28px rgba(168, 85, 247, 0.42), inset -4px -4px 10px rgba(10,6,30,0.55)',
          }}
        />
      </motion.div>

      {/* 7. Twinkling Cosmic Micro-Particles */}
      {particles.map((p, idx) => (
        <span
          key={idx}
          style={{
            top: p.top,
            left: p.left,
            width: p.size,
            height: p.size,
            backgroundColor: p.color,
            boxShadow: `0 0 10px ${p.color}`,
            animation: prefersReduced ? undefined : `twinkle ${p.dur} ease-in-out ${p.delay} infinite`,
          }}
          className="absolute rounded-full opacity-50"
        />
      ))}

      {/* 8. Subtle Bottom Vignette for Depth */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 45%, transparent 45%, rgba(3, 1, 10, 0.58) 100%)',
        }}
      />
    </div>
  );
};
