import React from 'react';
import { motion, useReducedMotion, useTransform, type MotionValue } from 'framer-motion';
import { ArrowUp } from 'lucide-react';
import {
  computeCircleRingCircumference,
  computeCircleRingOffset,
} from '../lib/scrollProgress';
import { useLanguage } from '../context/LanguageContext';

export interface ScrollToTopButtonProps {
  /** Shared smoothed scroll progress [0..1] synchronized with the sticky Navbar bar. */
  progress: MotionValue<number>;
  /** Controls fade/scale visibility (hidden during Home Intro, >120px on internal routes). */
  visible: boolean;
  /** True when scroll reaches >= 98% (Footer completion state). */
  isComplete: boolean;
  /** Accessible integer progress [0..100]. */
  progressPercent: number;
  /** Smooth scroll-to-top handler (instant under prefers-reduced-motion). */
  onClick: () => void;
}

const SIZE = 52;
const CENTER = SIZE / 2;
const STROKE_WIDTH = 3;
const RADIUS = CENTER - STROKE_WIDTH / 2 - 1;
const CIRCUMFERENCE = computeCircleRingCircumference(RADIUS);

export function ScrollToTopButton({
  progress,
  visible,
  isComplete,
  progressPercent,
  onClick,
}: ScrollToTopButtonProps) {
  const prefersReducedMotion = useReducedMotion();
  const { isEn } = useLanguage();

  // Drive strokeDashoffset continuously from the exact shared scroll progress [0 -> 1]
  const strokeDashoffset = useTransform(progress, (v) =>
    computeCircleRingOffset(v, RADIUS)
  );

  return (
    <motion.button
      type="button"
      onClick={onClick}
      data-testid="scroll-to-top-btn"
      data-visible={visible ? 'true' : 'false'}
      data-complete={isComplete ? 'true' : 'false'}
      data-progress={progressPercent}
      aria-label={isEn ? 'Back to top' : 'العودة للأعلى'}
      aria-hidden={!visible}
      tabIndex={visible ? 0 : -1}
      initial={false}
      animate={
        visible
          ? { opacity: 1, scale: 1 }
          : { opacity: 0, scale: prefersReducedMotion ? 1 : 0.85 }
      }
      transition={
        prefersReducedMotion
          ? { duration: 0 }
          : { duration: 0.28, ease: [0.16, 1, 0.3, 1] }
      }
      style={{
        pointerEvents: visible ? 'auto' : 'none',
        boxShadow: isComplete
          ? '0 0 0 3px rgba(16, 185, 129, 0.28), 0 0 22px rgba(16, 185, 129, 0.45), 0 12px 28px -10px rgba(15, 23, 42, 0.65)'
          : '0 10px 28px -10px rgba(15, 23, 42, 0.55)',
      }}
      className={`fixed bottom-[max(1.5rem,env(safe-area-inset-bottom))] ${
        isEn
          ? 'right-[max(1.5rem,env(safe-area-inset-right))]'
          : 'left-[max(1.5rem,env(safe-area-inset-left))]'
      } z-50 inline-flex h-[52px] w-[52px] items-center justify-center rounded-full bg-white/90 backdrop-blur-md transition-[box-shadow,transform,background-color] duration-300 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#029CE2] focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:bg-[#0F172A]/88 dark:focus-visible:ring-offset-[#0F172A] cursor-pointer`}
    >
      {/* Circular SVG Progress Ring (12 o'clock clockwise fill) */}
      <svg
        width={SIZE}
        height={SIZE}
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full -rotate-90"
      >
        <defs>
          <linearGradient
            id="qeshawy-progress-grad"
            x1="0%"
            y1="0%"
            x2="100%"
            y2="100%"
          >
            <stop offset="0%" stopColor="#10B981" />
            <stop offset="100%" stopColor="#0EA5E9" />
          </linearGradient>
        </defs>

        {/* Subtle outer track circle */}
        <circle
          cx={CENTER}
          cy={CENTER}
          r={RADIUS}
          fill="none"
          stroke="rgba(148,163,184,0.28)"
          strokeWidth={STROKE_WIDTH}
        />

        {/* Active progress circle */}
        <motion.circle
          cx={CENTER}
          cy={CENTER}
          r={RADIUS}
          fill="none"
          stroke={isComplete ? '#10B981' : 'url(#qeshawy-progress-grad)'}
          strokeWidth={STROKE_WIDTH}
          strokeLinecap="round"
          strokeDasharray={CIRCUMFERENCE}
          style={{ strokeDashoffset }}
          data-testid="scroll-to-top-ring"
        />
      </svg>

      {/* Centered frosted glass arrow icon */}
      <span
        aria-hidden="true"
        className={`relative z-10 flex h-9 w-9 items-center justify-center rounded-full border transition-colors duration-300 ${
          isComplete
            ? 'border-[#10B981]/50 bg-[#10B981]/15 text-[#059669] dark:text-[#10B981]'
            : 'border-slate-200 bg-white/95 text-[#0F172A] dark:border-[#F8FAFC]/12 dark:bg-[#0F172A]/85 dark:text-[#F8FAFC]'
        }`}
      >
        <ArrowUp className="h-4.5 w-4.5" strokeWidth={2.3} />
      </span>
    </motion.button>
  );
}
