import React, { useId } from 'react';
import { motion } from 'framer-motion';

interface MahoraLogoProps {
  variant?: 'full' | 'monogram' | 'stacked';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  animateStroke?: boolean;
  className?: string;
}

const MONOGRAM_SIZES = {
  sm: 34,
  md: 44,
  lg: 68,
  xl: 112,
};

export const MahoraLogo: React.FC<MahoraLogoProps> = ({
  variant = 'full',
  size = 'md',
  animateStroke = false,
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const gradId = `mahora-gold-${uid}`;
  const shineId = `mahora-shine-${uid}`;
  const glowId = `mahora-glow-${uid}`;
  const px = MONOGRAM_SIZES[size];

  const draw = (delay: number, duration = 1.05) =>
    animateStroke
      ? {
          initial: { pathLength: 0, opacity: 0 },
          animate: {
            pathLength: 1,
            opacity: 1,
            transition: {
              pathLength: { delay, duration, ease: [0.22, 1, 0.36, 1] as const },
              opacity: { delay, duration: 0.25 },
            },
          },
        }
      : {
          initial: { pathLength: 1, opacity: 1 },
          animate: { pathLength: 1, opacity: 1 },
        };

  const monogram = (
    <div
      className="relative inline-flex items-center justify-center shrink-0"
      style={{ width: px, height: px }}
    >
      <svg
        viewBox="0 0 100 100"
        width={px}
        height={px}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="overflow-visible"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={gradId} x1="8%" y1="6%" x2="92%" y2="94%">
            <stop offset="0%" stopColor="#A97848" />
            <stop offset="28%" stopColor="#F8E4C8" />
            <stop offset="52%" stopColor="#E5B887" />
            <stop offset="76%" stopColor="#FFF5E6" />
            <stop offset="100%" stopColor="#C9937A" />
          </linearGradient>
          <linearGradient id={shineId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
            <stop offset="50%" stopColor="#FFF8EC" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>
          <filter id={glowId} x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="2.2" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Outer slender diamond frame */}
        <motion.path
          d="M50 4 L92 50 L50 96 L8 50 Z"
          stroke={`url(#${gradId})`}
          strokeWidth="1.5"
          strokeLinejoin="round"
          {...draw(0, 1.1)}
        />

        {/* Inner celestial halo */}
        <motion.circle
          cx="50"
          cy="50"
          r="30"
          stroke={`url(#${gradId})`}
          strokeWidth="1"
          strokeOpacity="0.65"
          {...draw(0.18, 1.0)}
        />

        {/* Delicate crescent moon cradling the monogram */}
        <motion.path
          d="M31 64 C38 74, 62 74, 69 64 C61 70, 39 70, 31 64 Z"
          stroke={`url(#${gradId})`}
          strokeWidth="1.2"
          fill={`url(#${gradId})`}
          fillOpacity={animateStroke ? 0 : 0.7}
          initial={animateStroke ? { pathLength: 0, opacity: 0, fillOpacity: 0 } : undefined}
          animate={
            animateStroke
              ? {
                  pathLength: 1,
                  opacity: 1,
                  fillOpacity: 0.75,
                  transition: { delay: 0.55, duration: 0.85, ease: [0.22, 1, 0.36, 1] },
                }
              : undefined
          }
        />

        {/* Architectural interlocking M */}
        <motion.path
          d="M32 63 L32 37 L50 56 L68 37 L68 63"
          stroke={`url(#${gradId})`}
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          filter={`url(#${glowId})`}
          {...draw(0.32, 1.0)}
        />

        {/* Subtle serif foot ticks */}
        <motion.path
          d="M27 63 H37 M63 63 H73 M28 37 H34 M66 37 H72"
          stroke={`url(#${gradId})`}
          strokeWidth="1.4"
          strokeLinecap="round"
          {...draw(0.75, 0.55)}
        />

        {/* Crown 4-point radiance star */}
        <motion.path
          d="M50 18 L52.6 25.4 L60 28 L52.6 30.6 L50 38 L47.4 30.6 L40 28 L47.4 25.4 Z"
          fill={`url(#${gradId})`}
          initial={animateStroke ? { scale: 0, opacity: 0 } : { scale: 1, opacity: 1 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: animateStroke ? 0.9 : 0, duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          style={{ transformOrigin: '50px 28px' }}
        />
      </svg>

      {/* Moving metallic sheen sweep */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden rounded-full mix-blend-screen"
      >
        <span className="animate-logo-sweep absolute -inset-y-4 w-1/3 rotate-12 bg-gradient-to-r from-transparent via-[#FFF6E5]/55 to-transparent" />
      </span>
    </div>
  );

  if (variant === 'monogram') {
    return <div className={className}>{monogram}</div>;
  }

  if (variant === 'stacked') {
    return (
      <div className={`inline-flex flex-col items-center gap-3 select-none ${className}`}>
        {monogram}
        <motion.div
          className="flex flex-col items-center text-center"
          initial={animateStroke ? { opacity: 0, y: 10 } : false}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: animateStroke ? 0.75 : 0, duration: 0.7 }}
        >
          <span className="gold-text text-3xl sm:text-4xl font-semibold tracking-wide leading-tight">
            ماهورا
          </span>
          <span className="font-latin text-xs sm:text-sm tracking-[0.48em] text-[#E5B887]/90 uppercase mt-1">
            MAHORA · PARIS
          </span>
        </motion.div>
      </div>
    );
  }

  return (
    <div className={`inline-flex items-center gap-3 select-none ${className}`}>
      {monogram}
      <div className="flex flex-col leading-none">
        <span className="gold-text text-xl font-bold tracking-tight">ماهورا</span>
        <span className="font-latin text-[10px] tracking-[0.38em] text-[#E5B887]/80 uppercase mt-1">
          MAHORA
        </span>
      </div>
    </div>
  );
};
