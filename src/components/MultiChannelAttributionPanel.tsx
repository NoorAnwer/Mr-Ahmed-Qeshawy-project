import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  GitBranch,
  Layers,
  MessageCircle,
  RotateCcw,
  SlidersHorizontal,
  TrendingUp,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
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
  ATTRIBUTION_MODELS,
  ATTRIBUTION_WINDOW_LIST,
  AttributionModelId,
  AttributionPresetId,
  AttributionWindowId,
  MultiChannelAttributionInput,
  REGIONAL_ATTRIBUTION_PRESETS,
  buildAttributionPresetInput,
  getPresetIdForCurrency,
  simulateMultiChannelAttribution,
} from '../lib/multiChannelAttribution';
import { buildWhatsAppUrl, getStoredUtmParams, trackEvent } from '../lib/tracking';

interface MultiChannelAttributionPanelProps {
  currency: CurrencyCode;
  isDark: boolean;
  onCurrencyChange: (c: CurrencyCode) => void;
  onOpenCheckout: (planId: CheckoutPlan['id']) => void;
}

const CHANNEL_SPEND_MAX: Record<CurrencyCode, number> = {
  EGP: 250000,
  SAR: 80000,
  AED: 80000,
  USD: 25000,
};

const CHANNEL_SPEND_STEP: Record<CurrencyCode, number> = {
  EGP: 2500,
  SAR: 1000,
  AED: 1000,
  USD: 250,
};

export function MultiChannelAttributionPanel({
  currency,
  isDark,
  onCurrencyChange,
  onOpenCheckout,
}: MultiChannelAttributionPanelProps) {
  const [presetId, setPresetId] = useState<AttributionPresetId>(() =>
    getPresetIdForCurrency(currency)
  );
  const [input, setInput] = useState<MultiChannelAttributionInput>(() =>
    buildAttributionPresetInput(getPresetIdForCurrency(currency), 'data-driven')
  );
  const [chartView, setChartView] = useState<'channels' | 'models'>('channels');
  const [copiedBrief, setCopiedBrief] = useState(false);

  // Sync preset cleanly when global currency selector changes
  useEffect(() => {
    setInput((prev) => {
      if (prev.currency === currency) return prev;
      const nextPreset = getPresetIdForCurrency(currency);
      setPresetId(nextPreset);
      return buildAttributionPresetInput(nextPreset, prev.model);
    });
  }, [currency]);

  const result = useMemo(() => simulateMultiChannelAttribution(input), [input]);

  const activeModelMeta =
    ATTRIBUTION_MODELS.find((m) => m.id === input.model) ?? ATTRIBUTION_MODELS[0];

  const handleSelectPreset = (nextPreset: AttributionPresetId) => {
    const preset = REGIONAL_ATTRIBUTION_PRESETS.find((p) => p.id === nextPreset);
    if (!preset) return;
    setPresetId(nextPreset);
    setInput(buildAttributionPresetInput(nextPreset, input.model));
    if (preset.currency !== currency) {
      onCurrencyChange(preset.currency);
    }
    trackEvent('ToolCalculate', {
      tool: 'multi_channel_attribution',
      preset: nextPreset,
      model: input.model,
    });
  };

  const handleSelectModel = (nextModel: AttributionModelId) => {
    setInput((prev) => ({ ...prev, model: nextModel }));
    trackEvent('ToolCalculate', {
      tool: 'multi_channel_attribution',
      action: 'switch_model',
      model: nextModel,
    });
  };

  const updateChannel = (
    channel: 'meta' | 'tiktok',
    patch: Partial<MultiChannelAttributionInput['meta']>
  ) => {
    setInput((prev) => ({
      ...prev,
      [channel]: { ...prev[channel], ...patch },
    }));
  };

  const handleApplyOptimalSplit = () => {
    const rec = result.splitRecommendation;
    if (!rec.shouldReallocate) return;
    const metaSpendRatio =
      input.meta.spend > 0 ? rec.optimalMetaSpend / input.meta.spend : 1;
    const tiktokSpendRatio =
      input.tiktok.spend > 0 ? rec.optimalTikTokSpend / input.tiktok.spend : 1;

    // Scale reported conversions smoothly with diminishing returns elasticity (0.82)
    setInput((prev) => ({
      ...prev,
      meta: {
        ...prev.meta,
        spend: rec.optimalMetaSpend,
        reportedConversions: Math.max(
          1,
          Math.round(prev.meta.reportedConversions * Math.pow(metaSpendRatio, 0.82))
        ),
      },
      tiktok: {
        ...prev.tiktok,
        spend: rec.optimalTikTokSpend,
        reportedConversions: Math.max(
          1,
          Math.round(prev.tiktok.reportedConversions * Math.pow(tiktokSpendRatio, 0.82))
        ),
      },
    }));
    trackEvent('ToolCalculate', {
      tool: 'multi_channel_attribution',
      action: 'apply_optimal_split',
      meta_share: rec.optimalMetaSharePct,
      tiktok_share: rec.optimalTikTokSharePct,
    });
  };

  const handleReset = () => {
    setInput(buildAttributionPresetInput(presetId, 'data-driven'));
  };

  const handleCopyBrief = async () => {
    const brief = [
      'ملخص محاكي إسناد Meta & TikTok (Qeshawy Attribution Simulator):',
      `• نموذج الإسناد النشط: ${activeModelMeta.arabicLabel} (${activeModelMeta.englishLabel})`,
      `• إجمالي الصرف: ${formatCurrencyAmount(result.totalSpend, input.currency)} (Meta ${result.meta.spendSharePct}% / TikTok ${result.tiktok.spendSharePct}%)`,
      `• العائد الحقيقي المدمج (True MER): ${result.blendedMer}x (نقطة التعادل: ${result.breakEvenRoas}x)`,
      `• فجوة التضخيم بين تقارير المنصات والواقع: +${result.overReportingGapPct}% (${result.doubleCountedConversions} تحويل مزدوج)`,
      `• Meta Ads: ROAS مُسند ${result.meta.attributedRoas}x (مقابل ${result.meta.reportedRoas}x في المنصة) · حصة الائتمان ${result.meta.creditSharePct}%`,
      `• TikTok Ads: ROAS مُسند ${result.tiktok.attributedRoas}x (مقابل ${result.tiktok.reportedRoas}x في المنصة) · حصة الائتمان ${result.tiktok.creditSharePct}%`,
      `• التوزيع الأمثل المقترح: ${result.splitRecommendation.optimalMetaSharePct}% Meta / ${result.splitRecommendation.optimalTikTokSharePct}% TikTok`,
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
      'مرحباً م. أحمد القيشاوي، جرّبت محاكي إسناد Meta و TikTok في مختبر القيشاوي وهذه النتائج:',
      `• نموذج الإسناد: ${activeModelMeta.arabicLabel}`,
      `• العائد المدمج الحقيقي (MER): ${result.blendedMer}x (نقطة التعادل: ${result.breakEvenRoas}x)`,
      `• فجوة تضخيم المنصات: +${result.overReportingGapPct}%`,
      `• Meta ROAS: ${result.meta.attributedRoas}x | TikTok ROAS: ${result.tiktok.attributedRoas}x`,
      'أرغب في مراجعة هيكل التتبع وتوزيع الميزانية بين القناتين.',
    ].join('\n'),
    getStoredUtmParams()
  );

  const spendMax = Math.max(
    CHANNEL_SPEND_MAX[input.currency],
    Math.ceil((Math.max(input.meta.spend, input.tiktok.spend) * 1.4) / 1000) * 1000
  );
  const spendStep = CHANNEL_SPEND_STEP[input.currency];

  const channelChartData = [
    {
      name: 'Meta Ads',
      reportedRoas: result.meta.reportedRoas,
      attributedRoas: result.meta.attributedRoas,
    },
    {
      name: 'TikTok Ads',
      reportedRoas: result.tiktok.reportedRoas,
      attributedRoas: result.tiktok.attributedRoas,
    },
    {
      name: 'الإجمالي (MER)',
      reportedRoas: result.platformReportedBlendedRoas,
      attributedRoas: result.blendedMer,
    },
  ];

  const modelChartData = result.modelComparison.map((row) => ({
    name: row.arabicLabel,
    metaRoas: row.metaRoas,
    tiktokRoas: row.tiktokRoas,
  }));

  const gridStroke = isDark ? '#1E293B' : '#E2E8F0';
  const axisTickColor = isDark ? '#94A3B8' : '#475569';
  const tooltipBg = isDark ? '#0F172A' : '#FFFFFF';
  const tooltipBorder = isDark ? '#334155' : '#E2E8F0';
  const tooltipText = isDark ? '#F8FAFC' : '#0F172A';

  const diagnosisTone =
    result.diagnosisLevel === 'critical'
      ? 'border-rose-300/80 bg-rose-50/75 text-[#0F172A] dark:border-rose-500/40 dark:bg-rose-950/30 dark:text-slate-100'
      : result.diagnosisLevel === 'warning'
        ? 'border-amber-300/80 bg-amber-50/75 text-[#0F172A] dark:border-amber-500/40 dark:bg-amber-950/30 dark:text-slate-100'
        : 'border-[#029CE2]/35 bg-[#029CE2]/8 text-[#0F172A] dark:border-[#029CE2]/40 dark:bg-[#029CE2]/12 dark:text-slate-100';

  return (
    <div
      id="panel-attribution"
      role="tabpanel"
      aria-labelledby="tab-attribution"
      data-testid="attribution-simulator-panel"
      className="mt-8 rounded-[24px] border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-[#0F172A] p-5 sm:p-8"
    >
      {/* Top Bar: Header, Regional Presets, Currency Switcher */}
      <div className="flex flex-col gap-4 border-b border-slate-200/80 dark:border-slate-800 pb-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-[#029CE2]">
              محاكي الإسناد متعدد القنوات · Meta Ads &amp; TikTok Ads Attribution
            </p>
            <h3 className="mt-1 text-lg font-bold text-[#0F172A] dark:text-white sm:text-xl">
              اكتشف التداخل الإعلاني والعائد الحقيقي (True MER) بين Meta و TikTok
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-[#475569] dark:text-slate-400">
              قارن بين تقارير المنصات الخام و5 نماذج إسناد حقيقية لفصل التحويلات المزدوجة وإعادة توزيع الميزانية نحو القناة الأعلى ربحية.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div
              role="group"
              aria-label="عملة محاكي الإسناد"
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#111C31] p-1"
            >
              {CURRENCY_LIST.map((c) => (
                <button
                  key={c.code}
                  type="button"
                  onClick={() => onCurrencyChange(c.code)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-bold font-mono-num whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    input.currency === c.code
                      ? 'bg-[#029CE2] text-white'
                      : 'text-[#475569] dark:text-slate-300 hover:text-[#0F172A] dark:hover:text-white'
                  }`}
                >
                  {c.code}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={handleReset}
              aria-label="إعادة ضبط محاكي الإسناد"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#111C31] px-3 py-1.5 text-xs font-semibold text-[#475569] dark:text-slate-300 hover:border-[#029CE2] hover:text-[#029CE2] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>إعادة ضبط</span>
            </button>
          </div>
        </div>

        {/* Regional Scenario Presets */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-[#475569] dark:text-slate-400">
            قوالب الأسواق العربية:
          </span>
          {REGIONAL_ATTRIBUTION_PRESETS.map((preset) => {
            const active = presetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                data-testid={`attr-preset-${preset.id}`}
                onClick={() => handleSelectPreset(preset.id)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'border-[#029CE2] bg-[#029CE2] text-white'
                    : 'border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#111C31] text-[#0F172A] dark:text-slate-200 hover:border-[#029CE2]/60'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>

        {/* 5-Model Attribution Segmented Selector */}
        <div className="flex flex-col gap-2 pt-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0F172A] dark:text-slate-100">
              <GitBranch className="h-3.5 w-3.5 text-[#029CE2]" aria-hidden="true" />
              <span>نموذج الإسناد (Attribution Model):</span>
            </span>
            <span className="text-[11px] text-[#475569] dark:text-slate-400">
              {activeModelMeta.shortDesc}
            </span>
          </div>
          <div
            role="radiogroup"
            aria-label="اختيار نموذج الإسناد"
            className="grid grid-cols-2 gap-1.5 sm:flex sm:flex-wrap rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#111C31] p-1"
          >
            {ATTRIBUTION_MODELS.map((m) => {
              const selected = input.model === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  data-testid={`attr-model-${m.id}`}
                  onClick={() => handleSelectModel(m.id)}
                  className={`flex-1 last:col-span-2 sm:last:col-span-1 rounded-lg px-3 py-2 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                    selected
                      ? 'bg-[#029CE2] text-white'
                      : 'text-[#475569] dark:text-slate-300 hover:text-[#0F172A] dark:hover:text-white'
                  }`}
                >
                  <span>{m.arabicLabel}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Executive 4-KPI Summary Strip */}
      <div
        data-testid="attr-kpi-strip"
        className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4"
      >
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#111C31] p-4">
          <p className="text-[11px] font-semibold text-[#475569] dark:text-slate-400">
            العائد المدمج الحقيقي (True MER)
          </p>
          <p
            dir="ltr"
            data-testid="attr-blended-mer"
            className={`mt-1.5 font-mono-num tabular-nums text-2xl font-black text-right ${
              result.blendedMer >= result.breakEvenRoas
                ? 'text-[#029CE2]'
                : 'text-rose-600 dark:text-rose-400'
            }`}
          >
            {result.blendedMer.toFixed(2)}x
          </p>
          <p className="mt-1 text-[11px] text-[#475569] dark:text-slate-400">
            نقطة التعادل:{' '}
            <span dir="ltr" className="font-mono-num tabular-nums font-semibold">
              {result.breakEvenRoas.toFixed(2)}x
            </span>{' '}
            · تقارير المنصات:{' '}
            <span dir="ltr" className="font-mono-num tabular-nums font-semibold">
              {result.platformReportedBlendedRoas.toFixed(2)}x
            </span>
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#111C31] p-4">
          <p className="text-[11px] font-semibold text-[#475569] dark:text-slate-400">
            الإيراد الحقيقي بعد إزالة التداخل
          </p>
          <p
            dir="ltr"
            data-testid="attr-dedup-revenue"
            className="mt-1.5 font-mono-num tabular-nums text-xl sm:text-2xl font-black text-[#0F172A] dark:text-white text-right"
          >
            {formatCurrencyAmount(result.deduplicatedRevenue, input.currency)}
          </p>
          <p className="mt-1 text-[11px] text-[#475569] dark:text-slate-400">
            تحويلات صافية:{' '}
            <span dir="ltr" className="font-mono-num tabular-nums font-semibold">
              {Math.round(result.deduplicatedConversions)}
            </span>{' '}
            من أصل{' '}
            <span dir="ltr" className="font-mono-num tabular-nums font-semibold">
              {Math.round(result.platformReportedTotalConversions)}
            </span>
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#111C31] p-4">
          <p className="text-[11px] font-semibold text-[#475569] dark:text-slate-400">
            فجوة تضخيم المنصات (Overlap Gap)
          </p>
          <p
            dir="ltr"
            data-testid="attr-overlap-gap"
            className={`mt-1.5 font-mono-num tabular-nums text-2xl font-black text-right ${
              result.overReportingGapPct >= 28
                ? 'text-amber-600 dark:text-amber-400'
                : 'text-[#0F172A] dark:text-white'
            }`}
          >
            +{result.overReportingGapPct.toFixed(1)}%
          </p>
          <p className="mt-1 text-[11px] text-[#475569] dark:text-slate-400">
            تحويلات مزدوجة/مشاهدة:{' '}
            <span dir="ltr" className="font-mono-num tabular-nums font-semibold">
              {Math.round(result.doubleCountedConversions)}
            </span>
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#111C31] p-4">
          <p className="text-[11px] font-semibold text-[#475569] dark:text-slate-400">
            صافي الربح بعد تكلفة الإعلانات
          </p>
          <p
            dir="ltr"
            data-testid="attr-net-profit"
            className={`mt-1.5 font-mono-num tabular-nums text-xl sm:text-2xl font-black text-right ${
              result.totalNetProfit >= 0
                ? 'text-emerald-600 dark:text-emerald-400'
                : 'text-rose-600 dark:text-rose-400'
            }`}
          >
            {formatCurrencyAmount(result.totalNetProfit, input.currency)}
          </p>
          <p className="mt-1 text-[11px] text-[#475569] dark:text-slate-400">
            إجمالي الصرف:{' '}
            <span dir="ltr" className="font-mono-num tabular-nums font-semibold">
              {formatCurrencyAmount(result.totalSpend, input.currency)}
            </span>
          </p>
        </div>
      </div>

      {/* Main 12-Column Workbench Grid */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Right Column (Inputs — 5 cols): Meta + TikTok + Shared Overlap Controls */}
        <div className="space-y-4 lg:col-span-5">
          {/* Meta Ads Inputs */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#111C31] p-4 sm:p-5">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-200/80 dark:border-slate-800">
              <div>
                <h4 className="text-sm font-bold text-[#0F172A] dark:text-white">
                  Meta Ads (Facebook &amp; Instagram)
                </h4>
                <p className="text-[11px] text-[#475569] dark:text-slate-400">
                  حصة الصرف: <span dir="ltr" className="font-mono-num tabular-nums font-bold">{result.meta.spendSharePct}%</span> · حصة الائتمان: <span dir="ltr" className="font-mono-num tabular-nums font-bold text-[#029CE2]">{result.meta.creditSharePct}%</span>
                </p>
              </div>
              <span
                dir="ltr"
                data-testid="attr-meta-roas"
                className="font-mono-num tabular-nums text-base font-black text-[#029CE2]"
              >
                {result.meta.attributedRoas.toFixed(2)}x
              </span>
            </div>

            <div className="mt-3.5 space-y-3">
              <div>
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="meta-spend-input" className="font-semibold text-[#0F172A] dark:text-slate-200">
                    إنفاق Meta الشهري
                  </label>
                  <span dir="ltr" className="font-mono-num tabular-nums font-bold text-[#0F172A] dark:text-white">
                    {formatCurrencyAmount(input.meta.spend, input.currency)}
                  </span>
                </div>
                <input
                  id="meta-spend-input"
                  type="range"
                  min={0}
                  max={spendMax}
                  step={spendStep}
                  value={input.meta.spend}
                  onChange={(e) => updateChannel('meta', { spend: Number(e.target.value) })}
                  className="mt-1.5 w-full accent-[#029CE2] cursor-pointer"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="meta-conversions-input"
                    className="block text-[11px] font-semibold text-[#475569] dark:text-slate-300"
                  >
                    تحويلات المنصة (Reported)
                  </label>
                  <input
                    id="meta-conversions-input"
                    type="number"
                    min={0}
                    max={100000}
                    dir="ltr"
                    value={input.meta.reportedConversions}
                    onChange={(e) =>
                      updateChannel('meta', {
                        reportedConversions: Math.max(0, Number(e.target.value) || 0),
                      })
                    }
                    className="mt-1 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0F172A] px-3 py-1.5 text-xs font-mono-num tabular-nums text-[#0F172A] dark:text-white focus:border-[#029CE2] focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="meta-window-select"
                    className="block text-[11px] font-semibold text-[#475569] dark:text-slate-300"
                  >
                    نافذة الإحالة (Window)
                  </label>
                  <select
                    id="meta-window-select"
                    value={input.meta.window}
                    onChange={(e) =>
                      updateChannel('meta', {
                        window: e.target.value as AttributionWindowId,
                      })
                    }
                    className="mt-1 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0F172A] px-2.5 py-1.5 text-xs text-[#0F172A] dark:text-white focus:border-[#029CE2] focus:outline-none"
                  >
                    {ATTRIBUTION_WINDOW_LIST.map((w) => (
                      <option key={w.id} value={w.id}>
                        {w.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <div>
                  <div className="flex items-center justify-between text-[11px]">
                    <label htmlFor="meta-vt-slider" className="text-[#475569] dark:text-slate-400">
                      نسبة View-Through
                    </label>
                    <span dir="ltr" className="font-mono-num tabular-nums font-semibold text-[#0F172A] dark:text-slate-200">
                      {input.meta.viewThroughSharePct}%
                    </span>
                  </div>
                  <input
                    id="meta-vt-slider"
                    type="range"
                    min={0}
                    max={65}
                    step={1}
                    value={input.meta.viewThroughSharePct}
                    onChange={(e) =>
                      updateChannel('meta', { viewThroughSharePct: Number(e.target.value) })
                    }
                    className="mt-1 w-full accent-[#029CE2] cursor-pointer"
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between text-[11px]">
                    <label htmlFor="meta-discovery-slider" className="text-[#475569] dark:text-slate-400">
                      وزن الاكتشاف (TOFU)
                    </label>
                    <span dir="ltr" className="font-mono-num tabular-nums font-semibold text-[#0F172A] dark:text-slate-200">
                      {input.meta.discoveryRolePct}%
                    </span>
                  </div>
                  <input
                    id="meta-discovery-slider"
                    type="range"
                    min={10}
                    max={90}
                    step={2}
                    value={input.meta.discoveryRolePct}
                    onChange={(e) =>
                      updateChannel('meta', { discoveryRolePct: Number(e.target.value) })
                    }
                    className="mt-1 w-full accent-[#029CE2] cursor-pointer"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* TikTok Ads Inputs */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#111C31] p-4 sm:p-5">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-200/80 dark:border-slate-800">
              <div>
                <h4 className="text-sm font-bold text-[#0F172A] dark:text-white">
                  TikTok Ads (Short-Form Discovery)
                </h4>
                <p className="text-[11px] text-[#475569] dark:text-slate-400">
                  حصة الصرف: <span dir="ltr" className="font-mono-num tabular-nums font-bold">{result.tiktok.spendSharePct}%</span> · حصة الائتمان: <span dir="ltr" className="font-mono-num tabular-nums font-bold text-[#029CE2]">{result.tiktok.creditSharePct}%</span>
                </p>
              </div>
              <span
                dir="ltr"
                data-testid="attr-tiktok-roas"
                className="font-mono-num tabular-nums text-base font-black text-[#0F172A] dark:text-[#38BDF8]"
              >
                {result.tiktok.attributedRoas.toFixed(2)}x
              </span>
            </div>

            <div className="mt-3.5 space-y-3">
              <div>
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="tiktok-spend-input" className="font-semibold text-[#0F172A] dark:text-slate-200">
                    إنفاق TikTok الشهري
                  </label>
                  <span dir="ltr" className="font-mono-num tabular-nums font-bold text-[#0F172A] dark:text-white">
                    {formatCurrencyAmount(input.tiktok.spend, input.currency)}
                  </span>
                </div>
                <input
                  id="tiktok-spend-input"
                  type="range"
                  min={0}
                  max={spendMax}
                  step={spendStep}
                  value={input.tiktok.spend}
                  onChange={(e) => updateChannel('tiktok', { spend: Number(e.target.value) })}
                  className="mt-1.5 w-full accent-[#029CE2] cursor-pointer"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="tiktok-conversions-input"
                    className="block text-[11px] font-semibold text-[#475569] dark:text-slate-300"
                  >
                    تحويلات المنصة (Reported)
                  </label>
                  <input
                    id="tiktok-conversions-input"
                    type="number"
                    min={0}
                    max={100000}
                    dir="ltr"
                    value={input.tiktok.reportedConversions}
                    onChange={(e) =>
                      updateChannel('tiktok', {
                        reportedConversions: Math.max(0, Number(e.target.value) || 0),
                      })
                    }
                    className="mt-1 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0F172A] px-3 py-1.5 text-xs font-mono-num tabular-nums text-[#0F172A] dark:text-white focus:border-[#029CE2] focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="tiktok-window-select"
                    className="block text-[11px] font-semibold text-[#475569] dark:text-slate-300"
                  >
                    نافذة الإحالة (Window)
                  </label>
                  <select
                    id="tiktok-window-select"
                    value={input.tiktok.window}
                    onChange={(e) =>
                      updateChannel('tiktok', {
                        window: e.target.value as AttributionWindowId,
                      })
                    }
                    className="mt-1 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0F172A] px-2.5 py-1.5 text-xs text-[#0F172A] dark:text-white focus:border-[#029CE2] focus:outline-none"
                  >
                    {ATTRIBUTION_WINDOW_LIST.map((w) => (
                      <option key={w.id} value={w.id}>
                        {w.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <div>
                  <div className="flex items-center justify-between text-[11px]">
                    <label htmlFor="tiktok-vt-slider" className="text-[#475569] dark:text-slate-400">
                      نسبة View-Through
                    </label>
                    <span dir="ltr" className="font-mono-num tabular-nums font-semibold text-[#0F172A] dark:text-slate-200">
                      {input.tiktok.viewThroughSharePct}%
                    </span>
                  </div>
                  <input
                    id="tiktok-vt-slider"
                    type="range"
                    min={0}
                    max={65}
                    step={1}
                    value={input.tiktok.viewThroughSharePct}
                    onChange={(e) =>
                      updateChannel('tiktok', { viewThroughSharePct: Number(e.target.value) })
                    }
                    className="mt-1 w-full accent-[#029CE2] cursor-pointer"
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between text-[11px]">
                    <label htmlFor="tiktok-discovery-slider" className="text-[#475569] dark:text-slate-400">
                      وزن الاكتشاف (TOFU)
                    </label>
                    <span dir="ltr" className="font-mono-num tabular-nums font-semibold text-[#0F172A] dark:text-slate-200">
                      {input.tiktok.discoveryRolePct}%
                    </span>
                  </div>
                  <input
                    id="tiktok-discovery-slider"
                    type="range"
                    min={10}
                    max={90}
                    step={2}
                    value={input.tiktok.discoveryRolePct}
                    onChange={(e) =>
                      updateChannel('tiktok', { discoveryRolePct: Number(e.target.value) })
                    }
                    className="mt-1 w-full accent-[#029CE2] cursor-pointer"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Shared Economics & Cross-Channel Overlap Control */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#111C31] p-4 sm:p-5">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#0F172A] dark:text-white">
              <SlidersHorizontal className="h-3.5 w-3.5 text-[#029CE2]" aria-hidden="true" />
              <span>اقتصاديات المتجر وتداخل الجمهور المشترك</span>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="attr-aov-input"
                  className="block text-[11px] font-semibold text-[#475569] dark:text-slate-300"
                >
                  متوسط قيمة الطلب (AOV)
                </label>
                <input
                  id="attr-aov-input"
                  type="number"
                  min={1}
                  dir="ltr"
                  value={input.aov}
                  onChange={(e) =>
                    setInput((prev) => ({
                      ...prev,
                      aov: Math.max(1, Number(e.target.value) || 1),
                    }))
                  }
                  className="mt-1 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0F172A] px-3 py-1.5 text-xs font-mono-num tabular-nums text-[#0F172A] dark:text-white focus:border-[#029CE2] focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="attr-margin-input"
                  className="block text-[11px] font-semibold text-[#475569] dark:text-slate-300"
                >
                  هامش الربح الإجمالي (%)
                </label>
                <input
                  id="attr-margin-input"
                  type="number"
                  min={10}
                  max={95}
                  dir="ltr"
                  value={input.grossMarginPct}
                  onChange={(e) =>
                    setInput((prev) => ({
                      ...prev,
                      grossMarginPct: Math.min(95, Math.max(10, Number(e.target.value) || 10)),
                    }))
                  }
                  className="mt-1 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0F172A] px-3 py-1.5 text-xs font-mono-num tabular-nums text-[#0F172A] dark:text-white focus:border-[#029CE2] focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-3.5">
              <div className="flex items-center justify-between text-xs">
                <label
                  htmlFor="attr-overlap-slider"
                  className="font-semibold text-[#0F172A] dark:text-slate-200"
                >
                  نسبة تداخل الجمهور بين Meta و TikTok
                </label>
                <span
                  dir="ltr"
                  className="font-mono-num tabular-nums font-bold text-[#029CE2]"
                >
                  {input.overlapRatePct}%
                </span>
              </div>
              <input
                id="attr-overlap-slider"
                type="range"
                min={0}
                max={65}
                step={1}
                value={input.overlapRatePct}
                onChange={(e) =>
                  setInput((prev) => ({
                    ...prev,
                    overlapRatePct: Number(e.target.value),
                  }))
                }
                className="mt-1.5 w-full accent-[#029CE2] cursor-pointer"
              />
              <p className="mt-1 text-[11px] text-[#475569] dark:text-slate-400">
                نسبة المشترين الذين شاهدوا إعلانك على المنصتين وسجّلهم كل من Meta و TikTok كتحويل مستقل.
              </p>
            </div>
          </div>
        </div>

        {/* Left Column (Analytics, Charts, Model Table & Budget Split — 7 cols) */}
        <div className="space-y-5 lg:col-span-7">
          {/* Interactive Chart Card */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#111C31] p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h4 className="text-sm font-bold text-[#0F172A] dark:text-white">
                  {chartView === 'channels'
                    ? 'ROAS تقارير المنصات مقابل الإسناد الحقيقي'
                    : 'تغيّر عائد Meta و TikTok عبر نماذج الإسناد الخمسة'}
                </h4>
                <p className="text-[11px] text-[#475569] dark:text-slate-400">
                  الخط المتقطع يمثل نقطة التعادل ({result.breakEvenRoas.toFixed(2)}x) بناءً على هامش الربح {input.grossMarginPct}%
                </p>
              </div>
              <div
                role="group"
                aria-label="عرض الرسم البياني"
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F172A] p-1"
              >
                <button
                  type="button"
                  data-testid="attr-chart-channels"
                  onClick={() => setChartView('channels')}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    chartView === 'channels'
                      ? 'bg-[#029CE2] text-white'
                      : 'text-[#475569] dark:text-slate-300 hover:text-[#0F172A] dark:hover:text-white'
                  }`}
                >
                  مقارنة القنوات
                </button>
                <button
                  type="button"
                  data-testid="attr-chart-models"
                  onClick={() => setChartView('models')}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    chartView === 'models'
                      ? 'bg-[#029CE2] text-white'
                      : 'text-[#475569] dark:text-slate-300 hover:text-[#0F172A] dark:hover:text-white'
                  }`}
                >
                  مقارنة النماذج
                </button>
              </div>
            </div>

            <div className="mt-4 h-[250px] w-full" dir="ltr">
              <ResponsiveContainer width="100%" height="100%">
                {chartView === 'channels' ? (
                  <BarChart
                    data={channelChartData}
                    margin={{ top: 12, right: 14, left: 0, bottom: 4 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                    <XAxis
                      dataKey="name"
                      tick={{ fill: axisTickColor, fontSize: 11, fontWeight: 600 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fill: axisTickColor, fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={(v) => `${v}x`}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: tooltipBg,
                        borderColor: tooltipBorder,
                        borderRadius: '12px',
                        fontSize: '12px',
                        color: tooltipText,
                      }}
                      formatter={(val, name) => [
                        `${Number(val ?? 0).toFixed(2)}x`,
                        String(name) === 'reportedRoas'
                          ? 'ROAS تقارير المنصة'
                          : `ROAS (${activeModelMeta.arabicLabel})`,
                      ]}
                    />
                    <Legend
                      wrapperStyle={{ fontSize: '11px', paddingTop: '6px' }}
                      formatter={(value) =>
                        value === 'reportedRoas'
                          ? 'تقارير المنصة (خام)'
                          : `إسناد (${activeModelMeta.arabicLabel})`
                      }
                    />
                    <ReferenceLine
                      y={result.breakEvenRoas}
                      stroke="#F59E0B"
                      strokeDasharray="4 4"
                      strokeWidth={1.8}
                    />
                    <Bar
                      dataKey="reportedRoas"
                      fill={isDark ? '#475569' : '#94A3B8'}
                      radius={[6, 6, 0, 0]}
                      maxBarSize={42}
                    />
                    <Bar
                      dataKey="attributedRoas"
                      fill="#029CE2"
                      radius={[6, 6, 0, 0]}
                      maxBarSize={42}
                    />
                  </BarChart>
                ) : (
                  <BarChart
                    data={modelChartData}
                    margin={{ top: 12, right: 14, left: 0, bottom: 4 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                    <XAxis
                      dataKey="name"
                      tick={{ fill: axisTickColor, fontSize: 10.5, fontWeight: 600 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fill: axisTickColor, fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={(v) => `${v}x`}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: tooltipBg,
                        borderColor: tooltipBorder,
                        borderRadius: '12px',
                        fontSize: '12px',
                        color: tooltipText,
                      }}
                      formatter={(val, name) => [
                        `${Number(val ?? 0).toFixed(2)}x`,
                        String(name) === 'metaRoas' ? 'Meta Ads ROAS' : 'TikTok Ads ROAS',
                      ]}
                    />
                    <Legend
                      wrapperStyle={{ fontSize: '11px', paddingTop: '6px' }}
                      formatter={(value) =>
                        value === 'metaRoas' ? 'Meta Ads' : 'TikTok Ads'
                      }
                    />
                    <ReferenceLine
                      y={result.breakEvenRoas}
                      stroke="#F59E0B"
                      strokeDasharray="4 4"
                      strokeWidth={1.8}
                    />
                    <Bar
                      dataKey="metaRoas"
                      fill="#029CE2"
                      radius={[6, 6, 0, 0]}
                      maxBarSize={32}
                    />
                    <Bar
                      dataKey="tiktokRoas"
                      fill={isDark ? '#E2E8F0' : '#0F172A'}
                      radius={[6, 6, 0, 0]}
                      maxBarSize={32}
                    />
                  </BarChart>
                )}
              </ResponsiveContainer>
            </div>
          </div>

          {/* 5-Model Comparison Matrix (Clickable Rows) */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] overflow-hidden">
            <div className="flex items-center justify-between gap-2 border-b border-slate-200/80 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#111C31] px-4 py-3">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#0F172A] dark:text-white">
                <Layers className="h-3.5 w-3.5 text-[#029CE2]" aria-hidden="true" />
                <span>مصفوفة مقارنة نماذج الإسناد (اضغط على أي صف للتبديل)</span>
              </div>
              <span className="text-[11px] text-[#475569] dark:text-slate-400">
                Meta مقابل TikTok
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[520px] text-right text-xs">
                <thead>
                  <tr className="border-b border-slate-200/80 dark:border-slate-800 text-[11px] text-[#475569] dark:text-slate-400">
                    <th className="px-4 py-2.5 font-semibold">النموذج</th>
                    <th className="px-3 py-2.5 font-semibold">Meta ROAS</th>
                    <th className="px-3 py-2.5 font-semibold">TikTok ROAS</th>
                    <th className="px-3 py-2.5 font-semibold">حصة الائتمان</th>
                    <th className="px-4 py-2.5 font-semibold">إيراد TikTok المُسند</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {result.modelComparison.map((row) => {
                    const isActive = row.model === input.model;
                    return (
                      <tr
                        key={row.model}
                        onClick={() => handleSelectModel(row.model)}
                        className={`cursor-pointer transition-colors ${
                          isActive
                            ? 'bg-[#029CE2]/10 dark:bg-[#029CE2]/15'
                            : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                        }`}
                      >
                        <td className="px-4 py-2.5 font-semibold text-[#0F172A] dark:text-white whitespace-nowrap">
                          <span>{row.arabicLabel}</span>
                          <span className="mr-1.5 text-[10px] font-normal text-[#64748B] dark:text-slate-400">
                            {row.englishLabel}
                          </span>
                        </td>
                        <td
                          dir="ltr"
                          className="px-3 py-2.5 font-mono-num tabular-nums font-bold text-[#029CE2] text-right"
                        >
                          {row.metaRoas.toFixed(2)}x
                        </td>
                        <td
                          dir="ltr"
                          className="px-3 py-2.5 font-mono-num tabular-nums font-bold text-[#0F172A] dark:text-[#38BDF8] text-right"
                        >
                          {row.tiktokRoas.toFixed(2)}x
                        </td>
                        <td
                          dir="ltr"
                          className="px-3 py-2.5 font-mono-num tabular-nums text-[11px] text-[#475569] dark:text-slate-300 text-right"
                        >
                          {Math.round(row.metaCreditSharePct)}% / {Math.round(row.tiktokCreditSharePct)}%
                        </td>
                        <td
                          dir="ltr"
                          className="px-4 py-2.5 font-mono-num tabular-nums font-semibold text-[#0F172A] dark:text-slate-200 text-right"
                        >
                          {formatCurrencyAmount(row.tiktokRevenue, input.currency)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Optimal Budget Split Reallocator */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#111C31] p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#029CE2]">
                  <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>توصية إعادة توزيع الميزانية (Meta ↔ TikTok)</span>
                </p>
                <p className="mt-1 text-xs text-[#475569] dark:text-slate-300">
                  التوزيع الحالي:{' '}
                  <strong dir="ltr" className="font-mono-num tabular-nums text-[#0F172A] dark:text-white">
                    {result.splitRecommendation.currentMetaSharePct}% Meta / {100 - result.splitRecommendation.currentMetaSharePct}% TikTok
                  </strong>
                  {' · '}المقترح:{' '}
                  <strong dir="ltr" className="font-mono-num tabular-nums text-[#029CE2]">
                    {result.splitRecommendation.optimalMetaSharePct}% Meta / {result.splitRecommendation.optimalTikTokSharePct}% TikTok
                  </strong>
                </p>
              </div>
              <button
                type="button"
                data-testid="attr-apply-optimal"
                disabled={!result.splitRecommendation.shouldReallocate}
                onClick={handleApplyOptimalSplit}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#029CE2] px-4 py-2 text-xs font-bold text-white hover:bg-[#0284C7] disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>
                  {result.splitRecommendation.shouldReallocate
                    ? 'تطبيق التوزيع الأمثل'
                    : 'التوزيع الحالي مثالي'}
                </span>
              </button>
            </div>

            {result.splitRecommendation.shouldReallocate && (
              <div className="mt-3 grid grid-cols-3 gap-2 border-t border-slate-200/80 dark:border-slate-800 pt-3 text-xs">
                <div>
                  <span className="block text-[10.5px] text-[#64748B] dark:text-slate-400">
                    إنفاق Meta المقترح
                  </span>
                  <span dir="ltr" className="font-mono-num tabular-nums font-bold text-[#0F172A] dark:text-white">
                    {formatCurrencyAmount(result.splitRecommendation.optimalMetaSpend, input.currency)}
                  </span>
                </div>
                <div>
                  <span className="block text-[10.5px] text-[#64748B] dark:text-slate-400">
                    إنفاق TikTok المقترح
                  </span>
                  <span dir="ltr" className="font-mono-num tabular-nums font-bold text-[#0F172A] dark:text-white">
                    {formatCurrencyAmount(result.splitRecommendation.optimalTikTokSpend, input.currency)}
                  </span>
                </div>
                <div>
                  <span className="block text-[10.5px] text-[#64748B] dark:text-slate-400">
                    زيادة متوقعة بالربح
                  </span>
                  <span dir="ltr" className="font-mono-num tabular-nums font-bold text-emerald-600 dark:text-emerald-400">
                    +{formatCurrencyAmount(result.splitRecommendation.profitLift, input.currency)}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Executive Diagnosis + Actions */}
          <div className={`rounded-2xl border p-4 sm:p-5 ${diagnosisTone}`}>
            <div className="flex items-start gap-2.5">
              {result.diagnosisLevel === 'healthy' ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#029CE2]" aria-hidden="true" />
              ) : (
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" aria-hidden="true" />
              )}
              <div className="min-w-0 flex-1">
                <p className="text-xs sm:text-sm font-bold">{result.diagnosisTitle}</p>
                <p className="mt-1 text-xs leading-relaxed opacity-90">
                  {result.diagnosisDetail}
                </p>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCopyBrief}
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0F172A] px-3.5 py-2 text-xs font-semibold text-[#0F172A] dark:text-white hover:border-[#029CE2] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {copiedBrief ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#029CE2]" aria-hidden="true" />
                    <span>تم نسخ ملخص الإسناد</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>نسخ تقرير الإسناد</span>
                  </>
                )}
              </button>

              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0F172A] px-3.5 py-2 text-xs font-semibold text-[#0F172A] dark:text-white hover:border-[#029CE2] hover:text-[#029CE2] transition-colors whitespace-nowrap shrink-0"
              >
                <MessageCircle className="h-3.5 w-3.5 text-[#029CE2]" aria-hidden="true" />
                <span>راجع الأرقام عبر واتساب</span>
              </a>

              <button
                type="button"
                onClick={() => onOpenCheckout('advanced-cohort')}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#0F172A] dark:bg-[#029CE2] px-4 py-2 text-xs font-bold text-white hover:bg-slate-800 dark:hover:bg-[#0284C7] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>تعلّم هندسة Attribution عملياً</span>
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
