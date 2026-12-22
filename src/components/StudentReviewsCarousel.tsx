import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import {
  BadgeCheck,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Pause,
  Play,
  Quote,
  ShieldCheck,
  Star,
} from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';
import {
  STUDENT_REVIEW_FILTERS,
  computeReviewsSummary,
  filterStudentReviews,
  getCarouselWindow,
  mergeCmsTestimonialsIntoReviews,
  stepCarouselIndex,
  type StudentReview,
  type StudentReviewProgramFilter,
} from '../lib/studentReviews';

const AUTO_ADVANCE_MS = 6500;

function StarRatingDisplay({
  rating,
  size = 'sm',
}: {
  rating: number;
  size?: 'sm' | 'md';
}) {
  const iconCls = size === 'md' ? 'h-4 w-4' : 'h-3.5 w-3.5';
  return (
    <div
      className="inline-flex items-center gap-0.5"
      aria-label={`تقييم ${rating} من 5 نجوم`}
    >
      {[1, 2, 3, 4, 5].map((idx) => {
        const filled = idx <= Math.round(rating);
        return (
          <Star
            key={idx}
            className={`${iconCls} transition-colors ${
              filled
                ? 'fill-amber-400 text-amber-400'
                : 'fill-transparent text-slate-300 dark:text-slate-600'
            }`}
            aria-hidden="true"
          />
        );
      })}
    </div>
  );
}

function VerifiedEnrollmentBadge({
  review,
}: {
  review: StudentReview;
}) {
  if (!review.verifiedEnrollment) return null;
  return (
    <span
      data-testid={`verified-enrollment-badge-${review.id}`}
      className="inline-flex items-center gap-1 text-[11px] font-semibold whitespace-nowrap shrink-0"
      style={{
        color: 'var(--accent-primary-effective, #029CE2)',
      }}
      title={`رقم القيد الموثق: ${review.enrollmentCode}`}
    >
      <BadgeCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>تسجيل موثّق</span>
    </span>
  );
}

export function StudentReviewsCarousel() {
  const { content } = useSiteContent();
  const prefersReducedMotion = useReducedMotion();

  const [programFilter, setProgramFilter] =
    useState<StudentReviewProgramFilter>('all');
  const [activeIndex, setActiveIndex] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);
  const [isPausedByHover, setIsPausedByHover] = useState(false);
  const swipeStartXRef = useRef<number | null>(null);
  const [visibleCount, setVisibleCount] = useState<number>(() => {
    if (typeof window === 'undefined') return 3;
    if (window.innerWidth >= 1024) return 3;
    if (window.innerWidth >= 768) return 2;
    return 1;
  });

  useEffect(() => {
    const syncViewportCols = () => {
      if (window.innerWidth >= 1024) setVisibleCount(3);
      else if (window.innerWidth >= 768) setVisibleCount(2);
      else setVisibleCount(1);
    };
    window.addEventListener('resize', syncViewportCols);
    return () => window.removeEventListener('resize', syncViewportCols);
  }, []);

  const allReviews = useMemo(
    () => mergeCmsTestimonialsIntoReviews(content.proof.testimonials),
    [content.proof.testimonials]
  );

  const filteredReviews = useMemo(
    () => filterStudentReviews(allReviews, programFilter),
    [allReviews, programFilter]
  );

  const summary = useMemo(
    () => computeReviewsSummary(filteredReviews),
    [filteredReviews]
  );

  const totalSlides = filteredReviews.length;
  const safeIndex = totalSlides > 0 ? activeIndex % totalSlides : 0;

  const visibleReviews = useMemo(
    () => getCarouselWindow(filteredReviews, safeIndex, visibleCount),
    [filteredReviews, safeIndex, visibleCount]
  );

  const handleStep = useCallback(
    (delta: 1 | -1) => {
      if (totalSlides <= 1) return;
      setActiveIndex((prev) => stepCarouselIndex(prev, delta, totalSlides));
    },
    [totalSlides]
  );

  const handleSelectFilter = (nextFilter: StudentReviewProgramFilter) => {
    setProgramFilter(nextFilter);
    setActiveIndex(0);
  };

  useEffect(() => {
    if (!autoPlay || isPausedByHover || prefersReducedMotion || totalSlides <= 1) {
      return;
    }
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => stepCarouselIndex(prev, 1, totalSlides));
    }, AUTO_ADVANCE_MS);
    return () => window.clearInterval(timer);
  }, [autoPlay, isPausedByHover, prefersReducedMotion, totalSlides]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      handleStep(1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      handleStep(-1);
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    swipeStartXRef.current = e.clientX;
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (swipeStartXRef.current === null) return;
    const deltaX = e.clientX - swipeStartXRef.current;
    swipeStartXRef.current = null;
    if (Math.abs(deltaX) < 42) return;
    // In RTL, swiping right-to-left (negative deltaX) advances to next review
    handleStep(deltaX < 0 ? 1 : -1);
  };

  return (
    <div
      data-testid="student-reviews-carousel"
      onMouseEnter={() => setIsPausedByHover(true)}
      onMouseLeave={() => setIsPausedByHover(false)}
      onFocusCapture={() => setIsPausedByHover(true)}
      onBlurCapture={() => setIsPausedByHover(false)}
      onKeyDown={handleKeyDown}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      tabIndex={0}
      aria-roledescription="carousel"
      aria-label="آراء وتقييمات المتدربين المسجلين"
      className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary-effective)] rounded-3xl select-none sm:select-auto"
    >
      {/* Top Header + Verified Rating Summary + Controls */}
      <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <div className="max-w-2xl">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
            <span
              className="inline-flex items-center gap-1.5"
              style={{ color: 'var(--accent-primary-effective, #029CE2)' }}
            >
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              <span>تقييمات متدربين بتسجيل موثّق</span>
            </span>
            <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">
              ·
            </span>
            <span className="inline-flex items-center gap-2 text-[#475569] dark:text-slate-300">
              <span
                dir="ltr"
                style={{ direction: 'ltr', unicodeBidi: 'isolate' }}
                className="inline-flex items-center gap-1.5"
              >
                <span className="font-mono-num font-bold text-[#0F172A] dark:text-white">
                  {summary.averageRating.toFixed(1)} / 5
                </span>
                <StarRatingDisplay rating={summary.averageRating || 4.9} size="sm" />
              </span>
              <span>
                ({summary.verifiedCount} قيد موثّق)
              </span>
            </span>
          </div>

          <h2 className="mt-2.5 text-2xl font-bold tracking-tight text-[#0F172A] dark:text-white sm:text-3xl">
            آراء المتدربين بعد التطبيق الفعلي
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#475569] dark:text-slate-300">
            كل مراجعة مرتبطة برقم قيد موثّق ودفعة تطبيقية فعلية من خريجي مختبر النمو الحديث
            في القاهرة والرياض ودبي.
          </p>
        </div>

        {/* Navigation + Auto-Play Controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          <span
            dir="ltr"
            data-testid="reviews-slide-counter"
            className="font-mono-num text-xs font-semibold text-[#475569] dark:text-slate-300 px-2"
          >
            {String(safeIndex + 1).padStart(2, '0')} / {String(Math.max(1, totalSlides)).padStart(2, '0')}
          </span>

          <button
            type="button"
            data-testid="reviews-autoplay-toggle"
            onClick={() => setAutoPlay((prev) => !prev)}
            aria-label={autoPlay ? 'إيقاف التمرير التلقائي' : 'تشغيل التمرير التلقائي'}
            aria-pressed={autoPlay}
            className="inline-flex h-10 items-center gap-1.5 rounded-full border border-slate-300/90 bg-white/80 px-3.5 text-xs font-semibold text-[#0F172A] backdrop-blur-md transition-colors hover:border-slate-400 hover:bg-white dark:border-slate-700 dark:bg-slate-900/75 dark:text-slate-100 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap shrink-0"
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
            data-testid="reviews-prev-btn"
            onClick={() => handleStep(-1)}
            disabled={totalSlides <= 1}
            aria-label="المراجعة السابقة"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-300/90 bg-white/80 text-[#0F172A] backdrop-blur-md transition-all hover:bg-white disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900/75 dark:text-white dark:hover:bg-slate-800 cursor-pointer"
          >
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </button>

          <button
            type="button"
            data-testid="reviews-next-btn"
            onClick={() => handleStep(1)}
            disabled={totalSlides <= 1}
            aria-label="المراجعة التالية"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full text-white shadow-sm transition-all hover:brightness-105 disabled:opacity-40 cursor-pointer"
            style={{
              backgroundColor: 'var(--accent-primary-effective, #029CE2)',
              color: 'var(--accent-on-primary-effective, #FFFFFF)',
            }}
          >
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Program Track Segmented Filters */}
      <div
        role="tablist"
        aria-label="تصفية التقييمات حسب البرنامج"
        className="mt-6 flex flex-wrap items-center gap-2"
      >
        {STUDENT_REVIEW_FILTERS.map((tab) => {
          const active = programFilter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              data-testid={`reviews-filter-${tab.id}`}
              onClick={() => handleSelectFilter(tab.id)}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                active
                  ? 'shadow-sm'
                  : 'border border-slate-200/90 bg-white/65 text-[#475569] hover:border-slate-300 hover:text-[#0F172A] dark:border-slate-700/80 dark:bg-slate-900/50 dark:text-slate-300 dark:hover:text-white'
              }`}
              style={
                active
                  ? {
                      backgroundColor: 'var(--accent-primary-effective, #029CE2)',
                      color: 'var(--accent-on-primary-effective, #FFFFFF)',
                    }
                  : undefined
              }
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Responsive Carousel Track (always opacity 1, zero transition stalls) */}
      <div className="mt-7" aria-live="polite">
        <div
          key={`${programFilter}-${safeIndex}-${visibleCount}`}
          data-testid="student-reviews-grid"
          className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
        >
            {visibleReviews.map((review, cardIdx) => (
              <article
                key={review.id}
                data-testid={`student-review-card-${review.id}`}
                className="qeshawy-glass-panel flex h-full flex-col justify-between rounded-2xl p-6"
                style={{ ['--glass-delay' as string]: `${cardIdx * 1.1}s` }}
              >
                <div>
                  {/* Top Row: Star Rating + Verified Enrollment Badge */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <StarRatingDisplay rating={review.rating} size="sm" />
                      <span
                        dir="ltr"
                        className="font-mono-num text-xs font-bold text-[#0F172A] dark:text-slate-100"
                      >
                        {review.rating}.0
                      </span>
                    </div>
                    <VerifiedEnrollmentBadge review={review} />
                  </div>

                  {/* Program + Verified Outcome Strip (unboxed clean metadata) */}
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/70 pb-3 text-xs dark:border-slate-700/70">
                    <span
                      className="font-semibold"
                      style={{ color: 'var(--accent-secondary-effective, #38BDF8)' }}
                    >
                      {review.programLabel}
                    </span>
                    <span
                      dir={/[\u0600-\u06FF]/.test(review.outcomeMetric) ? 'rtl' : 'ltr'}
                      className={
                        /[\u0600-\u06FF]/.test(review.outcomeMetric)
                          ? 'font-bold tracking-normal text-[#0F172A] dark:text-white'
                          : 'font-mono-num font-bold text-[#0F172A] dark:text-white'
                      }
                    >
                      {review.outcomeMetric}
                    </span>
                  </div>

                  {/* Quote */}
                  <div className="mt-3.5 flex items-start gap-2">
                    <Quote
                      className="mt-1 h-4 w-4 shrink-0 opacity-40"
                      style={{ color: 'var(--accent-primary-effective, #029CE2)' }}
                      aria-hidden="true"
                    />
                    <p className="text-sm leading-relaxed text-[#0F172A] dark:text-slate-100">
                      «{review.quote}»
                    </p>
                  </div>
                </div>

                {/* Reviewer Identity & Enrollment Audit Footer */}
                <div className="mt-6 border-t border-slate-200/70 pt-4 dark:border-slate-700/70">
                  <div className="flex items-center gap-3">
                    <div
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-xs font-bold"
                      style={{
                        backgroundColor:
                          'color-mix(in srgb, var(--accent-primary-effective, #029CE2) 14%, transparent)',
                        color: 'var(--accent-primary-effective, #029CE2)',
                        border:
                          '1px solid color-mix(in srgb, var(--accent-primary-effective, #029CE2) 28%, transparent)',
                      }}
                      aria-hidden="true"
                    >
                      {review.initials}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-[#0F172A] dark:text-white">
                        {review.name}
                      </p>
                      <p className="truncate text-xs text-[#475569] dark:text-slate-400">
                        {review.role}
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#475569] dark:text-slate-400">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
                      <span>{review.city}</span>
                      <span aria-hidden="true">·</span>
                      <span>{review.cohortLabel}</span>
                    </span>
                    <span
                      dir="ltr"
                      className="font-mono-num text-[10px] opacity-80"
                    >
                      ID: {review.enrollmentCode}
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
      </div>

      {/* Pagination Dots */}
      {totalSlides > 1 && (
        <div
          className="mt-6 flex items-center justify-center gap-2"
          role="tablist"
          aria-label="التنقل بين شرائح التقييمات"
        >
          {filteredReviews.map((item, idx) => {
            const isCurrent = idx === safeIndex;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={isCurrent}
                aria-label={`عرض تقييم ${item.name} (${idx + 1} من ${totalSlides})`}
                onClick={() => setActiveIndex(idx)}
                className="h-2 rounded-full transition-all duration-300 cursor-pointer"
                style={{
                  width: isCurrent ? '28px' : '8px',
                  backgroundColor: isCurrent
                    ? 'var(--accent-primary-effective, #029CE2)'
                    : 'rgba(148, 163, 184, 0.45)',
                }}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}

/**
 * Dedicated standalone homepage section showcasing the Student Reviews Carousel
 * with star ratings, verified enrollment badges, cohort metadata, and RTL controls.
 */
export function StudentReviewsSection() {
  return (
    <section
      id="student-reviews"
      data-testid="student-reviews-section"
      aria-label="آراء وتقييمات المتدربين المسجلين"
      className="scroll-mt-24 relative z-10 border-t border-slate-200/80 dark:border-slate-800/80 bg-[#F8FAFC]/80 dark:bg-[#090F1D]/70 backdrop-blur-sm py-16 lg:py-22"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <StudentReviewsCarousel />
      </div>
    </section>
  );
}

