import React from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Sparkles } from 'lucide-react';
import {
  AUDIENCE_SEGMENTS,
  AudienceSegment,
  AudienceSegmentId,
  PROBLEM_CARDS,
  TRUST_MARQUEE_ITEMS,
} from '../lib/data';
import { BlurFadeIn, CountUpKPI } from './MotionPrimitives';
import { computeStaggeredTiming, formatKpiIndex } from '../lib/kpiCountUp';
import { trackEvent } from '../lib/tracking';
import { CurrencyCode } from '../lib/pricing';
import { useSiteContent } from '../context/SiteContentContext';
import { useLanguage } from '../context/LanguageContext';
import { formatDynamicPrice, sanitizeUrl } from '../lib/siteContent';
import { EliasHero } from './EliasHero';
import { HeroRegionalTrustStrip } from './HeroRegionalTrustStrip';
import type { SiteTheme } from '../lib/themeMode';

interface HeroAndKpiProps {
  currency: CurrencyCode;
  selectedSegment: AudienceSegmentId;
  siteTheme: SiteTheme;
  onToggleTheme: () => void;
  onSelectSegment: (segment: AudienceSegment) => void;
  onOpenAdvancedCheckout: () => void;
  onOpenStarterCheckout: () => void;
  onOpenConsult: (serviceName: string) => void;
  onOpenVslModal: () => void;
  onOpenAdmin?: () => void;
  onOpenLogin: () => void;
  onNavigate?: (href: string) => void;
  hideNavbar?: boolean;
}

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
  currency,
  selectedSegment,
  siteTheme,
  onToggleTheme,
  onSelectSegment,
  onOpenAdvancedCheckout,
  onOpenStarterCheckout,
  onOpenConsult,
  onOpenVslModal,
  onOpenAdmin,
  onOpenLogin,
  onNavigate,
  hideNavbar = false,
}: HeroAndKpiProps) {
  const { content } = useSiteContent();
  const { isEn } = useLanguage();
  const activeSegment =
    AUDIENCE_SEGMENTS.find((s) => s.id === selectedSegment) ?? AUDIENCE_SEGMENTS[0];

  const getSegmentCtaText = (seg: AudienceSegment): string => {
    if (seg.actionType === 'checkout-starter') {
      const price = formatDynamicPrice(
        content.pricing.plans['starter-toolkit'].priceUsd,
        currency,
        content.pricing.rates
      );
      return isEn
        ? `Start with Starter Toolkit (${price})`
        : `ابدأ بحزمة التأسيس (${price})`;
    }
    if (seg.actionType === 'checkout-cohort') {
      const price = formatDynamicPrice(
        content.pricing.plans['advanced-cohort'].priceUsd,
        currency,
        content.pricing.rates
      );
      return isEn
        ? `Reserve Applied Cohort (${price})`
        : `احجز الدفعة التطبيقية (${price})`;
    }
    return seg.recommendedActionLabel;
  };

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
      {/* B. ELIAS EDITORIAL HERO SECTION (Qeshawy Modern Growth Lab Identity) */}
      <EliasHero
        siteTheme={siteTheme}
        onToggleTheme={onToggleTheme}
        onOpenAdvancedCheckout={onOpenAdvancedCheckout}
        onOpenVslModal={onOpenVslModal}
        onOpenAdmin={onOpenAdmin}
        onOpenLogin={onOpenLogin}
        onNavigate={onNavigate}
        hideNavbar={hideNavbar}
      />

      {/* C. MARQUEE + ANIMATED KPI STRIP + INTERACTIVE SEGMENT ROUTER */}
      <section className="relative overflow-hidden border-b border-slate-200/80 dark:border-slate-800/80 bg-[#F8FAFC] dark:bg-[#0B1222] py-12 lg:py-16">
        {/* Soft brand-matched ambient color field copied & refracted by glass KPI cards */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-0 opacity-75 dark:opacity-55"
          style={{
            background:
              'radial-gradient(640px circle at 16% 24%, rgba(2,156,226,0.16), transparent 62%), radial-gradient(600px circle at 84% 72%, rgba(16,185,129,0.15), transparent 62%), radial-gradient(500px circle at 52% 45%, rgba(56,189,248,0.10), transparent 65%)',
          }}
        />
        {/* Continuous Marquee with Soft Faded Side Masks */}
        <div
          className="marquee-container relative z-10 mx-auto max-w-7xl overflow-hidden py-3"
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
                className="flex items-center gap-10 whitespace-nowrap text-sm font-medium text-[#475569] dark:text-slate-300"
              >
                <span>{item}</span>
                <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">
                  •
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* 4-Column Scroll-Triggered Glassmorphic KPI Strip */}
        <div className="relative z-10 mx-auto mt-10 max-w-7xl px-4 sm:px-6 lg:px-8">
          <div
            data-testid="hero-kpi-strip"
            className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6"
          >
            {content.general.kpiMetrics.map((kpi, idx) => {
              const timing = computeStaggeredTiming(idx, 1500, 150, 110);
              return (
                <motion.div
                  key={kpi.id}
                  initial={{ opacity: 0, y: 24, scale: 0.97 }}
                  whileInView={{ opacity: 1, y: 0, scale: 1 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{
                    duration: 0.6,
                    delay: idx * 0.08,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="h-full"
                >
                  <div
                    data-testid={`hero-kpi-card-${kpi.id}`}
                    style={{ ['--glass-delay' as string]: `${idx * 1.4}s` }}
                    className="qeshawy-glass-panel qeshawy-glass-float hero-card-lift group relative h-full rounded-2xl p-5 sm:p-6"
                  >
                    <div className="mb-3 flex items-center justify-between text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      <span dir="ltr" className="font-mono-num tabular-nums tracking-wider">
                        {formatKpiIndex(idx)}
                      </span>
                      <span className="text-[11px] font-semibold text-[#029CE2] dark:text-[#38BDF8]">
                        {isEn ? 'Verified Metrics' : 'موثّق بالأرقام'}
                      </span>
                    </div>
                    <div className="text-3xl font-extrabold tracking-tight text-[#0F172A] dark:text-[#F8FAFC] sm:text-4xl">
                      <CountUpKPI
                        target={kpi.target}
                        suffix={kpi.suffix}
                        prefix={kpi.prefix}
                        decimals={kpi.decimals}
                        durationMs={timing.durationMs}
                        delayMs={timing.delayMs}
                        showProgressBar
                        accentAffix
                      />
                    </div>
                    <p className="mt-3.5 text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                      {kpi.label}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#475569] dark:text-slate-300">
                      {kpi.sublabel}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Verified Live Regional Trust Badges (Cairo · Riyadh · Dubai) */}
          <HeroRegionalTrustStrip />

          {/* Interactive Segment Router («اختر مسارك خلال 10 ثوانٍ») */}
          <BlurFadeIn delay={0.15}>
            <div className="qeshawy-glass-panel mt-12 rounded-[24px] p-6 sm:p-8">
              <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
                <div>
                  <p className="text-xs font-semibold text-[#0284C7]">
                    {isEn
                      ? 'Smart routing based on your level & goal'
                      : 'توجيه ذكي حسب مستواك وهدفك'}
                  </p>
                  <h2 className="mt-1 text-xl font-bold text-[#0F172A] sm:text-2xl">
                    {isEn ? (
                      <>
                        Choose your path in{' '}
                        <span dir="ltr" className="font-mono-num">
                          10
                        </span>{' '}
                        seconds
                      </>
                    ) : (
                      <>
                        اختر مسارك خلال{' '}
                        <span dir="ltr" className="font-mono-num">
                          10
                        </span>{' '}
                        ثوانٍ
                      </>
                    )}
                  </h2>
                </div>
                <p className="text-sm text-[#475569]">
                  {isEn
                    ? 'Select the category closest to you to reveal the recommended track and tools instantly.'
                    : 'اضغط على الفئة الأقرب لك ليظهر لك المسار والأدوات المقترحة فوراً'}
                </p>
              </div>

              <div
                role="tablist"
                aria-label={
                  isEn ? 'Select your professional category' : 'اختر فئتك المهنية'
                }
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
                className="hero-card-lift mt-6 flex flex-col justify-between gap-5 rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center sm:p-6"
              >
                <div className="max-w-2xl">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#059669]">
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      {isEn
                        ? `Recommended track for: ${activeSegment.label}`
                        : `المسار الموصى به لفئة: ${activeSegment.label}`}
                    </span>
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
                    <span>{getSegmentCtaText(activeSegment)}</span>
                    <ArrowLeft
                      className={`h-4 w-4 ${isEn ? 'rotate-180' : ''}`}
                      aria-hidden="true"
                    />
                  </button>
                  <a
                    href={onNavigate ? '/#tools-lab' : '#tools-lab'}
                    onClick={(e) => {
                      if (onNavigate) {
                        e.preventDefault();
                        onNavigate('/#tools-lab');
                      }
                    }}
                    className="whitespace-nowrap rounded-full border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-medium text-[#0F172A] transition-colors hover:bg-slate-100"
                  >
                    {isEn ? 'Try the Free Calculator' : 'جرّب الحاسبة المجانية'}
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
                      backgroundImage: `url(${sanitizeUrl(content.media.editorialBanner, '/src/assets/editorial-banner.png')})`,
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
                  {isEn
                    ? 'Modern Growth Lab Philosophy · Special Course'
                    : 'فلسفة مختبر النمو الحديث · Special Course'}
                </p>
                <h2 className="mt-2 text-2xl font-bold leading-snug text-white sm:text-3xl lg:text-4xl">
                  {isEn
                    ? 'The difference between knowing the information… and turning it into real sales.'
                    : 'الفرق بين إنك تعرف المعلومة.. وإنك تعرف تحوّلها لمبيعات.'}
                </h2>
              </div>
              <p className="max-w-sm text-sm leading-relaxed text-slate-300">
                {isEn
                  ? 'At Qeshawy Lab, every theory is paired with an execution tool and an applied task built on real numbers from Cairo, Riyadh & Dubai.'
                  : 'في مختبر القيشاوي، كل قاعدة نظرية تقابلها أداة تنفيذ ومهمة تطبيقية على أرقام حقيقية من أسواق القاهرة والرياض ودبي.'}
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
                <p className="text-xs font-semibold text-[#0284C7]">
                  {isEn ? 'Diagnosing the Training Gap' : 'تشخيص الفجوة التدريبية'}
                </p>
                <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
                  {isEn
                    ? 'Why do most ads courses fail?'
                    : 'لماذا تفشل أغلب كورسات الإعلانات؟'}
                </h2>
              </div>
              <p className="max-w-md text-sm leading-relaxed text-[#475569]">
                {isEn
                  ? 'The problem is never a shortage of free or paid videos—it is the lack of an execution system, tools, and real evaluation.'
                  : 'المشكلة ليست في قلة الفيديوهات المجانية أو المدفوعة، بل في غياب نظام التطبيق والأدوات والتقييم الحقيقي.'}
              </p>
            </div>
          </BlurFadeIn>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {PROBLEM_CARDS.map((card, idx) => (
              <BlurFadeIn key={card.index} delay={idx * 0.08}>
                <article
                  style={{ ['--glass-delay' as string]: `${idx * 1.6}s` }}
                  className="qeshawy-glass-panel hero-card-lift flex h-full flex-col justify-between rounded-2xl p-7"
                >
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
