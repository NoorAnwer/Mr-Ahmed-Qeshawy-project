import React, { useRef } from 'react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
} from 'framer-motion';
import { Award, Briefcase, Compass, Sparkles } from 'lucide-react';
import { MEDIA_ASSETS } from '../lib/data';
import { useSiteContent } from '../context/SiteContentContext';

const STORY_BACKGROUNDS = [
  MEDIA_ASSETS.heroStudio,
  MEDIA_ASSETS.ytCpmCpa,
  MEDIA_ASSETS.editorialBanner,
  MEDIA_ASSETS.ytMarketingPlan,
];

const STORY_RIGHT_TAGS = [
  'Al-Azhar Engineering',
  'PMI PMO Governance',
  'TEDx & Special Course',
  'Cairo · Riyadh · Dubai',
];

/**
 * Enhanced vertical editorial biography timeline for Eng. Ahmed Omar El-Qeshawy
 * with scroll-triggered fade-in animations and glowing connection nodes along a
 * scroll-driven luminous spine. Reads milestones live from SiteContentContext.
 */
export function AhmedBiographyTimeline() {
  const { content } = useSiteContent();
  const milestones = content.general.timeline;
  const reduceMotion = useReducedMotion();
  const timelineRef = useRef<HTMLDivElement | null>(null);

  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ['start 75%', 'end 75%'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 160,
    damping: 26,
    restDelta: 0.001,
  });

  return (
    <section
      id="qeshawy-story"
      data-testid="ahmed-biography-timeline"
      className="scroll-mt-24 relative overflow-hidden border-t border-slate-200/80 bg-[#F8FAFC] py-20 lg:py-28 dark:border-slate-800/80 dark:bg-[#090F1D]"
    >
      {/* Subtle Ambient Aura Orbs (zero grid lines) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-16 -right-24 h-80 w-80 rounded-full bg-[#029CE2]/14 blur-[110px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-16 -left-24 h-80 w-80 rounded-full bg-[#10B981]/14 blur-[110px]"
      />

      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          className="mx-auto max-w-3xl text-center"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-[#029CE2]/30 bg-[#029CE2]/10 px-4 py-1.5 text-xs font-bold text-[#029CE2]">
            <Compass className="h-3.5 w-3.5" aria-hidden="true" />
            <span>السيرة المهنية والمسار القيادي · 2010 — 2026</span>
          </span>
          <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-[#0F172A] dark:text-[#F8FAFC] sm:text-4xl">
            رحلة{' '}
            <span style={{ color: '#029CE2' }}>م. أحمد عمر القيشاوي</span>{' '}
            من الهندسة إلى قيادة النمو
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#475569] dark:text-slate-300 sm:text-base">
            أكثر من 15 عاماً من التأسيس والتنفيذ الميداني بين الهندسة المدنية، مكاتب إدارة
            المشاريع (PMO)، وبناء أنظمة التسويق الذكي في القاهرة والرياض ودبي.
          </p>
        </motion.div>

        {/* Vertical Timeline Spine + Milestones */}
        <div ref={timelineRef} className="relative mt-16">
          {/* Base Spine Track: right side on mobile RTL, centered on desktop lg */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-3 bottom-3 right-5 w-[2px] rounded-full bg-slate-300/70 dark:bg-slate-700/70 lg:right-1/2 lg:translate-x-1/2"
          />

          {/* Scroll-Driven Luminous Spine Fill */}
          <motion.div
            aria-hidden="true"
            style={{
              scaleY: reduceMotion ? 1 : smoothProgress,
              transformOrigin: 'top',
            }}
            className="pointer-events-none absolute top-3 bottom-3 right-5 w-[3px] -mr-[0.5px] rounded-full bg-gradient-to-b from-[#029CE2] via-[#10B981] to-[#38BDF8] shadow-[0_0_18px_rgba(2,156,226,0.75)] lg:right-1/2 lg:mr-0 lg:translate-x-1/2"
          />

          <ol className="space-y-10 lg:space-y-14">
            {milestones.map((item, idx) => {
              const isEven = idx % 2 === 0;
              const tag = STORY_RIGHT_TAGS[idx] ?? `Chapter 0${idx + 1}`;
              const bgImg = STORY_BACKGROUNDS[idx % STORY_BACKGROUNDS.length];
              const MilestoneIcon =
                idx === 0
                  ? Compass
                  : idx === milestones.length - 1
                    ? Sparkles
                    : idx % 2 === 1
                      ? Briefcase
                      : Award;

              return (
                <li
                  key={`${item.period}-${idx}`}
                  data-testid={`timeline-milestone-${idx}`}
                  className="relative grid grid-cols-1 items-center lg:grid-cols-2 lg:gap-14"
                >
                  {/* Glowing Connection Node anchored to the spine */}
                  <div
                    data-testid="timeline-glow-node"
                    className="absolute top-7 right-5 z-20 flex -translate-y-1/2 translate-x-1/2 items-center justify-center lg:top-1/2 lg:right-1/2"
                  >
                    {/* Soft pulsing outer glow halo */}
                    <motion.span
                      aria-hidden="true"
                      initial={reduceMotion ? false : { scale: 0.85, opacity: 0.35 }}
                      whileInView={
                        reduceMotion
                          ? undefined
                          : {
                              scale: [1, 1.55, 1],
                              opacity: [0.55, 0.12, 0.55],
                            }
                      }
                      viewport={{ once: false, amount: 0.2 }}
                      transition={{
                        duration: 2.8,
                        repeat: Infinity,
                        ease: 'easeInOut',
                        delay: idx * 0.2,
                      }}
                      className="absolute h-10 w-10 rounded-full bg-[#029CE2]/35 blur-[4px] dark:bg-[#38BDF8]/35"
                    />
                    {/* Crisp luminous core ring */}
                    <motion.span
                      initial={reduceMotion ? false : { scale: 0.4, opacity: 0 }}
                      whileInView={{ scale: 1, opacity: 1 }}
                      viewport={{ once: true, amount: 0.3 }}
                      transition={{
                        duration: 0.5,
                        delay: 0.08,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      className="relative flex h-6 w-6 items-center justify-center rounded-full border-2 border-[#029CE2] bg-white shadow-[0_0_18px_rgba(2,156,226,0.75)] dark:border-[#38BDF8] dark:bg-[#0B1324] dark:shadow-[0_0_22px_rgba(56,189,248,0.85)]"
                    >
                      <span className="h-2.5 w-2.5 rounded-full bg-gradient-to-tr from-[#029CE2] to-[#10B981]" />
                    </motion.span>
                  </div>

                  {/* Horizontal glowing connector beam (desktop only) */}
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none hidden lg:block absolute top-1/2 z-10 h-[2px] w-7 -translate-y-1/2 bg-gradient-to-r from-[#029CE2]/70 to-[#10B981]/50 shadow-[0_0_10px_rgba(2,156,226,0.55)] ${
                      isEven
                        ? 'right-[calc(50%+12px)]'
                        : 'left-[calc(50%+12px)]'
                    }`}
                  />

                  {/* Alternating Period Display (desktop) */}
                  <div
                    className={`hidden lg:flex flex-col justify-center ${
                      isEven
                        ? 'lg:order-2 lg:items-start lg:pr-8'
                        : 'lg:order-1 lg:items-end lg:pl-8'
                    }`}
                  >
                    <motion.div
                      initial={reduceMotion ? false : { opacity: 0, x: isEven ? -22 : 22 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true, amount: 'some' }}
                      transition={{ duration: 0.6, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
                      className={`max-w-xs ${isEven ? 'text-right' : 'text-left'}`}
                    >
                      <span
                        dir="ltr"
                        className="font-mono-num inline-block text-4xl font-extrabold tracking-tight text-[#029CE2]/90 dark:text-[#38BDF8]/90"
                      >
                        {item.period}
                      </span>
                      <p
                        dir="ltr"
                        className="font-mono-num mt-1 text-xs font-semibold tracking-wide text-[#475569] dark:text-slate-400"
                      >
                        {tag}
                      </p>
                    </motion.div>
                  </div>

                  {/* Liquid Glass Milestone Card with Scroll-Triggered Fade-In */}
                  <motion.article
                    initial={
                      reduceMotion
                        ? false
                        : {
                            opacity: 0,
                            y: 34,
                            x: isEven ? 24 : -24,
                            scale: 0.97,
                          }
                    }
                    whileInView={{ opacity: 1, y: 0, x: 0, scale: 1 }}
                    viewport={{ once: true, amount: 'some' }}
                    transition={{
                      duration: 0.68,
                      delay: 0.05,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className={`qeshawy-liquid-glass hero-card-lift mr-12 rounded-[26px] p-6 sm:p-7 lg:mr-0 ${
                      isEven ? 'lg:order-1' : 'lg:order-2'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2.5">
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#029CE2]/15 text-[#029CE2] ring-1 ring-[#029CE2]/30">
                          <MilestoneIcon className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <span
                          dir="ltr"
                          className="font-mono-num rounded-full bg-[#0F172A] px-3 py-1 text-xs font-bold text-[#F8FAFC] dark:bg-[#029CE2] dark:text-white"
                        >
                          {item.period}
                        </span>
                      </div>
                      <span
                        dir="ltr"
                        className="font-mono-num rounded-full border border-[#10B981]/30 bg-[#10B981]/10 px-3 py-1 text-[11px] font-bold text-[#059669] dark:text-[#34D399]"
                      >
                        {tag}
                      </span>
                    </div>

                    <h3 className="mt-4 text-lg font-extrabold leading-snug text-[#0F172A] dark:text-[#F8FAFC] sm:text-xl">
                      {item.title}
                    </h3>

                    <p className="mt-2.5 text-sm leading-relaxed text-[#475569] dark:text-slate-300">
                      {item.description}
                    </p>

                    {bgImg && (
                      <div className="mt-4 overflow-hidden rounded-2xl border border-white/50 bg-slate-900/10 dark:border-slate-700/60">
                        <img
                          src={bgImg}
                          alt={item.title}
                          loading="lazy"
                          className="h-36 w-full object-cover transition-transform duration-500 hover:scale-105"
                        />
                      </div>
                    )}
                  </motion.article>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
