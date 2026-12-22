import React, { useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowLeftRight,
  ArrowUpRight,
  Check,
  Copy,
  CopyPlus,
  Download,
  FileText,
  Import,
  Loader2,
  RotateCcw,
  SlidersHorizontal,
  TrendingUp,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from 'recharts';
import {
  CURRENCY_LIST,
  CurrencyCode,
  formatCurrencyAmount,
} from '../lib/pricing';
import {
  BUSINESS_MODEL_PRESETS,
  BudgetScenarioSlot,
  BusinessModelId,
  ComparisonSlotKey,
  GrowthCalculatorInput,
  buildBusinessModelInput,
  buildScenarioComparisonCsv,
  compareBudgetScenarios,
  formatScenarioComparisonSummary,
  triggerBrowserDownload,
} from '../lib/growthLabTools';
import { exportScenarioComparisonPdf } from '../lib/scenarioComparisonPdf';
import { trackEvent } from '../lib/tracking';
import type { SiteTheme } from '../lib/themeMode';

const COMPARE_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

const SPEND_SLIDER_MAX: Record<CurrencyCode, number> = {
  EGP: 250000,
  SAR: 100000,
  AED: 100000,
  USD: 25000,
};

const SPEND_SLIDER_STEP: Record<CurrencyCode, number> = {
  EGP: 2500,
  SAR: 1000,
  AED: 1000,
  USD: 250,
};

function formatCompactTick(value: number): string {
  const abs = Math.abs(value);
  const sign = value < 0 ? '-' : '';
  if (abs >= 1_000_000) return `${sign}${(abs / 1_000_000).toFixed(1)}M`;
  if (abs >= 1_000) return `${sign}${Math.round(abs / 1_000)}k`;
  return `${sign}${Math.round(abs)}`;
}

function formatSignedCurrency(amount: number, currency: CurrencyCode): string {
  if (Math.abs(amount) < 0.5) return formatCurrencyAmount(0, currency);
  const prefix = amount > 0 ? '+' : '-';
  return `${prefix}${formatCurrencyAmount(Math.abs(amount), currency)}`;
}

function formatSignedPercent(pct: number | null): string {
  if (pct === null || !Number.isFinite(pct)) return '';
  const rounded = Math.round(pct);
  if (rounded === 0) return '0%';
  return `${rounded > 0 ? '+' : ''}${rounded}%`;
}

interface ScenarioComparisonPanelProps {
  siteTheme?: SiteTheme;
  scenarioA: BudgetScenarioSlot;
  scenarioB: BudgetScenarioSlot;
  slotASavedManually: boolean;
  slotBSavedManually: boolean;
  leadName?: string;
  onUpdateSlot: (
    slot: ComparisonSlotKey,
    nextInput: GrowthCalculatorInput,
    nextName?: string
  ) => void;
  onRenameSlot: (slot: ComparisonSlotKey, nextName: string) => void;
  onImportCurrentToSlot: (slot: ComparisonSlotKey) => void;
  onLoadSlotToSingle: (slot: ComparisonSlotKey) => void;
  onCloneAToB: (scaled?: boolean) => void;
  onSwapSlots: () => void;
  onResetComparison: () => void;
}

export function ScenarioComparisonPanel({
  siteTheme = 'light',
  scenarioA,
  scenarioB,
  slotASavedManually,
  slotBSavedManually,
  leadName,
  onUpdateSlot,
  onRenameSlot,
  onImportCurrentToSlot,
  onLoadSlotToSingle,
  onCloneAToB,
  onSwapSlots,
  onResetComparison,
}: ScenarioComparisonPanelProps) {
  const isDark = siteTheme === 'dark';
  const prefersReducedMotion = useReducedMotion();
  const [showAdvancedFields, setShowAdvancedFields] = useState<boolean>(
    (scenarioA.input.fulfillmentFeePerOrder ?? 0) > 0 ||
      (scenarioB.input.fulfillmentFeePerOrder ?? 0) > 0 ||
      (scenarioA.input.repeatPurchases ?? 1) > 1 ||
      (scenarioB.input.repeatPurchases ?? 1) > 1
  );
  const [copiedComparison, setCopiedComparison] = useState<boolean>(false);
  const [exportingPdf, setExportingPdf] = useState<boolean>(false);
  const [pdfNotice, setPdfNotice] = useState<string>('');

  const analysis = useMemo(
    () => compareBudgetScenarios(scenarioA, scenarioB),
    [scenarioA, scenarioB]
  );

  const handleSlotNumericField = (
    scenario: BudgetScenarioSlot,
    field:
      | 'adSpend'
      | 'orders'
      | 'aov'
      | 'grossMarginPct'
      | 'fulfillmentFeePerOrder'
      | 'repeatPurchases',
    raw: string
  ) => {
    const parsed = Number(raw);
    const safeVal = Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
    const clamped =
      field === 'grossMarginPct'
        ? Math.min(95, safeVal)
        : field === 'repeatPurchases'
          ? Math.min(12, Math.max(1, safeVal))
          : safeVal;
    onUpdateSlot(scenario.slot, {
      ...scenario.input,
      [field]: clamped,
    });
  };

  const handleApplyBenchmarkToSlot = (
    scenario: BudgetScenarioSlot,
    modelId: BusinessModelId
  ) => {
    const preset = BUSINESS_MODEL_PRESETS.find((m) => m.id === modelId);
    if (!preset) return;
    const nextInput = buildBusinessModelInput(modelId, scenario.input.currency);
    if (modelId === 'saas') {
      setShowAdvancedFields(true);
    }
    onUpdateSlot(
      scenario.slot,
      nextInput,
      `ميزانية ${scenario.slot} — ${preset.arabicLabel}`
    );
  };

  const handleCopyComparison = async () => {
    const text = formatScenarioComparisonSummary(scenarioA, scenarioB, analysis);
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      }
    } catch {
      // Clipboard may be restricted inside sandboxed iframe
    }
    setCopiedComparison(true);
    window.setTimeout(() => setCopiedComparison(false), 2000);
  };

  const handleExportComparisonCsv = () => {
    const csv = buildScenarioComparisonCsv(
      scenarioA,
      scenarioB,
      analysis,
      leadName
    );
    triggerBrowserDownload(
      `Qeshawy-Budget-Comparison-${analysis.displayCurrency}.csv`,
      csv,
      'text/csv;charset=utf-8'
    );
  };

  const handleExportComparisonPdf = async () => {
    if (exportingPdf) return;
    setExportingPdf(true);
    setPdfNotice('');
    try {
      const summary = await exportScenarioComparisonPdf(
        scenarioA,
        scenarioB,
        analysis,
        {
          preparedFor: leadName,
          includeRecommendations: true,
        }
      );
      trackEvent('ToolCalculate', {
        action: 'export_comparison_pdf',
        currency: analysis.displayCurrency,
        winner: analysis.winner,
      });
      setPdfNotice(`تم إنشاء وتنزيل تقرير مقارنة ROAS بصيغة PDF (${summary.filename}).`);
      window.setTimeout(() => {
        setPdfNotice((current) =>
          current.includes(summary.filename) ? '' : current
        );
      }, 4500);
    } finally {
      setExportingPdf(false);
    }
  };

  const slots: BudgetScenarioSlot[] = [scenarioA, scenarioB];

  return (
    <motion.div
      data-testid="scenario-comparison-panel"
      initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: prefersReducedMotion ? 0 : 0.3, ease: COMPARE_EASE }}
      className="mt-6 space-y-6"
    >
      {/* Comparison Toolbar */}
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-[#F8FAFC] p-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#475569]">
            <span className="font-bold text-[#0F172A]">
              وضع مقارنة الميزانيات جنباً إلى جنب (A مقابل B)
            </span>
            <span className="hidden sm:inline" aria-hidden="true">·</span>
            <span>يُحفظ تلقائياً في متصفحك</span>
            {analysis.mixedCurrency && (
              <>
                <span className="hidden sm:inline" aria-hidden="true">·</span>
                <span className="font-semibold text-[#0284C7]">
                  توحيد الفروقات بعملة {analysis.displayCurrency}
                </span>
              </>
            )}
          </div>
          <p className="mt-1 text-xs text-[#475569]">
            عدّل أي رقم في الميزانية A أو B مباشرة أو استورد إعدادات الحاسبة لمقارنة
            العائد وصافي الربح وتكلفة الاستحواذ فوراً.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            data-testid="compare-advanced-toggle"
            aria-pressed={showAdvancedFields}
            onClick={() => setShowAdvancedFields((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              showAdvancedFields
                ? 'border-[#0F172A] bg-[#0F172A] text-white'
                : 'border-slate-200 bg-white text-[#475569] hover:border-slate-300 hover:text-[#0F172A]'
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            <span>حقول الشحن و LTV</span>
          </button>

          <button
            type="button"
            data-testid="compare-swap-btn"
            onClick={onSwapSlots}
            className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#0F172A] transition-colors hover:border-slate-300 cursor-pointer"
          >
            <ArrowLeftRight className="h-3.5 w-3.5 text-[#0284C7]" aria-hidden="true" />
            <span>
              تبديل <span dir="ltr" className="font-mono-num">A ⇄ B</span>
            </span>
          </button>

          <button
            type="button"
            data-testid="compare-copy-btn"
            onClick={handleCopyComparison}
            className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#475569] transition-colors hover:border-slate-300 hover:text-[#0F172A] cursor-pointer"
          >
            {copiedComparison ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#059669]" aria-hidden="true" />
                <span className="text-[#059669]">تم نسخ المقارنة</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>نسخ المقارنة</span>
              </>
            )}
          </button>

          <button
            type="button"
            data-testid="compare-pdf-btn"
            disabled={exportingPdf}
            onClick={handleExportComparisonPdf}
            className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg bg-[#10B981] px-3.5 py-1.5 text-xs font-bold text-[#0F172A] shadow-xs transition-colors hover:bg-[#059669] hover:text-white disabled:opacity-60 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10B981]"
          >
            {exportingPdf ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <FileText className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>{exportingPdf ? 'جارٍ تجهيز PDF...' : 'تصدير تقرير PDF'}</span>
          </button>

          <button
            type="button"
            data-testid="compare-csv-btn"
            onClick={handleExportComparisonCsv}
            className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#475569] transition-colors hover:border-slate-300 hover:text-[#0F172A] cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>تصدير CSV</span>
          </button>

          <button
            type="button"
            data-testid="compare-reset-btn"
            onClick={onResetComparison}
            className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#475569] transition-colors hover:border-slate-300 hover:text-[#0F172A] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>إعادة تهيئة</span>
          </button>
        </div>
      </div>

      {pdfNotice && (
        <div
          role="status"
          aria-live="polite"
          data-testid="compare-pdf-notice"
          className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-2.5 text-xs font-semibold text-[#0F172A]"
        >
          <Check className="h-4 w-4 shrink-0 text-[#059669]" aria-hidden="true" />
          <span>{pdfNotice}</span>
        </div>
      )}

      {/* Executive Verdict & Delta Strip */}
      <div
        data-testid="comparison-verdict-banner"
        className="rounded-2xl border border-slate-800 bg-[#0F172A] p-5 text-white"
      >
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-300">
              <TrendingUp className="h-4 w-4 text-[#10B981]" aria-hidden="true" />
              <span className="font-semibold text-[#34D399]">
                الخلاصة التنفيذية للمقارنة
              </span>
              <span className="hidden sm:inline" aria-hidden="true">·</span>
              <span>
                {analysis.winner === 'tie'
                  ? 'أداء متعادل'
                  : `الفائز بالربحية: السيناريو ${analysis.winner}`}
              </span>
            </div>
            <h3
              data-testid="comparison-verdict-title"
              className="mt-1.5 text-base font-bold tracking-tight text-white sm:text-lg"
            >
              {analysis.verdictTitle}
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-300">
              {analysis.verdictSummary}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:min-w-[440px]">
            <div className="rounded-xl border border-slate-800 bg-slate-900/80 px-3 py-2.5">
              <p className="text-[11px] text-slate-400">فرق الميزانية</p>
              <p
                dir="ltr"
                data-testid="delta-adspend"
                className="font-mono-num mt-1 text-sm font-bold text-white text-right"
              >
                {formatSignedCurrency(analysis.adSpendDelta, analysis.displayCurrency)}
              </p>
              <p dir="ltr" className="font-mono-num text-[11px] text-slate-400 text-right">
                {formatSignedPercent(analysis.adSpendDeltaPct) || '—'}
              </p>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900/80 px-3 py-2.5">
              <p className="text-[11px] text-slate-400">فرق ROAS</p>
              <p
                dir="ltr"
                data-testid="delta-roas"
                className={`font-mono-num mt-1 text-sm font-bold text-right ${
                  analysis.roasDelta > 0.01
                    ? 'text-[#34D399]'
                    : analysis.roasDelta < -0.01
                      ? 'text-amber-400'
                      : 'text-slate-200'
                }`}
              >
                {analysis.roasDelta > 0 ? '+' : ''}
                {analysis.roasDelta.toFixed(2)}x
              </p>
              <p className="text-[11px] text-slate-400 text-right">
                {analysis.betterRoasSlot === 'tie'
                  ? 'متعادل'
                  : `أفضل: ${analysis.betterRoasSlot}`}
              </p>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900/80 px-3 py-2.5">
              <p className="text-[11px] text-slate-400">فرق CAC</p>
              <p
                dir="ltr"
                data-testid="delta-cac"
                className={`font-mono-num mt-1 text-sm font-bold text-right ${
                  analysis.cacDelta < -0.01
                    ? 'text-[#34D399]'
                    : analysis.cacDelta > 0.01
                      ? 'text-amber-400'
                      : 'text-slate-200'
                }`}
              >
                {formatSignedCurrency(analysis.cacDelta, analysis.displayCurrency)}
              </p>
              <p dir="ltr" className="font-mono-num text-[11px] text-slate-400 text-right">
                {formatSignedPercent(analysis.cacDeltaPct) || '—'}
              </p>
            </div>

            <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/35 px-3 py-2.5">
              <p className="text-[11px] text-emerald-200">فرق صافي الربح</p>
              <p
                dir="ltr"
                data-testid="delta-netprofit"
                className={`font-mono-num mt-1 text-sm font-bold text-right ${
                  analysis.netProfitDelta >= 0 ? 'text-[#34D399]' : 'text-amber-400'
                }`}
              >
                {formatSignedCurrency(
                  analysis.netProfitDelta,
                  analysis.displayCurrency
                )}
              </p>
              <p dir="ltr" className="font-mono-num text-[11px] text-emerald-200/80 text-right">
                {formatSignedPercent(analysis.netProfitDeltaPct) || '—'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Side-by-Side Editable Budget Scenario Cards (A vs B) */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {slots.map((scenario) => {
          const isA = scenario.slot === 'A';
          const isWinner = analysis.winner === scenario.slot;
          const isSavedFlag = isA ? slotASavedManually : slotBSavedManually;
          const spendMax = Math.max(
            SPEND_SLIDER_MAX[scenario.input.currency],
            Math.ceil((scenario.input.adSpend * 1.4) / 1000) * 1000
          );

          return (
            <div
              key={scenario.slot}
              data-testid={`scenario-card-${scenario.slot}`}
              className={`flex flex-col justify-between rounded-2xl border p-5 transition-colors ${
                isWinner
                  ? 'border-[#10B981] bg-emerald-50/20'
                  : 'border-slate-200 bg-white'
              }`}
            >
              <div>
                {/* Card Header */}
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
                  <div className="flex min-w-0 flex-1 items-center gap-2.5">
                    <span
                      dir="ltr"
                      className={`font-mono-num flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm font-bold text-white ${
                        isA ? 'bg-[#0F172A]' : 'bg-[#059669]'
                      }`}
                    >
                      {scenario.slot}
                    </span>
                    <div className="min-w-0 flex-1">
                      <label htmlFor={`scenario-name-${scenario.slot}`} className="sr-only">
                        {`اسم السيناريو ${scenario.slot}`}
                      </label>
                      <input
                        id={`scenario-name-${scenario.slot}`}
                        data-testid={`scenario-name-input-${scenario.slot}`}
                        type="text"
                        value={scenario.name}
                        onChange={(e) =>
                          onRenameSlot(scenario.slot, e.target.value)
                        }
                        className="w-full rounded-lg border border-transparent bg-transparent px-1.5 py-0.5 text-sm font-bold text-[#0F172A] transition-colors hover:border-slate-200 focus:border-[#10B981] focus:bg-white focus:outline-none"
                      />
                      <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 px-1.5 text-[11px] text-[#475569]">
                        <span>
                          {isSavedFlag ? 'محفوظ في المتصفح' : 'ميزانية مهيأة للمقارنة'}
                        </span>
                        {isWinner && (
                          <>
                            <span className="hidden sm:inline" aria-hidden="true">·</span>
                            <span
                              data-testid={`scenario-winner-${scenario.slot}`}
                              className="font-bold text-[#059669]"
                            >
                              الأعلى ربحية
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Per-slot currency selector */}
                  <div className="flex items-center gap-1">
                    <label htmlFor={`scenario-currency-${scenario.slot}`} className="sr-only">
                      {`عملة السيناريو ${scenario.slot}`}
                    </label>
                    <select
                      id={`scenario-currency-${scenario.slot}`}
                      dir="ltr"
                      value={scenario.input.currency}
                      onChange={(e) =>
                        onUpdateSlot(scenario.slot, {
                          ...scenario.input,
                          currency: e.target.value as CurrencyCode,
                        })
                      }
                      className="font-mono-num rounded-lg border border-slate-200 bg-[#F8FAFC] px-2 py-1 text-xs font-semibold text-[#0F172A] focus:border-[#10B981] focus:outline-none cursor-pointer"
                    >
                      {CURRENCY_LIST.map((c) => (
                        <option key={c.code} value={c.code}>
                          {c.code}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Slot Quick Actions & Model Benchmarks */}
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      data-testid={`import-current-to-${scenario.slot}`}
                      onClick={() => onImportCurrentToSlot(scenario.slot)}
                      className="inline-flex items-center gap-1 whitespace-nowrap shrink-0 rounded-lg border border-slate-200 bg-[#F8FAFC] px-2.5 py-1 text-[11px] font-semibold text-[#0F172A] transition-colors hover:border-[#10B981] hover:text-[#059669] cursor-pointer"
                    >
                      <Import className="h-3 w-3" aria-hidden="true" />
                      <span>استيراد الحالي</span>
                    </button>

                    {isA ? (
                      <button
                        type="button"
                        data-testid="clone-a-to-b-btn"
                        onClick={() => onCloneAToB(false)}
                        className="inline-flex items-center gap-1 whitespace-nowrap shrink-0 rounded-lg border border-slate-200 bg-[#F8FAFC] px-2.5 py-1 text-[11px] font-semibold text-[#475569] transition-colors hover:border-slate-300 hover:text-[#0F172A] cursor-pointer"
                      >
                        <CopyPlus className="h-3 w-3" aria-hidden="true" />
                        <span>نسخ إلى B</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        data-testid="scale-from-a-btn"
                        onClick={() => onCloneAToB(true)}
                        className="inline-flex items-center gap-1 whitespace-nowrap shrink-0 rounded-lg border border-emerald-200 bg-emerald-50/60 px-2.5 py-1 text-[11px] font-semibold text-[#059669] transition-colors hover:bg-emerald-50 cursor-pointer"
                      >
                        <TrendingUp className="h-3 w-3" aria-hidden="true" />
                        <span>توسيع A ×1.75</span>
                      </button>
                    )}

                    <button
                      type="button"
                      data-testid={`load-slot-${scenario.slot}-btn`}
                      onClick={() => onLoadSlotToSingle(scenario.slot)}
                      className="inline-flex items-center gap-1 whitespace-nowrap shrink-0 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-[#0284C7] transition-colors hover:border-sky-300 cursor-pointer"
                    >
                      <span>فتح في الحاسبة</span>
                      <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                    </button>
                  </div>

                  {/* Quick-Fill Model Benchmarks per Slot */}
                  <div className="flex items-center gap-1 text-[11px]">
                    {BUSINESS_MODEL_PRESETS.map((model) => (
                      <button
                        key={model.id}
                        type="button"
                        onClick={() =>
                          handleApplyBenchmarkToSlot(scenario, model.id)
                        }
                        className="whitespace-nowrap shrink-0 rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[10px] font-semibold text-[#475569] transition-colors hover:border-[#0F172A] hover:text-[#0F172A] cursor-pointer"
                      >
                        <span dir="ltr" className="font-mono-num">
                          {model.id === 'ecommerce'
                            ? 'E-com'
                            : model.id === 'b2b'
                              ? 'B2B'
                              : 'SaaS'}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Editable Budget Inputs */}
                <div className="mt-4 space-y-3.5">
                  {/* Ad Spend */}
                  <div>
                    <div className="flex items-center justify-between">
                      <label
                        htmlFor={`compare-spend-${scenario.slot}`}
                        className="text-xs font-semibold text-[#0F172A]"
                      >
                        الميزانية الإعلانية ({scenario.input.currency})
                      </label>
                      <span
                        dir="ltr"
                        className="font-mono-num text-xs font-bold text-[#0284C7]"
                      >
                        {formatCurrencyAmount(
                          scenario.input.adSpend,
                          scenario.input.currency
                        )}
                      </span>
                    </div>
                    <input
                      id={`compare-spend-${scenario.slot}`}
                      data-testid={`compare-spend-input-${scenario.slot}`}
                      type="number"
                      min={0}
                      step={100}
                      dir="ltr"
                      value={scenario.input.adSpend}
                      onChange={(e) =>
                        handleSlotNumericField(scenario, 'adSpend', e.target.value)
                      }
                      className="font-mono-num mt-1 w-full rounded-xl border border-slate-300 bg-[#F8FAFC] px-3 py-2 text-sm font-semibold text-[#0F172A] focus:border-[#10B981] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#10B981]/25"
                    />
                    <input
                      aria-label={`شريط تعديل الميزانية للسيناريو ${scenario.slot}`}
                      type="range"
                      min={0}
                      max={spendMax}
                      step={SPEND_SLIDER_STEP[scenario.input.currency]}
                      value={Math.min(spendMax, scenario.input.adSpend)}
                      onChange={(e) =>
                        handleSlotNumericField(scenario, 'adSpend', e.target.value)
                      }
                      className={`mt-1.5 h-1.5 w-full cursor-pointer ${
                        isA ? 'accent-[#0F172A]' : 'accent-[#10B981]'
                      }`}
                    />
                  </div>

                  {/* Orders & AOV */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor={`compare-orders-${scenario.slot}`}
                        className="block text-xs font-semibold text-[#0F172A]"
                      >
                        عدد الطلبات
                      </label>
                      <input
                        id={`compare-orders-${scenario.slot}`}
                        data-testid={`compare-orders-input-${scenario.slot}`}
                        type="number"
                        min={0}
                        step={1}
                        dir="ltr"
                        value={scenario.input.orders}
                        onChange={(e) =>
                          handleSlotNumericField(scenario, 'orders', e.target.value)
                        }
                        className="font-mono-num mt-1 w-full rounded-xl border border-slate-300 bg-[#F8FAFC] px-3 py-2 text-sm font-semibold text-[#0F172A] focus:border-[#10B981] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#10B981]/25"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor={`compare-aov-${scenario.slot}`}
                        className="block text-xs font-semibold text-[#0F172A]"
                      >
                        متوسط الطلب AOV
                      </label>
                      <input
                        id={`compare-aov-${scenario.slot}`}
                        data-testid={`compare-aov-input-${scenario.slot}`}
                        type="number"
                        min={0}
                        step={5}
                        dir="ltr"
                        value={scenario.input.aov}
                        onChange={(e) =>
                          handleSlotNumericField(scenario, 'aov', e.target.value)
                        }
                        className="font-mono-num mt-1 w-full rounded-xl border border-slate-300 bg-[#F8FAFC] px-3 py-2 text-sm font-semibold text-[#0F172A] focus:border-[#10B981] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#10B981]/25"
                      />
                    </div>
                  </div>

                  {/* Gross Margin */}
                  <div>
                    <div className="flex items-center justify-between text-xs">
                      <label
                        htmlFor={`compare-margin-${scenario.slot}`}
                        className="font-semibold text-[#0F172A]"
                      >
                        هامش الربح الإجمالي (Gross Margin)
                      </label>
                      <span
                        dir="ltr"
                        className="font-mono-num font-bold text-[#059669]"
                      >
                        {scenario.input.grossMarginPct}%
                      </span>
                    </div>
                    <input
                      id={`compare-margin-${scenario.slot}`}
                      type="range"
                      min={10}
                      max={85}
                      step={1}
                      value={scenario.input.grossMarginPct}
                      onChange={(e) =>
                        handleSlotNumericField(
                          scenario,
                          'grossMarginPct',
                          e.target.value
                        )
                      }
                      className="mt-1.5 h-1.5 w-full cursor-pointer accent-[#10B981]"
                    />
                  </div>

                  {/* Optional Fulfillment & Repeat Purchases */}
                  {showAdvancedFields && (
                    <div className="grid grid-cols-2 gap-3 rounded-xl border border-slate-200/80 bg-[#F8FAFC] p-3">
                      <div>
                        <label
                          htmlFor={`compare-fee-${scenario.slot}`}
                          className="block text-[11px] font-semibold text-[#0F172A]"
                        >
                          شحن ودفع / طلب
                        </label>
                        <input
                          id={`compare-fee-${scenario.slot}`}
                          type="number"
                          min={0}
                          step={1}
                          dir="ltr"
                          value={scenario.input.fulfillmentFeePerOrder ?? 0}
                          onChange={(e) =>
                            handleSlotNumericField(
                              scenario,
                              'fulfillmentFeePerOrder',
                              e.target.value
                            )
                          }
                          className="font-mono-num mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#0F172A] focus:border-[#10B981] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor={`compare-repeat-${scenario.slot}`}
                          className="block text-[11px] font-semibold text-[#0F172A]"
                        >
                          تكرار الشراء (LTV)
                        </label>
                        <input
                          id={`compare-repeat-${scenario.slot}`}
                          type="number"
                          min={1}
                          max={12}
                          step={0.1}
                          dir="ltr"
                          value={scenario.input.repeatPurchases ?? 1}
                          onChange={(e) =>
                            handleSlotNumericField(
                              scenario,
                              'repeatPurchases',
                              e.target.value
                            )
                          }
                          className="font-mono-num mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#0F172A] focus:border-[#10B981] focus:outline-none"
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Card Live KPI Summary Footer */}
              <div className="mt-5 grid grid-cols-2 gap-2.5 border-t border-slate-100 pt-4">
                <div className="rounded-xl border border-slate-200/80 bg-[#F8FAFC] p-3">
                  <p className="text-[11px] text-[#475569]">ROAS / التعادل</p>
                  <p
                    dir="ltr"
                    data-testid={`scenario-roas-${scenario.slot}`}
                    className={`font-mono-num mt-1 text-lg font-bold text-right ${
                      scenario.result.roas >= scenario.result.breakEvenRoas
                        ? 'text-[#059669]'
                        : 'text-amber-700'
                    }`}
                  >
                    {scenario.result.roas.toFixed(2)}x
                  </p>
                  <p className="text-[10px] text-[#475569]">
                    تعادل:{' '}
                    <span dir="ltr" className="font-mono-num font-semibold">
                      {scenario.result.breakEvenRoas.toFixed(2)}x
                    </span>
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200/80 bg-[#F8FAFC] p-3">
                  <p className="text-[11px] text-[#475569]">CAC / الحد الأقصى</p>
                  <p
                    dir="ltr"
                    data-testid={`scenario-cac-${scenario.slot}`}
                    className={`font-mono-num mt-1 text-lg font-bold text-right ${
                      scenario.result.cac <= scenario.result.maxAllowableCac
                        ? 'text-[#0F172A]'
                        : 'text-amber-700'
                    }`}
                  >
                    {formatCurrencyAmount(
                      scenario.result.cac,
                      scenario.input.currency
                    )}
                  </p>
                  <p className="text-[10px] text-[#475569]">
                    أقصى حد:{' '}
                    <span dir="ltr" className="font-mono-num font-semibold text-[#0284C7]">
                      {formatCurrencyAmount(
                        scenario.result.maxAllowableCac,
                        scenario.input.currency
                      )}
                    </span>
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200/80 bg-[#F8FAFC] p-3">
                  <p className="text-[11px] text-[#475569]">الإيرادات المتوقعة</p>
                  <p
                    dir="ltr"
                    data-testid={`scenario-revenue-${scenario.slot}`}
                    className="font-mono-num mt-1 text-base font-bold text-[#0F172A] text-right"
                  >
                    {formatCurrencyAmount(
                      scenario.result.revenue,
                      scenario.input.currency
                    )}
                  </p>
                  <p className="text-[10px] text-[#475569]">
                    LTV:CAC{' '}
                    <span dir="ltr" className="font-mono-num font-semibold text-[#0284C7]">
                      {scenario.result.ltvToCac.toFixed(2)}x
                    </span>
                  </p>
                </div>

                <div
                  className={`rounded-xl border p-3 ${
                    isWinner
                      ? 'border-emerald-700 bg-[#0F172A] text-white'
                      : 'border-slate-200 bg-[#0F172A] text-white'
                  }`}
                >
                  <p className="text-[11px] text-slate-300">صافي الربح</p>
                  <p
                    dir="ltr"
                    data-testid={`scenario-netprofit-${scenario.slot}`}
                    className={`font-mono-num mt-1 text-base font-bold text-right ${
                      scenario.result.netProfit >= 0
                        ? 'text-[#34D399]'
                        : 'text-amber-400'
                    }`}
                  >
                    {scenario.result.netProfit < 0 ? '-' : ''}
                    {formatCurrencyAmount(
                      Math.abs(scenario.result.netProfit),
                      scenario.input.currency
                    )}
                  </p>
                  <p className="text-[10px] text-slate-300">
                    الهامش الصافي:{' '}
                    <span dir="ltr" className="font-mono-num font-semibold">
                      {scenario.result.profitMarginAfterAdsPct.toFixed(1)}%
                    </span>
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Grouped Bar Chart + Full Metric Delta Matrix */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Animated Grouped Bar Chart */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-sm font-bold text-[#0F172A]">
                مقارنة التدفق المالي ({analysis.displayCurrency})
              </h3>
              <p className="text-[11px] text-[#475569]">
                الإنفاق مقابل الإيرادات والربح الإجمالي وصافي الربح
              </p>
            </div>
            <div className="flex items-center gap-3 text-[11px] font-semibold">
              <span className="inline-flex items-center gap-1.5 text-[#0F172A]">
                <span
                  className={`h-2.5 w-2.5 rounded-sm ${isDark ? 'bg-[#38BDF8]' : 'bg-[#0F172A]'}`}
                  aria-hidden="true"
                />
                <span>الميزانية A</span>
              </span>
              <span className="inline-flex items-center gap-1.5 text-[#059669]">
                <span className="h-2.5 w-2.5 rounded-sm bg-[#10B981]" aria-hidden="true" />
                <span>الميزانية B</span>
              </span>
            </div>
          </div>

          <div
            className="mt-4 h-64 w-full"
            dir="ltr"
            data-testid="comparison-bar-chart"
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={analysis.chartRows}
                margin={{ top: 10, right: 12, left: 0, bottom: 4 }}
                barGap={6}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke={isDark ? '#1E293B' : '#E2E8F0'}
                  vertical={false}
                />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 11, fill: isDark ? '#94A3B8' : '#475569' }}
                  axisLine={{ stroke: isDark ? '#334155' : '#E2E8F0' }}
                  tickLine={false}
                />
                <YAxis
                  tickFormatter={formatCompactTick}
                  tick={{ fontSize: 11, fill: isDark ? '#94A3B8' : '#64748B' }}
                  axisLine={false}
                  tickLine={false}
                  width={50}
                />
                <ReferenceLine y={0} stroke={isDark ? '#475569' : '#94A3B8'} />
                <Tooltip
                  cursor={{ fill: isDark ? 'rgba(30, 41, 59, 0.55)' : '#F1F5F9' }}
                  contentStyle={{
                    borderRadius: '12px',
                    border: isDark ? '1px solid #334155' : '1px solid #E2E8F0',
                    backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
                    color: isDark ? '#F8FAFC' : '#0F172A',
                    fontSize: '12px',
                    direction: 'rtl',
                  }}
                  formatter={(value, name) => {
                    const num = Number(value ?? 0);
                    return [
                      `${num < 0 ? '-' : ''}${formatCurrencyAmount(
                        Math.abs(num),
                        analysis.displayCurrency
                      )}`,
                      name === 'scenarioA' ? scenarioA.name : scenarioB.name,
                    ];
                  }}
                />
                <Bar
                  dataKey="scenarioA"
                  name="scenarioA"
                  fill={isDark ? '#38BDF8' : '#0F172A'}
                  radius={[6, 6, 0, 0]}
                  maxBarSize={28}
                  isAnimationActive={!prefersReducedMotion}
                  animationDuration={460}
                  animationEasing="ease-out"
                />
                <Bar
                  dataKey="scenarioB"
                  name="scenarioB"
                  fill="#10B981"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={28}
                  isAnimationActive={!prefersReducedMotion}
                  animationDuration={460}
                  animationEasing="ease-out"
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Full Side-by-Side Metric Delta Table */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-6">
          <div className="border-b border-slate-100 pb-3">
            <h3 className="text-sm font-bold text-[#0F172A]">
              جدول الفروقات التفصيلي (B مقابل A)
            </h3>
            <p className="text-[11px] text-[#475569]">
              مقارنة دقيقة لجميع مؤشرات الأداء ووحدة الاقتصاديات
            </p>
          </div>

          <div className="mt-3 overflow-x-auto" data-testid="comparison-delta-table">
            <table className="w-full min-w-[440px] text-right text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-[#475569]">
                  <th className="py-2 font-semibold">المؤشر</th>
                  <th className="py-2 font-semibold">السيناريو A</th>
                  <th className="py-2 font-semibold">السيناريو B</th>
                  <th className="py-2 font-semibold text-left">الفرق (B - A)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr>
                  <td className="py-2 font-medium text-[#0F172A]">الإنفاق الإعلاني</td>
                  <td dir="ltr" className="font-mono-num py-2 text-right text-[#334155]">
                    {formatCurrencyAmount(scenarioA.input.adSpend, scenarioA.input.currency)}
                  </td>
                  <td dir="ltr" className="font-mono-num py-2 text-right text-[#334155]">
                    {formatCurrencyAmount(scenarioB.input.adSpend, scenarioB.input.currency)}
                  </td>
                  <td dir="ltr" className="font-mono-num py-2 text-left font-semibold text-[#475569]">
                    {formatSignedCurrency(analysis.adSpendDelta, analysis.displayCurrency)}
                  </td>
                </tr>

                <tr>
                  <td className="py-2 font-medium text-[#0F172A]">عدد الطلبات</td>
                  <td dir="ltr" className="font-mono-num py-2 text-right text-[#334155]">
                    {scenarioA.input.orders.toLocaleString('en-US')}
                  </td>
                  <td dir="ltr" className="font-mono-num py-2 text-right text-[#334155]">
                    {scenarioB.input.orders.toLocaleString('en-US')}
                  </td>
                  <td
                    dir="ltr"
                    className={`font-mono-num py-2 text-left font-semibold ${
                      analysis.ordersDelta > 0
                        ? 'text-[#059669]'
                        : analysis.ordersDelta < 0
                          ? 'text-amber-700'
                          : 'text-[#475569]'
                    }`}
                  >
                    {analysis.ordersDelta > 0 ? '+' : ''}
                    {analysis.ordersDelta.toLocaleString('en-US')}
                  </td>
                </tr>

                <tr>
                  <td className="py-2 font-medium text-[#0F172A]">الإيرادات</td>
                  <td dir="ltr" className="font-mono-num py-2 text-right text-[#334155]">
                    {formatCurrencyAmount(scenarioA.result.revenue, scenarioA.input.currency)}
                  </td>
                  <td dir="ltr" className="font-mono-num py-2 text-right text-[#334155]">
                    {formatCurrencyAmount(scenarioB.result.revenue, scenarioB.input.currency)}
                  </td>
                  <td
                    dir="ltr"
                    className={`font-mono-num py-2 text-left font-semibold ${
                      analysis.revenueDelta > 0
                        ? 'text-[#059669]'
                        : analysis.revenueDelta < 0
                          ? 'text-amber-700'
                          : 'text-[#475569]'
                    }`}
                  >
                    {formatSignedCurrency(analysis.revenueDelta, analysis.displayCurrency)}
                  </td>
                </tr>

                <tr>
                  <td className="py-2 font-medium text-[#0F172A]">العائد ROAS</td>
                  <td dir="ltr" className="font-mono-num py-2 text-right font-semibold text-[#0F172A]">
                    {scenarioA.result.roas.toFixed(2)}x
                  </td>
                  <td dir="ltr" className="font-mono-num py-2 text-right font-semibold text-[#0F172A]">
                    {scenarioB.result.roas.toFixed(2)}x
                  </td>
                  <td
                    dir="ltr"
                    className={`font-mono-num py-2 text-left font-bold ${
                      analysis.roasDelta > 0.01
                        ? 'text-[#059669]'
                        : analysis.roasDelta < -0.01
                          ? 'text-amber-700'
                          : 'text-[#475569]'
                    }`}
                  >
                    {analysis.roasDelta > 0 ? '+' : ''}
                    {analysis.roasDelta.toFixed(2)}x
                  </td>
                </tr>

                <tr>
                  <td className="py-2 font-medium text-[#0F172A]">تكلفة الاستحواذ CAC</td>
                  <td dir="ltr" className="font-mono-num py-2 text-right text-[#334155]">
                    {formatCurrencyAmount(scenarioA.result.cac, scenarioA.input.currency)}
                  </td>
                  <td dir="ltr" className="font-mono-num py-2 text-right text-[#334155]">
                    {formatCurrencyAmount(scenarioB.result.cac, scenarioB.input.currency)}
                  </td>
                  <td
                    dir="ltr"
                    className={`font-mono-num py-2 text-left font-bold ${
                      analysis.cacDelta < -0.01
                        ? 'text-[#059669]'
                        : analysis.cacDelta > 0.01
                          ? 'text-amber-700'
                          : 'text-[#475569]'
                    }`}
                  >
                    {formatSignedCurrency(analysis.cacDelta, analysis.displayCurrency)}
                  </td>
                </tr>

                <tr>
                  <td className="py-2 font-medium text-[#0F172A]">نسبة LTV : CAC</td>
                  <td dir="ltr" className="font-mono-num py-2 text-right text-[#0284C7] font-semibold">
                    {scenarioA.result.ltvToCac.toFixed(2)}x
                  </td>
                  <td dir="ltr" className="font-mono-num py-2 text-right text-[#0284C7] font-semibold">
                    {scenarioB.result.ltvToCac.toFixed(2)}x
                  </td>
                  <td
                    dir="ltr"
                    className={`font-mono-num py-2 text-left font-semibold ${
                      analysis.ltvToCacDelta > 0.01
                        ? 'text-[#059669]'
                        : analysis.ltvToCacDelta < -0.01
                          ? 'text-amber-700'
                          : 'text-[#475569]'
                    }`}
                  >
                    {analysis.ltvToCacDelta > 0 ? '+' : ''}
                    {analysis.ltvToCacDelta.toFixed(2)}x
                  </td>
                </tr>

                <tr>
                  <td className="py-2 font-medium text-[#0F172A]">صافي الهامش بعد الإعلانات</td>
                  <td dir="ltr" className="font-mono-num py-2 text-right text-[#334155]">
                    {scenarioA.result.profitMarginAfterAdsPct.toFixed(1)}%
                  </td>
                  <td dir="ltr" className="font-mono-num py-2 text-right text-[#334155]">
                    {scenarioB.result.profitMarginAfterAdsPct.toFixed(1)}%
                  </td>
                  <td
                    dir="ltr"
                    className={`font-mono-num py-2 text-left font-semibold ${
                      analysis.profitMarginDeltaPct > 0.1
                        ? 'text-[#059669]'
                        : analysis.profitMarginDeltaPct < -0.1
                          ? 'text-amber-700'
                          : 'text-[#475569]'
                    }`}
                  >
                    {analysis.profitMarginDeltaPct > 0 ? '+' : ''}
                    {analysis.profitMarginDeltaPct.toFixed(1)}%
                  </td>
                </tr>

                <tr className="bg-[#F8FAFC]">
                  <td className="py-2.5 pr-1.5 font-bold text-[#0F172A]">
                    صافي الربح بعد الإعلانات
                  </td>
                  <td
                    dir="ltr"
                    className={`font-mono-num py-2.5 text-right font-bold ${
                      scenarioA.result.netProfit >= 0 ? 'text-[#059669]' : 'text-amber-700'
                    }`}
                  >
                    {scenarioA.result.netProfit < 0 ? '-' : ''}
                    {formatCurrencyAmount(
                      Math.abs(scenarioA.result.netProfit),
                      scenarioA.input.currency
                    )}
                  </td>
                  <td
                    dir="ltr"
                    className={`font-mono-num py-2.5 text-right font-bold ${
                      scenarioB.result.netProfit >= 0 ? 'text-[#059669]' : 'text-amber-700'
                    }`}
                  >
                    {scenarioB.result.netProfit < 0 ? '-' : ''}
                    {formatCurrencyAmount(
                      Math.abs(scenarioB.result.netProfit),
                      scenarioB.input.currency
                    )}
                  </td>
                  <td
                    dir="ltr"
                    className={`font-mono-num py-2.5 pl-1.5 text-left font-bold ${
                      analysis.netProfitDelta >= 0 ? 'text-[#059669]' : 'text-amber-700'
                    }`}
                  >
                    {formatSignedCurrency(
                      analysis.netProfitDelta,
                      analysis.displayCurrency
                    )}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
