import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowLeft,
  Award,
  BadgeCheck,
  Briefcase,
  CheckCircle2,
  Compass,
  MapPin,
  Mic,
  ShieldCheck,
} from 'lucide-react';
import {
  REGIONAL_TRUST_BADGES,
  TRUST_CITY_FILTERS,
  filterTrustBadgesByCity,
  type RegionalTrustBadge,
  type TrustCityFilter,
} from '../lib/trustBadges';
import { trackEvent } from '../lib/tracking';

const BADGE_ICON_MAP: Record<RegionalTrustBadge['id'], React.ComponentType<{ className?: string }>> = {
  'khda-dubai': Award,
  'cambridge-tot': BadgeCheck,
  'pmi-pmo': Briefcase,
  'al-azhar-eng': Compass,
  'tedx-speaker': Mic,
  'rubric-verified': ShieldCheck,
};

const ACCENT_STYLES: Record<
  RegionalTrustBadge['accent'],
  { iconWrap: string; activeRing: string; codeText: string }
> = {
  emerald: {
    iconWrap:
      'bg-emerald-50 text-[#059669] border-emerald-200/80 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30',
    activeRing:
      'border-[#10B981] bg-emerald-50/40 dark:border-emerald-400/70 dark:bg-emerald-950/35',
    codeText: 'text-[#059669] dark:text-emerald-400',
  },
  sky: {
    iconWrap:
      'bg-sky-50 text-[#0284C7] border-sky-200/80 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-500/30',
    activeRing:
      'border-[#0EA5E9] bg-sky-50/40 dark:border-sky-400/70 dark:bg-sky-950/35',
    codeText: 'text-[#0284C7] dark:text-sky-400',
  },
  slate: {
    iconWrap:
      'bg-slate-100 text-[#0F172A] border-slate-200 dark:bg-slate-800 dark:text-slate-100 dark:border-slate-700',
    activeRing:
      'border-[#0F172A] bg-slate-50 dark:border-emerald-400/60 dark:bg-slate-800/70',
    codeText: 'text-[#0F172A] dark:text-slate-100',
  },
};

export function RegionalTrustBadges() {
  const prefersReducedMotion = useReducedMotion();
  const [activeCity, setActiveCity] = useState<TrustCityFilter>('all');
  const [selectedBadgeId, setSelectedBadgeId] = useState<string>(
    REGIONAL_TRUST_BADGES[0].id
  );

  const visibleBadges = useMemo(
    () => filterTrustBadgesByCity(REGIONAL_TRUST_BADGES, activeCity),
    [activeCity]
  );

  const activeBadge = useMemo(() => {
    return (
      visibleBadges.find((b) => b.id === selectedBadgeId) ??
      visibleBadges[0] ??
      REGIONAL_TRUST_BADGES[0]
    );
  }, [visibleBadges, selectedBadgeId]);

  const handleCitySelect = (city: TrustCityFilter) => {
    setActiveCity(city);
    const nextList = filterTrustBadgesByCity(REGIONAL_TRUST_BADGES, city);
    if (nextList.length > 0 && !nextList.some((b) => b.id === selectedBadgeId)) {
      setSelectedBadgeId(nextList[0].id);
    }
    trackEvent('ViewContent', { trust_city_filter: city });
  };

  const handleCitySelectRef = React.useRef(handleCitySelect);
  handleCitySelectRef.current = handleCitySelect;

  useEffect(() => {
    const onSelectCityEvent = (event: Event) => {
      const detail = (event as CustomEvent<TrustCityFilter>).detail;
      if (detail === 'all' || detail === 'cairo' || detail === 'riyadh' || detail === 'dubai') {
        handleCitySelectRef.current(detail);
      }
    };
    window.addEventListener('qeshawy:select-trust-city', onSelectCityEvent);
    return () => {
      window.removeEventListener('qeshawy:select-trust-city', onSelectCityEvent);
    };
  }, []);

  const handleBadgeClick = (badge: RegionalTrustBadge) => {
    setSelectedBadgeId(badge.id);
    trackEvent('ViewContent', { trust_badge_id: badge.id, badge_code: badge.code });
  };

  const ActiveIcon = BADGE_ICON_MAP[activeBadge.id] ?? ShieldCheck;

  return (
    <div
      id="trust-badges"
      className="qeshawy-liquid-glass mt-14 rounded-[24px] p-6 sm:p-8"
      aria-labelledby="trust-badges-heading"
    >
      {/* Header + City Filter Tabs */}
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#059669] dark:text-[#10B981]">
            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
            <span>أوسمة الثقة والاعتمادات الإقليمية · القاهرة · الرياض · دبي</span>
          </div>
          <h3
            id="trust-badges-heading"
            className="mt-2 text-xl font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC] sm:text-2xl"
          >
            اعتمادات موثّقة تعزز ثقة العملاء في ثلاث أسواق رئيسية
          </h3>
          <p className="mt-1.5 text-sm leading-relaxed text-[#475569] dark:text-slate-300">
            اختر السوق أو اضغط على أي وسام للاطلاع على الضمان التنفيذي ومؤشر الأثر المرتبط به.
          </p>
        </div>

        {/* City Filter Segmented Bar */}
        <div
          role="tablist"
          aria-label="تصفية أوسمة الثقة حسب السوق"
          className="inline-flex flex-wrap items-center gap-1 rounded-2xl border border-slate-200 bg-white p-1.5 self-start lg:self-auto"
        >
          {TRUST_CITY_FILTERS.map((city) => {
            const isActive = activeCity === city.id;
            const count = filterTrustBadgesByCity(REGIONAL_TRUST_BADGES, city.id).length;
            return (
              <button
                key={city.id}
                type="button"
                role="tab"
                data-testid={`trust-city-${city.id}`}
                aria-selected={isActive}
                onClick={() => handleCitySelect(city.id)}
                className={`relative whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10B981] ${
                  isActive
                    ? 'text-white'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="trustCityActiveTab"
                    transition={{
                      duration: prefersReducedMotion ? 0 : 0.28,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className="absolute inset-0 rounded-xl bg-[#0F172A]"
                  />
                )}
                <span className="relative z-10 inline-flex items-center gap-1.5">
                  <span>{city.label}</span>
                  <span
                    dir="ltr"
                    className={`font-mono-num text-[10px] ${
                      isActive ? 'text-emerald-400' : 'text-slate-400'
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

      {/* Interactive Badge Cards Grid */}
      <div
        className={`mt-6 grid grid-cols-1 gap-3.5 sm:grid-cols-2 ${
          visibleBadges.length === 4 ? 'lg:grid-cols-2' : 'lg:grid-cols-3'
        }`}
        role="group"
        aria-label="أوسمة الثقة التفاعلية"
      >
        {visibleBadges.map((badge, idx) => {
          const Icon = BADGE_ICON_MAP[badge.id] ?? ShieldCheck;
          const isSelected = badge.id === activeBadge.id;
          const styles = ACCENT_STYLES[badge.accent];

          return (
            <motion.button
              key={`${activeCity}-${badge.id}`}
              type="button"
              data-testid={`trust-badge-${badge.id}`}
              aria-pressed={isSelected}
              onClick={() => handleBadgeClick(badge)}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 18, scale: 0.96 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 'some' }}
              whileHover={
                prefersReducedMotion
                  ? undefined
                  : {
                      y: -5,
                      scale: 1.024,
                      transition: { type: 'spring', stiffness: 320, damping: 22 },
                    }
              }
              whileTap={prefersReducedMotion ? undefined : { scale: 0.985 }}
              transition={{
                duration: prefersReducedMotion ? 0 : 0.45,
                delay: prefersReducedMotion ? 0 : idx * 0.06,
                ease: [0.16, 1, 0.3, 1],
              }}
              className={`qeshawy-liquid-glass hero-card-lift group relative flex h-full flex-col justify-between rounded-2xl border p-4 text-right transition-shadow duration-300 cursor-pointer hover:z-10 hover:shadow-[0_18px_36px_-16px_rgba(15,23,42,0.18)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10B981] ${
                isSelected
                  ? `${styles.activeRing} shadow-sm`
                  : 'border-slate-200 hover:border-[#10B981]/60 dark:border-slate-800'
              }`}
            >
              <div className="flex w-full items-start justify-between gap-3">
                <span
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-transform duration-300 group-hover:scale-110 ${styles.iconWrap}`}
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="text-left">
                  <span
                    dir="ltr"
                    className={`font-mono-num block text-base font-bold leading-none transition-transform duration-300 group-hover:scale-105 ${styles.codeText}`}
                  >
                    {badge.metricValue}
                  </span>
                  <span className="mt-1 block text-[10px] font-medium text-[#475569]">
                    {badge.citiesLabel}
                  </span>
                </div>
              </div>

              <div className="mt-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-[#475569]">
                    {badge.eyebrow}
                  </span>
                  <span
                    dir="ltr"
                    className="font-mono-num text-[10px] font-bold tracking-wider text-slate-400"
                  >
                    {badge.code}
                  </span>
                </div>
                <h4 className="mt-1 text-sm font-bold leading-snug text-[#0F172A] dark:text-[#F8FAFC]">
                  {badge.title}
                </h4>
              </div>

              <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 text-[11px]">
                <span className="inline-flex items-center gap-1 font-medium text-[#059669]">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{badge.shortTag}</span>
                </span>
                <span
                  className={`font-semibold transition-colors ${
                    isSelected
                      ? 'text-[#0F172A] dark:text-emerald-400'
                      : 'text-slate-400 group-hover:text-[#0F172A] dark:group-hover:text-emerald-400'
                  }`}
                >
                  {isSelected ? 'معروض الآن' : 'عرض التفاصيل ←'}
                </span>
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* Selected Badge Verification Detail Panel */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeBadge.id}
          data-testid="trust-badge-detail"
          initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.24, ease: [0.16, 1, 0.3, 1] }}
          className="qeshawy-liquid-glass-dark hero-card-lift mt-5 flex flex-col justify-between gap-5 rounded-2xl p-5 text-white lg:flex-row lg:items-center lg:p-6"
        >
          <div className="flex items-start gap-4 max-w-3xl">
            <span
              aria-hidden="true"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-[#10B981] border border-emerald-400/25"
            >
              <ActiveIcon className="h-5 w-5" />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold text-emerald-400">
                <span dir="ltr" className="font-mono-num">
                  {activeBadge.code}
                </span>
                <span aria-hidden="true">·</span>
                <span>{activeBadge.citiesLabel}</span>
                <span aria-hidden="true">·</span>
                <span>{activeBadge.metricLabel}</span>
              </div>
              <h4 className="mt-1 text-base font-bold text-white sm:text-lg">
                {activeBadge.title}
              </h4>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
                {activeBadge.summary}
              </p>
              <p className="mt-2 text-xs leading-relaxed text-emerald-300/95">
                <strong className="font-semibold text-white">ماذا يضمن لك:</strong>{' '}
                {activeBadge.guarantee}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 flex-col items-start gap-2.5 lg:items-end">
            <span className="text-[11px] text-slate-400 max-w-xs lg:text-left">
              {activeBadge.marketNote}
            </span>
            <a
              href={activeBadge.ctaHref}
              className="inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-[#10B981] px-5 py-2.5 text-xs font-bold text-[#0F172A] transition-colors hover:bg-emerald-400"
            >
              <span>{activeBadge.ctaLabel}</span>
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
