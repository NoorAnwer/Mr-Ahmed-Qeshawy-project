import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Play,
  ArrowLeft,
  CheckCircle2,
  TrendingDown,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import {
  AUDIENCE_SEGMENTS,
  AudienceSegment,
  AudienceSegmentId,
  KPI_METRICS,
  MEDIA_ASSETS,
  PROBLEM_CARDS,
  TRUST_MARQUEE_ITEMS,
} from '../lib/data';
import { BlurFadeIn, CountUpKPI, SafeImage } from './MotionPrimitives';
import { trackEvent } from '../lib/tracking';

interface HeroAndKpiProps {
  selectedSegment: AudienceSegmentId;
  onSelectSegment: (segment: AudienceSegment) => void;
  onOpenAdvancedCheckout: () => void;
  onOpenStarterCheckout: () => void;
  onOpenConsult: (serviceName: string) => void;
  onOpenVslModal: () => void;
}

const TRUST_MONOGRAMS = [
  { initials: 'م', bg: 'bg-[#0F172A] text-white' },
  { initials: 'خ', bg: 'bg-[#059669] text-white' },
  { initials: 'س', bg: 'bg-[#0284C7] text-white' },
  { initials: 'ن', bg: 'bg-slate-600 text-white' },
];

const SLICES = [
  { offset: '0%', translateY: '0px' },
  { offset: '16.6%', translateY: '14px' },
  { offset: '33.3%', translateY: '-8px' },
  { offset: '50%', translateY: '18px' },
  { offset: '66.6%', translateY: '-6px' },
  { offset: '83.3%', translateY: '12px' },
  { offset: '100%', translateY: '0px' },
];

export function HeroAndKpi({
  selectedSegment,
  onSelectSegment,
  onOpenAdvancedCheckout,
  onOpenStarterCheckout,
  onOpenConsult,
  onOpenVslModal,
}: HeroAndKpiProps) {
  const prefersReduced = useReducedMotion();
  const activeSegment =
    AUDIENCE_SEGMENTS.find((s) => s.id === selectedSegment) ?? AUDIENCE_SEGMENTS[0];

  const handleSegmentAction = (segment: AudienceSegment) => {
    trackEvent('SegmentSelect', {
      segment_id: segment.id,
      action_type: segment.actionType,
    });
    if (segment.actionType === 'checkout-starter') {
      onOpenStarterCheckout();
    } else if (segment.actionType === 'checkout-cohort') {
      onOpenAdvancedCheckout();
    } else if (segment.actionType === 'consult-pmo') {
      onOpenConsult('تأسيس PMO');
    } else {
      onOpenConsult('إرشاد تنفيذي');
    }
  };

  return (
    <>
      {/* B. HERO SECTION */}
      <section
        id="top"
        className="relative overflow-hidden border-b border-slate-200/80 bg-[#F8FAFC] pt-10 pb-16 lg:pt-14 lg:pb-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Right Column (RTL first): Value Proposition & CTAs */}
            <div className="flex flex-col justify-center lg:col-span-6">
              <BlurFadeIn delay={0.05}>
                <p className="inline-flex w-fit items-center gap-2 rounded-full bg-sky-50 px-3.5 py-1.5 text-xs font-semibold text-sky-700 border border-sky-200/80">
                  <span>القيادة والأثر • الدفعة التطبيقية لعام 2026</span>
                </p>
              </BlurFadeIn>

              <BlurFadeIn delay={0.12}>
                <h1 className="mt-5 text-3xl font-bold leading-[1.22] tracking-tight text-[#0F172A] sm:text-4xl lg:text-[3.1rem]">
                  تعلّم التسويق والميديا باينج{' '}
                  <span className="text-[#059669]">بالتنفيذ</span>.. مش بالمشاهدة فقط
                </h1>
              </BlurFadeIn>

              <BlurFadeIn delay={0.2}>
                <p className="mt-5 max-w-xl text-base leading-relaxed text-[#475569] sm:text-lg">
                  <strong className="font-semibold text-[#0F172A]">
                    مع القيشاوي… التسويق أسهل لما تمشيه صح.
                  </strong>{' '}
                  منصة م. أحمد عمر القيشاوي تجمع بين حوكمة المشاريع (PMO) وعلم تسويق
                  النمو: كورسات متقدمة، أدوات عمل جاهزة، ومهام تطبيقية مقيّمة تبني بها
                  بورتفوليو حقيقي.
                </p>
              </BlurFadeIn>

              <BlurFadeIn delay={0.28}>
                <div className="mt-8 flex flex-wrap items-center gap-3.5">
                  <button
                    type="button"
                    onClick={() => {
                      trackEvent('ViewContent', { source: 'hero_primary_cta' });
                      onOpenAdvancedCheckout();
                    }}
                    className="inline-flex items-center gap-2.5 whitespace-nowrap rounded-full bg-[#10B981] px-6 py-3.5 text-sm font-semibold text-[#0F172A] transition-colors hover:bg-[#059669] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#059669] cursor-pointer"
                  >
                    <span>ابدأ الكورس المتقدم</span>
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      trackEvent('PlayVideo', { video: 'why_training_matters_vsl' });
                      onOpenVslModal();
                    }}
                    className="inline-flex items-center gap-2.5 whitespace-nowrap rounded-full border border-slate-300 bg-white px-5 py-3.5 text-sm font-semibold text-[#0F172A] transition-colors hover:border-slate-400 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F172A] cursor-pointer"
                  >
                    <Play className="h-4 w-4 fill-[#0F172A] text-[#0F172A]" aria-hidden="true" />
                    <span>
                      شاهد لماذا التدريب مهم (<span dir="ltr" className="font-mono-num">18:45</span> د)
                    </span>
                  </button>
                </div>
              </BlurFadeIn>

              {/* Trust Row */}
              <BlurFadeIn delay={0.34}>
                <div className="mt-8 flex flex-wrap items-center gap-4 border-t border-slate-200 pt-6">
                  <div className="flex -space-x-2 space-x-reverse" aria-hidden="true">
                    {TRUST_MONOGRAMS.map((m) => (
                      <span
                        key={m.initials}
                        className={`flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#F8FAFC] text-xs font-bold ${m.bg}`}
                      >
                        {m.initials}
                      </span>
                    ))}
                  </div>
                  <div className="text-sm text-[#475569]">
                    <span dir="ltr" className="font-mono-num font-semibold text-[#0F172A]">
                      500+
                    </span>{' '}
                    متدرب ورائد أعمال في القاهرة والرياض ودبي
                    <span className="mx-2 text-slate-300" aria-hidden="true">
                      ·
                    </span>
                    تقييم{' '}
                    <span dir="ltr" className="font-mono-num font-semibold text-[#059669]">
                      4.9/5
                    </span>
                  </div>
                </div>
              </BlurFadeIn>
            </div>

            {/* Left Column (RTL second): Studio VSL Showcase + 3 Clean Popping Notification Cards */}
            <div className="relative flex flex-col justify-center lg:col-span-6">
              <BlurFadeIn delay={0.18} className="relative">
                <div className="relative overflow-hidden rounded-[24px] border border-slate-200 bg-white shadow-sm">
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
                    <SafeImage
                      src={MEDIA_ASSETS.heroStudio}
                      alt="م. أحمد عمر القيشاوي في استوديو مختبر النمو الحديث"
                      className="h-full w-full object-cover object-top"
                      fallbackTitle="استوديو مختبر القيشاوي — م. أحمد عمر القيشاوي"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/70 via-slate-950/15 to-transparent"
                    />

                    {/* Play VSL Trigger Button */}
                    <button
                      type="button"
                      onClick={() => {
                        trackEvent('PlayVideo', { video: 'hero_studio_card' });
                        onOpenVslModal();
                      }}
                      aria-label="تشغيل محاضرة لماذا التدريب مهم — م. أحمد القيشاوي"
                      className="group absolute inset-0 flex flex-col items-center justify-center focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#10B981]/60 cursor-pointer"
                    >
                      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-white/95 text-[#0F172A] shadow-lg transition-transform duration-200 group-hover:scale-105">
                        <Play className="h-6 w-6 fill-[#0F172A] text-[#0F172A] -mr-0.5" aria-hidden="true" />
                      </span>
                      <span className="mt-3 rounded-full bg-slate-950/80 px-3.5 py-1 text-xs font-medium text-white backdrop-blur-xs">
                        معاينة محاضرة Special Course ·{' '}
                        <span dir="ltr" className="font-mono-num">
                          18:45
                        </span>
                      </span>
                    </button>

                    {/* Unobstructed Bottom Caption inside Scrim */}
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 px-5 py-4 text-white">
                      <div>
                        <p className="text-sm font-bold">م. أحمد عمر القيشاوي</p>
                        <p className="text-xs text-slate-200">
                          مؤسس Special Course · استشاري PMO وتسويق النمو
                        </p>
                      </div>
                      <span className="shrink-0 text-xs font-medium text-slate-200">
                        القاهرة · الرياض · دبي
                      </span>
                    </div>
                  </div>
                </div>

                {/* 3 Popping Notification Cards cleanly docked below the studio card with zero overlap */}
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <motion.div
                    initial={prefersReduced ? false : { opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.35, duration: 0.45 }}
                    className="flex items-start gap-2.5 rounded-2xl border border-sky-200/80 bg-white px-3.5 py-3 shadow-xs"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0EA5E9]" aria-hidden="true" />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#0F172A]">
                        تم تسليم المهمة <span dir="ltr" className="font-mono-num">#04</span>
                      </p>
                      <p className="mt-0.5 text-[11px] font-medium text-[#0284C7]">
                        تقييم: <span dir="ltr" className="font-mono-num">96%</span>
                      </p>
                    </div>
                  </motion.div>

                  <motion.div
                    initial={prefersReduced ? false : { opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.45, duration: 0.45 }}
                    className="flex items-start gap-2.5 rounded-2xl border border-emerald-200/80 bg-white px-3.5 py-3 shadow-xs"
                  >
                    <TrendingDown className="mt-0.5 h-4 w-4 shrink-0 text-[#10B981]" aria-hidden="true" />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#0F172A]">
                        انخفاض تكلفة CAC
                      </p>
                      <p className="mt-0.5 text-[11px] font-medium text-[#059669]">
                        بنسبة <span dir="ltr" className="font-mono-num">-35%</span> خلال شهر
                      </p>
                    </div>
                  </motion.div>

                  <motion.div
                    initial={prefersReduced ? false : { opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.55, duration: 0.45 }}
                    className="flex items-start gap-2.5 rounded-2xl border border-slate-200 bg-white px-3.5 py-3 shadow-xs"
                  >
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#0F172A]" aria-hidden="true" />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#0F172A]">
                        خفض التكاليف:{' '}
                        <span dir="ltr" className="font-mono-num text-[#059669]">
                          30%
                        </span>
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#475569]">
                        عبر <span dir="ltr" className="font-mono-num">50+</span> شركة
                      </p>
                    </div>
                  </motion.div>
                </div>
              </BlurFadeIn>
            </div>
          </div>
        </div>
      </section>

      {/* C. MARQUEE + ANIMATED KPI STRIP + INTERACTIVE SEGMENT ROUTER */}
      <section className="border-b border-slate-200/80 bg-white py-12 lg:py-16">
        {/* Continuous Marquee with Soft Faded Side Masks */}
        <div
          className="marquee-container relative mx-auto max-w-7xl overflow-hidden py-3"
          style={{
            maskImage:
              'linear-gradient(to right, transparent, black 10%, black 90%, transparent)',
            WebkitMaskImage:
              'linear-gradient(to right, transparent, black 10%, black 90%, transparent)',
          }}
          aria-label="اعتمادات وشهادات م. أحمد القيشاوي"
        >
          <div className="animate-marquee-rtl items-center gap-10">
            {[...TRUST_MARQUEE_ITEMS, ...TRUST_MARQUEE_ITEMS].map((item, idx) => (
              <div
                key={`${item}-${idx}`}
                className="flex items-center gap-10 whitespace-nowrap text-sm font-medium text-[#475569]"
              >
                <span>{item}</span>
                <span className="text-slate-300" aria-hidden="true">
                  •
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* 4-Column Animated KPI Strip */}
        <div className="mx-auto mt-10 max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
            {KPI_METRICS.map((kpi, idx) => (
              <BlurFadeIn key={kpi.id} delay={idx * 0.06}>
                <div className="h-full rounded-2xl border border-slate-200 bg-[#F8FAFC] p-5 sm:p-6">
                  <div className="text-3xl font-bold tracking-tight text-[#0F172A] sm:text-4xl">
                    <CountUpKPI
                      target={kpi.target}
                      suffix={kpi.suffix}
                      prefix={kpi.prefix}
                      decimals={kpi.decimals}
                    />
                  </div>
                  <p className="mt-2 text-sm font-semibold text-[#0F172A]">{kpi.label}</p>
                  <p className="mt-1 text-xs leading-relaxed text-[#475569]">{kpi.sublabel}</p>
                </div>
              </BlurFadeIn>
            ))}
          </div>

          {/* Interactive Segment Router («اختر مسارك خلال 10 ثوانٍ») */}
          <BlurFadeIn delay={0.15}>
            <div className="mt-12 rounded-[24px] border border-slate-200 bg-[#F8FAFC] p-6 sm:p-8">
              <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
                <div>
                  <p className="text-xs font-semibold text-[#0284C7]">
                    توجيه ذكي حسب مستواك وهدفك
                  </p>
                  <h2 className="mt-1 text-xl font-bold text-[#0F172A] sm:text-2xl">
                    اختر مسارك خلال <span dir="ltr" className="font-mono-num">10</span> ثوانٍ
                  </h2>
                </div>
                <p className="text-sm text-[#475569]">
                  اضغط على الفئة الأقرب لك ليظهر لك المسار والأدوات المقترحة فوراً
                </p>
              </div>

              <div
                role="tablist"
                aria-label="اختر فئتك المهنية"
                className="mt-6 flex flex-wrap gap-2.5"
              >
                {AUDIENCE_SEGMENTS.map((seg) => {
                  const isActive = seg.id === activeSegment.id;
                  return (
                    <button
                      key={seg.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => onSelectSegment(seg)}
                      className={`whitespace-nowrap rounded-full px-4 py-2.5 text-sm font-medium transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10B981] ${
                        isActive
                          ? 'bg-[#0F172A] text-white shadow-xs'
                          : 'border border-slate-200 bg-white text-[#475569] hover:border-slate-300 hover:text-[#0F172A]'
                      }`}
                    >
                      {seg.label}
                    </button>
                  );
                })}
              </div>

              {/* Dynamic Recommended Path Output */}
              <div
                role="tabpanel"
                aria-live="polite"
                className="mt-6 flex flex-col justify-between gap-5 rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center sm:p-6"
              >
                <div className="max-w-2xl">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#059669]">
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>المسار الموصى به لفئة: {activeSegment.label}</span>
                  </div>
                  <h3 className="mt-1.5 text-lg font-bold text-[#0F172A]">
                    {activeSegment.headline}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#475569]">
                    {activeSegment.recommendation}
                  </p>
                </div>
                <div className="flex shrink-0 flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleSegmentAction(activeSegment)}
                    className="inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-[#10B981] px-5 py-2.5 text-sm font-semibold text-[#0F172A] transition-colors hover:bg-[#059669] hover:text-white cursor-pointer"
                  >
                    <span>{activeSegment.recommendedActionLabel}</span>
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <a
                    href="#courses"
                    className="whitespace-nowrap rounded-full border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-medium text-[#0F172A] transition-colors hover:bg-slate-100"
                  >
                    استعرض المنهج
                  </a>
                </div>
              </div>
            </div>
          </BlurFadeIn>
        </div>
      </section>

      {/* D. SLICED EDITORIAL BANNER (7 Staggered Vertical Strips) */}
      <section className="bg-[#F8FAFC] py-16 lg:py-20" aria-label="بيان المنهجية">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-[28px] bg-[#0F172A] p-6 sm:p-10 lg:p-12">
            {/* 7 Staggered Vertical Strips Background */}
            <div
              aria-hidden="true"
              className="editorial-slice-mask grid h-64 grid-cols-7 gap-1.5 sm:h-80 md:gap-2.5 lg:h-[360px]"
            >
              {SLICES.map((slice, idx) => (
                <div
                  key={idx}
                  className="relative h-full overflow-hidden rounded-xl bg-slate-800"
                  style={{ transform: `translateY(${slice.translateY})` }}
                >
                  <div
                    className="h-full w-full bg-cover bg-no-repeat opacity-80 grayscale contrast-110"
                    style={{
                      backgroundImage: `url(${MEDIA_ASSETS.editorialBanner})`,
                      backgroundPosition: `${slice.offset} center`,
                      backgroundSize: '700% 100%',
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/35 to-slate-950/15" />
                </div>
              ))}
            </div>

            {/* Crisp Editorial Statement Overlay */}
            <div className="relative z-10 -mt-20 flex flex-col items-start justify-between gap-4 sm:-mt-24 md:flex-row md:items-end">
              <div className="max-w-2xl">
                <p className="text-xs font-medium text-emerald-300">
                  فلسفة مختبر النمو الحديث · Special Course
                </p>
                <h2 className="mt-2 text-2xl font-bold leading-snug text-white sm:text-3xl lg:text-4xl">
                  الفرق بين إنك تعرف المعلومة.. وإنك تعرف تحوّلها لمبيعات.
                </h2>
              </div>
              <p className="max-w-sm text-sm leading-relaxed text-slate-300">
                في مختبر القيشاوي، كل قاعدة نظرية تقابلها أداة تنفيذ ومهمة تطبيقية على
                أرقام حقيقية من أسواق القاهرة والرياض ودبي.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* E. 3 PROBLEM CARDS («لماذا تفشل أغلب كورسات الإعلانات؟») */}
      <section className="bg-[#F8FAFC] pb-20 lg:pb-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <BlurFadeIn>
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold text-[#0284C7]">تشخيص الفجوة التدريبية</p>
                <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
                  لماذا تفشل أغلب كورسات الإعلانات؟
                </h2>
              </div>
              <p className="max-w-md text-sm leading-relaxed text-[#475569]">
                المشكلة ليست في قلة الفيديوهات المجانية أو المدفوعة، بل في غياب نظام
                التطبيق والأدوات والتقييم الحقيقي.
              </p>
            </div>
          </BlurFadeIn>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {PROBLEM_CARDS.map((card, idx) => (
              <BlurFadeIn key={card.index} delay={idx * 0.08}>
                <article className="flex h-full flex-col justify-between rounded-2xl border border-slate-200 bg-white p-7 transition-colors hover:border-slate-300">
                  <div>
                    <span
                      dir="ltr"
                      className="font-mono-num inline-block text-sm font-semibold text-[#0284C7]"
                    >
                      {card.index}
                    </span>
                    <h3 className="mt-3 text-xl font-bold text-[#0F172A]">{card.title}</h3>
                    <p className="mt-3 text-sm leading-relaxed text-[#475569]">
                      {card.description}
                    </p>
                  </div>
                  <div className="mt-6 h-px w-full bg-slate-100" aria-hidden="true" />
                </article>
              </BlurFadeIn>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
