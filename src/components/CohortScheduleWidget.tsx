import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  Globe2,
  Users,
} from 'lucide-react';
import {
  COHORT_TIMEZONES,
  COHORT_TRACKS,
  computeCountdownParts,
  computeSeatAvailability,
  formatCohortStartDateArabic,
  formatSessionLocalTime,
  resolveCohortTargetMs,
  type CohortTimezoneId,
} from '../lib/cohortSchedule';
import type { CheckoutPlan, CurrencyCode } from '../lib/pricing';
import { formatDynamicPriceParts } from '../lib/siteContent';
import { trackEvent } from '../lib/tracking';

interface CohortScheduleWidgetProps {
  currency: CurrencyCode;
  rates: { EGP: number; SAR: number; AED: number };
  onOpenCheckout: (planId: CheckoutPlan['id']) => void;
}

const FORMAT_LABELS: Record<'live' | 'lab' | 'review', string> = {
  live: 'جلسة بث مباشر',
  lab: 'ورشة تطبيقية',
  review: 'مراجعة Rubric',
};

export function CohortScheduleWidget({
  currency,
  rates,
  onOpenCheckout,
}: CohortScheduleWidgetProps) {
  const [selectedCohortId, setSelectedCohortId] = useState<string>(COHORT_TRACKS[0].id);
  const [timezoneId, setTimezoneId] = useState<CohortTimezoneId>(() => {
    if (currency === 'SAR') return 'riyadh';
    if (currency === 'AED') return 'dubai';
    return 'cairo';
  });
  const [anchorNowMs] = useState<number>(() => Date.now());
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [expandedWeek, setExpandedWeek] = useState<number>(COHORT_TRACKS[0].sessions[0].week);

  // Sync preferred timezone gently when user switches regional currency
  useEffect(() => {
    if (currency === 'EGP') setTimezoneId('cairo');
    else if (currency === 'SAR') setTimezoneId('riyadh');
    else if (currency === 'AED') setTimezoneId('dubai');
  }, [currency]);

  // Live 1-second countdown ticker
  useEffect(() => {
    const timer = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const activeCohort = useMemo(
    () => COHORT_TRACKS.find((c) => c.id === selectedCohortId) ?? COHORT_TRACKS[0],
    [selectedCohortId]
  );

  const targetMs = useMemo(
    () => resolveCohortTargetMs(activeCohort, anchorNowMs),
    [activeCohort, anchorNowMs]
  );

  const countdown = useMemo(
    () => computeCountdownParts(targetMs, nowMs),
    [targetMs, nowMs]
  );

  const seats = useMemo(
    () => computeSeatAvailability(activeCohort.enrolledSeats, activeCohort.totalSeats),
    [activeCohort.enrolledSeats, activeCohort.totalSeats]
  );

  const startDateArabic = useMemo(
    () => formatCohortStartDateArabic(targetMs, timezoneId),
    [targetMs, timezoneId]
  );

  const convertedPrice = useMemo(
    () => formatDynamicPriceParts(activeCohort.priceUsd, currency, rates),
    [activeCohort.priceUsd, currency, rates]
  );

  const handleSelectCohort = (id: string) => {
    setSelectedCohortId(id);
    const nextCohort = COHORT_TRACKS.find((c) => c.id === id);
    if (nextCohort?.sessions[0]) {
      setExpandedWeek(nextCohort.sessions[0].week);
    }
    trackEvent('ViewContent', { cohort_schedule_tab: id });
  };

  return (
    <div
      data-testid="cohort-schedule-widget"
      className="mt-10 overflow-hidden rounded-[26px] border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-900/75"
    >
      {/* Top Bar: Cohort Track Switcher + Regional Timezone Switcher */}
      <div className="flex flex-col gap-4 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-5 py-4 sm:px-7 lg:flex-row lg:items-center lg:justify-between">
        <div
          role="tablist"
          aria-label="الدفعات القادمة المفتوحة للتسجيل"
          className="flex flex-wrap items-center gap-1.5"
        >
          {COHORT_TRACKS.map((track) => {
            const isActive = track.id === activeCohort.id;
            return (
              <button
                key={track.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                data-testid={`cohort-tab-${track.id}`}
                onClick={() => handleSelectCohort(track.id)}
                className={`rounded-xl px-3.5 py-2 text-xs font-bold transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#0F172A] text-white dark:bg-[#F8FAFC] dark:text-[#0F172A]'
                    : 'bg-slate-100 dark:bg-slate-800 text-[#475569] dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {track.cohortCode}
              </button>
            );
          })}
        </div>

        {/* Timezone Toggle (Cairo / Riyadh / Dubai) */}
        <div
          role="group"
          aria-label="توقيت الجلسات المباشرة"
          className="inline-flex items-center gap-1 self-start rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800/80 p-1 lg:self-auto"
        >
          <span className="inline-flex items-center gap-1 px-2 text-[11px] font-semibold text-[#475569] dark:text-slate-400">
            <Globe2 className="h-3.5 w-3.5 text-[#029CE2]" aria-hidden="true" />
            <span>التوقيت:</span>
          </span>
          {COHORT_TIMEZONES.map((tz) => {
            const isSelected = tz.id === timezoneId;
            return (
              <button
                key={tz.id}
                type="button"
                data-testid={`cohort-tz-${tz.id}`}
                aria-pressed={isSelected}
                onClick={() => setTimezoneId(tz.id)}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-[#029CE2] text-white'
                    : 'text-[#475569] dark:text-slate-300 hover:text-[#0F172A] dark:hover:text-white'
                }`}
              >
                {tz.cityAr}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main 2-Column Content: Live Countdown & Seats + Interactive Weekly Schedule */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Countdown + Seat Availability Card */}
        <div className="flex flex-col justify-between gap-5 bg-[#0F172A] p-6 text-white sm:p-7 lg:col-span-5">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#029CE2]">
              <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
              <span>جدول الدفعة والعدّ التنازلي لإغلاق التسجيل</span>
            </p>
            <h3 className="mt-2 text-lg font-bold leading-snug text-white sm:text-xl">
              {activeCohort.title}
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
              {activeCohort.subtitle}
            </p>

            {/* Live Ticking 4-Unit Countdown Grid */}
            <div
              data-testid="cohort-countdown-grid"
              dir="ltr"
              className="mt-5 grid grid-cols-4 gap-2.5"
              aria-label="الوقت المتبقي على بدء الدفعة"
            >
              {[
                { key: 'days', value: countdown.days, label: 'يوم' },
                { key: 'hours', value: countdown.hours, label: 'ساعة' },
                { key: 'minutes', value: countdown.minutes, label: 'دقيقة' },
                { key: 'seconds', value: countdown.seconds, label: 'ثانية' },
              ].map((unit) => (
                <div
                  key={unit.key}
                  className="rounded-2xl border border-white/10 bg-white/[0.05] px-2 py-3 text-center"
                >
                  <span
                    data-testid={`cohort-cd-${unit.key}`}
                    className="block font-mono-num tabular-nums text-2xl font-bold text-white sm:text-3xl"
                  >
                    {String(unit.value).padStart(2, '0')}
                  </span>
                  <span
                    dir="rtl"
                    className="mt-1 block text-[11px] font-medium text-slate-300"
                  >
                    {unit.label}
                  </span>
                </div>
              ))}
            </div>

            <p className="mt-3 text-xs text-slate-300">
              موعد الانطلاق:{' '}
              <strong className="font-semibold text-white">{startDateArabic}</strong>
              <span aria-hidden="true" className="mx-1.5 text-slate-500">·</span>
              <span>{activeCohort.durationLabel}</span>
            </p>
          </div>

          {/* Seat Meter + Instant Enrollment Button */}
          <div className="border-t border-white/10 pt-5">
            <div className="flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1.5 font-semibold text-slate-200">
                <Users className="h-3.5 w-3.5 text-[#029CE2]" aria-hidden="true" />
                <span data-testid="cohort-seats-label">{seats.statusLabel}</span>
              </span>
              <span dir="ltr" className="font-mono-num tabular-nums text-[#029CE2] font-bold">
                {seats.enrolled}/{seats.total}
              </span>
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-white/10">
              <div
                style={{ width: `${seats.fillPct}%` }}
                className="h-full rounded-full bg-[#029CE2] transition-all duration-500"
              />
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="block text-[11px] text-slate-400">
                  رسوم الانضمام ({currency})
                </span>
                <span className="inline-flex items-baseline gap-1 text-white">
                  <span dir="ltr" className="font-mono-num tabular-nums text-2xl font-bold">
                    {convertedPrice.numberText}
                  </span>
                  {convertedPrice.suffixText && (
                    <span className="text-sm font-bold text-slate-300">
                      {convertedPrice.suffixText}
                    </span>
                  )}
                </span>
              </div>

              <button
                type="button"
                data-testid="cohort-enroll-cta"
                onClick={() => {
                  trackEvent('InitiateCheckout', {
                    source: 'cohort_schedule_widget',
                    cohort_id: activeCohort.id,
                    plan_id: activeCohort.checkoutPlanId,
                  });
                  onOpenCheckout(activeCohort.checkoutPlanId);
                }}
                className="inline-flex items-center gap-2 rounded-full bg-[#029CE2] px-5 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#0284C7] cursor-pointer"
              >
                <span>احجز مقعدك في الدفعة</span>
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* Interactive Weekly Session Schedule */}
        <div className="p-6 sm:p-7 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-bold text-[#0F172A] dark:text-white">
                جدول الجلسات الأسبوعية والمخرجات التطبيقية
              </p>
              <p className="mt-0.5 text-xs text-[#475569] dark:text-slate-400">
                {activeCohort.cadenceSummary}
              </p>
            </div>
            <span className="text-[11px] font-semibold text-[#029CE2]">
              {activeCohort.sessions.length} محطات رئيسية
            </span>
          </div>

          <div className="mt-4 space-y-2.5">
            {activeCohort.sessions.map((session) => {
              const isOpen = expandedWeek === session.week;
              const localTime = formatSessionLocalTime(session.baseHourUtc, timezoneId);
              return (
                <button
                  key={`${activeCohort.id}-w${session.week}`}
                  type="button"
                  data-testid={`cohort-session-w${session.week}`}
                  aria-expanded={isOpen}
                  onClick={() => setExpandedWeek(session.week)}
                  className={`w-full rounded-2xl border p-4 text-right transition-colors cursor-pointer ${
                    isOpen
                      ? 'border-[#029CE2] bg-white dark:bg-slate-800/90 shadow-sm'
                      : 'border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-900/50 hover:border-[#029CE2]/45'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span
                        dir="ltr"
                        className={`font-mono-num flex h-7 w-14 shrink-0 items-center justify-center rounded-lg text-[11px] font-bold ${
                          isOpen
                            ? 'bg-[#029CE2] text-white'
                            : 'bg-slate-100 dark:bg-slate-800 text-[#0F172A] dark:text-slate-200'
                        }`}
                      >
                        W{String(session.week).padStart(2, '0')}
                      </span>
                      <span className="text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                        {session.title}
                      </span>
                    </div>

                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#475569] dark:text-slate-300">
                      <Clock className="h-3.5 w-3.5 text-[#029CE2]" aria-hidden="true" />
                      <span>
                        {session.dayArabic} · {localTime}
                      </span>
                    </span>
                  </div>

                  {isOpen && (
                    <div className="mt-3 flex flex-col gap-2 border-t border-slate-100 dark:border-slate-700/70 pt-3 text-xs sm:flex-row sm:items-center sm:justify-between">
                      <span className="inline-flex items-start gap-1.5 text-[#0F172A] dark:text-slate-200">
                        <CheckCircle2
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#029CE2]"
                          aria-hidden="true"
                        />
                        <span>
                          <strong className="font-semibold">المخرج التطبيقي:</strong>{' '}
                          {session.deliverable}
                        </span>
                      </span>
                      <span className="shrink-0 text-[11px] text-[#475569] dark:text-slate-400">
                        {FORMAT_LABELS[session.format]} · {session.durationMin} دقيقة
                      </span>
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
