import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import {
  ArrowLeft,
  BadgeCheck,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Pause,
  Play,
  Quote,
  Star,
} from 'lucide-react';
import {
  STUDENT_SUCCESS_STORIES,
  SUCCESS_STORY_FILTERS,
  filterSuccessStories,
  getSuccessStoryWindow,
  stepSuccessStoryIndex,
  type StudentSuccessStory,
  type SuccessStoryTrack,
} from '../lib/studentSuccessStories';
import {
  CoursesHoverScrollStage,
  CoursesRiseUp,
} from './CoursesMotionPrimitives';

const AUTO_ADVANCE_MS = 7000;

const GRADIENT_BORDER_MAP: Record<StudentSuccessStory['gradientTone'], string> = {
  'cyan-emerald':
    'linear-gradient(135deg, #029CE2 0%, #38BDF8 45%, #10B981 100%)',
  'emerald-cyan':
    'linear-gradient(135deg, #10B981 0%, #0EA5E9 55%, #029CE2 100%)',
  'sky-indigo':
    'linear-gradient(135deg, #029CE2 0%, #0EA5E9 50%, #34D399 100%)',
};

function MetricText({ value, accent }: { value: string; accent?: boolean }) {
  const hasArabic = /[\u0600-\u06FF]/.test(value);
  return (
    <span
      dir={hasArabic ? 'rtl' : 'ltr'}
      className={`${hasArabic ? 'tracking-normal' : 'font-mono-num'} text-sm font-extrabold ${
        accent ? 'text-[#10B981]' : 'text-[#475569] dark:text-slate-400'
      }`}
    >
      {value}
    </span>
  );
}

export function StudentSuccessStoriesCarousel() {
  const prefersReducedMotion = useReducedMotion();
  const [activeTrack, setActiveTrack] = useState<SuccessStoryTrack>('all');
  const [activeIndex, setActiveIndex] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);
  const [isPaused, setIsPaused] = useState(false);
  const swipeStartRef = useRef<number | null>(null);
  const [visibleCount, setVisibleCount] = useState<number>(() => {
    if (typeof window === 'undefined') return 3;
    if (window.innerWidth >= 1024) return 3;
    if (window.innerWidth >= 768) return 2;
    return 1;
  });

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth >= 1024) setVisibleCount(3);
      else if (window.innerWidth >= 768) setVisibleCount(2);
      else setVisibleCount(1);
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const filtered = useMemo(
    () => filterSuccessStories(STUDENT_SUCCESS_STORIES, activeTrack),
    [activeTrack]
  );

  const total = filtered.length;
  const safeIndex = total > 0 ? activeIndex % total : 0;

  const visibleStories = useMemo(
    () => getSuccessStoryWindow(filtered, safeIndex, visibleCount),
    [filtered, safeIndex, visibleCount]
  );

  const handleStep = useCallback(
    (delta: 1 | -1) => {
      if (total <= 1) return;
      setActiveIndex((prev) => stepSuccessStoryIndex(prev, delta, total));
    },
    [total]
  );

  useEffect(() => {
    if (!autoPlay || isPaused || prefersReducedMotion || total <= 1) return;
    const id = window.setInterval(() => {
      setActiveIndex((prev) => stepSuccessStoryIndex(prev, 1, total));
    }, AUTO_ADVANCE_MS);
    return () => window.clearInterval(id);
  }, [autoPlay, isPaused, prefersReducedMotion, total]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      handleStep(1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      handleStep(-1);
    }
  };

  return (
    <section
      id="success-stories"
      data-testid="student-success-stories-section"
      aria-label="قصص نجاح المتدربين الموثقة"
      className="scroll-mt-24 relative z-10 border-t border-slate-200/80 bg-white/85 py-20 backdrop-blur-sm lg:py-24 dark:border-slate-800/80 dark:bg-[#0B1222]/85"
    >
      <div
        className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 focus-visible:outline-none"
        tabIndex={0}
        onKeyDown={handleKeyDown}
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onPointerDown={(e) => {
          swipeStartRef.current = e.clientX;
        }}
        onPointerUp={(e) => {
          if (swipeStartRef.current === null) return;
          const dx = e.clientX - swipeStartRef.current;
          swipeStartRef.current = null;
          if (Math.abs(dx) < 42) return;
          handleStep(dx < 0 ? 1 : -1);
        }}
      >
        {/* Header + Controls */}
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#029CE2]">
              <BadgeCheck className="h-4 w-4" aria-hidden="true" />
              <span>قصص نجاح موثّقة بأكواد تخرج معتمدة · القاهرة · الرياض · دبي</span>
            </p>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#0F172A] sm:text-3xl lg:text-4xl dark:text-[#F8FAFC]">
              تحوّلات حقيقية من خريجي مختبر النمو الحديث
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[#475569] dark:text-slate-300">
              اقتباسات موثّقة من متدربين طبّقوا منهجية QESH وأدوات التحليل في مشاريعهم الفعلية
              وحققوا نتائج قابلة للقياس.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <span
              dir="ltr"
              data-testid="success-stories-counter"
              className="font-mono-num px-2 text-xs font-semibold text-[#475569] dark:text-slate-300"
            >
              {String(safeIndex + 1).padStart(2, '0')} / {String(Math.max(1, total)).padStart(2, '0')}
            </span>

            <button
              type="button"
              data-testid="success-stories-autoplay-btn"
              onClick={() => setAutoPlay((p) => !p)}
              aria-pressed={autoPlay}
              className="inline-flex h-10 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border border-slate-300/90 bg-white/85 px-3.5 text-xs font-semibold text-[#0F172A] transition-colors hover:bg-white dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-100"
            >
              {autoPlay ? (
                <Pause className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{autoPlay ? 'إيقاف تلقائي' : 'تشغيل تلقائي'}</span>
            </button>

            <button
              type="button"
              data-testid="success-stories-prev"
              onClick={() => handleStep(-1)}
              aria-label="قصة النجاح السابقة"
              className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-slate-300/90 bg-white/85 text-[#0F172A] transition-colors hover:bg-white dark:border-slate-700 dark:bg-slate-900/80 dark:text-white"
            >
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>

            <button
              type="button"
              data-testid="success-stories-next"
              onClick={() => handleStep(1)}
              aria-label="قصة النجاح التالية"
              className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-[#029CE2] text-white shadow-sm transition-colors hover:bg-[#0284C7]"
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Track Filters */}
        <div
          role="tablist"
          aria-label="تصفية قصص النجاح حسب المسار"
          className="mt-6 flex flex-wrap items-center gap-2"
        >
          {SUCCESS_STORY_FILTERS.map((tab) => {
            const active = activeTrack === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                data-testid={`success-story-filter-${tab.id}`}
                onClick={() => {
                  setActiveTrack(tab.id);
                  setActiveIndex(0);
                }}
                className={`cursor-pointer whitespace-nowrap rounded-xl px-4 py-2 text-xs font-semibold transition-all ${
                  active
                    ? 'bg-[#029CE2] text-white shadow-xs'
                    : 'border border-slate-200/90 bg-white/75 text-[#475569] hover:border-slate-300 hover:text-[#0F172A] dark:border-slate-700/80 dark:bg-slate-900/60 dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                {tab.labelAr}
              </button>
            );
          })}
        </div>

        {/* Gradient-Border Highlighted Cards Grid */}
        <CoursesRiseUp delay={0.05}>
          <CoursesHoverScrollStage parallaxRange={[12, -10]}>
            <div
              data-testid="success-stories-grid"
              className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
            >
              {visibleStories.map((story, idx) => {
                const isSpotlight = idx === 0;
                return (
                  <div
                    key={story.id}
                    data-testid={`success-story-card-${story.id}`}
                    className="hero-card-lift group relative rounded-[26px] p-[1.5px] transition-transform duration-300 hover:-translate-y-1"
                    style={{
                      background: GRADIENT_BORDER_MAP[story.gradientTone],
                      boxShadow: isSpotlight
                        ? '0 22px 46px -22px rgba(2, 156, 226, 0.42)'
                        : '0 14px 32px -24px rgba(15, 23, 42, 0.25)',
                    }}
                  >
                    <article className="qeshawy-liquid-glass flex h-full flex-col justify-between rounded-[24.5px] p-6">
                  <div>
                    {/* Top Meta Line: Track + Verified Quote Status */}
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-[#029CE2]">
                        {story.trackLabelAr}
                      </span>
                      <span className="inline-flex items-center gap-1 font-semibold text-[#10B981]">
                        <BadgeCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>اقتباس موثّق</span>
                      </span>
                    </div>

                    {/* Headline */}
                    <h3 className="mt-3 text-base font-extrabold leading-snug text-[#0F172A] dark:text-[#F8FAFC]">
                      {story.headlineAr}
                    </h3>

                    {/* Before -> After Quantitative Transformation Strip */}
                    <div className="mt-4 flex items-center justify-between gap-2 border-y border-slate-200/80 py-3 dark:border-slate-800">
                      <div className="flex items-center gap-2">
                        <MetricText value={story.beforeMetric} />
                        <ArrowLeft
                          className="h-3.5 w-3.5 shrink-0 text-[#029CE2]"
                          aria-hidden="true"
                        />
                        <MetricText value={story.afterMetric} accent />
                      </div>
                      <span className="text-[11px] font-medium text-[#64748B] dark:text-slate-400">
                        {story.timeframeAr}
                      </span>
                    </div>

                    {/* Verified Quote */}
                    <div className="mt-4 flex items-start gap-2.5">
                      <Quote
                        className="mt-1 h-4 w-4 shrink-0 text-[#029CE2]/55"
                        aria-hidden="true"
                      />
                      <p className="text-sm leading-relaxed text-[#334155] dark:text-slate-200">
                        «{story.quoteAr}»
                      </p>
                    </div>
                  </div>

                  {/* Footer: Identity, Stars & Verification Code */}
                  <div className="mt-6 border-t border-slate-200/80 pt-4 dark:border-slate-800">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <div
                          aria-hidden="true"
                          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-xs font-extrabold text-white"
                          style={{
                            background: GRADIENT_BORDER_MAP[story.gradientTone],
                          }}
                        >
                          {story.initials}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold text-[#0F172A] dark:text-white">
                            {story.name}
                          </p>
                          <p className="truncate text-xs text-[#475569] dark:text-slate-400">
                            {story.role}
                          </p>
                        </div>
                      </div>

                      <div
                        dir="ltr"
                        className="inline-flex shrink-0 items-center gap-0.5"
                        aria-label={`تقييم ${story.rating} من 5`}
                      >
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star
                            key={s}
                            className="h-3.5 w-3.5 fill-amber-400 text-amber-400"
                            aria-hidden="true"
                          />
                        ))}
                      </div>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#64748B] dark:text-slate-400">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
                        <span>{story.city}</span>
                        <span aria-hidden="true">·</span>
                        <span>{story.cohort}</span>
                      </span>
                      <span dir="ltr" className="font-mono-num text-[10px] font-semibold">
                        {story.verifiedCode}
                      </span>
                    </div>
                  </div>
                </article>
                  </div>
                );
              })}
            </div>
          </CoursesHoverScrollStage>
        </CoursesRiseUp>

        {/* Pagination Bar */}
        {total > 1 && (
          <div
            role="tablist"
            aria-label="التنقل بين قصص النجاح"
            className="mt-7 flex items-center justify-center gap-2"
          >
            {filtered.map((story, idx) => {
              const current = idx === safeIndex;
              return (
                <button
                  key={story.id}
                  type="button"
                  role="tab"
                  aria-selected={current}
                  aria-label={`عرض قصة ${story.name}`}
                  onClick={() => setActiveIndex(idx)}
                  className="h-2 cursor-pointer rounded-full transition-all duration-300"
                  style={{
                    width: current ? '30px' : '8px',
                    background: current
                      ? 'linear-gradient(90deg, #029CE2 0%, #10B981 100%)'
                      : 'rgba(148, 163, 184, 0.45)',
                  }}
                />
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
