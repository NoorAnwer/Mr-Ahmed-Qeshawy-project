import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowLeft,
  BadgeCheck,
  MapPin,
  Play,
  Quote,
  RotateCcw,
  Star,
  Video,
  Wrench,
} from 'lucide-react';
import {
  GRADUATE_CITY_FILTERS,
  GRADUATE_TESTIMONIALS,
  computeRatingBreakdown,
  filterGraduates,
  filterGraduatesByCity,
  summarizeGraduates,
  type GraduateCityFilter,
  type GraduateRatingFilter,
  type GraduateTestimonial,
} from '../lib/graduateTestimonials';
import { trackEvent } from '../lib/tracking';
import { BlurFadeIn } from './MotionPrimitives';
import { GraduateVideoReviewModal } from './GraduateVideoReviewModal';

const AVATAR_TONES: Record<GraduateTestimonial['accent'], string> = {
  emerald:
    'bg-[#029CE2]/10 text-[#0284C7] border-[#029CE2]/30 dark:bg-[#029CE2]/15 dark:text-[#38BDF8] dark:border-[#029CE2]/40',
  sky: 'bg-[#029CE2]/10 text-[#029CE2] border-[#029CE2]/30 dark:bg-[#029CE2]/15 dark:text-[#38BDF8] dark:border-[#029CE2]/40',
};

const METRIC_TONES: Record<GraduateTestimonial['accent'], string> = {
  emerald: 'text-[#0284C7] dark:text-[#029CE2]',
  sky: 'text-[#029CE2] dark:text-[#38BDF8]',
};

function VerifiedMetricValue({
  value,
  className,
}: {
  value: string;
  className: string;
}) {
  const hasArabic = /[\u0600-\u06FF]/.test(value);
  if (!hasArabic) {
    return (
      <span dir="ltr" className={`font-mono-num inline-block ${className}`}>
        {value}
      </span>
    );
  }

  const parts = value.split(/([+-]?\d+(?:\.\d+)?%?|[A-Za-z0-9]+)/g).filter(Boolean);
  return (
    <span dir="rtl" className={`inline-block ${className}`}>
      {parts.map((part, idx) =>
        /^[+-]?\d|[A-Za-z]/.test(part) ? (
          <bdi key={idx} dir="ltr" className="font-mono-num">
            {part}
          </bdi>
        ) : (
          <React.Fragment key={idx}>{part}</React.Fragment>
        )
      )}
    </span>
  );
}

function StarRow({ rating, size = 'sm' }: { rating: number; size?: 'sm' | 'md' }) {
  const iconClass = size === 'md' ? 'h-4 w-4' : 'h-3.5 w-3.5';
  return (
    <span
      className="inline-flex items-center gap-0.5"
      aria-label={`تقييم ${rating} من 5 نجوم`}
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`${iconClass} ${
            star <= rating
              ? 'fill-[#029CE2] text-[#029CE2]'
              : 'fill-transparent text-slate-300 dark:text-slate-600'
          }`}
          aria-hidden="true"
        />
      ))}
    </span>
  );
}

export function GraduateTestimonialsSection() {
  const prefersReducedMotion = useReducedMotion();
  const [activeCity, setActiveCity] = useState<GraduateCityFilter>('all');
  const [activeRating, setActiveRating] = useState<GraduateRatingFilter>('all');
  const [videoOnly, setVideoOnly] = useState(false);
  const [selectedId, setSelectedId] = useState<string>(GRADUATE_TESTIMONIALS[0].id);
  const [activeVideoGrad, setActiveVideoGrad] = useState<GraduateTestimonial | null>(null);

  const cityScopedGraduates = useMemo(
    () => filterGraduatesByCity(GRADUATE_TESTIMONIALS, activeCity),
    [activeCity]
  );

  const ratingBreakdown = useMemo(
    () => computeRatingBreakdown(cityScopedGraduates),
    [cityScopedGraduates]
  );

  const visibleGraduates = useMemo(
    () =>
      filterGraduates(GRADUATE_TESTIMONIALS, {
        city: activeCity,
        rating: activeRating,
        videoOnly,
      }),
    [activeCity, activeRating, videoOnly]
  );

  const summary = useMemo(
    () => summarizeGraduates(visibleGraduates, GRADUATE_TESTIMONIALS),
    [visibleGraduates]
  );

  const allVideoGraduates = useMemo(
    () => GRADUATE_TESTIMONIALS.filter((g) => Boolean(g.videoReview)),
    []
  );

  const activeGraduate = useMemo(() => {
    return (
      visibleGraduates.find((g) => g.id === selectedId) ??
      visibleGraduates[0] ??
      null
    );
  }, [visibleGraduates, selectedId]);

  const hasExtraFilter = activeRating !== 'all' || videoOnly;

  const syncSelectedAfterFilter = (nextList: GraduateTestimonial[]) => {
    if (nextList.length > 0 && !nextList.some((g) => g.id === selectedId)) {
      setSelectedId(nextList[0].id);
    }
  };

  const handleCityChange = (city: GraduateCityFilter) => {
    setActiveCity(city);
    const nextList = filterGraduates(GRADUATE_TESTIMONIALS, {
      city,
      rating: activeRating,
      videoOnly,
    });
    syncSelectedAfterFilter(nextList);
    trackEvent('ViewContent', { graduate_city_filter: city });
  };

  const handleRatingToggle = (stars: 5 | 4 | 3 | 2 | 1) => {
    const nextRating: GraduateRatingFilter = activeRating === stars ? 'all' : stars;
    setActiveRating(nextRating);
    const nextList = filterGraduates(GRADUATE_TESTIMONIALS, {
      city: activeCity,
      rating: nextRating,
      videoOnly,
    });
    syncSelectedAfterFilter(nextList);
    trackEvent('ViewContent', { graduate_rating_filter: String(nextRating) });
  };

  const handleToggleVideoOnly = () => {
    const nextVideoOnly = !videoOnly;
    setVideoOnly(nextVideoOnly);
    const nextList = filterGraduates(GRADUATE_TESTIMONIALS, {
      city: activeCity,
      rating: activeRating,
      videoOnly: nextVideoOnly,
    });
    syncSelectedAfterFilter(nextList);
    trackEvent('ViewContent', { graduate_video_only: nextVideoOnly });
  };

  const handleResetFilters = () => {
    setActiveCity('all');
    setActiveRating('all');
    setVideoOnly(false);
    setSelectedId(GRADUATE_TESTIMONIALS[0].id);
  };

  const handleSelectGraduate = (grad: GraduateTestimonial) => {
    setSelectedId(grad.id);
    trackEvent('ViewContent', {
      graduate_id: grad.id,
      graduate_city: grad.city,
    });
  };

  const handleOpenVideoReview = (grad: GraduateTestimonial) => {
    if (!grad.videoReview) return;
    setSelectedId(grad.id);
    setActiveVideoGrad(grad);
    trackEvent('ViewContent', {
      graduate_video_open: grad.id,
      graduate_city: grad.city,
    });
  };

  const activeFilterMeta =
    GRADUATE_CITY_FILTERS.find((c) => c.id === activeCity) ??
    GRADUATE_CITY_FILTERS[0];

  return (
    <section
      id="graduate-testimonials"
      aria-labelledby="graduate-testimonials-heading"
      className="border-t border-slate-200/80 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#0B1120] py-20 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <BlurFadeIn>
          {/* Section Header + City Filter Tabs */}
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#029CE2]">
                <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                <span>شهادات الخريجين بنتائج موثقة · القاهرة · الرياض · دبي</span>
              </p>
              <h2
                id="graduate-testimonials-heading"
                className="mt-2 text-2xl font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC] sm:text-3xl lg:text-4xl"
              >
                خريجون طبّقوا المنهجية وحققوا نتائج ملموسة في ثلاث أسواق
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#475569] dark:text-slate-400 sm:text-base">
                كل حالة أدناه مرتبطة بمهمة تطبيقية مقيّمة وفق معايير Rubric ومؤشر أداء
                قابل للقياس. استخدم توزيع التقييمات لتصفية المراجعات أو شاهد شهادات
                الفيديو الموثقة.
              </p>
            </div>

            {/* Interactive City Filter Segmented Control */}
            <div
              role="tablist"
              aria-label="تصفية شهادات الخريجين حسب المدينة"
              className="inline-flex flex-wrap items-center gap-1 self-start rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-1.5 lg:self-auto"
            >
              {GRADUATE_CITY_FILTERS.map((city) => {
                const isActive = activeCity === city.id;
                const count = summary.cityCounts[city.id];
                return (
                  <button
                    key={city.id}
                    type="button"
                    role="tab"
                    data-testid={`grad-city-${city.id}`}
                    aria-selected={isActive}
                    onClick={() => handleCityChange(city.id)}
                    className={`relative whitespace-nowrap rounded-xl px-4 py-2 text-xs font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#029CE2] ${
                      isActive
                        ? 'text-white dark:text-[#0F172A]'
                        : 'text-[#475569] dark:text-slate-300 hover:text-[#0F172A] dark:hover:text-white'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="graduateCityTab"
                        transition={{
                          duration: prefersReducedMotion ? 0 : 0.28,
                          ease: [0.16, 1, 0.3, 1],
                        }}
                        className="absolute inset-0 rounded-xl bg-[#0F172A] dark:bg-[#F8FAFC]"
                      />
                    )}
                    <span className="relative z-10 inline-flex items-center gap-1.5">
                      <span>{city.label}</span>
                      <span
                        dir="ltr"
                        className={`font-mono-num text-[11px] ${
                          isActive
                            ? 'text-[#029CE2]'
                            : 'text-slate-400'
                        }`}
                      >
                        {count}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Filterable Student Rating Breakdown & Video Review Filter Widget */}
          <div
            data-testid="rating-breakdown-widget"
            className="mt-8 grid grid-cols-1 gap-6 rounded-[24px] border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 p-5 sm:p-6 lg:grid-cols-12"
          >
            {/* Overall Score Block */}
            <div className="flex flex-col justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-5 lg:col-span-4 lg:border-b-0 lg:border-l lg:border-slate-100 lg:dark:border-slate-800 lg:pb-0 lg:pl-6">
              <div>
                <p className="text-xs font-semibold text-[#475569] dark:text-slate-400">
                  توزيع تقييمات الخريجين ({activeFilterMeta.label})
                </p>
                <div className="mt-2 flex items-baseline gap-3">
                  <span
                    data-testid="grad-avg-rating"
                    dir="ltr"
                    className="font-mono-num tabular-nums text-4xl font-bold text-[#0F172A] dark:text-[#F8FAFC]"
                  >
                    {ratingBreakdown.avgRating.toFixed(1)}
                  </span>
                  <div className="flex flex-col gap-1">
                    <StarRow rating={Math.round(ratingBreakdown.avgRating)} size="md" />
                    <span className="text-xs text-[#475569] dark:text-slate-400">
                      من واقع{' '}
                      <bdi dir="ltr" className="font-mono-num font-semibold text-[#0F172A] dark:text-white">
                        {ratingBreakdown.total}
                      </bdi>{' '}
                      تقييم موثق
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  data-testid="grad-video-only-toggle"
                  aria-pressed={videoOnly}
                  onClick={handleToggleVideoOnly}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                    videoOnly
                      ? 'border-[#029CE2] bg-[#029CE2] text-white'
                      : 'border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800/70 text-[#0F172A] dark:text-slate-200 hover:border-[#029CE2]'
                  }`}
                >
                  <Video className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>مراجعات الفيديو فقط</span>
                  <span
                    dir="ltr"
                    className={`font-mono-num text-[11px] ${
                      videoOnly ? 'text-white/90' : 'text-[#029CE2]'
                    }`}
                  >
                    ({ratingBreakdown.videoCount})
                  </span>
                </button>

                {allVideoGraduates[0] && (
                  <button
                    type="button"
                    data-testid="grad-open-featured-video"
                    onClick={() => handleOpenVideoReview(allVideoGraduates[0])}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#029CE2]/35 bg-[#029CE2]/10 px-3.5 py-2 text-xs font-bold text-[#0284C7] dark:text-[#38BDF8] transition-colors hover:bg-[#029CE2]/20 cursor-pointer"
                  >
                    <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                    <span>شاهد أبرز مراجعة</span>
                  </button>
                )}
              </div>
            </div>

            {/* Interactive 5★ → 1★ Clickable Distribution Bars */}
            <div className="flex flex-col justify-center gap-2 lg:col-span-5">
              {ratingBreakdown.buckets.map((bucket) => {
                const isSelectedRating = activeRating === bucket.stars;
                const isDisabled = bucket.count === 0;
                return (
                  <button
                    key={bucket.stars}
                    type="button"
                    disabled={isDisabled}
                    data-testid={`grad-rating-filter-${bucket.stars}`}
                    aria-pressed={isSelectedRating}
                    onClick={() => handleRatingToggle(bucket.stars)}
                    className={`group flex w-full items-center gap-3 rounded-xl px-2.5 py-1.5 text-right transition-colors ${
                      isDisabled
                        ? 'opacity-45 cursor-not-allowed'
                        : isSelectedRating
                          ? 'bg-[#0F172A] text-white dark:bg-[#F8FAFC] dark:text-[#0F172A] cursor-pointer'
                          : 'hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer'
                    }`}
                  >
                    <span className="inline-flex w-16 shrink-0 items-center gap-1 text-xs font-semibold">
                      <span dir="ltr" className="font-mono-num">
                        {bucket.stars}
                      </span>
                      <Star
                        className={`h-3.5 w-3.5 ${
                          isSelectedRating
                            ? 'fill-[#029CE2] text-[#029CE2]'
                            : 'fill-slate-400 text-slate-400 group-hover:fill-[#029CE2] group-hover:text-[#029CE2]'
                        }`}
                        aria-hidden="true"
                      />
                    </span>

                    <span className="relative h-2 flex-1 overflow-hidden rounded-full bg-slate-200/80 dark:bg-slate-700/80">
                      <span
                        style={{ width: `${bucket.percentage}%` }}
                        className={`block h-full rounded-full transition-all duration-300 ${
                          isSelectedRating
                            ? 'bg-[#029CE2]'
                            : 'bg-[#029CE2]/85 group-hover:bg-[#029CE2]'
                        }`}
                      />
                    </span>

                    <span
                      dir="ltr"
                      className={`font-mono-num tabular-nums w-16 shrink-0 text-left text-xs font-semibold ${
                        isSelectedRating
                          ? 'text-[#38BDF8] dark:text-[#0284C7]'
                          : 'text-[#475569] dark:text-slate-300'
                      }`}
                    >
                      {bucket.percentage}% ({bucket.count})
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Active Filter Status & Rubric Summary */}
            <div className="flex flex-col justify-between gap-3 border-t border-slate-100 dark:border-slate-800 pt-4 lg:col-span-3 lg:border-t-0 lg:border-r lg:border-slate-100 lg:dark:border-slate-800 lg:pt-0 lg:pr-6">
              <div className="grid grid-cols-2 gap-3 lg:grid-cols-1">
                <div>
                  <p className="text-[11px] text-[#475569] dark:text-slate-400">
                    الحالات المطابقة الآن
                  </p>
                  <p
                    data-testid="grad-summary-count"
                    className="mt-0.5 text-xl font-bold text-[#0F172A] dark:text-[#F8FAFC]"
                  >
                    <bdi dir="ltr" className="font-mono-num tabular-nums">
                      {summary.count}
                    </bdi>{' '}
                    <span className="text-xs font-normal text-[#475569] dark:text-slate-400">
                      من {GRADUATE_TESTIMONIALS.length}
                    </span>
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-[#475569] dark:text-slate-400">
                    متوسط تقييم Rubric
                  </p>
                  <p className="mt-0.5 text-xl font-bold text-[#029CE2]">
                    <bdi dir="ltr" className="font-mono-num tabular-nums">
                      {summary.avgRubricScore}/100
                    </bdi>
                  </p>
                </div>
              </div>

              {hasExtraFilter ? (
                <button
                  type="button"
                  data-testid="grad-reset-filters"
                  onClick={handleResetFilters}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800 px-3 py-2 text-xs font-semibold text-[#0F172A] dark:text-white transition-colors hover:border-[#0F172A] cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>إعادة ضبط التصفية</span>
                </button>
              ) : (
                <p className="text-[11.5px] leading-relaxed text-[#475569] dark:text-slate-400">
                  اضغط على أي صف نجوم لتصفية الشهادات حسب التقييم مباشرة.
                </p>
              )}
            </div>
          </div>
        </BlurFadeIn>

        {/* Empty State if Combined Filter Yields 0 Matches */}
        {visibleGraduates.length === 0 ? (
          <div
            data-testid="grad-empty-state"
            className="mt-8 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900/60 p-10 text-center"
          >
            <p className="text-base font-bold text-[#0F172A] dark:text-white">
              لا توجد شهادات تطابق مزيج التصفية الحالي
            </p>
            <p className="mt-2 text-xs text-[#475569] dark:text-slate-400">
              جرّب إلغاء تصفية النجوم أو عرض كل الأسواق لاستعراض جميع الشهادات الموثقة.
            </p>
            <button
              type="button"
              onClick={handleResetFilters}
              className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#0F172A] dark:bg-[#F8FAFC] px-5 py-2 text-xs font-bold text-white dark:text-[#0F172A] cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>عرض كل الشهادات</span>
            </button>
          </div>
        ) : (
          <>
            {/* Balanced Graduate Cards Grid */}
            <div
              role="group"
              aria-label="بطاقات شهادات الخريجين الموثقة"
              data-testid="grad-cards-grid"
              className={`mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 ${
                visibleGraduates.length === 2 ? 'lg:grid-cols-2' : 'lg:grid-cols-3'
              }`}
            >
              {visibleGraduates.map((grad) => {
                const isSelected = activeGraduate?.id === grad.id;
                return (
                  <div
                    key={grad.id}
                    data-testid={`grad-card-${grad.id}`}
                    role="button"
                    tabIndex={0}
                    aria-pressed={isSelected}
                    onClick={() => handleSelectGraduate(grad)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleSelectGraduate(grad);
                      }
                    }}
                    className={`hero-card-lift group flex h-full flex-col justify-between rounded-2xl border p-6 text-right cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#029CE2] ${
                      isSelected
                        ? 'border-[#029CE2] bg-white dark:bg-slate-900 shadow-md'
                        : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80'
                    }`}
                  >
                    <div className="w-full">
                      {/* Top Row: Monogram + Verified Metric */}
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <span
                            aria-hidden="true"
                            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border text-xs font-bold ${AVATAR_TONES[grad.accent]}`}
                          >
                            {grad.initials}
                          </span>
                          <div>
                            <h3 className="text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                              {grad.name}
                            </h3>
                            <p className="mt-0.5 text-xs text-[#475569] dark:text-slate-400">
                              {grad.role}
                            </p>
                          </div>
                        </div>
                        <div className="text-left shrink-0">
                          <VerifiedMetricValue
                            value={grad.verifiedMetric}
                            className={`block text-lg font-bold leading-none ${METRIC_TONES[grad.accent]}`}
                          />
                          <span className="mt-1 block text-[11px] text-[#475569] dark:text-slate-400">
                            {grad.timeframe}
                          </span>
                        </div>
                      </div>

                      {/* Star Rating + City & Organization Metadata Line */}
                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#475569] dark:text-slate-400">
                        <p className="truncate">
                          <span className="font-semibold text-[#0F172A] dark:text-slate-200">
                            {grad.cityLabel}
                          </span>
                          <span className="mx-1.5 text-slate-300 dark:text-slate-600" aria-hidden="true">
                            ·
                          </span>
                          <span>{grad.organization}</span>
                        </p>
                        <StarRow rating={grad.rating} />
                      </div>

                      {/* Attributable Quote */}
                      <blockquote className="mt-4 text-sm leading-relaxed text-[#0F172A] dark:text-slate-200">
                        <Quote
                          className="mb-1.5 h-4 w-4 text-slate-300 dark:text-slate-600"
                          aria-hidden="true"
                        />
                        «{grad.quote}»
                      </blockquote>
                    </div>

                    {/* Footer Verification Strip + Optional Video Review Trigger */}
                    <div className="mt-6 flex w-full flex-wrap items-center justify-between gap-2 border-t border-slate-100 dark:border-slate-800 pt-3.5 text-xs">
                      <span className="inline-flex items-center gap-1.5 font-medium text-[#475569] dark:text-slate-400">
                        <BadgeCheck
                          className="h-4 w-4 text-[#029CE2]"
                          aria-hidden="true"
                        />
                        <bdi dir="ltr" className="font-mono-num">
                          Rubric{' '}
                          <strong className="font-bold text-[#0F172A] dark:text-white">
                            {grad.rubricScore}/100
                          </strong>
                        </bdi>
                      </span>

                      <div className="flex items-center gap-2">
                        {grad.videoReview && (
                          <button
                            type="button"
                            data-testid={`grad-watch-video-${grad.id}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleOpenVideoReview(grad);
                            }}
                            className="inline-flex items-center gap-1 rounded-full bg-[#029CE2] px-3 py-1 text-[11px] font-bold text-white transition-colors hover:bg-[#0284C7] cursor-pointer"
                          >
                            <Play className="h-3 w-3 fill-current" aria-hidden="true" />
                            <span>فيديو ({grad.videoReview.duration})</span>
                          </button>
                        )}
                        <span
                          className={`font-semibold transition-colors whitespace-nowrap ${
                            isSelected
                              ? 'text-[#029CE2]'
                              : 'text-slate-500 dark:text-slate-400 group-hover:text-[#029CE2]'
                          }`}
                        >
                          {isSelected ? 'معروض الآن' : 'التفاصيل ←'}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Selected Graduate Verified Outcome Detail Panel */}
            {activeGraduate && (
              <AnimatePresence mode="wait">
                <motion.article
                  key={activeGraduate.id}
                  data-testid="graduate-detail-panel"
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
                  transition={{
                    duration: prefersReducedMotion ? 0 : 0.26,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="mt-6 rounded-[24px] border border-slate-200 dark:border-slate-800 bg-[#0F172A] p-6 text-white sm:p-8"
                >
                  <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-5 lg:flex-row lg:items-center">
                    <div>
                      <p className="text-xs font-medium text-[#029CE2]">
                        {activeGraduate.program} · {activeGraduate.cohort} ·{' '}
                        {activeGraduate.cityLabel}
                      </p>
                      <h3 className="mt-1.5 text-xl font-bold text-white">
                        {activeGraduate.name} — {activeGraduate.marketContext}
                      </h3>
                      <p className="mt-1 text-xs text-slate-300">
                        {activeGraduate.role} · {activeGraduate.organization}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-4 lg:flex-col lg:items-end lg:gap-1">
                      <VerifiedMetricValue
                        value={activeGraduate.verifiedMetric}
                        className="text-2xl font-bold text-[#029CE2] sm:text-3xl"
                      />
                      <span className="text-xs text-slate-300">
                        {activeGraduate.verifiedLabel} · {activeGraduate.timeframe}
                      </span>
                    </div>
                  </div>

                  <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-3">
                    <div>
                      <p className="text-xs font-semibold text-slate-400">
                        الوضع قبل التطبيق
                      </p>
                      <p className="mt-2 text-sm leading-relaxed text-slate-200">
                        {activeGraduate.before}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-[#38BDF8]">
                        التغيير التنفيذي
                      </p>
                      <p className="mt-2 text-sm leading-relaxed text-slate-200">
                        {activeGraduate.change}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-[#029CE2]">
                        النتيجة الموثقة
                      </p>
                      <p className="mt-2 text-sm leading-relaxed text-white">
                        {activeGraduate.outcome}
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 flex flex-col justify-between gap-4 border-t border-white/10 pt-5 sm:flex-row sm:items-center">
                    <p className="inline-flex items-center gap-2 text-xs text-slate-300">
                      <Wrench
                        className="h-4 w-4 shrink-0 text-[#029CE2]"
                        aria-hidden="true"
                      />
                      <span>
                        <strong className="font-semibold text-white">
                          الأداة المطبقة:
                        </strong>{' '}
                        {activeGraduate.appliedTool}
                      </span>
                    </p>
                    <div className="flex flex-wrap items-center gap-2.5">
                      {activeGraduate.videoReview && (
                        <button
                          type="button"
                          onClick={() => handleOpenVideoReview(activeGraduate)}
                          className="inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-white/20 bg-white/10 px-4 py-2.5 text-xs font-bold text-white transition-colors hover:border-[#029CE2] hover:bg-white/20 cursor-pointer"
                        >
                          <Play className="h-3.5 w-3.5 fill-current text-[#029CE2]" aria-hidden="true" />
                          <span>
                            شاهد مراجعة الفيديو ({activeGraduate.videoReview.duration})
                          </span>
                        </button>
                      )}
                      <a
                        href="#pricing"
                        className="inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-[#029CE2] px-5 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#0284C7]"
                      >
                        <span>انضم للدفعة التطبيقية القادمة</span>
                        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    </div>
                  </div>
                </motion.article>
              </AnimatePresence>
            )}
          </>
        )}
      </div>

      {/* Interactive Graduate Video Review Modal */}
      <GraduateVideoReviewModal
        graduate={activeVideoGrad}
        allVideoGraduates={allVideoGraduates}
        onClose={() => setActiveVideoGrad(null)}
        onSelectGraduate={(grad) => {
          setSelectedId(grad.id);
          setActiveVideoGrad(grad);
        }}
      />
    </section>
  );
}
