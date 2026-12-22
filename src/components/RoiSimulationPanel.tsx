import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  Flame,
  MessageCircle,
  RotateCcw,
  Sparkles,
  Target,
  TrendingUp,
} from 'lucide-react';
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  CURRENCY_LIST,
  CurrencyCode,
  CheckoutPlan,
  formatCurrencyAmount,
} from '../lib/pricing';
import {
  ROI_CHANNEL_PRESETS,
  RoiChannelPresetId,
  RoiSimulatorInput,
  buildRoiPresetInput,
  simulateAdSpendRoi,
} from '../lib/roiSimulator';
import { buildWhatsAppUrl, getStoredUtmParams, trackEvent } from '../lib/tracking';

interface RoiSimulationPanelProps {
  currency: CurrencyCode;
  isDark: boolean;
  onCurrencyChange: (c: CurrencyCode) => void;
  onOpenCheckout: (planId: CheckoutPlan['id']) => void;
}

const SPEND_MAX_BY_CURRENCY: Record<CurrencyCode, number> = {
  EGP: 300000,
  SAR: 100000,
  AED: 100000,
  USD: 25000,
};

const SPEND_STEP_BY_CURRENCY: Record<CurrencyCode, number> = {
  EGP: 2500,
  SAR: 1000,
  AED: 1000,
  USD: 250,
};

function formatCompactAxis(value: number): string {
  const abs = Math.abs(value);
  const sign = value < 0 ? '-' : '';
  if (abs >= 1_000_000) return `${sign}${(abs / 1_000_000).toFixed(1)}M`;
  if (abs >= 1_000) return `${sign}${Math.round(abs / 1_000)}k`;
  return `${sign}${Math.round(abs)}`;
}

export function RoiSimulationPanel({
  currency,
  isDark,
  onCurrencyChange,
  onOpenCheckout,
}: RoiSimulationPanelProps) {
  const [presetId, setPresetId] = useState<RoiChannelPresetId>('meta');
  const [input, setInput] = useState<RoiSimulatorInput>(() =>
    buildRoiPresetInput('meta', currency)
  );
  const [chartView, setChartView] = useState<'monthly' | 'scaling'>('monthly');
  const [copiedBrief, setCopiedBrief] = useState(false);

  // Sync currency smoothly when global currency switcher changes
  useEffect(() => {
    setInput((prev) =>
      prev.currency === currency ? prev : buildRoiPresetInput(presetId, currency)
    );
  }, [currency, presetId]);

  const result = useMemo(() => simulateAdSpendRoi(input), [input]);

  const handleSelectPreset = (nextPreset: RoiChannelPresetId) => {
    setPresetId(nextPreset);
    setInput(buildRoiPresetInput(nextPreset, currency));
    trackEvent('ToolCalculate', {
      tool: 'roi_simulator',
      preset: nextPreset,
      currency,
    });
  };

  const handleApplyOptimal = () => {
    setInput((prev) => ({
      ...prev,
      targetScaleMultiplier: result.optimalMultiplier,
    }));
    trackEvent('ToolCalculate', {
      tool: 'roi_simulator',
      action: 'apply_optimal_multiplier',
      multiplier: result.optimalMultiplier,
    });
  };

  const handleReset = () => {
    setInput(buildRoiPresetInput(presetId, currency));
  };

  const handleCopyBrief = async () => {
    const brief = [
      'ملخص محاكي عائد التوسع الإعلاني (Qeshawy ROI Simulator):',
      `• القناة: ${ROI_CHANNEL_PRESETS.find((p) => p.id === presetId)?.label ?? presetId}`,
      `• الأفق الزمني: ${input.horizonMonths} أشهر | التوسّع المستهدف: ${input.targetScaleMultiplier}x`,
      `• إجمالي الإنفاق المتوقع: ${formatCurrencyAmount(result.totalSpend, input.currency)}`,
      `• إجمالي الإيرادات المتوقعة: ${formatCurrencyAmount(result.totalRevenue, input.currency)}`,
      `• صافي الربح التراكمي: ${formatCurrencyAmount(result.totalNetProfit, input.currency)}`,
      `• صافي العائد المدمج ROI: ${result.blendedRoiPct}% | ROAS: ${result.blendedRoas}x`,
      `• نقطة التوسّع المثلى: ${result.optimalMultiplier}x (${formatCurrencyAmount(result.optimalMonthlySpend, input.currency)} / شهر)`,
      `• التوصية: ${result.recommendationTitle}`,
    ].join('\n');

    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(brief);
      }
    } catch {
      // Clipboard fallback ignored
    }
    setCopiedBrief(true);
    window.setTimeout(() => setCopiedBrief(false), 2200);
  };

  const waHref = buildWhatsAppUrl(
    [
      'مرحباً م. أحمد القيشاوي، جرّبت محاكي عائد التوسّع الإعلاني (ROI Simulator) وهذه نتائج المحاكاة:',
      `• التوسع المستهدف: ${input.targetScaleMultiplier}x خلال ${input.horizonMonths} أشهر`,
      `• صافي العائد ROI: ${result.blendedRoiPct}% | ROAS: ${result.blendedRoas}x`,
      `• صافي الربح التراكمي: ${formatCurrencyAmount(result.totalNetProfit, input.currency)}`,
      'أرغب في مراجعة خطة التوسع للوصول لأفضل عائد.',
    ].join('\n'),
    getStoredUtmParams()
  );

  const spendMax = Math.max(
    SPEND_MAX_BY_CURRENCY[input.currency],
    Math.ceil((input.baseMonthlySpend * 1.5) / 1000) * 1000
  );

  const verdictStyle =
    result.recommendation === 'scale_fast'
      ? 'border-emerald-200 bg-emerald-50/75 text-[#0F172A] dark:border-emerald-500/35 dark:bg-emerald-950/35 dark:text-slate-100'
      : result.recommendation === 'hold_budget'
        ? 'border-rose-200 bg-rose-50/75 text-[#0F172A] dark:border-rose-500/35 dark:bg-rose-950/35 dark:text-slate-100'
        : 'border-amber-200 bg-amber-50/75 text-[#0F172A] dark:border-amber-500/35 dark:bg-amber-950/35 dark:text-slate-100';

  const chartData =
    chartView === 'monthly'
      ? result.monthlySeries.map((pt) => ({
          name: pt.label,
          revenue: pt.revenue,
          netProfit: pt.netProfit,
          roiPct: pt.roiPct,
        }))
      : result.checkpoints.map((cp) => ({
          name: cp.label,
          revenue: cp.monthlyRevenue,
          netProfit: cp.monthlyNetProfit,
          roiPct: cp.blendedRoiPct,
        }));

  return (
    <div
      id="panel-roi-simulator"
      role="tabpanel"
      aria-labelledby="tab-roi-simulator"
      data-testid="roi-simulator-panel"
      className="mt-8 rounded-[24px] border border-slate-200 bg-white p-5 sm:p-8"
    >
      {/* Top Bar: Channel Presets + Horizon + Currency */}
      <div className="flex flex-col gap-4 border-b border-slate-100 pb-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold text-[#059669]">
              محاكي توسّع الميزانيات الإعلانية · Dynamic Ad-Spend & ROI Simulator
            </p>
            <h3 className="mt-1 text-lg font-bold text-[#0F172A] sm:text-xl">
              توقّع صافي الربح والعائد مع حساب التشبّع الإعلاني وتجديد الإعلانات
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div
              role="group"
              aria-label="العملة"
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-[#F8FAFC] p-1"
            >
              {CURRENCY_LIST.map((c) => (
                <button
                  key={c.code}
                  type="button"
                  onClick={() => onCurrencyChange(c.code)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-bold font-mono-num transition-colors cursor-pointer ${
                    input.currency === c.code
                      ? 'bg-[#0F172A] text-white'
                      : 'text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  {c.code}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleCopyBrief}
              data-testid="roi-copy-brief-btn"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#475569] hover:border-slate-300 hover:text-[#0F172A] cursor-pointer"
            >
              {copiedBrief ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#059669]" />
                  <span className="text-[#059669]">تم نسخ التقرير</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>نسخ التوقعات</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#475569] hover:border-slate-300 hover:text-[#0F172A] cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>إعادة ضبط</span>
            </button>
          </div>
        </div>

        {/* Channel Preset Cards + Horizon Buttons */}
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {ROI_CHANNEL_PRESETS.map((preset) => {
              const active = preset.id === presetId;
              return (
                <button
                  key={preset.id}
                  type="button"
                  data-testid={`roi-preset-${preset.id}`}
                  aria-pressed={active}
                  onClick={() => handleSelectPreset(preset.id)}
                  className={`rounded-xl border px-3 py-2 text-right transition-all cursor-pointer ${
                    active
                      ? 'border-[#10B981] bg-[#0F172A] text-white shadow-sm'
                      : 'border-slate-200 bg-[#F8FAFC] text-[#0F172A] hover:border-[#10B981]/60'
                  }`}
                >
                  <span dir="ltr" className="font-mono-num block text-xs font-bold">
                    {preset.label}
                  </span>
                  <span
                    className={`mt-0.5 block text-[11px] ${
                      active ? 'text-slate-300' : 'text-[#475569]'
                    }`}
                  >
                    {preset.subtitle}
                  </span>
                </button>
              );
            })}
          </div>

          <div
            role="group"
            aria-label="أفق المحاكاة بالأشهر"
            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-[#F8FAFC] p-1 self-start"
          >
            {([3, 6, 12] as const).map((m) => (
              <button
                key={m}
                type="button"
                data-testid={`roi-horizon-${m}`}
                onClick={() => setInput((prev) => ({ ...prev, horizonMonths: m }))}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                  input.horizonMonths === m
                    ? 'bg-[#10B981] text-[#0F172A]'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                {m} أشهر
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Split: Left Inputs | Right KPIs + Chart + Table */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Controls Column */}
        <div className="space-y-4 lg:col-span-5">
          <div className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-4 space-y-4">
            {/* Base Monthly Spend */}
            <div>
              <div className="flex items-center justify-between text-xs font-semibold">
                <label htmlFor="roi-base-spend" className="text-[#0F172A]">
                  الإنفاق الإعلاني الشهري الأساسي (1x)
                </label>
                <span dir="ltr" className="font-mono-num font-bold text-[#059669]">
                  {formatCurrencyAmount(input.baseMonthlySpend, input.currency)}
                </span>
              </div>
              <input
                id="roi-base-spend"
                data-testid="roi-spend-slider"
                type="range"
                min={SPEND_STEP_BY_CURRENCY[input.currency]}
                max={spendMax}
                step={SPEND_STEP_BY_CURRENCY[input.currency]}
                value={input.baseMonthlySpend}
                onChange={(e) =>
                  setInput((prev) => ({ ...prev, baseMonthlySpend: Number(e.target.value) }))
                }
                className="mt-2 w-full accent-[#10B981] cursor-pointer"
              />
            </div>

            {/* Target Scale Multiplier */}
            <div>
              <div className="flex items-center justify-between text-xs font-semibold">
                <label htmlFor="roi-scale-mult" className="text-[#0F172A]">
                  مضاعف التوسّع المستهدف (Scale Multiplier)
                </label>
                <span
                  dir="ltr"
                  data-testid="roi-target-mult-value"
                  className="font-mono-num font-bold text-[#0284C7]"
                >
                  {input.targetScaleMultiplier.toFixed(1)}x (
                  {formatCurrencyAmount(result.targetMonthlySpend, input.currency)})
                </span>
              </div>
              <input
                id="roi-scale-mult"
                data-testid="roi-multiplier-slider"
                type="range"
                min={1}
                max={6}
                step={0.5}
                value={input.targetScaleMultiplier}
                onChange={(e) =>
                  setInput((prev) => ({
                    ...prev,
                    targetScaleMultiplier: Number(e.target.value),
                  }))
                }
                className="mt-2 w-full accent-[#0EA5E9] cursor-pointer"
              />
            </div>

            {/* Funnel Metrics Grid */}
            <div className="grid grid-cols-2 gap-3 pt-1">
              <div>
                <label
                  htmlFor="roi-cpc"
                  className="block text-[11px] font-semibold text-[#475569]"
                >
                  تكلفة النقرة CPC ({input.currency})
                </label>
                <input
                  id="roi-cpc"
                  type="number"
                  min={0.05}
                  step={0.05}
                  value={input.cpc}
                  onChange={(e) =>
                    setInput((prev) => ({
                      ...prev,
                      cpc: Math.max(0.05, Number(e.target.value) || 0.05),
                    }))
                  }
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold font-mono-num text-[#0F172A]"
                />
              </div>
              <div>
                <label
                  htmlFor="roi-cvr"
                  className="block text-[11px] font-semibold text-[#475569]"
                >
                  معدل التحويل CVR (%)
                </label>
                <input
                  id="roi-cvr"
                  type="number"
                  min={0.2}
                  max={25}
                  step={0.1}
                  value={input.cvrPct}
                  onChange={(e) =>
                    setInput((prev) => ({
                      ...prev,
                      cvrPct: Math.min(25, Math.max(0.2, Number(e.target.value) || 0.2)),
                    }))
                  }
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold font-mono-num text-[#0F172A]"
                />
              </div>
              <div>
                <label
                  htmlFor="roi-aov"
                  className="block text-[11px] font-semibold text-[#475569]"
                >
                  متوسط قيمة الطلب AOV ({input.currency})
                </label>
                <input
                  id="roi-aov"
                  type="number"
                  min={1}
                  step={5}
                  value={input.aov}
                  onChange={(e) =>
                    setInput((prev) => ({
                      ...prev,
                      aov: Math.max(1, Number(e.target.value) || 1),
                    }))
                  }
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold font-mono-num text-[#0F172A]"
                />
              </div>
              <div>
                <label
                  htmlFor="roi-margin"
                  className="block text-[11px] font-semibold text-[#475569]"
                >
                  هامش الربح الإجمالي (%)
                </label>
                <input
                  id="roi-margin"
                  type="number"
                  min={10}
                  max={95}
                  step={1}
                  value={input.grossMarginPct}
                  onChange={(e) =>
                    setInput((prev) => ({
                      ...prev,
                      grossMarginPct: Math.min(95, Math.max(10, Number(e.target.value) || 10)),
                    }))
                  }
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold font-mono-num text-[#0F172A]"
                />
              </div>
            </div>

            {/* Diminishing Returns & Creative Refresh Sliders */}
            <div className="space-y-3 border-t border-slate-200/80 pt-3">
              <div>
                <div className="flex items-center justify-between text-xs font-semibold">
                  <label htmlFor="roi-saturation" className="text-[#0F172A]">
                    معدل التشبّع الإعلاني (Diminishing Returns)
                  </label>
                  <span dir="ltr" className="font-mono-num font-bold text-amber-600">
                    {input.saturationRatePct}%
                  </span>
                </div>
                <input
                  id="roi-saturation"
                  type="range"
                  min={0}
                  max={35}
                  step={1}
                  value={input.saturationRatePct}
                  onChange={(e) =>
                    setInput((prev) => ({
                      ...prev,
                      saturationRatePct: Number(e.target.value),
                    }))
                  }
                  className="mt-1.5 w-full accent-amber-500 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-xs font-semibold">
                  <label htmlFor="roi-creative-lift" className="text-[#0F172A]">
                    أثر تجديد الإعلانات الشهري (Creative Refresh Lift)
                  </label>
                  <span dir="ltr" className="font-mono-num font-bold text-[#059669]">
                    +{input.creativeRefreshLiftPct}%
                  </span>
                </div>
                <input
                  id="roi-creative-lift"
                  type="range"
                  min={0}
                  max={25}
                  step={1}
                  value={input.creativeRefreshLiftPct}
                  onChange={(e) =>
                    setInput((prev) => ({
                      ...prev,
                      creativeRefreshLiftPct: Number(e.target.value),
                    }))
                  }
                  className="mt-1.5 w-full accent-[#10B981] cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* Executive Recommendation Box */}
          <div className={`rounded-2xl border p-4 ${verdictStyle}`}>
            <div className="flex items-start gap-3">
              {result.recommendation === 'scale_fast' ? (
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#059669]" />
              ) : result.recommendation === 'hold_budget' ? (
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-500" />
              ) : (
                <Flame className="mt-0.5 h-5 w-5 shrink-0 text-amber-500" />
              )}
              <div>
                <h4 className="text-sm font-bold">{result.recommendationTitle}</h4>
                <p className="mt-1 text-xs leading-relaxed opacity-90">
                  {result.recommendationDetail}
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    data-testid="roi-apply-optimal-btn"
                    onClick={handleApplyOptimal}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#0F172A] px-3.5 py-1.5 text-[11px] font-bold text-white hover:bg-[#10B981] hover:text-[#0F172A] transition-colors cursor-pointer"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>تطبيق نقطة التوسع المثلى ({result.optimalMultiplier}x)</span>
                  </button>
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 bg-white px-3.5 py-1.5 text-[11px] font-bold text-[#0F172A] hover:border-[#10B981] transition-colors"
                  >
                    <MessageCircle className="h-3.5 w-3.5 text-[#059669]" />
                    <span>استشارة خطة التوسع</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Visual Forecast & Checkpoints Column */}
        <div className="space-y-5 lg:col-span-7">
          {/* 4 KPI Summary Cards */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-3.5">
              <p className="text-[11px] font-semibold text-[#475569]">
                صافي الربح ({input.horizonMonths} أشهر)
              </p>
              <p
                dir="ltr"
                data-testid="roi-total-net-profit"
                className={`mt-1.5 font-mono-num text-base font-extrabold sm:text-lg ${
                  result.totalNetProfit >= 0 ? 'text-[#059669]' : 'text-rose-600'
                }`}
              >
                {formatCurrencyAmount(result.totalNetProfit, input.currency)}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-3.5">
              <p className="text-[11px] font-semibold text-[#475569]">صافي العائد ROI</p>
              <p
                dir="ltr"
                data-testid="roi-blended-pct"
                className={`mt-1.5 font-mono-num text-base font-extrabold sm:text-lg ${
                  result.blendedRoiPct >= 25 ? 'text-[#059669]' : 'text-amber-600'
                }`}
              >
                {result.blendedRoiPct}%
              </p>
              <p dir="ltr" className="mt-0.5 font-mono-num text-[10px] text-[#64748B]">
                ROAS {result.blendedRoas}x
              </p>
            </div>

            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-3.5">
              <p className="text-[11px] font-semibold text-[#059669]">أفضل إنفاق شهري</p>
              <p
                dir="ltr"
                data-testid="roi-optimal-spend"
                className="mt-1.5 font-mono-num text-base font-extrabold text-[#0F172A] sm:text-lg"
              >
                {formatCurrencyAmount(result.optimalMonthlySpend, input.currency)}
              </p>
              <p dir="ltr" className="mt-0.5 font-mono-num text-[10px] text-[#059669]">
                Sweet Spot {result.optimalMultiplier}x
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-3.5">
              <p className="text-[11px] font-semibold text-[#475569]">فترة استرداد الصرف</p>
              <p
                dir="ltr"
                className="mt-1.5 font-mono-num text-base font-extrabold text-[#0284C7] sm:text-lg"
              >
                {result.paybackDays}d
              </p>
              <p className="mt-0.5 text-[10px] text-[#64748B]">
                CPA: <bdi dir="ltr" className="font-mono-num">{formatCurrencyAmount(Math.round(result.effectiveCpaAtTarget), input.currency)}</bdi>
              </p>
            </div>
          </div>

          {/* Interactive Forecast Chart */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-[#059669]" />
                <span className="text-xs font-bold text-[#0F172A]">
                  {chartView === 'monthly'
                    ? `منحنى الإيرادات وصافي الربح خلال ${input.horizonMonths} أشهر`
                    : 'مقارنة مستويات التوسّع (1x حتى 5x) مع التشبّع الإعلاني'}
                </span>
              </div>
              <div className="inline-flex rounded-lg border border-slate-200 bg-[#F8FAFC] p-0.5">
                <button
                  type="button"
                  onClick={() => setChartView('monthly')}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-bold cursor-pointer ${
                    chartView === 'monthly'
                      ? 'bg-[#0F172A] text-white'
                      : 'text-[#475569]'
                  }`}
                >
                  التدرج الشهري
                </button>
                <button
                  type="button"
                  onClick={() => setChartView('scaling')}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-bold cursor-pointer ${
                    chartView === 'scaling'
                      ? 'bg-[#0F172A] text-white'
                      : 'text-[#475569]'
                  }`}
                >
                  منحنى التوسّع (1x–5x)
                </button>
              </div>
            </div>

            <div className="h-60 w-full" dir="ltr">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={chartData} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke={isDark ? '#1E293B' : '#E2E8F0'}
                  />
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 11, fill: isDark ? '#94A3B8' : '#475569' }}
                  />
                  <YAxis
                    yAxisId="left"
                    tickFormatter={formatCompactAxis}
                    tick={{ fontSize: 11, fill: isDark ? '#94A3B8' : '#475569' }}
                  />
                  <YAxis
                    yAxisId="right"
                    orientation="right"
                    tickFormatter={(v) => `${v}%`}
                    tick={{ fontSize: 11, fill: '#0EA5E9' }}
                  />
                  <Tooltip
                    formatter={(val: unknown, name?: string | number) => {
                      const num = Number(val ?? 0);
                      const label = String(name ?? '');
                      if (label === 'ROI %') return [`${num}%`, 'صافي العائد ROI'];
                      return [
                        formatCurrencyAmount(Math.round(num), input.currency),
                        label === 'الإيرادات' ? 'الإيرادات' : 'صافي الربح',
                      ];
                    }}
                  />
                  <ReferenceLine yAxisId="left" y={0} stroke="#94A3B8" strokeDasharray="3 3" />
                  <Bar
                    yAxisId="left"
                    dataKey="revenue"
                    name="الإيرادات"
                    fill={isDark ? '#334155' : '#CBD5E1'}
                    radius={[6, 6, 0, 0]}
                    maxBarSize={34}
                  />
                  <Bar
                    yAxisId="left"
                    dataKey="netProfit"
                    name="صافي الربح"
                    fill={isDark ? '#F8FAFC' : '#0F172A'}
                    radius={[6, 6, 0, 0]}
                    maxBarSize={34}
                  />
                  <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="roiPct"
                    name="ROI %"
                    stroke={isDark ? '#94A3B8' : '#475569'}
                    strokeWidth={2.5}
                    dot={{ r: 3.5, fill: isDark ? '#94A3B8' : '#475569' }}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Scaling Checkpoints Table */}
          <div className="overflow-x-auto rounded-2xl border border-slate-200">
            <table className="w-full text-right text-xs">
              <thead className="bg-[#F8FAFC] text-[#475569]">
                <tr>
                  <th className="px-3 py-2.5 font-semibold">مستوى التوسع</th>
                  <th className="px-3 py-2.5 font-semibold">الإنفاق الشهري</th>
                  <th className="px-3 py-2.5 font-semibold">الطلبات</th>
                  <th className="px-3 py-2.5 font-semibold">صافي الربح</th>
                  <th className="px-3 py-2.5 font-semibold">ROI / ROAS</th>
                  <th className="px-3 py-2.5 font-semibold">الحالة</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {result.checkpoints.map((cp) => {
                  const isSweet = cp.status === 'sweet_spot';
                  return (
                    <tr
                      key={cp.label}
                      className={
                        isSweet
                          ? 'bg-emerald-50/70 font-semibold dark:bg-emerald-950/35'
                          : 'bg-white'
                      }
                    >
                      <td className="px-3 py-2.5 font-mono-num font-bold text-[#0F172A]">
                        <bdi dir="ltr">{cp.label}</bdi>
                      </td>
                      <td className="px-3 py-2.5 font-mono-num text-[#0F172A]">
                        <bdi dir="ltr">
                          {formatCurrencyAmount(cp.monthlySpend, input.currency)}
                        </bdi>
                      </td>
                      <td className="px-3 py-2.5 font-mono-num text-[#475569]">
                        <bdi dir="ltr">{cp.monthlyOrders.toLocaleString('en-US')}</bdi>
                      </td>
                      <td
                        className={`px-3 py-2.5 font-mono-num font-bold ${
                          cp.monthlyNetProfit >= 0 ? 'text-[#059669]' : 'text-rose-600'
                        }`}
                      >
                        <bdi dir="ltr">
                          {formatCurrencyAmount(cp.monthlyNetProfit, input.currency)}
                        </bdi>
                      </td>
                      <td className="px-3 py-2.5 font-mono-num text-[#0284C7]">
                        <bdi dir="ltr">
                          {cp.blendedRoiPct}% · {cp.blendedRoas}x
                        </bdi>
                      </td>
                      <td className="px-3 py-2.5">
                        {isSweet ? (
                          <span className="inline-flex items-center gap-1 font-bold text-[#059669]">
                            <Target className="h-3.5 w-3.5" />
                            <span>نقطة الذروة</span>
                          </span>
                        ) : cp.status === 'fatigued' ? (
                          <span className="text-rose-600 font-semibold">تآكل هامش</span>
                        ) : (
                          <span className="text-[#475569]">مربح</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-[#0F172A] px-5 py-4 text-white">
            <div>
              <p className="text-xs font-bold text-[#10B981]">
                هل تريد بناء خطة التوسّع هذه عملياً داخل دبلوم القيشاوي؟
              </p>
              <p className="mt-0.5 text-xs text-slate-300">
                تحصل داخل الدبلوم على نماذج Scaling و Creative Matrix جاهزة + مراجعة فردية لحملاتك.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onOpenCheckout('advanced-cohort')}
              className="inline-flex items-center gap-2 rounded-full bg-[#10B981] px-4 py-2 text-xs font-bold text-[#0F172A] hover:bg-emerald-400 transition-colors cursor-pointer"
            >
              <span>احجز الدفعة التطبيقية</span>
              <ArrowLeft className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
