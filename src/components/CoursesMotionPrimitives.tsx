import React, { useRef } from 'react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';

const RISE_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export interface CoursesRiseUpProps {
  children: React.ReactNode;
  delay?: number;
  distance?: number;
  immediate?: boolean;
  className?: string;
  testId?: string;
}

/**
 * GPU-accelerated Rise-Up Reveal for Courses Page content.
 * Uses immediate mount choreography for above-the-fold Hero elements and
 * intersection-triggered rise-up reveals for scrolled sections.
 */
export function CoursesRiseUp({
  children,
  delay = 0,
  distance = 32,
  immediate = false,
  className = '',
  testId = 'courses-rise-up',
}: CoursesRiseUpProps) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return (
      <div data-testid={testId} className={className}>
        {children}
      </div>
    );
  }

  if (immediate) {
    return (
      <motion.div
        data-testid={testId}
        initial={{ opacity: 0, y: distance, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{
          duration: 0.68,
          delay,
          ease: RISE_EASE,
        }}
        className={className}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div
      data-testid={testId}
      initial={{ opacity: 0, y: distance, scale: 0.988 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{
        duration: 0.66,
        delay,
        ease: RISE_EASE,
      }}
      className={`will-change-transform ${className}`}
    >
      {children}
    </motion.div>
  );
}

export interface CoursesHoverScrollStageProps {
  children: React.ReactNode;
  className?: string;
  parallaxRange?: [number, number];
  testId?: string;
}

/**
 * Scroll-linked vertical glide + hover-responsive stage for Courses Page sections.
 * Subtly translates content along Y as the user scrolls past the viewport while
 * maintaining smooth GPU spring damping.
 */
export function CoursesHoverScrollStage({
  children,
  className = '',
  parallaxRange = [16, -12],
  testId = 'courses-hover-scroll-stage',
}: CoursesHoverScrollStageProps) {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  const rawY = useTransform(scrollYProgress, [0, 1], parallaxRange);
  const smoothY = useSpring(rawY, {
    stiffness: 140,
    damping: 26,
    mass: 0.45,
  });

  if (prefersReduced) {
    return (
      <div ref={ref} data-testid={testId} className={className}>
        {children}
      </div>
    );
  }

  return (
    <div ref={ref} data-testid={testId} className={className}>
      <motion.div style={{ y: smoothY }} className="will-change-transform">
        {children}
      </motion.div>
    </div>
  );
}

export interface CoursesHoverScrollCardProps {
  primaryContent: React.ReactNode;
  hoverRevealContent: React.ReactNode;
  delay?: number;
  className?: string;
  testId?: string;
}

/**
 * Interactive Rise-Up + Hover-Scroll Content Card.
 * Rises into view with spring easing; on pointer hover or keyboard focus,
 * smoothly glides the inner content track upward to reveal deeper outcomes
 * without layout shift.
 */
export function CoursesHoverScrollCard({
  primaryContent,
  hoverRevealContent,
  delay = 0,
  className = '',
  testId = 'courses-hover-scroll-card',
}: CoursesHoverScrollCardProps) {
  const prefersReduced = useReducedMotion();

  return (
    <motion.div
      data-testid={testId}
      tabIndex={0}
      initial={prefersReduced ? false : { opacity: 0, y: 22 }}
      animate={prefersReduced ? undefined : { opacity: 1, y: 0 }}
      transition={{ duration: 0.56, delay, ease: RISE_EASE }}
      whileHover={prefersReduced ? undefined : { y: -4 }}
      className={`courses-hover-scroll-card group relative overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10B981] ${className}`}
    >
      <div className="courses-hover-scroll-viewport h-[38px] overflow-hidden">
        <div className="courses-hover-scroll-track">
          <div className="flex h-[38px] items-center">{primaryContent}</div>
          <div className="flex h-[38px] items-center">{hoverRevealContent}</div>
        </div>
      </div>
    </motion.div>
  );
}
