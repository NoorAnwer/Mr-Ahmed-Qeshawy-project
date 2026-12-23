import React, { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowLeft, TrendingUp } from 'lucide-react';
import {
  FORECAST_TRACK_CONFIGS,
  buildRoiForecastSeries,
  formatCompactAxisValue,
  formatForecastCurrency,
  type ForecastTrackId,
} from '../lib/roiForecast';
import type { CheckoutPlan, CurrencyCode } from '../lib/pricing';

export interface CourseRoiForecastChartProps {
  initialCurrency?: CurrencyCode;
  onOpenCheckout?: (planId: CheckoutPlan['id']) => void;
}

const CURRENCIES: CurrencyCode[] = ['USD', 'EGP', 'SAR', 'AED'];

const TRACK_TO_PLAN: Record<ForecastTrackId, CheckoutPlan['id']> = {
  starter: 'starter-toolkit',
  diploma: 'advanced-self',
  cohort: 'advanced-cohort',
};

export function CourseRoiForecastChart({
  initialCurrency = 'USD',
  onOpenCheckout,
}: CourseRoiForecastChartProps) {
  const [monthlyAdSpendUsd, setMonthlyAdSpendUsd] = useState<number>(2000);
  const [currentRoas, setCurrentRoas] = useState<number>(1.8);
  const [track, setTrack] = useState<ForecastTrackId>('diploma');
  const [currency, setCurrency] = useState<CurrencyCode>(initialCurrency);

  const forecast = useMemo(
    () =>
      buildRoiForecastSeries({
        monthlyAdSpendUsd,
        currentRoas,
        track,
        currency,
      }),
    [monthlyAdSpendUsd, currentRoas, track, currency]
  );

  const activeTrackCfg = FORECAST_TRACK_CONFIGS[track];

  return (
    <div
      data-testid="course-roi-forecast-chart"
      className="qeshawy-glass-panel mt-12 rounded-3xl p-6 sm:p-8"
    >
      {/* Header Row */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200/80 pb-6 lg:flex-row lg:items-end dark:border-slate-800">
        <div className="max-w-2xl">
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#029CE2]">
            <TrendingUp className="h-4 w-4" aria-hidden="true" />
            <span>محاكي العائد التراكمي · توقعات 12 شهراً بعد التطبيق</span>
          </p>
          <h3 className="mt-2 text-2xl font-extrabold tracking-tight text-[#0F172A] sm:text-3xl dark:text-[#F8FAFC]">
            احسب العائد المتوقع على استثمارك خلال 12 شهراً
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-[#475569] dark:text-slate-300">
            عدّل ميزانية الإعلانات الشهرية ومعدل العائد الحالي (ROAS) لمعاينة الفرق التقديري بين
            الأداء التقليدي والأداء بعد تطبيق منهجية QESH وأدوات التحليل في الدبلومة.
          </p>
        </div>

        {/* Currency Switcher */}
        <div
          role="group"
          aria-label="عملة عرض التوقعات"
          className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-slate-200/90 bg-white/80 p-1 dark:border-slate-700 dark:bg-slate-900/75"
        >
          {CURRENCIES.map((code) => {
            const active = currency === code;
            return (
              <button
                key={code}
                type="button"
                data-testid={`roi-currency-${code}`}
                onClick={() => setCurrency(code)}
                className={`cursor-pointer whitespace-nowrap rounded-lg px-3 py-1.5 font-mono-num text-xs font-bold transition-colors ${
                  active
                    ? 'bg-[#029CE2] text-white shadow-xs'
                    : 'text-[#475569] hover:text-[#0F172A] dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                {code}
              </button>
            );
          })}
        </div>
      </div>

      {/* KPI Summary Strip (Full-Width 4-Column Row) */}
      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200/80 bg-white/75 p-4 dark:border-slate-800 dark:bg-slate-900/60">
          <p className="text-xs font-medium text-[#475569] dark:text-slate-400">
            صافي الزيادة التقديرية (12 شهراً)
          </p>
          <p
            dir="ltr"
            data-testid="roi-net-upside-value"
            className="font-mono-num mt-1.5 text-right text-xl font-extrabold text-[#10B981] sm:text-2xl"
          >
            +{formatForecastCurrency(forecast.totalNetUpside12m, currency)}
          </p>
          <p className="mt-1 text-[11px] text-[#64748B] dark:text-slate-400">
            بعد خصم تكلفة البرنامج ({formatForecastCurrency(forecast.courseFeeConverted, currency)})
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white/75 p-4 dark:border-slate-800 dark:bg-slate-900/60">
          <p className="text-xs font-medium text-[#475569] dark:text-slate-400">
            العائد التقديري على الاشتراك (ROI)
          </p>
          <p
            dir="ltr"
            data-testid="roi-percent-value"
            className="font-mono-num mt-1.5 text-right text-xl font-extrabold text-[#029CE2] sm:text-2xl"
          >
            {forecast.estimatedRoiPct.toLocaleString('en-US')}%
          </p>
          <p className="mt-1 text-[11px] text-[#64748B] dark:text-slate-400">
            مسار: {activeTrackCfg.labelAr}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white/75 p-4 dark:border-slate-800 dark:bg-slate-900/60">
          <p className="text-xs font-medium text-[#475569] dark:text-slate-400">
            نقطة استرداد التكلفة
          </p>
          <p
            data-testid="roi-payback-value"
            className="mt-1.5 text-xl font-extrabold text-[#0F172A] sm:text-2xl dark:text-[#F8FAFC]"
          >
            {forecast.paybackMonth ? `الشهر ${forecast.paybackMonth}` : 'خلال العام'}
          </p>
          <p className="mt-1 text-[11px] text-[#64748B] dark:text-slate-400">
            بداية تحقيق صافي ربح إضافي
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white/75 p-4 dark:border-slate-800 dark:bg-slate-900/60">
          <p className="text-xs font-medium text-[#475569] dark:text-slate-400">
            الـ ROAS المتوقع في الشهر 12
          </p>
          <p
            dir="ltr"
            data-testid="roi-month12-roas"
            className="font-mono-num mt-1.5 text-right text-xl font-extrabold text-[#0F172A] sm:text-2xl dark:text-[#F8FAFC]"
          >
            {forecast.month12Roas.toFixed(2)}x
          </p>
          <p className="mt-1 text-[11px] text-[#64748B] dark:text-slate-400">
            مقارنةً بـ{' '}
            <span dir="ltr" className="font-mono-num font-semibold">
              {currentRoas.toFixed(1)}x
            </span>{' '}
            حالياً
          </p>
        </div>
      </div>

      {/* Two-Zone Sandbox: Control Deck (Right in RTL) + Interactive Recharts Stage (Left in RTL) */}
      <div className="mt-7 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch">
        {/* Control Deck */}
        <div className="flex flex-col justify-between gap-5 rounded-2xl border border-slate-200/80 bg-white/75 p-5 lg:col-span-4 dark:border-slate-800 dark:bg-slate-900/60">
          <div className="space-y-5">
            {/* Track Selector */}
            <div>
              <p className="text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                اختر مسار التطبيق
              </p>
              <div
                role="radiogroup"
                aria-label="مسار التطبيق المتوقع"
                className="mt-2.5 grid grid-cols-1 gap-2"
              >
                {(Object.keys(FORECAST_TRACK_CONFIGS) as ForecastTrackId[]).map((trackKey) => {
                  const cfg = FORECAST_TRACK_CONFIGS[trackKey];
                  const selected = track === trackKey;
                  return (
                    <button
                      key={trackKey}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      data-testid={`roi-track-${trackKey}`}
                      onClick={() => setTrack(trackKey)}
                      className={`flex cursor-pointer items-center justify-between rounded-xl border px-3.5 py-2.5 text-right transition-colors ${
                        selected
                          ? 'border-[#029CE2] bg-[#029CE2]/10 text-[#0F172A] dark:text-white'
                          : 'border-slate-200/90 bg-white/70 text-[#475569] hover:border-slate-300 dark:border-slate-700/80 dark:bg-slate-950/40 dark:text-slate-300'
                      }`}
                    >
                      <span className="min-w-0">
                        <span className="block text-xs font-bold">{cfg.labelAr}</span>
                        <span className="block text-[11px] opacity-80">{cfg.sublabelAr}</span>
                      </span>
                      <span
                        dir="ltr"
                        className="font-mono-num shrink-0 text-xs font-bold text-[#029CE2]"
                      >
                        +{Math.round(cfg.roasLiftMultiplier * 100)}% ROAS
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Slider 1: Monthly Ad Spend */}
            <div>
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="roi-forecast-spend-slider"
                  className="text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC]"
                >
                  الميزانية الإعلانية الشهرية
                </label>
                <span
                  dir="ltr"
                  className="font-mono-num text-xs font-extrabold text-[#029CE2]"
                >
                  {formatForecastCurrency(
                    forecast.points[0]?.adSpend ?? monthlyAdSpendUsd,
                    currency
                  )}
                </span>
              </div>
              <input
                id="roi-forecast-spend-slider"
                data-testid="roi-spend-slider"
                type="range"
                min={500}
                max={15000}
                step={250}
                value={monthlyAdSpendUsd}
                onChange={(e) => setMonthlyAdSpendUsd(Number(e.target.value))}
                className="mt-2.5 h-2 w-full cursor-pointer accent-[#029CE2]"
              />
              <div
                dir="ltr"
                className="font-mono-num mt-1 flex justify-between text-[10px] text-slate-500 dark:text-slate-400"
              >
                <span>$500</span>
                <span>$7,500</span>
                <span>$15,000</span>
              </div>
            </div>

            {/* Slider 2: Current ROAS */}
            <div>
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="roi-forecast-roas-slider"
                  className="text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC]"
                >
                  متوسط الـ ROAS الحالي قبل الدبلومة
                </label>
                <span
                  dir="ltr"
                  className="font-mono-num text-xs font-extrabold text-[#10B981]"
                >
                  {currentRoas.toFixed(1)}x
                </span>
              </div>
              <input
                id="roi-forecast-roas-slider"
                data-testid="roi-roas-slider"
                type="range"
                min={1.0}
                max={4.0}
                step={0.1}
                value={currentRoas}
                onChange={(e) => setCurrentRoas(Number(e.target.value))}
                className="mt-2.5 h-2 w-full cursor-pointer accent-[#10B981]"
              />
              <div
                dir="ltr"
                className="font-mono-num mt-1 flex justify-between text-[10px] text-slate-500 dark:text-slate-400"
              >
                <span>1.0x</span>
                <span>2.5x</span>
                <span>4.0x</span>
              </div>
            </div>
          </div>

          {onOpenCheckout && (
            <button
              type="button"
              onClick={() => onOpenCheckout(TRACK_TO_PLAN[track])}
              className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#029CE2] px-5 py-3 text-xs font-bold text-white shadow-sm transition-colors hover:bg-[#0284C7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#029CE2]"
            >
              <span>ابدأ مسار {activeTrackCfg.labelAr}</span>
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Interactive Recharts AreaChart Stage */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white/75 p-5 lg:col-span-8 dark:border-slate-800 dark:bg-slate-900/60">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                منحنى الإيراد الشهري المتوقع خلال 12 شهراً
              </p>
              <p className="text-xs text-[#475569] dark:text-slate-400">
                مرّر المؤشر على أي شهر لمقارنة الإيراد الأساسي مقابل الإيراد بعد التحسين
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-xs text-[#475569] dark:text-slate-300">
              <span className="inline-flex items-center gap-1.5 font-semibold">
                <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
                  <rect width="10" height="10" rx="2.5" fill="#10B981" />
                </svg>
                <span>العائد بعد الدبلومة</span>
              </span>
              <span className="inline-flex items-center gap-1.5 font-semibold">
                <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
                  <rect width="10" height="10" rx="2.5" fill="#029CE2" />
                </svg>
                <span>الأداء الحالي (Baseline)</span>
              </span>
            </div>
          </div>

          <div
            dir="ltr"
            data-testid="roi-recharts-container"
            className="h-[300px] w-full min-w-0 sm:h-[320px]"
          >
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={forecast.points}
                margin={{ top: 12, right: 16, left: 4, bottom: 4 }}
              >
                <defs>
                  <linearGradient id="qeshawyProjectedFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.34} />
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="qeshawyBaselineFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#029CE2" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#029CE2" stopOpacity={0.01} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="rgba(148, 163, 184, 0.22)"
                  vertical={false}
                />
                <XAxis
                  dataKey="monthShort"
                  tick={{ fontSize: 11, fill: '#64748B' }}
                  axisLine={{ stroke: 'rgba(148, 163, 184, 0.25)' }}
                  tickLine={false}
                />
                <YAxis
                  tickFormatter={(v) => formatCompactAxisValue(Number(v), currency)}
                  tick={{ fontSize: 11, fill: '#64748B', fontFamily: 'IBM Plex Mono, monospace' }}
                  axisLine={false}
                  tickLine={false}
                  width={62}
                />
                <Tooltip
                  content={({ active, payload }) => {
                    if (!active || !payload || payload.length === 0) return null;
                    const pt = payload[0]?.payload as (typeof forecast.points)[number];
                    if (!pt) return null;
                    return (
                      <div
                        dir="rtl"
                        className="rounded-xl border border-slate-200 bg-white/95 p-3.5 text-xs shadow-lg backdrop-blur-md dark:border-slate-700 dark:bg-[#0F172A]/95"
                      >
                        <p className="font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                          {pt.monthLabel} · ROAS متوقع{' '}
                          <span dir="ltr" className="font-mono-num text-[#10B981]">
                            {pt.projectedRoas.toFixed(2)}x
                          </span>
                        </p>
                        <div className="mt-2 space-y-1 text-[#475569] dark:text-slate-300">
                          <div className="flex items-center justify-between gap-5">
                            <span>الإيراد بعد الدبلومة:</span>
                            <span dir="ltr" className="font-mono-num font-bold text-[#10B981]">
                              {formatForecastCurrency(pt.projectedRevenue, currency)}
                            </span>
                          </div>
                          <div className="flex items-center justify-between gap-5">
                            <span>الإيراد الحالي:</span>
                            <span dir="ltr" className="font-mono-num font-semibold text-[#029CE2]">
                              {formatForecastCurrency(pt.baselineRevenue, currency)}
                            </span>
                          </div>
                          <div className="flex items-center justify-between gap-5 border-t border-slate-200 pt-1.5 dark:border-slate-700">
                            <span>الزيادة التراكمية:</span>
                            <span dir="ltr" className="font-mono-num font-bold text-[#0F172A] dark:text-white">
                              +{formatForecastCurrency(pt.cumulativeUpside, currency)}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  }}
                />
                {forecast.paybackMonth && (
                  <ReferenceLine
                    x={forecast.points[forecast.paybackMonth - 1]?.monthShort}
                    stroke="#029CE2"
                    strokeDasharray="4 4"
                    label={{
                      value: 'استرداد التكلفة',
                      position: 'insideTopRight',
                      fill: '#029CE2',
                      fontSize: 10,
                      fontWeight: 700,
                    }}
                  />
                )}
                <Area
                  type="monotone"
                  dataKey="baselineRevenue"
                  name="الأداء الحالي"
                  stroke="#029CE2"
                  strokeWidth={2}
                  fill="url(#qeshawyBaselineFill)"
                  dot={false}
                />
                <Area
                  type="monotone"
                  dataKey="projectedRevenue"
                  name="العائد بعد الدبلومة"
                  stroke="#10B981"
                  strokeWidth={2.75}
                  fill="url(#qeshawyProjectedFill)"
                  activeDot={{ r: 5, fill: '#10B981', stroke: '#FFFFFF', strokeWidth: 2 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <p className="mt-3 text-[11px] text-[#64748B] dark:text-slate-400">
            * الأرقام تقديرية مبنية على متوسط تحسّن الأداء لدى دفعات مختبر النمو الحديث عند الالتزام
            بتنفيذ التكليفات ومراجعة الـ Attribution، وتختلف النتائج الفعلية باختلاف السوق والمنتج.
          </p>
        </div>
      </div>
    </div>
  );
}
