import React, { useMemo } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Briefcase,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileSpreadsheet,
  Layers,
  Sparkles,
  TrendingUp,
  UserCheck,
  Users,
} from 'lucide-react';
import { LabToolTab } from '../components/InteractiveToolsWorkbench';
import { LeCurveFlagshipAndCurriculum } from '../components/LeCurveFlagshipAndCurriculum';
import { LeCurveCourseLibrary } from '../components/LeCurveCourseLibrary';
import { LeCurveMethodLabAndOutcomes } from '../components/LeCurveMethodLabAndOutcomes';
import { PricingFaqFooter } from '../components/PricingFaqFooter';
import { SiteFooter } from '../components/SiteFooter';
import { CoursesLiveCounterBar } from '../components/CoursesLiveCounterBar';
import AnimatedGradient from '../components/ui/AnimatedGradient';
import { CountUpKPI } from '../components/MotionPrimitives';
import {
  CoursesHoverScrollCard,
  CoursesHoverScrollStage,
  CoursesRiseUp,
} from '../components/CoursesMotionPrimitives';
import { useSiteContent } from '../context/SiteContentContext';
import { useLanguage } from '../context/LanguageContext';
import {
  DEFAULT_LIVE_COUNTER_CONFIG,
  buildCourseCounterCatalog,
  computeLiveCounterSnapshot,
  sanitizeLiveCounterConfig,
} from '../lib/liveCounter';
import {
  COURSES_HERO_SUCCESS_METRICS,
  computeStaggeredTiming,
} from '../lib/kpiCountUp';
import { getCustomSectionsForSlot, isBuiltInSectionVisible } from '../lib/siteStudio';
import { CustomStudioSectionRenderer } from '../components/CustomStudioSectionRenderer';
import { trackEvent } from '../lib/tracking';
import type { ProgramCategory, ProgramItem } from '../lib/data';
import type { AdvancedTierId, CheckoutPlan, CurrencyCode } from '../lib/pricing';
import type { SiteTheme } from '../lib/themeMode';

export interface CoursesPageProps {
  currency: CurrencyCode;
  onCurrencyChange: (c: CurrencyCode) => void;
  activeCategory: ProgramCategory;
  recommendedProgramId: string;
  onCategoryChange: (cat: ProgramCategory) => void;
  onProgramAction: (program: ProgramItem) => void;
  activeToolTab: LabToolTab;
  onToolTabChange: (tab: LabToolTab) => void;
  onLaunchTool: (tab: LabToolTab) => void;
  advancedTier: AdvancedTierId;
  onAdvancedTierChange: (tier: AdvancedTierId) => void;
  siteTheme: SiteTheme;
  onOpenCheckout: (
    planId: CheckoutPlan['id'],
    paidCourseContext?: { paidCourseId: string; title: string }
  ) => void;
  onOpenConsult: (serviceName: string) => void;
  onOpenLogin: () => void;
  onNavigate: (href: string) => void;
}

const SELLING_PILLARS = [
  {
    code: '01',
    labelAr: 'أدوات وحاسبات تفاعلية (ROAS & CAC)',
    labelEn: 'Interactive ROI & CAC Calculators',
    hoverDetailAr: 'جرّب 5 محاكيات عملية مباشرة لتحليل الربحية وتقسيم الميزانية',
    hoverDetailEn: 'Test 5 interactive simulators for unit economics & budget pacing',
    icon: FileSpreadsheet,
  },
  {
    code: '02',
    labelAr: 'شيتات وتكليفات عملية مقيّمة',
    labelEn: 'Rubric-Graded Applied Sheets',
    hoverDetailAr: 'تقييم تفصيلي على مقياس Rubric 100/100 قبل التخرج',
    hoverDetailEn: 'Scored on a strict 100-point Rubric prior to graduation',
    icon: ClipboardCheck,
  },
  {
    code: '03',
    labelAr: '3 حالات عمل حقيقية من السوق',
    labelEn: '3 Live Regional Business Cases',
    hoverDetailAr: 'متاجر ووكالات فعلية من أسواق القاهرة والرياض ودبي',
    hoverDetailEn: 'Real brands & agencies across Cairo, Riyadh & Dubai',
    icon: Briefcase,
  },
  {
    code: '04',
    labelAr: 'شهادة تخرج ومعايير تقييم واضحة',
    labelEn: 'Verified Certificate & Clear Rubric',
    hoverDetailAr: 'شهادة رقمية PDF عالية الدقة مع كود تحقق ورمز QR فوري',
    hoverDetailEn: 'High-res digital PDF credential with instant QR verification',
    icon: Award,
  },
];

const METRICS_EN_MAP: Record<
  string,
  { label: string; sublabel: string }
> = {
  'active-learners': {
    label: 'Active Trainees Across Arab Cohorts',
    sublabel: 'Direct hands-on application in Cairo, Riyadh & Dubai',
  },
  'completion-rate': {
    label: 'Applied Capstone Completion Rate',
    sublabel: 'After passing all 4 Qeshawy Rubric grading pillars',
  },
  'roas-lift': {
    label: 'Average Client ROAS Lift',
    sublabel: 'Across 50+ audited e-commerce & corporate accounts',
  },
};

export function CoursesPage({
  currency,
  onCurrencyChange,
  activeCategory,
  recommendedProgramId,
  onCategoryChange,
  onProgramAction,
  activeToolTab,
  onToolTabChange,
  onLaunchTool,
  advancedTier,
  onAdvancedTierChange,
  siteTheme,
  onOpenCheckout,
  onOpenConsult,
  onOpenLogin,
  onNavigate,
}: CoursesPageProps) {
  const { content } = useSiteContent();
  const { dir, isEn } = useLanguage();
  const prefersReducedMotion = useReducedMotion();
  const DirectionalArrow = isEn ? ArrowRight : ArrowLeft;

  const liveCounterConfig = useMemo(
    () =>
      sanitizeLiveCounterConfig(
        content.general.liveCounterConfig ?? DEFAULT_LIVE_COUNTER_CONFIG
      ),
    [content.general.liveCounterConfig]
  );

  const liveCatalog = useMemo(
    () =>
      buildCourseCounterCatalog({
        diploma: content.diploma,
        programs: content.courses.programs,
        paidCourses: content.courses.paidCourses,
      }),
    [content.diploma, content.courses.programs, content.courses.paidCourses]
  );

  const liveHeroSnapshot = useMemo(
    () =>
      computeLiveCounterSnapshot({
        config: liveCounterConfig,
        catalog: liveCatalog,
        selectedCourseId: 'all',
      }),
    [liveCounterConfig, liveCatalog]
  );

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <main
      id="top"
      data-testid="courses-page"
      className="lecurve-theme-scope bg-[#F8FAFC] text-[#0F172A] dark:bg-[#090F1D] dark:text-[#F8FAFC]"
    >
      {/* HERO */}
      <section
        data-testid="courses-hero"
        className="relative overflow-hidden bg-[#F8FAFC] pt-28 pb-16 sm:pt-32 lg:pt-36 lg:pb-20 dark:bg-[#090F1D]"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 420"
          fill="none"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-x-0 top-10 h-[360px] w-full opacity-35 dark:opacity-25"
        >
          <defs>
            <linearGradient id="heroCurveGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#10B981" stopOpacity="0.1" />
              <stop offset="50%" stopColor="#10B981" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#0EA5E9" stopOpacity="0.2" />
            </linearGradient>
          </defs>
          <motion.path
            d="M-40 310 C 260 310, 340 90, 680 140 C 1020 190, 1140 50, 1480 110"
            stroke="url(#heroCurveGrad)"
            strokeWidth="2.5"
            strokeLinecap="round"
            initial={prefersReducedMotion ? { pathLength: 1 } : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
          />
          <motion.path
            d="M-40 360 C 310 350, 420 160, 740 200 C 1080 240, 1210 115, 1480 165"
            stroke="#0EA5E9"
            strokeOpacity="0.16"
            strokeWidth="1.5"
            strokeDasharray="6 8"
            initial={prefersReducedMotion ? { pathLength: 1 } : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.6, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
          />
        </svg>

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <CoursesRiseUp immediate delay={0.04} distance={18} testId="courses-hero-eyebrow-rise">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200/80 pb-5 dark:border-slate-800">
              <div className="flex flex-wrap items-center gap-3">
                <span
                  dir="ltr"
                  className="font-mono-num text-[11px] font-semibold tracking-[0.18em] text-[#475569] uppercase dark:text-slate-400"
                >
                  MODERN GROWTH LAB / EST. 2026
                </span>
                <span className="hidden text-slate-300 sm:inline dark:text-slate-700">|</span>
                <span className="text-xs font-semibold text-[#059669] dark:text-[#10B981]">
                  {isEn
                    ? content.general.copyOverrides?.coursesHeroEyebrowEn ||
                      'Modern Growth Lab · Courses & Smart Marketer Diploma Hub'
                    : content.general.copyOverrides?.coursesHeroEyebrowAr ||
                      'مختبر النمو الحديث · مركز الكورسات ودبلومة المسوق الذكي'}
                </span>
              </div>

              <div
                data-testid="courses-hero-cohort-badge"
                className="qeshawy-hero-badge-pulse inline-flex flex-wrap items-center gap-x-2 gap-y-1 rounded-2xl sm:rounded-full border border-[#10B981]/30 bg-[#10B981]/10 px-3.5 py-2 sm:py-1.5 text-xs font-bold text-[#047857] dark:text-[#34D399]"
              >
                <span className="inline-flex items-center gap-2 whitespace-nowrap">
                  <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#10B981] opacity-75" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-[#10B981]" />
                  </span>
                  <span>
                    {isEn ? 'New Applied Cohort Open ·' : 'الدفعة التطبيقية الجديدة متاحة الآن ·'}
                  </span>
                </span>
                <span dir={dir} className="font-mono-num inline-flex flex-wrap items-center gap-1.5">
                  <span className="whitespace-nowrap">
                    {liveHeroSnapshot.coursesCount} {isEn ? 'Tracks' : 'مسارات'}
                  </span>
                  <span aria-hidden="true">·</span>
                  <bdi dir="ltr" className="whitespace-nowrap">{liveHeroSnapshot.netHours}h</bdi>
                  <span aria-hidden="true">·</span>
                  <span className="whitespace-nowrap">
                    {liveHeroSnapshot.totalLessons} {isEn ? 'Lessons' : 'درس'}
                  </span>
                </span>
              </div>
            </div>
          </CoursesRiseUp>

          {/* Editorial Headline & Subheadline */}
          <div className="mt-8 max-w-4xl">
            <CoursesRiseUp immediate delay={0.1} distance={24} testId="courses-hero-title-rise">
              <h1 className="text-balance text-4xl font-extrabold leading-[1.14] tracking-tight text-[#0F172A] sm:text-5xl lg:text-[60px] dark:text-[#F8FAFC]">
                {isEn
                  ? content.general.copyOverrides?.coursesHeroHeadlineEn ||
                    'Master Media Buying & Growth by Real Execution — Not Passive Watching'
                  : content.general.copyOverrides?.coursesHeroHeadlineAr ||
                    'تعلّم شراء الإعلانات والنمو بالتطبيق الفعلي لا بالمشاهدة فقط'}
                <span className="text-[#10B981]">.</span>
              </h1>

              <p className="mt-5 max-w-3xl text-base leading-relaxed text-[#475569] sm:text-lg dark:text-slate-300">
                {isEn ? (
                  content.general.copyOverrides?.coursesHeroSubheadlineEn ? (
                    content.general.copyOverrides.coursesHeroSubheadlineEn
                  ) : (
                    <>
                      Hands-on cohorts led by{' '}
                      <span className="font-bold text-[#0EA5E9]">Eng. Ahmed Qeshawy</span>, backed by
                      interactive profitability tools (ROAS &amp; CAC), ready execution sheets,
                      rubric-graded assignments, and 3 real regional business cases from Cairo, Riyadh
                      &amp; Dubai.
                    </>
                  )
                ) : content.general.copyOverrides?.coursesHeroSubheadlineAr ? (
                  content.general.copyOverrides.coursesHeroSubheadlineAr
                ) : (
                  <>
                    برامج عملية مع{' '}
                    <span className="font-bold text-[#0EA5E9]">م. أحمد القيشاوي</span> مدعومة بأدوات
                    وحاسبات تفاعلية (ROAS &amp; CAC)، شيتات تنفيذ جاهزة، تكليفات مقيّمة وفق Rubric
                    واضح، و3 حالات عمل حقيقية من أسواق القاهرة والرياض ودبي.
                  </>
                )}
              </p>
            </CoursesRiseUp>

            {/* Primary & Secondary Pill CTAs */}
            <CoursesRiseUp immediate delay={0.18} distance={18} testId="courses-hero-cta-rise">
              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  data-testid="courses-hero-pricing-cta"
                  onClick={() => {
                    trackEvent('ViewContent', {
                      source: 'courses_hero_pricing_cta',
                    });
                    scrollToSection('pricing');
                  }}
                  className="group inline-flex h-12 cursor-pointer items-center gap-3 whitespace-nowrap rounded-full bg-[#10B981] ps-6 pe-2 text-sm font-bold text-[#041310] shadow-[0_14px_30px_-10px_rgba(16,185,129,0.45)] transition-all hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10B981]"
                >
                  <span>
                    {isEn
                      ? content.general.copyOverrides?.coursesHeroPrimaryCtaEn ||
                        'View Plans & Pricing'
                      : content.general.copyOverrides?.coursesHeroPrimaryCtaAr ||
                        'عرض الباقات والأسعار'}
                  </span>
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#0F172A] text-[#F8FAFC] transition-transform duration-200 group-hover:translate-y-0.5">
                    <ArrowDown className="h-4 w-4" aria-hidden="true" />
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => scrollToSection('curriculum')}
                  className="inline-flex h-12 cursor-pointer items-center gap-2 whitespace-nowrap rounded-full border border-slate-300 bg-white px-6 text-sm font-semibold text-[#0F172A] transition-colors hover:border-[#0EA5E9] hover:text-[#0284C7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0EA5E9] dark:border-slate-700 dark:bg-[#0F172A] dark:text-[#F8FAFC] dark:hover:border-[#0EA5E9]"
                >
                  <BookOpen className="h-4 w-4 text-[#0EA5E9]" aria-hidden="true" />
                  <span>{isEn ? 'Browse Full Curriculum' : 'تصفح منهج الدبلومة'}</span>
                </button>

                <button
                  type="button"
                  data-testid="courses-hero-student-profile-btn"
                  onClick={() => {
                    trackEvent('ViewContent', { source: 'courses_hero_student_dashboard' });
                    onNavigate('/student');
                  }}
                  className="inline-flex h-12 cursor-pointer items-center gap-2 whitespace-nowrap rounded-full border border-[#0EA5E9]/35 bg-[#0EA5E9]/10 px-5 text-xs font-bold text-[#0284C7] transition-colors hover:bg-[#0EA5E9] hover:text-white dark:text-[#38BDF8]"
                >
                  <UserCheck className="h-4 w-4" aria-hidden="true" />
                  <span>{isEn ? 'Student Profile & Portal' : 'بروفايل ولوحة الطالب'}</span>
                </button>

                <button
                  type="button"
                  onClick={onOpenLogin}
                  className="inline-flex h-12 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full px-3 text-xs font-semibold text-[#475569] transition-colors hover:text-[#10B981] dark:text-slate-300"
                >
                  <span>{isEn ? 'Student Sign In' : 'تسجيل الدخول'}</span>
                </button>
              </div>
            </CoursesRiseUp>
          </div>

          {/* 4-Column Borderless Hairline USP Strip */}
          <div className="mt-10 grid grid-cols-1 divide-y divide-slate-200 border-y border-slate-200 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x rtl:lg:divide-x-reverse dark:divide-slate-800 dark:border-slate-800">
            {SELLING_PILLARS.map((pillar, idx) => {
              const Icon = pillar.icon;
              const label = isEn ? pillar.labelEn : pillar.labelAr;
              const hoverDetail = isEn ? pillar.hoverDetailEn : pillar.hoverDetailAr;
              return (
                <div key={pillar.code} className="py-4 sm:px-5 first:sm:ps-0 last:sm:pe-0">
                  <div className="mb-2 flex items-center justify-between">
                    <span
                      dir="ltr"
                      className="font-mono-num text-[11px] font-bold text-[#0EA5E9]"
                    >
                      /{pillar.code}
                    </span>
                    <Icon className="h-4 w-4 text-[#10B981]" aria-hidden="true" />
                  </div>
                  <CoursesHoverScrollCard
                    delay={0.14 + idx * 0.05}
                    testId={`courses-pillar-hover-${idx}`}
                    className="cursor-pointer rounded-xl px-1 py-1 text-xs font-bold text-[#0F172A] transition-colors hover:text-[#10B981] dark:text-[#F8FAFC]"
                    primaryContent={
                      <div className="flex w-full items-center gap-2">
                        <span className="truncate">{label}</span>
                      </div>
                    }
                    hoverRevealContent={
                      <div className="flex w-full items-center gap-2 text-[11px] font-bold text-[#0284C7] dark:text-[#38BDF8]">
                        <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#10B981]" aria-hidden="true" />
                        <span className="line-clamp-2 leading-snug">{hoverDetail}</span>
                      </div>
                    }
                  />
                </div>
              );
            })}
          </div>

          {/* Real-Time Catalog Totals Strip (Balanced Uniform Symmetrical Cards) */}
          <CoursesRiseUp immediate delay={0.2} distance={16} testId="courses-hero-catalog-totals-rise">
            <div
              data-testid="courses-hero-catalog-totals"
              aria-label={isEn ? 'Real-Time Course Content Totals' : 'إجماليات المحتوى الفعلي للكورسات'}
              className="mt-7 grid grid-cols-2 gap-3.5 sm:grid-cols-4 items-stretch"
            >
              <div
                style={{ animationDelay: '0s' }}
                className="qeshawy-liquid-glass qeshawy-hero-stat-pulse hero-card-lift flex h-full flex-col justify-between rounded-2xl p-4 sm:p-5"
              >
                <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-[#475569] dark:text-slate-300">
                  <span>{isEn ? 'Active Tracks' : 'المسارات الفعالة'}</span>
                  <Layers className="h-3.5 w-3.5 shrink-0 text-[#0EA5E9]" aria-hidden="true" />
                </div>
                <CountUpKPI
                  target={liveHeroSnapshot.coursesCount}
                  durationMs={1050}
                  startOnMount
                  className="mt-2 text-xl font-extrabold text-[#0F172A] dark:text-[#F8FAFC]"
                />
              </div>
              <div
                style={{ animationDelay: '0.6s' }}
                className="qeshawy-liquid-glass qeshawy-hero-stat-pulse hero-card-lift flex h-full flex-col justify-between rounded-2xl p-4 sm:p-5"
              >
                <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-[#475569] dark:text-slate-300">
                  <span>{isEn ? 'Net Training Hours' : 'صافي الساعات'}</span>
                  <Clock className="h-3.5 w-3.5 shrink-0 text-[#10B981]" aria-hidden="true" />
                </div>
                <CountUpKPI
                  target={liveHeroSnapshot.netHours}
                  decimals={Number.isInteger(liveHeroSnapshot.netHours) ? 0 : 1}
                  suffix="h"
                  durationMs={1150}
                  startOnMount
                  className="mt-2 text-xl font-extrabold text-[#059669] dark:text-[#10B981]"
                />
              </div>
              <div
                style={{ animationDelay: '1.2s' }}
                className="qeshawy-liquid-glass qeshawy-hero-stat-pulse hero-card-lift flex h-full flex-col justify-between rounded-2xl p-4 sm:p-5"
              >
                <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-[#475569] dark:text-slate-300">
                  <span>{isEn ? 'Total Applied Lessons' : 'إجمالي الدروس'}</span>
                  <BookOpen className="h-3.5 w-3.5 shrink-0 text-[#0EA5E9]" aria-hidden="true" />
                </div>
                <CountUpKPI
                  target={liveHeroSnapshot.totalLessons}
                  durationMs={1200}
                  startOnMount
                  className="mt-2 text-xl font-extrabold text-[#0F172A] dark:text-[#F8FAFC]"
                />
              </div>
              <div
                style={{ animationDelay: '1.8s' }}
                className="qeshawy-liquid-glass qeshawy-hero-stat-pulse hero-card-lift flex h-full flex-col justify-between rounded-2xl p-4 sm:p-5"
              >
                <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-[#475569] dark:text-slate-300">
                  <span>{isEn ? 'Applied Modules' : 'الوحدات التطبيقية'}</span>
                  <Award className="h-3.5 w-3.5 shrink-0 text-[#10B981]" aria-hidden="true" />
                </div>
                <CountUpKPI
                  target={liveHeroSnapshot.totalModules}
                  durationMs={1100}
                  startOnMount
                  className="mt-2 text-xl font-extrabold text-[#0284C7] dark:text-[#38BDF8]"
                />
              </div>
            </div>
          </CoursesRiseUp>

          {/* Student Success Metric Badges (Uniform Height & Symmetry) */}
          <div
            data-testid="courses-hero-success-metrics"
            aria-label={isEn ? 'Student Success Metrics' : 'مؤشرات نجاح المتدربين'}
            className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3 items-stretch"
          >
            {COURSES_HERO_SUCCESS_METRICS.map((metric, idx) => {
              const timing = computeStaggeredTiming(idx, 1250, 160, 110);
              const MetricIcon =
                metric.id === 'active-learners'
                  ? Users
                  : metric.id === 'completion-rate'
                    ? CheckCircle2
                    : TrendingUp;
              const enCopy = METRICS_EN_MAP[metric.id];
              const metricLabel = isEn && enCopy ? enCopy.label : metric.label;
              const metricSub = isEn && enCopy ? enCopy.sublabel : metric.sublabel;

              const accentStyle =
                metric.accentColor === 'emerald'
                  ? {
                      border:
                        'border-slate-200/90 hover:border-[#10B981]/60 hover:shadow-[0_18px_38px_-14px_rgba(16,185,129,0.28)] dark:border-[#10B981]/30',
                      glow: 'bg-[radial-gradient(circle_at_top_right,rgba(16,185,129,0.14),transparent_68%)]',
                      iconBg: 'bg-[#10B981]/12 text-[#059669] dark:text-[#10B981] group-hover:scale-110',
                      numText: 'text-[#059669] dark:text-[#10B981]',
                    }
                  : metric.accentColor === 'sky'
                    ? {
                        border:
                          'border-slate-200/90 hover:border-[#0EA5E9]/60 hover:shadow-[0_18px_38px_-14px_rgba(14,165,233,0.28)] dark:border-[#0EA5E9]/30',
                        glow: 'bg-[radial-gradient(circle_at_top_right,rgba(14,165,233,0.14),transparent_68%)]',
                        iconBg: 'bg-[#0EA5E9]/12 text-[#0284C7] dark:text-[#38BDF8] group-hover:scale-110',
                        numText: 'text-[#0284C7] dark:text-[#38BDF8]',
                      }
                    : {
                        border:
                          'border-slate-200/90 hover:border-[#F59E0B]/60 hover:shadow-[0_18px_38px_-14px_rgba(245,158,11,0.24)] dark:border-[#F59E0B]/30',
                        glow: 'bg-[radial-gradient(circle_at_top_right,rgba(245,158,11,0.14),transparent_68%)]',
                        iconBg: 'bg-[#F59E0B]/12 text-[#D97706] dark:text-[#FBBF24] group-hover:scale-110',
                        numText: 'text-[#D97706] dark:text-[#FBBF24]',
                      };

              return (
                <div
                  key={metric.id}
                  data-testid={`courses-hero-metric-badge-${metric.id}`}
                  style={{ animationDelay: `${idx * 0.7}s` }}
                  className={`qeshawy-liquid-glass qeshawy-hero-badge-pulse hero-card-lift group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border p-5 shadow-sm transition-all duration-300 ease-out hover:-translate-y-1 hover:scale-[1.02] ${accentStyle.border}`}
                >
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100 ${accentStyle.glow}`}
                  />
                  <div className="relative z-10 flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex h-8 w-8 items-center justify-center rounded-xl transition-transform duration-300 ${accentStyle.iconBg}`}
                    >
                      <MetricIcon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span
                      dir="ltr"
                      className="font-mono-num text-[10px] font-semibold tracking-wider uppercase text-slate-500 dark:text-slate-400"
                    >
                      {metric.badgeTag}
                    </span>
                  </div>

                  <div className="relative z-10 mt-3">
                    <CountUpKPI
                      target={metric.target}
                      prefix={metric.prefix}
                      suffix={metric.suffix}
                      decimals={metric.decimals}
                      durationMs={timing.durationMs}
                      delayMs={timing.delayMs}
                      startOnMount={false}
                      showProgressBar
                      accentAffix={false}
                      className={`text-2xl font-extrabold tracking-tight sm:text-[26px] ${accentStyle.numText}`}
                    />
                    <p className="mt-2 text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                      {metricLabel}
                    </p>
                    {metricSub && (
                      <p className="mt-0.5 text-[11px] text-[#475569] dark:text-slate-400">
                        {metricSub}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Live Course Hours, Lessons & Student Flow Counter (Admin-controlled) */}
          <CoursesRiseUp immediate delay={0.28} distance={18} testId="courses-hero-live-counter-rise">
            <CoursesLiveCounterBar />
          </CoursesRiseUp>
        </div>
      </section>

      {/* Post-Hero Live Animated Wave/Prism Background Surface */}
      <div
        data-testid="courses-post-hero-wave-surface"
        className="qeshawy-post-hero-surface relative z-20 isolate"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none sticky top-0 z-0 h-screen -mb-[100vh] w-full overflow-hidden"
        >
          <AnimatedGradient
            config={
              siteTheme === 'dark'
                ? { preset: 'Prism', speed: 24 }
                : {
                    preset: 'custom',
                    color1: '#F8FAFC',
                    color2: '#66B3FF',
                    color3: '#FFFFFF',
                    rotation: -50,
                    proportion: 12,
                    scale: 0.01,
                    speed: 24,
                    distortion: 0,
                    swirl: 50,
                    swirlIterations: 16,
                    softness: 65,
                    offset: -299,
                    shape: 'Checks',
                    shapeSize: 45,
                  }
            }
            noise={{ opacity: siteTheme === 'dark' ? 0.14 : 0.08, scale: 1 }}
            style={{ zIndex: 0 }}
          />
          <div className="absolute inset-0 bg-[#F8FAFC]/45 dark:bg-[#090F1D]/55" />
        </div>

        {/* CUSTOM STUDIO SECTIONS — AFTER HERO */}
        <CustomStudioSectionRenderer
          sections={getCustomSectionsForSlot(
            content.general.customSections,
            'courses',
            'after-hero'
          )}
          onNavigate={onNavigate}
        />

        {/* FEATURED FLAGSHIP DARK SHOWCASE + UNIFIED CHART + SECTION (01) CURRICULUM */}
        {isBuiltInSectionVisible(content.general.copyOverrides, 'flagship') && (
          <LeCurveFlagshipAndCurriculum
            currency={currency}
            onOpenCheckout={(planId) => onOpenCheckout(planId)}
          />
        )}

        {/* SECTION (02) — UNIFIED COURSE LIBRARY & PAID PROGRAMS */}
        {isBuiltInSectionVisible(content.general.copyOverrides, 'course-library') && (
          <LeCurveCourseLibrary
            currency={currency}
            onCurrencyChange={onCurrencyChange}
            activeCategory={activeCategory}
            recommendedProgramId={recommendedProgramId}
            onCategoryChange={onCategoryChange}
            onProgramAction={onProgramAction}
            onOpenCheckout={onOpenCheckout}
            onNavigate={onNavigate}
          />
        )}

        {/* CUSTOM STUDIO SECTIONS — AFTER COURSES */}
        <CustomStudioSectionRenderer
          sections={getCustomSectionsForSlot(
            content.general.customSections,
            'courses',
            'after-courses'
          )}
          onNavigate={onNavigate}
        />

        {/* SECTIONS (03), (04), (05) */}
        {isBuiltInSectionVisible(content.general.copyOverrides, 'method-lab') && (
          <LeCurveMethodLabAndOutcomes
            currency={currency}
            siteTheme={siteTheme}
            onCurrencyChange={onCurrencyChange}
            activeToolTab={activeToolTab}
            onToolTabChange={onToolTabChange}
            onLaunchTool={onLaunchTool}
            onOpenCheckout={(planId) => onOpenCheckout(planId)}
          />
        )}

        {/* CUSTOM STUDIO SECTIONS — BEFORE PRICING */}
        <CustomStudioSectionRenderer
          sections={getCustomSectionsForSlot(
            content.general.customSections,
            'courses',
            'before-pricing'
          )}
          onNavigate={onNavigate}
        />

        {/* SECTION (06) INDEX STRIP & PRICING + FAQ */}
        {(isBuiltInSectionVisible(content.general.copyOverrides, 'pricing') ||
          isBuiltInSectionVisible(content.general.copyOverrides, 'faq')) && (
          <>
            <div className="relative z-10 border-t border-slate-800/80 bg-[#0F172A] px-4 pt-10 sm:px-6 lg:px-8">
              <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
                <div className="flex items-center gap-3">
                  <span dir="ltr" className="font-mono-num text-xs font-bold text-[#10B981]">
                    (06)
                  </span>
                  <span
                    dir="ltr"
                    className="font-mono-num text-[11px] font-semibold tracking-[0.16em] text-slate-400 uppercase"
                  >
                    INVESTMENT &amp; COHORT PLANS
                  </span>
                </div>
                <span className="text-xs font-medium text-slate-400">
                  {isEn
                    ? 'Flexible Cash & Installment Tracks for the Smart Marketer Diploma'
                    : 'خطط الاشتراك والدفع المتعددة لدبلومة المسوق الذكي'}
                </span>
              </div>
            </div>

            <PricingFaqFooter
              currency={currency}
              onCurrencyChange={onCurrencyChange}
              advancedTier={advancedTier}
              onAdvancedTierChange={onAdvancedTierChange}
              onOpenCheckout={(planId) => onOpenCheckout(planId)}
              onOpenConsult={onOpenConsult}
              hideFooter
            />
          </>
        )}

        {/* Clean Bridge Strip to Page 2 (/about) */}
        {isBuiltInSectionVisible(content.general.copyOverrides, 'about-bridge') && (
          <section
            data-testid="courses-to-about-bridge"
            className="relative z-10 border-t border-slate-200/80 bg-[#F8FAFC] py-14 lg:py-20 dark:border-slate-800/80 dark:bg-[#090F1D]"
          >
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <CoursesRiseUp distance={26} testId="courses-bridge-rise">
                <CoursesHoverScrollStage parallaxRange={[12, -10]} testId="courses-bridge-parallax">
                  <div className="qeshawy-liquid-glass hero-card-lift flex flex-col items-start justify-between gap-6 rounded-3xl px-6 py-8 sm:px-10 md:flex-row md:items-center">
                    <div className="max-w-2xl">
                      <p className="text-xs font-semibold text-[#0EA5E9]">
                        {isEn
                          ? 'Instructor & Founder · Modern Growth Lab'
                          : 'عن المحاضر ومؤسس مختبر النمو الحديث'}
                      </p>
                      <h2 className="mt-1.5 text-xl font-bold text-[#0F172A] sm:text-2xl dark:text-[#F8FAFC]">
                        {isEn
                          ? 'Want to explore Eng. Ahmed Qeshawy’s background, credentials & PMO track record?'
                          : 'حابب تتعرّف أكتر على م. أحمد عمر القيشاوي، خبرته واعتماداته؟'}
                      </h2>
                      <p className="mt-2 text-sm leading-relaxed text-[#475569] dark:text-slate-300">
                        {isEn
                          ? 'Explore the full 2010–2026 journey, international certifications, corporate PMO case studies, and verified graduate testimonials.'
                          : 'استعرض القصة المهنية الكاملة (2010–2026)، الاعتمادات الدولية، دراسات الحالة للشركات، وآراء المتدربين الموثّقة في الصفحة المخصصة.'}
                      </p>
                    </div>
                    <button
                      type="button"
                      data-testid="courses-to-about-btn"
                      onClick={() => {
                        trackEvent('ViewContent', {
                          source: 'courses_to_about_bridge',
                          target: '/about',
                        });
                        onNavigate('/about');
                      }}
                      className="group inline-flex shrink-0 cursor-pointer items-center gap-3 whitespace-nowrap rounded-full bg-[#0F172A] ps-6 pe-2 py-2.5 text-sm font-bold text-[#F8FAFC] transition-colors hover:bg-[#10B981] hover:text-[#041310] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10B981] dark:bg-[#10B981] dark:text-[#041310]"
                    >
                      <span>{isEn ? 'About Eng. Qeshawy' : 'عن م. أحمد القيشاوي'}</span>
                      <span
                        className={`inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#F8FAFC]/15 text-current transition-transform ${
                          isEn ? 'group-hover:translate-x-0.5' : 'group-hover:-translate-x-0.5'
                        }`}
                      >
                        <DirectionalArrow className="h-4 w-4" aria-hidden="true" />
                      </span>
                    </button>
                  </div>
                </CoursesHoverScrollStage>
              </CoursesRiseUp>
            </div>
          </section>
        )}

        {/* CUSTOM STUDIO SECTIONS — BEFORE FOOTER */}
        <CustomStudioSectionRenderer
          sections={getCustomSectionsForSlot(
            content.general.customSections,
            'courses',
            'before-footer'
          )}
          onNavigate={onNavigate}
        />

        {/* SHARED PUBLIC FOOTER */}
        <SiteFooter
          activePath="/"
          siteTheme={siteTheme}
          onNavigate={onNavigate}
          onOpenConsult={onOpenConsult}
        />
      </div>
    </main>
  );
}

