import React, { useEffect, useId, useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useSpring } from 'framer-motion';
import { computeActiveJourneyNodes, type JourneyNodeItem } from '../lib/lecurveCoursesLayout';

export interface JourneyPathSectionProps {
  steps: JourneyNodeItem[];
  variant: 'soft' | 'dark';
  sectionCode: string;
  sectionEyebrowEn: string;
  titleAr: string;
  subtitleAr: string;
  testId?: string;
}

/**
 * Reusable LeCurve Scroll-Linked SVG Journey Curve (Desktop S-Curve + Mobile Vertical Spine).
 * Uses Framer Motion `useScroll` + `useSpring` driving `pathLength` smoothly without scroll lag,
 * and progressively illuminates numbered milestone nodes (`01`..`04`) in #10B981 & #0EA5E9.
 */
export function JourneyPathSection({
  steps,
  variant,
  sectionCode,
  sectionEyebrowEn,
  titleAr,
  subtitleAr,
  testId = 'journey-path-section',
}: JourneyPathSectionProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const gradId = useId().replace(/:/g, '');
  const prefersReduced = useReducedMotion();
  const [activeCount, setActiveCount] = useState<number>(prefersReduced ? steps.length : 1);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 0.8', 'end 0.55'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 130,
    damping: 26,
    restDelta: 0.001,
  });

  useEffect(() => {
    if (prefersReduced) {
      setActiveCount(steps.length);
      return;
    }
    const unsub = scrollYProgress.on('change', (val) => {
      setActiveCount(computeActiveJourneyNodes(val, steps.length));
    });
    return () => unsub();
  }, [scrollYProgress, steps.length, prefersReduced]);

  const isDark = variant === 'dark';

  return (
    <div ref={containerRef} data-testid={testId} className="relative">
      {/* Editorial Section Header */}
      <div className="max-w-3xl">
        <div className="flex items-center gap-3">
          <span
            dir="ltr"
            className="font-mono-num text-xs font-bold tracking-[0.2em] text-[#10B981]"
          >
            ({sectionCode})
          </span>
          <span
            aria-hidden="true"
            className={`h-px w-8 ${isDark ? 'bg-slate-700' : 'bg-slate-300 dark:bg-slate-700'}`}
          />
          <span
            dir="ltr"
            className="font-mono-num text-xs font-semibold uppercase tracking-[0.2em] text-[#0EA5E9]"
          >
            {sectionEyebrowEn}
          </span>
        </div>

        <h2
          className={`mt-3 text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl lg:text-[42px] ${
            isDark ? 'text-[#F8FAFC]' : 'text-[#0F172A] dark:text-[#F8FAFC]'
          }`}
        >
          {titleAr}
          <span className="text-[#10B981]">.</span>
        </h2>

        <p
          className={`mt-3 max-w-2xl text-sm leading-relaxed sm:text-base ${
            isDark ? 'text-slate-300' : 'text-[#475569] dark:text-slate-300'
          }`}
        >
          {subtitleAr}
        </p>
      </div>

      {/* Desktop Horizontal Scroll-Drawn S-Curve Stage (hidden < md) */}
      <div className="relative mt-14 hidden md:block">
        <div className="pointer-events-none absolute top-[20px] right-12 left-12 h-24">
          <svg
            viewBox="0 0 1000 100"
            preserveAspectRatio="none"
            fill="none"
            className="h-full w-full overflow-visible"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id={`grad-${gradId}`} x1="100%" y1="0%" x2="0%" y2="0%">
                <stop offset="0%" stopColor="#10B981" />
                <stop offset="55%" stopColor="#0EA5E9" />
                <stop offset="100%" stopColor="#10B981" />
              </linearGradient>
            </defs>

            {/* Dotted Baseline Track */}
            <path
              d="M 960 22 C 780 22, 740 76, 630 50 C 520 24, 480 76, 360 50 C 240 24, 180 65, 40 28"
              stroke={isDark ? 'rgba(148,163,184,0.22)' : 'rgba(148,163,184,0.45)'}
              strokeWidth="2.5"
              strokeDasharray="6 6"
              strokeLinecap="round"
            />

            {/* Animated Luminous Scroll-Drawn Curve */}
            <motion.path
              d="M 960 22 C 780 22, 740 76, 630 50 C 520 24, 480 76, 360 50 C 240 24, 180 65, 40 28"
              stroke={`url(#grad-${gradId})`}
              strokeWidth="3.5"
              strokeLinecap="round"
              style={{ pathLength: prefersReduced ? 1 : smoothProgress }}
            />
          </svg>
        </div>

        {/* 4 Milestone Columns Aligned Along Curve */}
        <div className="relative z-10 grid grid-cols-4 gap-6 lg:gap-8">
          {steps.map((step, idx) => {
            const illuminated = idx < activeCount;
            const nodeGlow =
              idx % 2 === 0
                ? 'bg-[#10B981] text-[#041310] shadow-[0_0_24px_rgba(16,185,129,0.5)] border-[#10B981]'
                : 'bg-[#0EA5E9] text-[#041310] shadow-[0_0_24px_rgba(14,165,233,0.45)] border-[#0EA5E9]';

            return (
              <div key={step.code} className="pt-2">
                <div className="flex items-center gap-3">
                  <span
                    dir="ltr"
                    className={`font-mono-num inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border text-sm font-extrabold transition-all duration-500 ${
                      illuminated
                        ? nodeGlow
                        : isDark
                          ? 'border-slate-700 bg-slate-900 text-slate-400'
                          : 'border-slate-300 bg-white text-slate-500 dark:border-slate-700 dark:bg-slate-900'
                    }`}
                  >
                    {step.code}
                  </span>

                  <span
                    dir="ltr"
                    className={`font-mono-num text-[11px] font-bold tracking-[0.16em] uppercase transition-colors ${
                      illuminated
                        ? 'text-[#10B981]'
                        : isDark
                          ? 'text-slate-500'
                          : 'text-slate-400'
                    }`}
                  >
                    {step.eyebrowEn}
                  </span>
                </div>

                <div
                  className={`mt-7 border-t pt-5 transition-colors ${
                    isDark ? 'border-slate-800' : 'border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <h3
                    className={`text-lg font-extrabold ${
                      isDark ? 'text-[#F8FAFC]' : 'text-[#0F172A] dark:text-[#F8FAFC]'
                    }`}
                  >
                    {step.titleAr}
                  </h3>
                  <p
                    className={`mt-2 text-xs leading-relaxed sm:text-sm ${
                      isDark ? 'text-slate-300' : 'text-[#475569] dark:text-slate-300'
                    }`}
                  >
                    {step.descriptionAr}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Mobile Vertical Timeline Fallback (< md) */}
      <div className="relative mt-10 md:hidden">
        <div
          aria-hidden="true"
          className={`absolute top-5 right-5 bottom-5 w-0.5 ${
            isDark ? 'bg-slate-800' : 'bg-slate-200 dark:bg-slate-800'
          }`}
        />
        <motion.div
          aria-hidden="true"
          style={{
            scaleY: prefersReduced ? 1 : smoothProgress,
            transformOrigin: 'top center',
          }}
          className="absolute top-5 right-5 bottom-5 w-0.5 bg-gradient-to-b from-[#10B981] to-[#0EA5E9]"
        />

        <div className="space-y-6">
          {steps.map((step, idx) => {
            const illuminated = idx < activeCount;
            return (
              <div key={step.code} className="relative flex items-start gap-4 pr-0.5">
                <span
                  dir="ltr"
                  className={`font-mono-num relative z-10 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border text-xs font-extrabold transition-colors ${
                    illuminated
                      ? 'border-[#10B981] bg-[#10B981] text-[#041310]'
                      : isDark
                        ? 'border-slate-700 bg-slate-900 text-slate-400'
                        : 'border-slate-300 bg-white text-slate-500'
                  }`}
                >
                  {step.code}
                </span>
                <div
                  className={`flex-1 border-b pb-5 ${
                    isDark ? 'border-slate-800' : 'border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <span
                    dir="ltr"
                    className="font-mono-num text-[10px] font-bold tracking-[0.16em] text-[#0EA5E9] uppercase"
                  >
                    {step.eyebrowEn}
                  </span>
                  <h3
                    className={`mt-1 text-base font-extrabold ${
                      isDark ? 'text-[#F8FAFC]' : 'text-[#0F172A] dark:text-[#F8FAFC]'
                    }`}
                  >
                    {step.titleAr}
                  </h3>
                  <p
                    className={`mt-1.5 text-xs leading-relaxed ${
                      isDark ? 'text-slate-300' : 'text-[#475569] dark:text-slate-300'
                    }`}
                  >
                    {step.descriptionAr}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
