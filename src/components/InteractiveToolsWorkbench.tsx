import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AnimatePresence,
  animate,
  motion,
  useReducedMotion,
} from 'framer-motion';
import {
  Calculator,
  ClipboardCheck,
  Download,
  CheckCircle2,
  AlertTriangle,
  TrendingUp,
  ArrowLeft,
  MessageCircle,
  RotateCcw,
  Lock,
  Award,
  SlidersHorizontal,
  Copy,
  Check,
  BookmarkPlus,
  BarChart3,
  Layers,
  ShoppingBag,
  Briefcase,
  Cloud,
  Columns2,
  FileText,
  GitBranch,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
  ComposedChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from 'recharts';
import {
  CURRENCY_LIST,
  CurrencyCode,
  CheckoutPlan,
  formatCurrencyAmount,
} from '../lib/pricing';
import {
  BUSINESS_MODEL_PRESETS,
  BudgetScenarioSlot,
  BusinessModelId,
  ComparisonSlotKey,
  REGIONAL_CALCULATOR_PRESETS,
  SAMPLE_CAMPAIGN_ROWS,
  SAMPLE_GRADER_QUESTIONS,
  GraderAnswers,
  GrowthCalculatorInput,
  SampleGraderResult,
  buildBusinessModelInput,
  buildCalculatorCsv,
  buildRubricReportHtml,
  buildScaledBudgetVariant,
  buildScalingProjection,
  buildUnitEconomicsBreakdown,
  calculateGrowthMetrics,
  compareBudgetScenarios,
  computeCacHealthPercent,
  computeMediaBuyerKpis,
  createBudgetScenarioSlot,
  formatCalculatorSummaryText,
  gradeSampleAssignment,
  triggerBrowserDownload,
  validateToolLead,
} from '../lib/growthLabTools';
import { exportScenarioComparisonPdf } from '../lib/scenarioComparisonPdf';
import { buildWhatsAppUrl, getStoredUtmParams, trackEvent } from '../lib/tracking';
import { BlurFadeIn } from './MotionPrimitives';
import { ScenarioComparisonPanel } from './ScenarioComparisonPanel';
import { RoiSimulationPanel } from './RoiSimulationPanel';
import { MultiChannelAttributionPanel } from './MultiChannelAttributionPanel';
import type { SiteTheme } from '../lib/themeMode';

export type LabToolTab = 'calculator' | 'roi-simulator' | 'attribution' | 'grader';

interface InteractiveToolsWorkbenchProps {
  currency: CurrencyCode;
  siteTheme?: SiteTheme;
  onCurrencyChange: (c: CurrencyCode) => void;
  activeTab: LabToolTab;
  onTabChange: (tab: LabToolTab) => void;
  onOpenCheckout: (planId: CheckoutPlan['id']) => void;
  embedded?: boolean;
}

const LEAD_STORAGE_KEY = 'qeshawy_tool_lead_v1';
const COMPARISON_STORAGE_KEY = 'qeshawy_calc_comparison_v1';

interface StoredComparisonState {
  scenarioA: BudgetScenarioSlot;
  scenarioB: BudgetScenarioSlot;
  slotASavedManually: boolean;
  slotBSavedManually: boolean;
}

function loadStoredComparison(
  fallbackInput: GrowthCalculatorInput
): StoredComparisonState {
  const defaultA = createBudgetScenarioSlot(
    'A',
    'الميزانية A — الحملة الحالية',
    fallbackInput
  );
  const defaultB = createBudgetScenarioSlot(
    'B',
    'الميزانية B — خطة التوسع (×1.75)',
    buildScaledBudgetVariant(fallbackInput, 1.75, 8, 5)
  );
  if (typeof window === 'undefined') {
    return {
      scenarioA: defaultA,
      scenarioB: defaultB,
      slotASavedManually: false,
      slotBSavedManually: false,
    };
  }
  try {
    const raw = window.localStorage.getItem(COMPARISON_STORAGE_KEY);
    if (!raw) {
      return {
        scenarioA: defaultA,
        scenarioB: defaultB,
        slotASavedManually: false,
        slotBSavedManually: false,
      };
    }
    const parsed = JSON.parse(raw) as Partial<StoredComparisonState>;
    if (parsed?.scenarioA?.input && parsed?.scenarioB?.input) {
      return {
        scenarioA: createBudgetScenarioSlot(
          'A',
          parsed.scenarioA.name || defaultA.name,
          parsed.scenarioA.input,
          parsed.scenarioA.savedAt
        ),
        scenarioB: createBudgetScenarioSlot(
          'B',
          parsed.scenarioB.name || defaultB.name,
          parsed.scenarioB.input,
          parsed.scenarioB.savedAt
        ),
        slotASavedManually: Boolean(parsed.slotASavedManually),
        slotBSavedManually: Boolean(parsed.slotBSavedManually),
      };
    }
  } catch {
    // Ignore storage issues
  }
  return {
    scenarioA: defaultA,
    scenarioB: defaultB,
    slotASavedManually: false,
    slotBSavedManually: false,
  };
}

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

interface StoredLead {
  fullName: string;
  email: string;
  phone: string;
}

function loadStoredLead(): StoredLead | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(LEAD_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredLead;
    if (parsed && typeof parsed.fullName === 'string' && typeof parsed.email === 'string') {
      return parsed;
    }
  } catch {
    // Ignore storage issues
  }
  return null;
}

function formatCompactTick(value: number): string {
  const abs = Math.abs(value);
  const sign = value < 0 ? '-' : '';
  if (abs >= 1_000_000) return `${sign}${(abs / 1_000_000).toFixed(1)}M`;
  if (abs >= 1_000) return `${sign}${Math.round(abs / 1_000)}k`;
  return `${sign}${Math.round(abs)}`;
}

const CHART_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

interface AnimatedMetricProps {
  value: number;
  format: (n: number) => string;
  resetKey?: string;
}

/**
 * Smoothly tweens numeric KPI readouts (ROAS, CAC, Revenue, Net Profit, LTV)
 * whenever inputs or quick-fill benchmarks change, while respecting reduced motion.
 */
function AnimatedMetric({ value, format, resetKey }: AnimatedMetricProps) {
  const prefersReducedMotion = useReducedMotion();
  const [display, setDisplay] = useState<number>(value);
  const prevValRef = useRef<number>(value);
  const prevKeyRef = useRef<string | undefined>(resetKey);

  useEffect(() => {
    const keyChanged = prevKeyRef.current !== resetKey;
    prevKeyRef.current = resetKey;

    if (prefersReducedMotion || keyChanged || !Number.isFinite(value)) {
      prevValRef.current = value;
      setDisplay(value);
      return;
    }

    const from = prevValRef.current;
    if (Math.abs(from - value) < 1e-4) {
      setDisplay(value);
      return;
    }

    const controls = animate(from, value, {
      duration: 0.38,
      ease: CHART_EASE,
      onUpdate: (latest) => {
        prevValRef.current = latest;
        setDisplay(latest);
      },
      onComplete: () => {
        prevValRef.current = value;
        setDisplay(value);
      },
    });

    return () => controls.stop();
  }, [value, resetKey, prefersReducedMotion]);

  return <>{format(display)}</>;
}

export function InteractiveToolsWorkbench({
  currency,
  siteTheme = 'light',
  onCurrencyChange,
  activeTab,
  onTabChange,
  onOpenCheckout,
  embedded = false,
}: InteractiveToolsWorkbenchProps) {
  const isDark = siteTheme === 'dark';
  const prefersReducedMotion = useReducedMotion();
  const defaultPreset =
    REGIONAL_CALCULATOR_PRESETS.find((p) => p.input.currency === currency) ??
    REGIONAL_CALCULATOR_PRESETS[1];

  const [calcInput, setCalcInput] = useState<GrowthCalculatorInput>({
    ...defaultPreset.input,
    currency,
  });
  const [activePresetId, setActivePresetId] = useState<string>(defaultPreset.id);
  const [calcMode, setCalcMode] = useState<'quick' | 'advanced' | 'compare'>('quick');
  const [chartView, setChartView] = useState<'breakdown' | 'scaling'>('breakdown');
  const [whatIfCacPct, setWhatIfCacPct] = useState<number>(0);
  const [whatIfAovPct, setWhatIfAovPct] = useState<number>(0);
  const [diminishingReturns, setDiminishingReturns] = useState<boolean>(true);
  const [comparisonState, setComparisonState] = useState<StoredComparisonState>(() =>
    loadStoredComparison({ ...defaultPreset.input, currency })
  );
  const [lastSavedSlotNotice, setLastSavedSlotNotice] = useState<ComparisonSlotKey | null>(
    null
  );
  const [copiedSummary, setCopiedSummary] = useState<boolean>(false);
  const [exportingBarPdf, setExportingBarPdf] = useState<boolean>(false);

  // Persist A/B comparison scenarios to localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(
        COMPARISON_STORAGE_KEY,
        JSON.stringify(comparisonState)
      );
    } catch {
      // Ignore storage quota issues
    }
  }, [comparisonState]);

  // Keep calculator currency synchronized when user toggles global currency
  // If a business model benchmark preset is active, re-scale its values cleanly into the new currency
  useEffect(() => {
    const activeModel = BUSINESS_MODEL_PRESETS.find(
      (m) => m.presetKey === activePresetId
    );
    if (activeModel) {
      setCalcInput((prev) =>
        prev.currency === currency
          ? prev
          : buildBusinessModelInput(activeModel.id, currency)
      );
      return;
    }
    setCalcInput((prev) =>
      prev.currency === currency ? prev : { ...prev, currency }
    );
  }, [currency, activePresetId]);

  // Grader state
  const [graderAnswers, setGraderAnswers] = useState<GraderAnswers>({});
  const [graderError, setGraderError] = useState('');
  const [graderResult, setGraderResult] = useState<SampleGraderResult | null>(
    null
  );

  // Shared lead capture unlock state
  const [unlockedLead, setUnlockedLead] = useState<StoredLead | null>(() =>
    loadStoredLead()
  );
  const [leadName, setLeadName] = useState('');
  const [leadEmail, setLeadEmail] = useState('');
  const [leadPhone, setLeadPhone] = useState('');
  const [leadErrors, setLeadErrors] = useState<Record<string, string>>({});
  const [downloadNotice, setDownloadNotice] = useState('');

  // In quick mode, omit fulfillment fee & keep repeatPurchases at 1 for instant first-order clarity
  const effectiveInput: GrowthCalculatorInput = useMemo(
    () =>
      calcMode === 'quick'
        ? {
            ...calcInput,
            fulfillmentFeePerOrder: 0,
            repeatPurchases: 1,
          }
        : calcInput,
    [calcInput, calcMode]
  );

  const calcResult = useMemo(
    () => calculateGrowthMetrics(effectiveInput),
    [effectiveInput]
  );

  const mediaBuyerKpis = useMemo(
    () => computeMediaBuyerKpis(effectiveInput, calcResult),
    [effectiveInput, calcResult]
  );

  const breakdownData = useMemo(
    () => buildUnitEconomicsBreakdown(effectiveInput, calcResult),
    [effectiveInput, calcResult]
  );

  const scalingData = useMemo(
    () =>
      buildScalingProjection(effectiveInput, {
        cacChangePct: whatIfCacPct,
        aovChangePct: whatIfAovPct,
        applyDiminishingReturns: diminishingReturns,
      }),
    [effectiveInput, whatIfCacPct, whatIfAovPct, diminishingReturns]
  );

  const doubleScalePoint = scalingData.find((p) => p.multiplier === 2.0);

  const activeBusinessModel = useMemo(
    () =>
      BUSINESS_MODEL_PRESETS.find((m) => m.presetKey === activePresetId) ?? null,
    [activePresetId]
  );

  const handleApplyBusinessModel = (modelId: BusinessModelId) => {
    const preset = BUSINESS_MODEL_PRESETS.find((m) => m.id === modelId);
    if (!preset) return;
    setActivePresetId(preset.presetKey);
    setCalcInput(buildBusinessModelInput(modelId, currency));
    setCalcMode(preset.recommendedMode);
    setWhatIfCacPct(0);
    setWhatIfAovPct(0);
    trackEvent('ToolCalculate', {
      preset: preset.presetKey,
      business_model: modelId,
      currency,
    });
  };

  const handleApplyPreset = (presetId: string) => {
    const preset = REGIONAL_CALCULATOR_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setActivePresetId(preset.id);
    setCalcInput(preset.input);
    setWhatIfCacPct(0);
    setWhatIfAovPct(0);
    onCurrencyChange(preset.input.currency);
    trackEvent('ToolCalculate', {
      preset: preset.id,
      currency: preset.input.currency,
    });
  };

  const handleResetCalculator = () => {
    const preset =
      REGIONAL_CALCULATOR_PRESETS.find((p) => p.input.currency === currency) ??
      REGIONAL_CALCULATOR_PRESETS[1];
    setActivePresetId(preset.id);
    setCalcInput({ ...preset.input, currency });
    setWhatIfCacPct(0);
    setWhatIfAovPct(0);
    setDiminishingReturns(true);
  };

  const handleNumericChange = (
    field:
      | 'adSpend'
      | 'orders'
      | 'aov'
      | 'grossMarginPct'
      | 'fulfillmentFeePerOrder'
      | 'repeatPurchases'
      | 'conversionRatePct',
    raw: string
  ) => {
    const parsed = Number(raw);
    const safeVal = Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
    setActivePresetId('custom');
    setCalcInput((prev) => ({
      ...prev,
      [field]:
        field === 'grossMarginPct'
          ? Math.min(95, safeVal)
          : field === 'repeatPurchases'
            ? Math.min(12, Math.max(1, safeVal))
            : field === 'conversionRatePct'
              ? Math.min(25, Math.max(0.2, safeVal))
              : safeVal,
    }));
  };

  const buildScenarioLabelForCurrent = (slot: ComparisonSlotKey): string => {
    const presetMatch = REGIONAL_CALCULATOR_PRESETS.find(
      (p) => p.id === activePresetId
    );
    const modelMatch = BUSINESS_MODEL_PRESETS.find(
      (m) => m.presetKey === activePresetId
    );
    if (modelMatch) return `ميزانية ${slot} — ${modelMatch.arabicLabel}`;
    if (presetMatch) return `ميزانية ${slot} — ${presetMatch.city}`;
    return slot === 'A' ? 'الميزانية A — مخصّصة' : 'الميزانية B — مخصّصة';
  };

  const handleSaveToComparisonSlot = (slot: ComparisonSlotKey) => {
    const label = buildScenarioLabelForCurrent(slot);
    const nextSlot = createBudgetScenarioSlot(slot, label, effectiveInput);
    setComparisonState((prev) =>
      slot === 'A'
        ? { ...prev, scenarioA: nextSlot, slotASavedManually: true }
        : { ...prev, scenarioB: nextSlot, slotBSavedManually: true }
    );
    setLastSavedSlotNotice(slot);
    window.setTimeout(() => {
      setLastSavedSlotNotice((cur) => (cur === slot ? null : cur));
    }, 3200);
    trackEvent('ToolCalculate', {
      action: 'save_comparison_slot',
      slot,
      currency: effectiveInput.currency,
    });
  };

  const handleUpdateComparisonSlot = (
    slot: ComparisonSlotKey,
    nextInput: GrowthCalculatorInput,
    nextName?: string
  ) => {
    setComparisonState((prev) => {
      const current = slot === 'A' ? prev.scenarioA : prev.scenarioB;
      const updated = createBudgetScenarioSlot(
        slot,
        nextName ?? current.name,
        nextInput
      );
      return slot === 'A'
        ? { ...prev, scenarioA: updated, slotASavedManually: true }
        : { ...prev, scenarioB: updated, slotBSavedManually: true };
    });
  };

  const handleRenameComparisonSlot = (
    slot: ComparisonSlotKey,
    nextName: string
  ) => {
    setComparisonState((prev) =>
      slot === 'A'
        ? { ...prev, scenarioA: { ...prev.scenarioA, name: nextName } }
        : { ...prev, scenarioB: { ...prev.scenarioB, name: nextName } }
    );
  };

  const handleLoadSlotToSingle = (slot: ComparisonSlotKey) => {
    const target =
      slot === 'A' ? comparisonState.scenarioA : comparisonState.scenarioB;
    setActivePresetId('custom');
    setCalcInput(target.input);
    onCurrencyChange(target.input.currency);
    const needsAdvanced =
      (target.input.fulfillmentFeePerOrder ?? 0) > 0 ||
      (target.input.repeatPurchases ?? 1) > 1;
    setCalcMode(needsAdvanced ? 'advanced' : 'quick');
  };

  const handleCloneAToB = (scaled = false) => {
    setComparisonState((prev) => {
      const nextInput = scaled
        ? buildScaledBudgetVariant(prev.scenarioA.input, 1.75, 8, 5)
        : { ...prev.scenarioA.input };
      const nextName = scaled
        ? 'الميزانية B — توسيع A (×1.75)'
        : 'الميزانية B — نسخة من A';
      return {
        ...prev,
        scenarioB: createBudgetScenarioSlot('B', nextName, nextInput),
        slotBSavedManually: true,
      };
    });
  };

  const handleSwapComparisonSlots = () => {
    setComparisonState((prev) => ({
      scenarioA: createBudgetScenarioSlot(
        'A',
        prev.scenarioB.name,
        prev.scenarioB.input,
        prev.scenarioB.savedAt
      ),
      scenarioB: createBudgetScenarioSlot(
        'B',
        prev.scenarioA.name,
        prev.scenarioA.input,
        prev.scenarioA.savedAt
      ),
      slotASavedManually: prev.slotBSavedManually,
      slotBSavedManually: prev.slotASavedManually,
    }));
  };

  const handleResetComparison = () => {
    const base = { ...effectiveInput };
    setComparisonState({
      scenarioA: createBudgetScenarioSlot(
        'A',
        'الميزانية A — الحملة الحالية',
        base
      ),
      scenarioB: createBudgetScenarioSlot(
        'B',
        'الميزانية B — خطة التوسع (×1.75)',
        buildScaledBudgetVariant(base, 1.75, 8, 5)
      ),
      slotASavedManually: false,
      slotBSavedManually: false,
    });
  };

  const handleQuickExportComparisonPdf = async () => {
    if (exportingBarPdf) return;
    setExportingBarPdf(true);
    try {
      const analysis = compareBudgetScenarios(
        comparisonState.scenarioA,
        comparisonState.scenarioB
      );
      const summary = await exportScenarioComparisonPdf(
        comparisonState.scenarioA,
        comparisonState.scenarioB,
        analysis,
        {
          preparedFor: unlockedLead?.fullName,
          includeRecommendations: true,
        }
      );
      setDownloadNotice(
        `تم إنشاء وتنزيل تقرير مقارنة السيناريوهات PDF (${summary.filename}).`
      );
      trackEvent('ToolCalculate', {
        action: 'export_comparison_pdf',
        source: 'saved_comparison_bar',
        currency: analysis.displayCurrency,
        winner: analysis.winner,
      });
    } finally {
      setExportingBarPdf(false);
    }
  };

  const handleCopySummary = async () => {
    const text = formatCalculatorSummaryText(effectiveInput, calcResult);
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      }
      setCopiedSummary(true);
      window.setTimeout(() => setCopiedSummary(false), 2000);
    } catch {
      setCopiedSummary(true);
      window.setTimeout(() => setCopiedSummary(false), 2000);
    }
  };

  const handleLeadUnlock = (e: React.FormEvent, source: 'calculator' | 'grader') => {
    e.preventDefault();
    const validation = validateToolLead({
      fullName: leadName,
      email: leadEmail,
      phone: leadPhone,
    });
    if (!validation.valid) {
      setLeadErrors(validation.errors);
      return;
    }

    const saved: StoredLead = {
      fullName: leadName.trim(),
      email: leadEmail.trim(),
      phone: leadPhone.trim(),
    };
    setLeadErrors({});
    setUnlockedLead(saved);
    try {
      window.localStorage.setItem(LEAD_STORAGE_KEY, JSON.stringify(saved));
    } catch {
      // Ignore storage quota issues
    }

    trackEvent('LeadToolUnlock', {
      source,
      currency: effectiveInput.currency,
      roas: Number(calcResult.roas.toFixed(2)),
      grader_score: graderResult?.totalScore ?? null,
    });

    if (source === 'calculator') {
      const csv = buildCalculatorCsv(effectiveInput, calcResult, saved.fullName);
      triggerBrowserDownload(
        `Qeshawy-ROAS-CAC-${effectiveInput.currency}.csv`,
        csv,
        'text/csv;charset=utf-8'
      );
      setDownloadNotice('تم فتح الأدوات وتحميل ملف حاسبة ROAS/CAC بصيغة CSV فوراً.');
    } else if (graderResult) {
      const html = buildRubricReportHtml(graderResult, saved.fullName);
      triggerBrowserDownload(
        'Qeshawy-Rubric-Assessment.html',
        html,
        'text/html;charset=utf-8'
      );
      setDownloadNotice('تم فتح التقرير وتحميل بطاقة تقييم المهمة التجريبية فوراً.');
    }
  };

  const handleDownloadCsv = () => {
    const csv = buildCalculatorCsv(effectiveInput, calcResult, unlockedLead?.fullName);
    triggerBrowserDownload(
      `Qeshawy-ROAS-CAC-${effectiveInput.currency}.csv`,
      csv,
      'text/csv;charset=utf-8'
    );
    setDownloadNotice('تم تنزيل شيت ROAS / CAC المحدّث بأرقامك الحالية.');
    trackEvent('ToolCalculate', { action: 'download_csv', currency: effectiveInput.currency });
  };

  const handleDownloadRubricReport = () => {
    if (!graderResult) return;
    const html = buildRubricReportHtml(graderResult, unlockedLead?.fullName);
    triggerBrowserDownload(
      'Qeshawy-Rubric-Assessment.html',
      html,
      'text/html;charset=utf-8'
    );
    setDownloadNotice('تم تنزيل تقرير تقييم المهمة التجريبية.');
    trackEvent('SampleGraderSubmit', { action: 'download_report', score: graderResult.totalScore });
  };

  const handleSubmitGrader = () => {
    const unanswered = SAMPLE_GRADER_QUESTIONS.filter((q) => !graderAnswers[q.id]);
    if (unanswered.length > 0) {
      setGraderError('يرجى اختيار إجابة لكل معيار من المعايير الثلاثة لحساب الدرجة بدقة.');
      return;
    }
    setGraderError('');
    const result = gradeSampleAssignment(graderAnswers);
    setGraderResult(result);
    trackEvent('SampleGraderSubmit', {
      score: result.totalScore,
      passed: result.passed,
    });
  };

  const handleResetGrader = () => {
    setGraderAnswers({});
    setGraderResult(null);
    setGraderError('');
  };

  const roasBarPercent = Math.min(
    100,
    calcResult.breakEvenRoas > 0
      ? Math.round((calcResult.roas / (calcResult.breakEvenRoas * 2)) * 100)
      : 0
  );
  const breakEvenMarkerPercent = 50;

  const waCalcHref = buildWhatsAppUrl(
    [
      'مرحباً م. أحمد القيشاوي، جرّبت حاسبة ROAS/CAC المجانية على الموقع وهذه أرقام حملتي:',
      `• العملة: ${effectiveInput.currency}`,
      `• الإنفاق الشهري: ${formatCurrencyAmount(effectiveInput.adSpend, effectiveInput.currency)}`,
      `• العائد ROAS: ${calcResult.roas.toFixed(2)}x (نقطة التعادل: ${calcResult.breakEvenRoas.toFixed(2)}x)`,
      `• تكلفة الاستحواذ CAC: ${formatCurrencyAmount(calcResult.cac, effectiveInput.currency)} (الحد الأقصى: ${formatCurrencyAmount(calcResult.maxAllowableCac, effectiveInput.currency)})`,
      `• نسبة LTV:CAC: ${calcResult.ltvToCac.toFixed(2)}x`,
      'أرغب في معرفة أفضل مسار عملي لتحسين هذه النتائج.',
    ].join('\n'),
    getStoredUtmParams()
  );

  const waGraderHref = buildWhatsAppUrl(
    [
      'مرحباً م. أحمد القيشاوي، أكملت تقييم المهمة التجريبية (Meta Ads CPM vs CPA) على الموقع:',
      `• النتيجة: ${graderResult ? `${graderResult.totalScore}/${graderResult.maxScore}` : '—'}`,
      `• التقدير: ${graderResult?.gradeLabel ?? ''}`,
      'أرغب في الاستفسار عن الانضمام للدفعة التطبيقية.',
    ].join('\n'),
    getStoredUtmParams()
  );

  const spendMax = Math.max(
    SPEND_SLIDER_MAX[effectiveInput.currency],
    Math.ceil((effectiveInput.adSpend * 1.4) / 1000) * 1000
  );

  const WrapperTag = embedded ? 'div' : 'section';
  const wrapperClass = embedded
    ? 'scroll-mt-24'
    : 'scroll-mt-24 border-b border-slate-200/80 bg-[#F8FAFC] py-16 lg:py-20';
  const innerContainerClass = embedded
    ? ''
    : 'mx-auto max-w-7xl px-4 sm:px-6 lg:px-8';

  return (
    <WrapperTag
      id="tools-lab"
      className={wrapperClass}
    >
      <div className={innerContainerClass}>
        <BlurFadeIn>
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold text-[#059669]">
                تجربة مجانية تفاعلية قبل الاشتراك
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
                جرّب أدوات القيشاوي ونموذج التقييم بنفسك الآن
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[#475569] sm:text-base">
                احسب نقطة التعادل والربحية الحقيقية لحملتك، وحاكِ توسّع الميزانية ومؤشر
                LTV:CAC بعملتك المحلية قبل اتخاذ أي قرار إنفاق.
              </p>
            </div>

            {/* Segmented Mode Switcher */}
            <div
              role="tablist"
              aria-label="أدوات مختبر القيشاوي التفاعلية"
              className="grid grid-cols-2 sm:inline-flex w-full sm:w-fit items-center gap-1 rounded-2xl border border-slate-200 bg-white p-1.5"
            >
              <button
                id="tab-calculator"
                type="button"
                role="tab"
                aria-selected={activeTab === 'calculator'}
                aria-controls="panel-calculator"
                onClick={() => onTabChange('calculator')}
                className={`flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 rounded-xl px-3 sm:px-3.5 py-2.5 text-xs sm:text-sm font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#029CE2] ${
                  activeTab === 'calculator'
                    ? 'bg-[#0F172A] text-white'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                <Calculator className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>حاسبة ROAS و CAC</span>
              </button>
              <button
                id="tab-roi-simulator"
                type="button"
                role="tab"
                data-testid="lab-tab-roi-simulator"
                aria-selected={activeTab === 'roi-simulator'}
                aria-controls="panel-roi-simulator"
                onClick={() => onTabChange('roi-simulator')}
                className={`flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 rounded-xl px-3 sm:px-3.5 py-2.5 text-xs sm:text-sm font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#029CE2] ${
                  activeTab === 'roi-simulator'
                    ? 'bg-[#0F172A] text-white'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                <TrendingUp className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>محاكي التوسع و ROI</span>
              </button>
              <button
                id="tab-attribution"
                type="button"
                role="tab"
                data-testid="lab-tab-attribution"
                aria-selected={activeTab === 'attribution'}
                aria-controls="panel-attribution"
                onClick={() => onTabChange('attribution')}
                className={`flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 rounded-xl px-3 sm:px-3.5 py-2.5 text-xs sm:text-sm font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#029CE2] ${
                  activeTab === 'attribution'
                    ? 'bg-[#029CE2] text-white'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                <GitBranch className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>إسناد Meta و TikTok</span>
              </button>
              <button
                id="tab-grader"
                type="button"
                role="tab"
                aria-selected={activeTab === 'grader'}
                aria-controls="panel-grader"
                onClick={() => onTabChange('grader')}
                className={`flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 rounded-xl px-3 sm:px-3.5 py-2.5 text-xs sm:text-sm font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#029CE2] ${
                  activeTab === 'grader'
                    ? 'bg-[#0F172A] text-white'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                <ClipboardCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>تقييم المهمة</span>
              </button>
            </div>
          </div>
        </BlurFadeIn>

        {/* PANEL 1: LIVE ROAS / CAC & LTV CALCULATION LAB */}
        {activeTab === 'calculator' && (
          <div
            id="panel-calculator"
            role="tabpanel"
            aria-labelledby="tab-calculator"
            className="mt-8 rounded-[24px] border border-slate-200 bg-white p-5 sm:p-8"
          >
            {/* Top Mode Switcher, Presets & Currency Row */}
            <div className="flex flex-col gap-4 border-b border-slate-100 pb-5">
              {/* Primary Calculator Mode Bar (Quick / Full-Funnel LTV / Side-by-Side Budget Comparison) */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div
                  role="group"
                  aria-label="وضع الحساب"
                  className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-slate-200 bg-[#F8FAFC] p-1"
                >
                  <button
                    type="button"
                    data-testid="calc-mode-quick"
                    aria-pressed={calcMode === 'quick'}
                    onClick={() => setCalcMode('quick')}
                    className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                      calcMode === 'quick'
                        ? 'bg-white text-[#0F172A] border border-slate-200'
                        : 'text-[#475569] hover:text-[#0F172A]'
                    }`}
                  >
                    <Calculator className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>حساب سريع</span>
                  </button>
                  <button
                    type="button"
                    data-testid="calc-mode-advanced"
                    aria-pressed={calcMode === 'advanced'}
                    onClick={() => setCalcMode('advanced')}
                    className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                      calcMode === 'advanced'
                        ? 'bg-white text-[#0F172A] border border-slate-200'
                        : 'text-[#475569] hover:text-[#0F172A]'
                    }`}
                  >
                    <SlidersHorizontal className="h-3.5 w-3.5 text-[#059669]" aria-hidden="true" />
                    <span>وضع الفانل و LTV</span>
                  </button>
                  <button
                    type="button"
                    data-testid="calc-mode-compare"
                    aria-pressed={calcMode === 'compare'}
                    onClick={() => {
                      setCalcMode('compare');
                      trackEvent('ToolCalculate', { action: 'open_comparison_mode' });
                    }}
                    className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                      calcMode === 'compare'
                        ? 'bg-[#0F172A] text-white'
                        : 'text-[#059669] hover:bg-emerald-50/70'
                    }`}
                  >
                    <Columns2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>مقارنة ميزانيتين (A/B)</span>
                  </button>
                </div>

                {calcMode !== 'compare' && (
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      data-testid="save-slot-a-btn"
                      disabled={effectiveInput.adSpend <= 0}
                      onClick={() => handleSaveToComparisonSlot('A')}
                      className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer ${
                        lastSavedSlotNotice === 'A'
                          ? 'border-[#10B981] bg-emerald-50 text-[#059669]'
                          : 'border-slate-200 bg-white text-[#0F172A] hover:border-[#0F172A]'
                      }`}
                    >
                      {lastSavedSlotNotice === 'A' ? (
                        <Check className="h-3.5 w-3.5 text-[#059669]" aria-hidden="true" />
                      ) : (
                        <BookmarkPlus className="h-3.5 w-3.5 text-[#0F172A]" aria-hidden="true" />
                      )}
                      <span>
                        {lastSavedSlotNotice === 'A' ? 'تم الحفظ في A' : 'حفظ كـ A'}
                      </span>
                    </button>

                    <button
                      type="button"
                      data-testid="save-slot-b-btn"
                      disabled={effectiveInput.adSpend <= 0}
                      onClick={() => handleSaveToComparisonSlot('B')}
                      className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer ${
                        lastSavedSlotNotice === 'B'
                          ? 'border-[#10B981] bg-emerald-50 text-[#059669]'
                          : 'border-emerald-200 bg-emerald-50/40 text-[#059669] hover:border-[#10B981] hover:bg-emerald-50'
                      }`}
                    >
                      {lastSavedSlotNotice === 'B' ? (
                        <Check className="h-3.5 w-3.5 text-[#059669]" aria-hidden="true" />
                      ) : (
                        <BookmarkPlus className="h-3.5 w-3.5 text-[#059669]" aria-hidden="true" />
                      )}
                      <span>
                        {lastSavedSlotNotice === 'B' ? 'تم الحفظ في B' : 'حفظ كـ B'}
                      </span>
                    </button>

                    <button
                      type="button"
                      data-testid="calc-copy-summary-btn"
                      onClick={handleCopySummary}
                      className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#475569] transition-colors hover:border-slate-300 hover:text-[#0F172A] cursor-pointer"
                    >
                      {copiedSummary ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-[#059669]" aria-hidden="true" />
                          <span className="text-[#059669]">تم نسخ الملخص</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>نسخ الملخص</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      data-testid="calc-reset-btn"
                      onClick={handleResetCalculator}
                      className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#475569] transition-colors hover:border-slate-300 hover:text-[#0F172A] cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>إعادة ضبط</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Saved A/B Budget Quick Status Bar in Single Mode */}
              {calcMode !== 'compare' &&
                (comparisonState.slotASavedManually ||
                  comparisonState.slotBSavedManually) && (
                  <div
                    data-testid="saved-comparison-bar"
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200/80 bg-emerald-50/50 px-3.5 py-2 text-xs text-[#0F172A]"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-[#059669]">
                        الميزانيات المحفوظة للمقارنة:
                      </span>
                      <span>
                        A:{' '}
                        <strong className="font-semibold">
                          {comparisonState.scenarioA.name}
                        </strong>{' '}
                        (
                        <span dir="ltr" className="font-mono-num">
                          {formatCurrencyAmount(
                            comparisonState.scenarioA.input.adSpend,
                            comparisonState.scenarioA.input.currency
                          )}
                        </span>
                        )
                      </span>
                      <span aria-hidden="true" className="text-slate-400">
                        ·
                      </span>
                      <span>
                        B:{' '}
                        <strong className="font-semibold">
                          {comparisonState.scenarioB.name}
                        </strong>{' '}
                        (
                        <span dir="ltr" className="font-mono-num">
                          {formatCurrencyAmount(
                            comparisonState.scenarioB.input.adSpend,
                            comparisonState.scenarioB.input.currency
                          )}
                        </span>
                        )
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        data-testid="bar-export-pdf-btn"
                        disabled={exportingBarPdf}
                        onClick={handleQuickExportComparisonPdf}
                        className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg bg-[#10B981] px-3 py-1 text-xs font-bold text-[#0F172A] transition-colors hover:bg-[#059669] hover:text-white disabled:opacity-60 cursor-pointer"
                      >
                        <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{exportingBarPdf ? 'جارٍ التجهيز...' : 'تصدير تقرير PDF'}</span>
                      </button>
                      <button
                        type="button"
                        data-testid="open-compare-from-bar-btn"
                        onClick={() => setCalcMode('compare')}
                        className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg bg-[#0F172A] px-3 py-1 text-xs font-semibold text-white transition-colors hover:bg-slate-800 cursor-pointer"
                      >
                        <Columns2 className="h-3.5 w-3.5 text-[#34D399]" aria-hidden="true" />
                        <span>قارن A مقابل B الآن</span>
                      </button>
                    </div>
                  </div>
                )}

              {/* Quick-Fill Business Model & Regional Presets (Single-Budget Modes) */}
              {calcMode !== 'compare' && (
                <>
                  {/* Quick-Fill Business Model Benchmark Presets (E-commerce, B2B Lead Gen, SaaS) */}
                  <div className="rounded-2xl border border-slate-200/90 bg-[#F8FAFC] p-3.5 sm:p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-[#0F172A]">
                          معايير نماذج الأعمال (تعبئة فورية):
                        </span>
                        <span
                          dir="ltr"
                          className="font-mono-num text-[11px] font-medium text-[#059669]"
                        >
                          Quick-Fill Benchmarks
                        </span>
                      </div>
                      <span className="text-[11px] text-[#475569]">
                        اضغط لاختبار معايير السوق تلقائياً بعملتك الحالية (
                        <span dir="ltr" className="font-mono-num font-semibold text-[#0F172A]">
                          {currency}
                        </span>
                        )
                      </span>
                    </div>

                    <div
                      role="group"
                      aria-label="معايير نماذج الأعمال الجاهزة"
                      data-testid="business-model-presets"
                      className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3"
                    >
                      {BUSINESS_MODEL_PRESETS.map((model) => {
                        const isSelected = activePresetId === model.presetKey;
                        const Icon =
                          model.id === 'ecommerce'
                            ? ShoppingBag
                            : model.id === 'b2b'
                              ? Briefcase
                              : Cloud;
                        return (
                          <button
                            key={model.id}
                            type="button"
                            data-testid={`benchmark-preset-${model.id}`}
                            aria-pressed={isSelected}
                            onClick={() => handleApplyBusinessModel(model.id)}
                            className={`group flex items-start justify-between gap-3 rounded-xl border p-3 text-right transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10B981] ${
                              isSelected
                                ? 'border-[#10B981] bg-[#0F172A] text-white shadow-sm'
                                : 'border-slate-200 bg-white text-[#0F172A] hover:border-[#10B981]/70 hover:bg-emerald-50/30'
                            }`}
                          >
                            <div className="flex items-start gap-2.5">
                              <span
                                className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition-colors ${
                                  isSelected
                                    ? 'border-emerald-400/30 bg-[#10B981]/20 text-[#34D399]'
                                    : 'border-slate-200 bg-[#F8FAFC] text-[#059669] group-hover:border-emerald-200 group-hover:bg-emerald-50'
                                }`}
                              >
                                <Icon className="h-4 w-4" aria-hidden="true" />
                              </span>
                              <div>
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <span className="text-xs font-bold">
                                    {model.arabicLabel}
                                  </span>
                                  <span
                                    dir="ltr"
                                    className={`font-mono-num text-[11px] font-semibold ${
                                      isSelected ? 'text-[#38BDF8]' : 'text-[#0284C7]'
                                    }`}
                                  >
                                    {model.englishLabel}
                                  </span>
                                </div>
                                <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px]">
                                  <span
                                    dir="ltr"
                                    className={`font-mono-num ${
                                      isSelected ? 'text-emerald-300' : 'text-[#059669]'
                                    }`}
                                  >
                                    {model.targetRoasLabel}
                                  </span>
                                  <span
                                    className={
                                      isSelected ? 'text-slate-500' : 'text-slate-300'
                                    }
                                    aria-hidden="true"
                                  >
                                    ·
                                  </span>
                                  <span
                                    className={
                                      isSelected ? 'text-slate-300' : 'text-[#475569]'
                                    }
                                  >
                                    {model.targetMarginLabel}
                                  </span>
                                </div>
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    {activeBusinessModel && (
                      <div
                        data-testid="active-benchmark-note"
                        className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200/80 bg-emerald-50/60 px-3.5 py-2 text-xs text-[#0F172A]"
                      >
                        <p className="leading-relaxed">
                          <span className="font-bold text-[#059669]">
                            معيار {activeBusinessModel.arabicLabel}:{' '}
                          </span>
                          {activeBusinessModel.benchmarkSummary}
                        </p>
                        <span
                          dir="ltr"
                          className="font-mono-num shrink-0 rounded-md border border-emerald-300/70 bg-white px-2 py-0.5 text-[11px] font-semibold text-[#059669]"
                        >
                          {activeBusinessModel.targetLtvCacLabel}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-semibold text-[#475569]">
                        سيناريوهات إقليمية:
                      </span>
                      {REGIONAL_CALCULATOR_PRESETS.map((preset) => {
                        const isSelected = activePresetId === preset.id;
                        const isLosingPreset = preset.id === 'audit-losing';
                        return (
                          <button
                            key={preset.id}
                            type="button"
                            data-testid={`preset-${preset.id}`}
                            onClick={() => handleApplyPreset(preset.id)}
                            className={`whitespace-nowrap shrink-0 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                              isSelected
                                ? 'border-[#0F172A] bg-[#0F172A] text-white'
                                : isLosingPreset
                                  ? 'border-amber-200 bg-amber-50/70 text-amber-800 hover:border-amber-300'
                                  : 'border-slate-200 bg-[#F8FAFC] text-[#475569] hover:border-slate-300 hover:text-[#0F172A]'
                            }`}
                          >
                            {preset.label}
                          </button>
                        );
                      })}
                    </div>

                    {/* Currency Switcher */}
                    <div
                      role="group"
                      aria-label="عملة الحاسبة"
                      className="inline-flex w-fit items-center gap-1 rounded-xl border border-slate-200 bg-[#F8FAFC] p-1"
                    >
                      {CURRENCY_LIST.map((c) => (
                        <button
                          key={c.code}
                          type="button"
                          aria-pressed={currency === c.code}
                          onClick={() => {
                            onCurrencyChange(c.code);
                            trackEvent('CurrencySwitch', {
                              currency: c.code,
                              source: 'calculator',
                            });
                          }}
                          className={`whitespace-nowrap shrink-0 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                            currency === c.code
                              ? 'bg-[#0F172A] text-white'
                              : 'text-[#475569] hover:text-[#0F172A]'
                          }`}
                        >
                          <span dir="ltr" className="font-mono-num">
                            {c.code}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>

            {calcMode === 'compare' ? (
              <ScenarioComparisonPanel
                siteTheme={siteTheme}
                scenarioA={comparisonState.scenarioA}
                scenarioB={comparisonState.scenarioB}
                slotASavedManually={comparisonState.slotASavedManually}
                slotBSavedManually={comparisonState.slotBSavedManually}
                leadName={unlockedLead?.fullName}
                onUpdateSlot={handleUpdateComparisonSlot}
                onRenameSlot={handleRenameComparisonSlot}
                onImportCurrentToSlot={handleSaveToComparisonSlot}
                onLoadSlotToSingle={handleLoadSlotToSingle}
                onCloneAToB={handleCloneAToB}
                onSwapSlots={handleSwapComparisonSlots}
                onResetComparison={handleResetComparison}
              />
            ) : (
            <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
              {/* Inputs Column */}
              <div className="space-y-5 lg:col-span-5">
                {/* Ad Spend with synchronized slider */}
                <div>
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="calc-ad-spend"
                      className="text-xs font-semibold text-[#0F172A]"
                    >
                      الإنفاق الإعلاني الشهري ({calcInput.currency})
                    </label>
                    <span
                      dir="ltr"
                      className="font-mono-num text-xs font-bold text-[#0284C7]"
                    >
                      {formatCurrencyAmount(calcInput.adSpend, calcInput.currency)}
                    </span>
                  </div>
                  <input
                    id="calc-ad-spend"
                    type="number"
                    min={0}
                    step={100}
                    dir="ltr"
                    value={calcInput.adSpend}
                    onChange={(e) => handleNumericChange('adSpend', e.target.value)}
                    className="font-mono-num mt-1.5 w-full rounded-xl border border-slate-300 bg-[#F8FAFC] px-3.5 py-2.5 text-sm font-semibold text-[#0F172A] focus:border-[#10B981] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#10B981]/25"
                  />
                  <input
                    aria-label="شريط تعديل الإنفاق الإعلاني"
                    type="range"
                    min={0}
                    max={spendMax}
                    step={SPEND_SLIDER_STEP[calcInput.currency]}
                    value={Math.min(spendMax, calcInput.adSpend)}
                    onChange={(e) => handleNumericChange('adSpend', e.target.value)}
                    className="mt-2 h-1.5 w-full cursor-pointer accent-[#0EA5E9]"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="calc-orders"
                      className="block text-xs font-semibold text-[#0F172A]"
                    >
                      عدد الطلبات / المبيعات
                    </label>
                    <input
                      id="calc-orders"
                      type="number"
                      min={0}
                      step={1}
                      dir="ltr"
                      value={calcInput.orders}
                      onChange={(e) => handleNumericChange('orders', e.target.value)}
                      className="font-mono-num mt-1.5 w-full rounded-xl border border-slate-300 bg-[#F8FAFC] px-3.5 py-2.5 text-sm font-semibold text-[#0F172A] focus:border-[#10B981] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#10B981]/25"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="calc-aov"
                      className="block text-xs font-semibold text-[#0F172A]"
                    >
                      متوسط قيمة الطلب AOV ({calcInput.currency})
                    </label>
                    <input
                      id="calc-aov"
                      type="number"
                      min={0}
                      step={5}
                      dir="ltr"
                      value={calcInput.aov}
                      onChange={(e) => handleNumericChange('aov', e.target.value)}
                      className="font-mono-num mt-1.5 w-full rounded-xl border border-slate-300 bg-[#F8FAFC] px-3.5 py-2.5 text-sm font-semibold text-[#0F172A] focus:border-[#10B981] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#10B981]/25"
                    />
                  </div>
                </div>

                {/* Gross Margin Slider */}
                <div>
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="calc-margin"
                      className="text-xs font-semibold text-[#0F172A]"
                    >
                      هامش الربح الإجمالي قبل الإعلانات (Gross Margin)
                    </label>
                    <span
                      dir="ltr"
                      className="font-mono-num text-sm font-bold text-[#059669]"
                    >
                      {calcInput.grossMarginPct}%
                    </span>
                  </div>
                  <input
                    id="calc-margin"
                    type="range"
                    min={10}
                    max={85}
                    step={1}
                    value={calcInput.grossMarginPct}
                    onChange={(e) =>
                      handleNumericChange('grossMarginPct', e.target.value)
                    }
                    className="mt-2 h-2 w-full cursor-pointer accent-[#10B981]"
                  />
                  <div
                    dir="ltr"
                    className="font-mono-num mt-1 flex justify-between text-[11px] text-[#475569]"
                  >
                    <span>10%</span>
                    <span>50%</span>
                    <span>85%</span>
                  </div>
                </div>

                {/* Full Funnel & LTV Controls (Visible in Advanced Mode) */}
                {calcMode === 'advanced' && (
                  <div
                    data-testid="calc-advanced-panel"
                    className="space-y-4 rounded-2xl border border-slate-200 bg-[#F8FAFC] p-4"
                  >
                    <div className="flex items-center justify-between border-b border-slate-200/80 pb-2.5">
                      <span className="text-xs font-bold text-[#0F172A]">
                        متغيرات الفانل وتكلفة التنفيذ و LTV
                      </span>
                      <span className="text-[11px] text-[#475569]">
                        دقة محاسبية أعلى
                      </span>
                    </div>

                    <div>
                      <div className="flex items-center justify-between">
                        <label
                          htmlFor="calc-fulfillment"
                          className="text-xs font-semibold text-[#0F172A]"
                        >
                          تكلفة الشحن وبوابات الدفع / طلب ({calcInput.currency})
                        </label>
                        <span dir="ltr" className="font-mono-num text-xs font-semibold text-[#475569]">
                          {formatCurrencyAmount(calcInput.fulfillmentFeePerOrder ?? 0, calcInput.currency)}
                        </span>
                      </div>
                      <input
                        id="calc-fulfillment"
                        type="number"
                        min={0}
                        step={1}
                        dir="ltr"
                        value={calcInput.fulfillmentFeePerOrder ?? 0}
                        onChange={(e) =>
                          handleNumericChange('fulfillmentFeePerOrder', e.target.value)
                        }
                        className="font-mono-num mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-[#0F172A] focus:border-[#10B981] focus:outline-none focus:ring-2 focus:ring-[#10B981]/25"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between">
                        <label
                          htmlFor="calc-repeat"
                          className="text-xs font-semibold text-[#0F172A]"
                        >
                          متوسط تكرار الشراء للعميل (12 شهراً)
                        </label>
                        <span
                          dir="ltr"
                          className="font-mono-num text-xs font-bold text-[#059669]"
                        >
                          {(calcInput.repeatPurchases ?? 1).toFixed(1)}x
                        </span>
                      </div>
                      <input
                        id="calc-repeat"
                        type="range"
                        min={1}
                        max={5}
                        step={0.1}
                        value={calcInput.repeatPurchases ?? 1}
                        onChange={(e) =>
                          handleNumericChange('repeatPurchases', e.target.value)
                        }
                        className="mt-1.5 h-1.5 w-full cursor-pointer accent-[#10B981]"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between">
                        <label
                          htmlFor="calc-cvr"
                          className="text-xs font-semibold text-[#0F172A]"
                        >
                          معدل تحويل المتجر (CVR %)
                        </label>
                        <span
                          dir="ltr"
                          className="font-mono-num text-xs font-bold text-[#0284C7]"
                        >
                          {(calcInput.conversionRatePct ?? 2.2).toFixed(1)}%
                        </span>
                      </div>
                      <input
                        id="calc-cvr"
                        type="range"
                        min={0.5}
                        max={8}
                        step={0.1}
                        value={calcInput.conversionRatePct ?? 2.2}
                        onChange={(e) =>
                          handleNumericChange('conversionRatePct', e.target.value)
                        }
                        className="mt-1.5 h-1.5 w-full cursor-pointer accent-[#0EA5E9]"
                      />
                      <div className="mt-1.5 flex items-center justify-between text-[11px] text-[#475569]">
                        <span>
                          النقرات المقدرة:{' '}
                          <strong dir="ltr" className="font-mono-num text-[#0F172A]">
                            {calcResult.estimatedClicks.toLocaleString('en-US')}
                          </strong>
                        </span>
                        <span>
                          تكلفة النقرة الضمنية:{' '}
                          <strong dir="ltr" className="font-mono-num text-[#0F172A]">
                            {formatCurrencyAmount(calcResult.impliedCpc, calcInput.currency)}
                          </strong>
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Live Diagnostic Verdict Box */}
                <div
                  data-testid="calc-diagnostic-verdict"
                  className={`rounded-2xl border p-4 ${
                    calcResult.status === 'profitable'
                      ? 'border-emerald-200 bg-emerald-50/70'
                      : calcResult.status === 'breakeven'
                        ? 'border-sky-200 bg-sky-50/70'
                        : 'border-amber-200 bg-amber-50/80'
                  }`}
                >
                  <div className="flex items-center gap-2 text-xs font-bold text-[#0F172A]">
                    {calcResult.status === 'profitable' ? (
                      <TrendingUp
                        className="h-4 w-4 shrink-0 text-[#059669]"
                        aria-hidden="true"
                      />
                    ) : (
                      <AlertTriangle
                        className={`h-4 w-4 shrink-0 ${
                          calcResult.status === 'losing'
                            ? 'text-amber-700'
                            : 'text-[#0284C7]'
                        }`}
                        aria-hidden="true"
                      />
                    )}
                    <span>التشخيص الفوري: {calcResult.statusLabel}</span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-[#334155]">
                    {calcResult.diagnosticNote}
                  </p>
                </div>
              </div>

              {/* Outputs, Interactive Charts & Lead Capture Column */}
              <div className="flex flex-col justify-between gap-5 lg:col-span-7">
                <div className="space-y-4">
                  {/* 4 Key KPI Cards */}
                  <div className="grid grid-cols-2 gap-3.5">
                    <div className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-4 transition-colors duration-300">
                      <p className="text-xs font-medium text-[#475569]">
                        العائد الفعلي ROAS
                      </p>
                      <p
                        dir="ltr"
                        data-testid="calc-roas-value"
                        className={`font-mono-num mt-1.5 text-2xl sm:text-3xl font-bold text-right transition-colors duration-300 ${
                          calcResult.roas >= calcResult.breakEvenRoas
                            ? 'text-[#059669]'
                            : 'text-amber-700'
                        }`}
                      >
                        <AnimatedMetric
                          value={calcResult.roas}
                          format={(n) => `${n.toFixed(2)}x`}
                        />
                      </p>
                      <p className="mt-1 text-[11px] text-[#475569]">
                        نقطة التعادل:{' '}
                        <span
                          dir="ltr"
                          data-testid="calc-breakeven-value"
                          className="font-mono-num font-semibold text-[#0F172A]"
                        >
                          <AnimatedMetric
                            value={calcResult.breakEvenRoas}
                            format={(n) => `${n.toFixed(2)}x`}
                          />
                        </span>
                      </p>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-4 transition-colors duration-300">
                      <p className="text-xs font-medium text-[#475569]">
                        تكلفة الاستحواذ CAC
                      </p>
                      <p
                        dir="ltr"
                        data-testid="calc-cac-value"
                        className={`font-mono-num mt-1.5 text-2xl sm:text-3xl font-bold text-right transition-colors duration-300 ${
                          calcResult.cac <= calcResult.maxAllowableCac
                            ? 'text-[#0F172A]'
                            : 'text-amber-700'
                        }`}
                      >
                        <AnimatedMetric
                          value={calcResult.cac}
                          resetKey={calcInput.currency}
                          format={(n) => formatCurrencyAmount(n, calcInput.currency)}
                        />
                      </p>
                      <p className="mt-1 text-[11px] text-[#475569]">
                        الحد الأقصى المربح:{' '}
                        <span
                          dir="ltr"
                          className="font-mono-num font-semibold text-[#0284C7]"
                        >
                          <AnimatedMetric
                            value={calcResult.maxAllowableCac}
                            resetKey={calcInput.currency}
                            format={(n) => formatCurrencyAmount(n, calcInput.currency)}
                          />
                        </span>
                      </p>
                      {/* Smooth CAC vs. Max Allowable CAC Utilization Bar */}
                      <div
                        className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200/80"
                        title="نسبة تكلفة الاستحواذ CAC إلى الحد الأقصى المربح"
                      >
                        <motion.div
                          data-testid="calc-cac-gauge-bar"
                          className={`h-full rounded-full transition-colors duration-300 ${
                            calcResult.cac <= calcResult.maxAllowableCac * 0.8
                              ? 'bg-[#10B981]'
                              : calcResult.cac <= calcResult.maxAllowableCac
                                ? 'bg-[#0EA5E9]'
                                : 'bg-amber-500'
                          }`}
                          initial={false}
                          animate={{
                            width: `${computeCacHealthPercent(
                              calcResult.cac,
                              calcResult.maxAllowableCac
                            )}%`,
                          }}
                          transition={{
                            duration: prefersReducedMotion ? 0 : 0.48,
                            ease: CHART_EASE,
                          }}
                        />
                      </div>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-4">
                      <p className="text-xs font-medium text-[#475569]">
                        إجمالي الإيرادات الشهرية
                      </p>
                      <p
                        dir="ltr"
                        data-testid="calc-revenue-value"
                        className="font-mono-num mt-1.5 text-xl sm:text-2xl font-bold text-[#0F172A] text-right"
                      >
                        <AnimatedMetric
                          value={calcResult.revenue}
                          resetKey={calcInput.currency}
                          format={(n) => formatCurrencyAmount(n, calcInput.currency)}
                        />
                      </p>
                      <p className="mt-1 text-[11px] text-[#475569]">
                        الربح الإجمالي:{' '}
                        <span dir="ltr" className="font-mono-num font-semibold">
                          <AnimatedMetric
                            value={calcResult.grossProfit}
                            resetKey={calcInput.currency}
                            format={(n) => formatCurrencyAmount(n, calcInput.currency)}
                          />
                        </span>
                      </p>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-[#0F172A] p-4 text-white">
                      <p className="text-xs font-medium text-slate-300">
                        صافي الربح بعد الإعلانات
                      </p>
                      <p
                        dir="ltr"
                        data-testid="calc-net-profit-value"
                        className={`font-mono-num mt-1.5 text-xl sm:text-2xl font-bold text-right transition-colors duration-300 ${
                          calcResult.netProfit >= 0 ? 'text-[#10B981]' : 'text-amber-400'
                        }`}
                      >
                        <AnimatedMetric
                          value={calcResult.netProfit}
                          resetKey={calcInput.currency}
                          format={(n) =>
                            `${n < 0 ? '-' : ''}${formatCurrencyAmount(
                              Math.abs(n),
                              calcInput.currency
                            )}`
                          }
                        />
                      </p>
                      <p className="mt-1 text-[11px] text-slate-300">
                        صافي الهامش:{' '}
                        <span dir="ltr" className="font-mono-num font-semibold">
                          <AnimatedMetric
                            value={calcResult.profitMarginAfterAdsPct}
                            format={(n) => `${n.toFixed(1)}%`}
                          />
                        </span>
                      </p>
                    </div>
                  </div>

                  {/* Compact LTV & Payback Economics Strip */}
                  <div className="grid grid-cols-3 divide-x divide-x-reverse divide-slate-200 rounded-2xl border border-slate-200 bg-white py-3 text-center">
                    <div className="px-2">
                      <p className="text-[11px] text-[#475569]">القيمة الدائمة LTV</p>
                      <p
                        dir="ltr"
                        data-testid="calc-ltv-value"
                        className="font-mono-num mt-0.5 text-sm font-bold text-[#0F172A]"
                      >
                        <AnimatedMetric
                          value={calcResult.ltv}
                          resetKey={calcInput.currency}
                          format={(n) => formatCurrencyAmount(n, calcInput.currency)}
                        />
                      </p>
                    </div>
                    <div className="px-2">
                      <p className="text-[11px] text-[#475569]">نسبة LTV : CAC</p>
                      <p
                        dir="ltr"
                        data-testid="calc-ltv-cac-value"
                        className={`font-mono-num mt-0.5 text-sm font-bold transition-colors duration-300 ${
                          calcResult.ltvToCac >= 3
                            ? 'text-[#059669]'
                            : calcResult.ltvToCac >= 1.5
                              ? 'text-[#0284C7]'
                              : 'text-amber-700'
                        }`}
                      >
                        <AnimatedMetric
                          value={calcResult.ltvToCac}
                          format={(n) => `${n.toFixed(2)}x`}
                        />
                      </p>
                    </div>
                    <div className="px-2">
                      <p className="text-[11px] text-[#475569]">استرداد CAC</p>
                      <p
                        data-testid="calc-payback-value"
                        className="mt-0.5 text-sm font-bold text-[#0F172A]"
                      >
                        {calcResult.cacPaybackOrders > 0 ? (
                          <>
                            <span dir="ltr" className="font-mono-num">
                              <AnimatedMetric
                                value={calcResult.cacPaybackOrders}
                                format={(n) => n.toFixed(1)}
                              />
                            </span>{' '}
                            <span className="text-xs font-semibold text-[#475569]">طلب</span>
                          </>
                        ) : (
                          '—'
                        )}
                      </p>
                    </div>
                  </div>

                  {/* Media Buyer Decision KPIs Suite */}
                  <div
                    data-testid="media-buyer-kpis-panel"
                    className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3.5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2.5 border-b border-slate-100 pb-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-bold text-[#0F172A]">
                            مؤشرات قرار الميديا باير
                          </span>
                          <span
                            data-testid="media-buyer-decision-badge"
                            className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${
                              mediaBuyerKpis.decision === 'scale'
                                ? 'bg-emerald-50 text-[#059669] border border-emerald-200/80'
                                : mediaBuyerKpis.decision === 'optimize'
                                  ? 'bg-sky-50 text-[#0284C7] border border-sky-200/80'
                                  : mediaBuyerKpis.decision === 'pause'
                                    ? 'bg-amber-50 text-amber-800 border border-amber-200/80'
                                    : 'bg-slate-100 text-[#475569]'
                            }`}
                          >
                            {mediaBuyerKpis.decisionBadge}
                          </span>
                        </div>
                        <p className="mt-1 text-xs font-semibold text-[#0F172A]">
                          {mediaBuyerKpis.decisionTitle}
                        </p>
                        <p className="mt-0.5 text-[11px] leading-relaxed text-[#475569]">
                          {mediaBuyerKpis.decisionSummary}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                      {/* POAS */}
                      <div className="rounded-xl border border-slate-200/80 bg-[#F8FAFC] p-3">
                        <p className="text-[10px] font-semibold text-[#475569]">
                          ربح الإعلان POAS
                        </p>
                        <p
                          dir="ltr"
                          data-testid="calc-poas-value"
                          className={`font-mono-num mt-1 text-base font-bold text-right ${
                            mediaBuyerKpis.poas >= 1.25
                              ? 'text-[#059669]'
                              : mediaBuyerKpis.poas >= 0.95
                                ? 'text-[#0284C7]'
                                : 'text-amber-700'
                          }`}
                        >
                          <AnimatedMetric
                            value={mediaBuyerKpis.poas}
                            format={(n) => `${n.toFixed(2)}x`}
                          />
                        </p>
                        <p className="mt-0.5 text-[10px] text-[#475569]">
                          التعادل: <span dir="ltr" className="font-mono-num font-semibold">1.00x</span>
                        </p>
                      </div>

                      {/* ACoS / Spend to Revenue % */}
                      <div className="rounded-xl border border-slate-200/80 bg-[#F8FAFC] p-3">
                        <p className="text-[10px] font-semibold text-[#475569]">
                          نسبة الإنفاق ACoS
                        </p>
                        <p
                          dir="ltr"
                          data-testid="calc-acos-value"
                          className="font-mono-num mt-1 text-base font-bold text-[#0F172A] text-right"
                        >
                          <AnimatedMetric
                            value={mediaBuyerKpis.adSpendToRevenuePct}
                            format={(n) => `${n.toFixed(1)}%`}
                          />
                        </p>
                        <p className="mt-0.5 text-[10px] text-[#475569]">
                          من إجمالي الإيراد
                        </p>
                      </div>

                      {/* Recommended Cost Cap / tCPA */}
                      <div className="rounded-xl border border-slate-200/80 bg-[#F8FAFC] p-3">
                        <p className="text-[10px] font-semibold text-[#475569]">
                          سقف Cost Cap المقترح
                        </p>
                        <p
                          dir="ltr"
                          data-testid="calc-target-tcpa-value"
                          className="font-mono-num mt-1 text-base font-bold text-[#0284C7] text-right"
                        >
                          <AnimatedMetric
                            value={mediaBuyerKpis.targetScaleCac}
                            resetKey={calcInput.currency}
                            format={(n) => formatCurrencyAmount(n, calcInput.currency)}
                          />
                        </p>
                        <p className="mt-0.5 text-[10px] text-[#475569]">
                          هامش أمان:{' '}
                          <span
                            dir="ltr"
                            className={`font-mono-num font-semibold ${
                              mediaBuyerKpis.cpaHeadroomPct >= 0
                                ? 'text-[#059669]'
                                : 'text-amber-700'
                            }`}
                          >
                            {mediaBuyerKpis.cpaHeadroomPct >= 0 ? '+' : ''}
                            {mediaBuyerKpis.cpaHeadroomPct.toFixed(0)}%
                          </span>
                        </p>
                      </div>

                      {/* EPC vs Max CPC */}
                      <div className="rounded-xl border border-slate-200/80 bg-[#F8FAFC] p-3">
                        <p className="text-[10px] font-semibold text-[#475569]">
                          العائد لكل نقرة EPC
                        </p>
                        <p
                          dir="ltr"
                          data-testid="calc-epc-value"
                          className="font-mono-num mt-1 text-base font-bold text-[#0F172A] text-right"
                        >
                          <AnimatedMetric
                            value={mediaBuyerKpis.revenuePerClick}
                            resetKey={calcInput.currency}
                            format={(n) =>
                              calcInput.currency === 'USD'
                                ? `$${n.toFixed(2)}`
                                : `${n.toFixed(n < 10 ? 2 : 1)} ${calcInput.currency}`
                            }
                          />
                        </p>
                        <p className="mt-0.5 text-[10px] text-[#475569]">
                          أقصى CPC:{' '}
                          <span dir="ltr" className="font-mono-num font-semibold text-[#0F172A]">
                            {calcInput.currency === 'USD'
                              ? `$${mediaBuyerKpis.maxAllowableCpc.toFixed(2)}`
                              : `${mediaBuyerKpis.maxAllowableCpc.toFixed(
                                  mediaBuyerKpis.maxAllowableCpc < 10 ? 2 : 1
                                )} ${calcInput.currency}`}
                          </span>
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Interactive Recharts Analytics Card (Unit Economics Breakdown / What-If Scaling) */}
                  <div className="rounded-2xl border border-slate-200 bg-white p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                      <div className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-[#F8FAFC] p-1">
                        <button
                          type="button"
                          data-testid="calc-chart-tab-breakdown"
                          onClick={() => setChartView('breakdown')}
                          className={`relative inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                            chartView === 'breakdown'
                              ? 'text-white'
                              : 'text-[#475569] hover:text-[#0F172A]'
                          }`}
                        >
                          {chartView === 'breakdown' && (
                            <motion.span
                              layoutId="calcChartActiveTab"
                              transition={{
                                duration: prefersReducedMotion ? 0 : 0.28,
                                ease: CHART_EASE,
                              }}
                              className="absolute inset-0 rounded-lg bg-[#0F172A]"
                              aria-hidden="true"
                            />
                          )}
                          <BarChart3 className="relative z-10 h-3.5 w-3.5" aria-hidden="true" />
                          <span className="relative z-10">تحليل الربحية</span>
                        </button>
                        <button
                          type="button"
                          data-testid="calc-chart-tab-scaling"
                          onClick={() => setChartView('scaling')}
                          className={`relative inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                            chartView === 'scaling'
                              ? 'text-white'
                              : 'text-[#475569] hover:text-[#0F172A]'
                          }`}
                        >
                          {chartView === 'scaling' && (
                            <motion.span
                              layoutId="calcChartActiveTab"
                              transition={{
                                duration: prefersReducedMotion ? 0 : 0.28,
                                ease: CHART_EASE,
                              }}
                              className="absolute inset-0 rounded-lg bg-[#0F172A]"
                              aria-hidden="true"
                            />
                          )}
                          <Layers className="relative z-10 h-3.5 w-3.5" aria-hidden="true" />
                          <span className="relative z-10">محاكي التوسع &ldquo;ماذا لو؟&rdquo;</span>
                        </button>
                      </div>

                      <span className="text-[11px] font-medium text-[#475569]">
                        {chartView === 'breakdown'
                          ? `توزيع الإيراد مقابل التكاليف (${calcInput.currency})`
                          : 'منحنى توسيع الميزانية 0.5x → 3.0x'}
                      </span>
                    </div>

                    <AnimatePresence mode="wait" initial={false}>
                      {chartView === 'breakdown' ? (
                        <motion.div
                          key="chart-breakdown"
                          initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
                          transition={{
                            duration: prefersReducedMotion ? 0 : 0.28,
                            ease: CHART_EASE,
                          }}
                          className="mt-3"
                        >
                          <div className="h-52 w-full" dir="ltr" data-testid="calc-breakdown-chart">
                            <ResponsiveContainer width="100%" height="100%">
                              <BarChart
                                data={breakdownData}
                                margin={{ top: 10, right: 12, left: 0, bottom: 4 }}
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
                                  width={48}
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
                                  formatter={(value) => {
                                    const num = Number(value ?? 0);
                                    return [
                                      `${num < 0 ? '-' : ''}${formatCurrencyAmount(Math.abs(num), calcInput.currency)}`,
                                      'القيمة',
                                    ];
                                  }}
                                />
                                <Bar
                                  dataKey="amount"
                                  radius={[6, 6, 0, 0]}
                                  maxBarSize={44}
                                  isAnimationActive={!prefersReducedMotion}
                                  animationBegin={0}
                                  animationDuration={460}
                                  animationEasing="ease-out"
                                >
                                  {breakdownData.map((entry) => (
                                    <Cell
                                      key={entry.id}
                                      fill={
                                        isDark && entry.fill === '#0F172A'
                                          ? '#38BDF8'
                                          : entry.fill
                                      }
                                      style={{ transition: 'fill 360ms ease' }}
                                    />
                                  ))}
                                </Bar>
                              </BarChart>
                            </ResponsiveContainer>
                          </div>
                        </motion.div>
                      ) : (
                        <motion.div
                          key="chart-scaling"
                          initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
                          transition={{
                            duration: prefersReducedMotion ? 0 : 0.28,
                            ease: CHART_EASE,
                          }}
                          className="mt-3 space-y-3"
                          data-testid="calc-scaling-simulator"
                        >
                          {/* What-If Controls */}
                          <div className="grid grid-cols-1 gap-3 rounded-xl bg-[#F8FAFC] p-3 sm:grid-cols-2">
                            <div>
                              <div className="flex items-center justify-between text-[11px]">
                                <label htmlFor="whatif-cac" className="font-semibold text-[#0F172A]">
                                  تحسين / تغيّر CAC
                                </label>
                                <span
                                  dir="ltr"
                                  className={`font-mono-num font-bold ${
                                    whatIfCacPct <= 0 ? 'text-[#059669]' : 'text-amber-700'
                                  }`}
                                >
                                  {whatIfCacPct > 0 ? `+${whatIfCacPct}%` : `${whatIfCacPct}%`}
                                </span>
                              </div>
                              <input
                                id="whatif-cac"
                                data-testid="whatif-cac-slider"
                                type="range"
                                min={-30}
                                max={30}
                                step={5}
                                value={whatIfCacPct}
                                onChange={(e) => setWhatIfCacPct(Number(e.target.value))}
                                className="mt-1.5 h-1.5 w-full cursor-pointer accent-[#10B981]"
                              />
                            </div>

                            <div>
                              <div className="flex items-center justify-between text-[11px]">
                                <label htmlFor="whatif-aov" className="font-semibold text-[#0F172A]">
                                  رفع / تغيّر متوسط السلة AOV
                                </label>
                                <span
                                  dir="ltr"
                                  className={`font-mono-num font-bold ${
                                    whatIfAovPct >= 0 ? 'text-[#0284C7]' : 'text-amber-700'
                                  }`}
                                >
                                  {whatIfAovPct > 0 ? `+${whatIfAovPct}%` : `${whatIfAovPct}%`}
                                </span>
                              </div>
                              <input
                                id="whatif-aov"
                                data-testid="whatif-aov-slider"
                                type="range"
                                min={-20}
                                max={40}
                                step={5}
                                value={whatIfAovPct}
                                onChange={(e) => setWhatIfAovPct(Number(e.target.value))}
                                className="mt-1.5 h-1.5 w-full cursor-pointer accent-[#0EA5E9]"
                              />
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                            <label className="inline-flex cursor-pointer items-center gap-2 text-[#475569]">
                              <input
                                type="checkbox"
                                checked={diminishingReturns}
                                onChange={(e) => setDiminishingReturns(e.target.checked)}
                                className="h-3.5 w-3.5 accent-[#0F172A]"
                              />
                              <span>محاكاة ارتفاع CPA الواقعي عند التوسع (+12% لكل مضاعفة)</span>
                            </label>
                            {doubleScalePoint && (
                              <span className="font-semibold text-[#0F172A]">
                                ربح مضاعفة الميزانية (2x):{' '}
                                <span
                                  dir="ltr"
                                  className={`font-mono-num transition-colors duration-300 ${
                                    doubleScalePoint.netProfit >= 0
                                      ? 'text-[#059669]'
                                      : 'text-amber-700'
                                  }`}
                                >
                                  <AnimatedMetric
                                    value={doubleScalePoint.netProfit}
                                    resetKey={calcInput.currency}
                                    format={(n) =>
                                      `${n < 0 ? '-' : ''}${formatCurrencyAmount(
                                        Math.abs(n),
                                        calcInput.currency
                                      )}`
                                    }
                                  />
                                </span>
                              </span>
                            )}
                          </div>

                          <div className="h-52 w-full" dir="ltr" data-testid="calc-scaling-chart">
                            <ResponsiveContainer width="100%" height="100%">
                              <ComposedChart
                                data={scalingData}
                                margin={{ top: 10, right: 12, left: 0, bottom: 4 }}
                              >
                                <CartesianGrid
                                  strokeDasharray="3 3"
                                  stroke={isDark ? '#1E293B' : '#E2E8F0'}
                                  vertical={false}
                                />
                                <XAxis
                                  dataKey="multiplierLabel"
                                  tick={{ fontSize: 11, fill: isDark ? '#94A3B8' : '#475569' }}
                                  axisLine={{ stroke: isDark ? '#334155' : '#E2E8F0' }}
                                  tickLine={false}
                                />
                                <YAxis
                                  tickFormatter={formatCompactTick}
                                  tick={{ fontSize: 11, fill: isDark ? '#94A3B8' : '#64748B' }}
                                  axisLine={false}
                                  tickLine={false}
                                  width={48}
                                />
                                <ReferenceLine y={0} stroke={isDark ? '#475569' : '#94A3B8'} />
                                <Tooltip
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
                                      `${num < 0 ? '-' : ''}${formatCurrencyAmount(Math.abs(num), calcInput.currency)}`,
                                      name === 'revenue' ? 'الإيرادات المتوقعة' : 'صافي الربح المتوقع',
                                    ];
                                  }}
                                />
                                <Bar
                                  dataKey="revenue"
                                  fill={isDark ? '#334155' : '#CBD5E1'}
                                  radius={[6, 6, 0, 0]}
                                  maxBarSize={36}
                                  isAnimationActive={!prefersReducedMotion}
                                  animationBegin={0}
                                  animationDuration={480}
                                  animationEasing="ease-out"
                                />
                                <Line
                                  type="monotone"
                                  dataKey="netProfit"
                                  stroke={isDark ? '#F8FAFC' : '#0F172A'}
                                  strokeWidth={2.5}
                                  dot={{ r: 4, fill: isDark ? '#F8FAFC' : '#0F172A' }}
                                  activeDot={{ r: 6, stroke: isDark ? '#F8FAFC' : '#0F172A', strokeWidth: 2, fill: isDark ? '#0F172A' : '#F8FAFC' }}
                                  isAnimationActive={!prefersReducedMotion}
                                  animationBegin={40}
                                  animationDuration={520}
                                  animationEasing="ease-out"
                                />
                              </ComposedChart>
                            </ResponsiveContainer>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Visual Break-Even Gauge */}
                  <div className="rounded-2xl border border-slate-200 bg-white p-4">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#0F172A]">
                        مؤشر الأمان مقابل نقطة التعادل (Break-Even ROAS)
                      </span>
                      <span dir="ltr" className="font-mono-num text-[#475569]">
                        <AnimatedMetric
                          value={calcResult.roas}
                          format={(n) => `${n.toFixed(2)}x`}
                        />{' '}
                        /{' '}
                        <AnimatedMetric
                          value={calcResult.breakEvenRoas}
                          format={(n) => `${n.toFixed(2)}x`}
                        />
                      </span>
                    </div>
                    <div className="relative mt-2.5 h-3 w-full overflow-hidden rounded-full bg-slate-100">
                      <motion.div
                        data-testid="calc-roas-gauge-bar"
                        className={`h-full rounded-full transition-colors duration-300 ${
                          calcResult.status === 'profitable'
                            ? 'bg-[#10B981]'
                            : calcResult.status === 'breakeven'
                              ? 'bg-[#0EA5E9]'
                              : 'bg-amber-500'
                        }`}
                        initial={false}
                        animate={{ width: `${roasBarPercent}%` }}
                        transition={{
                          duration: prefersReducedMotion ? 0 : 0.52,
                          ease: CHART_EASE,
                        }}
                      />
                      <motion.div
                        aria-hidden="true"
                        title="نقطة التعادل"
                        className="absolute inset-y-0 w-0.5 bg-[#0F172A]"
                        initial={false}
                        animate={{ left: `${breakEvenMarkerPercent}%` }}
                        transition={{
                          duration: prefersReducedMotion ? 0 : 0.52,
                          ease: CHART_EASE,
                        }}
                      />
                    </div>
                    <div className="mt-1.5 flex justify-between text-[11px] text-[#475569]">
                      <span>تحت التعادل</span>
                      <span className="font-semibold text-[#0F172A]">
                        نقطة التعادل ({calcResult.breakEvenRoas.toFixed(2)}x)
                      </span>
                      <span>منطقة التوسع المربح</span>
                    </div>
                  </div>
                </div>

                {/* Lead Capture & Export Box */}
                <div className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-5">
                  {unlockedLead ? (
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2 text-xs font-bold text-[#059669]">
                          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                          <span>
                            تم تفعيل التحميل لحساب {unlockedLead.fullName}
                          </span>
                        </div>
                        <span
                          dir="ltr"
                          className="font-mono-num text-[11px] text-[#475569]"
                        >
                          {unlockedLead.email}
                        </span>
                      </div>

                      {downloadNotice && (
                        <p
                          role="status"
                          className="mt-2 text-xs font-medium text-[#0F172A]"
                        >
                          {downloadNotice}
                        </p>
                      )}

                      <div className="mt-4 flex flex-wrap items-center gap-2.5">
                        <button
                          type="button"
                          onClick={handleDownloadCsv}
                          className="inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-[#0F172A] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-slate-800 cursor-pointer"
                        >
                          <Download className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>تحميل ملف الحاسبة (Excel / CSV)</span>
                        </button>
                        <a
                          href={waCalcHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() =>
                            trackEvent('ContactWhatsApp', { source: 'calculator_handoff' })
                          }
                          className="inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-emerald-300 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-[#059669] transition-colors hover:bg-emerald-100"
                        >
                          <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>مناقشة أرقامي عبر واتساب</span>
                        </a>
                        <button
                          type="button"
                          onClick={() => onOpenCheckout(calcResult.recommendedPlanId)}
                          className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-[#10B981] px-4 py-2.5 text-xs font-bold text-[#0F172A] transition-colors hover:bg-[#059669] hover:text-white cursor-pointer"
                        >
                          <span>احصل على النسخة الكاملة داخل الدبلوم</span>
                          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <form
                      onSubmit={(e) => handleLeadUnlock(e, 'calculator')}
                      noValidate
                    >
                      <div className="flex items-center gap-2 text-xs font-bold text-[#0F172A]">
                        <Lock className="h-3.5 w-3.5 text-[#0284C7]" aria-hidden="true" />
                        <span>
                          احفظ أرقامك وحمّل قالب Excel / Google Sheets المجاني
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-[#475569]">
                        أدخل اسمك وبريدك الإلكتروني لتنزيل شيت الحاسبة مباشرة بأرقامك
                        الحالية + إتاحة مشاركة التشخيص مع فريق القيشاوي.
                      </p>

                      <div className="mt-3.5 grid grid-cols-1 gap-3 sm:grid-cols-3">
                        <div>
                          <label htmlFor="tool-lead-name" className="sr-only">
                            الاسم
                          </label>
                          <input
                            id="tool-lead-name"
                            type="text"
                            value={leadName}
                            onChange={(e) => setLeadName(e.target.value)}
                            placeholder="الاسم الكامل"
                            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-[#0F172A] focus:border-[#10B981] focus:outline-none focus:ring-2 focus:ring-[#10B981]/25"
                          />
                          {leadErrors.fullName && (
                            <p role="alert" className="mt-1 text-[11px] text-red-600">
                              {leadErrors.fullName}
                            </p>
                          )}
                        </div>
                        <div>
                          <label htmlFor="tool-lead-email" className="sr-only">
                            البريد الإلكتروني
                          </label>
                          <input
                            id="tool-lead-email"
                            type="email"
                            dir="ltr"
                            value={leadEmail}
                            onChange={(e) => setLeadEmail(e.target.value)}
                            placeholder="you@domain.com"
                            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-[#0F172A] focus:border-[#10B981] focus:outline-none focus:ring-2 focus:ring-[#10B981]/25"
                          />
                          {leadErrors.email && (
                            <p role="alert" className="mt-1 text-[11px] text-red-600">
                              {leadErrors.email}
                            </p>
                          )}
                        </div>
                        <div>
                          <label htmlFor="tool-lead-phone" className="sr-only">
                            واتساب (اختياري)
                          </label>
                          <input
                            id="tool-lead-phone"
                            type="tel"
                            dir="ltr"
                            value={leadPhone}
                            onChange={(e) => setLeadPhone(e.target.value)}
                            placeholder="واتساب (اختياري)"
                            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-[#0F172A] focus:border-[#10B981] focus:outline-none focus:ring-2 focus:ring-[#10B981]/25"
                          />
                          {leadErrors.phone && (
                            <p role="alert" className="mt-1 text-[11px] text-red-600">
                              {leadErrors.phone}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3">
                        <button
                          type="submit"
                          className="inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-[#10B981] px-5 py-2.5 text-xs font-bold text-[#0F172A] transition-colors hover:bg-[#059669] hover:text-white cursor-pointer"
                        >
                          <Download className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>تحميل شيت ROAS / CAC مجاناً</span>
                        </button>
                        <a
                          href={waCalcHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() =>
                            trackEvent('ContactWhatsApp', { source: 'calculator_direct_wa' })
                          }
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#059669] hover:underline"
                        >
                          <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>أو أرسل الأرقام مباشرة عبر واتساب</span>
                        </a>
                      </div>
                    </form>
                  )}
                </div>
              </div>
            </div>
            )}
          </div>
        )}

        {/* PANEL 2: DYNAMIC ROI & AD-SPEND SCALING SIMULATOR */}
        {activeTab === 'roi-simulator' && (
          <RoiSimulationPanel
            currency={currency}
            isDark={isDark}
            onCurrencyChange={onCurrencyChange}
            onOpenCheckout={onOpenCheckout}
          />
        )}

        {/* PANEL 3: MULTI-CHANNEL META & TIKTOK ROAS ATTRIBUTION SIMULATOR */}
        {activeTab === 'attribution' && (
          <MultiChannelAttributionPanel
            currency={currency}
            isDark={isDark}
            onCurrencyChange={onCurrencyChange}
            onOpenCheckout={onOpenCheckout}
          />
        )}

        {/* PANEL 3: LIVE SAMPLE CAPSTONE ASSIGNMENT GRADER */}
        {activeTab === 'grader' && (
          <div
            id="panel-grader"
            role="tabpanel"
            aria-labelledby="tab-grader"
            className="mt-8 rounded-[24px] border border-slate-200 bg-white p-5 sm:p-8"
          >
            {/* Case Data Brief */}
            <div className="rounded-2xl border border-slate-200 bg-[#0F172A] p-5 text-white">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold text-[#10B981]">
                    معاينة مهمة تطبيقية حقيقية · الوحدة M02
                  </p>
                  <h3 className="mt-1 text-base sm:text-lg font-bold">
                    حالة تشخيص حساب Meta Ads: لماذا الـ CPM الأرخص 44% يعطي نتيجة أغلى؟
                  </h3>
                </div>
                <span dir="ltr" className="font-mono-num text-xs text-slate-300">
                  Break-Even ROAS: 2.2x
                </span>
              </div>

              {/* Tabular Campaign Data */}
              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[560px] text-right text-xs">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400">
                      <th className="py-2 font-medium">الحملة</th>
                      <th className="py-2 font-medium">CPM</th>
                      <th className="py-2 font-medium">CTR</th>
                      <th className="py-2 font-medium">CPA</th>
                      <th className="py-2 font-medium">ROAS</th>
                      <th className="py-2 font-medium">نافذة الإحالة</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/80">
                    {SAMPLE_CAMPAIGN_ROWS.map((row) => (
                      <tr key={row.name}>
                        <td className="py-2.5 font-semibold text-white">
                          {row.name}{' '}
                          <span className="text-[11px] font-normal text-slate-400">
                            · {row.note}
                          </span>
                        </td>
                        <td dir="ltr" className="font-mono-num py-2.5 text-slate-200 text-right">
                          {row.cpm}
                        </td>
                        <td dir="ltr" className="font-mono-num py-2.5 text-slate-200 text-right">
                          {row.ctr}
                        </td>
                        <td dir="ltr" className="font-mono-num py-2.5 text-sky-400 font-semibold text-right">
                          {row.cpa}
                        </td>
                        <td dir="ltr" className="font-mono-num py-2.5 text-emerald-400 font-semibold text-right">
                          {row.roas}
                        </td>
                        <td dir="ltr" className="font-mono-num py-2.5 text-slate-300 text-right">
                          {row.attribution}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
              {/* 3 Interactive Rubric Decisions */}
              <div className="space-y-5 lg:col-span-7">
                {SAMPLE_GRADER_QUESTIONS.map((q, idx) => (
                  <fieldset
                    key={q.id}
                    className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-4 sm:p-5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <legend className="text-xs font-bold text-[#0284C7]">
                        0{idx + 1} · {q.rubricTitle}
                      </legend>
                      <span dir="ltr" className="font-mono-num text-xs font-semibold text-[#475569]">
                        {q.maxPoints} pts
                      </span>
                    </div>
                    <p className="mt-2 text-sm font-bold text-[#0F172A]">{q.prompt}</p>
                    <div className="mt-3 space-y-2">
                      {q.options.map((opt) => {
                        const checked = graderAnswers[q.id] === opt.id;
                        return (
                          <label
                            key={opt.id}
                            className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 text-xs leading-relaxed transition-colors ${
                              checked
                                ? 'border-[#10B981] bg-emerald-50/70 text-[#0F172A] font-medium'
                                : 'border-slate-200 bg-white text-[#475569] hover:border-slate-300'
                            }`}
                          >
                            <input
                              type="radio"
                              name={`grader-${q.id}`}
                              value={opt.id}
                              checked={checked}
                              onChange={() => {
                                setGraderAnswers((prev) => ({ ...prev, [q.id]: opt.id }));
                                setGraderError('');
                              }}
                              className="mt-0.5 h-4 w-4 shrink-0 accent-[#059669]"
                            />
                            <span>{opt.label}</span>
                          </label>
                        );
                      })}
                    </div>
                  </fieldset>
                ))}

                {graderError && (
                  <p role="alert" className="text-xs font-semibold text-red-600">
                    {graderError}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={handleSubmitGrader}
                    className="inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-[#10B981] px-6 py-3 text-sm font-bold text-[#0F172A] transition-colors hover:bg-[#059669] hover:text-white cursor-pointer"
                  >
                    <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
                    <span>احسب التقييم الآن (من 100)</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleResetGrader}
                    className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-slate-300 bg-white px-4 py-3 text-xs font-semibold text-[#475569] transition-colors hover:bg-slate-50 hover:text-[#0F172A] cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>إعادة المحاولة</span>
                  </button>
                </div>
              </div>

              {/* Rubric Result Panel */}
              <div className="lg:col-span-5">
                <div className="flex h-full flex-col justify-between rounded-2xl border border-slate-200 bg-[#F8FAFC] p-5 sm:p-6">
                  {graderResult ? (
                    <div>
                      <div className="flex items-start justify-between gap-3 border-b border-slate-200 pb-4">
                        <div>
                          <p className="text-xs font-semibold text-[#0284C7]">
                            نتيجة نموذج Rubric الفوري
                          </p>
                          <p
                            data-testid="grader-grade-label"
                            className="mt-1 text-base font-bold text-[#0F172A]"
                          >
                            {graderResult.gradeLabel}
                          </p>
                        </div>
                        <span
                          dir="ltr"
                          data-testid="grader-total-score"
                          className={`font-mono-num text-2xl font-bold ${
                            graderResult.passed ? 'text-[#059669]' : 'text-amber-700'
                          }`}
                        >
                          {graderResult.totalScore}/{graderResult.maxScore}
                        </span>
                      </div>

                      {/* Criterion Breakdown */}
                      <div className="mt-4 space-y-3">
                        {graderResult.criteria.map((c) => (
                          <div
                            key={c.id}
                            className="rounded-xl border border-slate-200 bg-white p-3.5"
                          >
                            <div className="flex items-center justify-between gap-2 text-xs font-bold">
                              <span className="text-[#0F172A]">{c.rubricTitle}</span>
                              <span
                                dir="ltr"
                                className={`font-mono-num ${
                                  c.status === 'excellent'
                                    ? 'text-[#059669]'
                                    : c.status === 'partial'
                                      ? 'text-[#0284C7]'
                                      : 'text-red-600'
                                }`}
                              >
                                {c.score}/{c.maxPoints}
                              </span>
                            </div>
                            <p className="mt-1.5 text-xs leading-relaxed text-[#475569]">
                              {c.feedback}
                            </p>
                          </div>
                        ))}
                      </div>

                      <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 text-xs leading-relaxed text-[#065F46]">
                        <div className="flex items-center gap-1.5 font-bold">
                          <Award className="h-4 w-4 shrink-0" aria-hidden="true" />
                          <span>توصية م. أحمد القيشاوي لمستواك:</span>
                        </div>
                        <p className="mt-1">{graderResult.summary}</p>
                      </div>

                      {/* Report Download / Lead Unlock */}
                      <div className="mt-5 border-t border-slate-200 pt-4">
                        {unlockedLead ? (
                          <div className="flex flex-col gap-2.5">
                            <button
                              type="button"
                              onClick={handleDownloadRubricReport}
                              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#0F172A] px-4 py-2.5 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
                            >
                              <Download className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>تحميل تقرير التقييم (HTML / PDF)</span>
                            </button>
                            <a
                              href={waGraderHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={() =>
                                trackEvent('ContactWhatsApp', {
                                  source: 'grader_handoff',
                                  score: graderResult.totalScore,
                                })
                              }
                              className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-emerald-300 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-[#059669] hover:bg-emerald-100"
                            >
                              <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>مشاركة نتيجتي مع الفريق عبر واتساب</span>
                            </a>
                            <button
                              type="button"
                              onClick={() =>
                                onOpenCheckout(
                                  graderResult.passed
                                    ? 'advanced-cohort'
                                    : 'starter-toolkit'
                                )
                              }
                              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#10B981] px-4 py-2.5 text-xs font-bold text-[#0F172A] hover:bg-[#059669] hover:text-white cursor-pointer"
                            >
                              <span>
                                {graderResult.passed
                                  ? 'انضم للدفعة التطبيقية الآن'
                                  : 'ابدأ بحزمة الأدوات والتأسيس'}
                              </span>
                              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        ) : (
                          <form
                            onSubmit={(e) => handleLeadUnlock(e, 'grader')}
                            noValidate
                            className="space-y-2.5"
                          >
                            <p className="text-xs font-bold text-[#0F172A]">
                              حمّل بطاقة تقييمك المفصلة + دليل المهام الكامل:
                            </p>
                            <input
                              type="text"
                              value={leadName}
                              onChange={(e) => setLeadName(e.target.value)}
                              placeholder="الاسم الكامل"
                              aria-label="الاسم الكامل لتقرير التقييم"
                              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-[#0F172A] focus:border-[#10B981] focus:outline-none"
                            />
                            {leadErrors.fullName && (
                              <p role="alert" className="text-[11px] text-red-600">
                                {leadErrors.fullName}
                              </p>
                            )}
                            <input
                              type="email"
                              dir="ltr"
                              value={leadEmail}
                              onChange={(e) => setLeadEmail(e.target.value)}
                              placeholder="you@domain.com"
                              aria-label="البريد الإلكتروني لتقرير التقييم"
                              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-[#0F172A] focus:border-[#10B981] focus:outline-none"
                            />
                            {leadErrors.email && (
                              <p role="alert" className="text-[11px] text-red-600">
                                {leadErrors.email}
                              </p>
                            )}
                            <button
                              type="submit"
                              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#0F172A] px-4 py-2.5 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
                            >
                              <Download className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>تحميل تقرير Rubric التفصيلي</span>
                            </button>
                          </form>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="flex h-full flex-col justify-between">
                      <div>
                        <p className="text-xs font-semibold text-[#0284C7]">
                          كيف يعمل التقييم في Special Course؟
                        </p>
                        <h4 className="mt-2 text-lg font-bold text-[#0F172A]">
                          جرّب دقة التقييم قبل التسجيل
                        </h4>
                        <p className="mt-2 text-xs leading-relaxed text-[#475569]">
                          اختر إجاباتك في المعايير الثلاثة على اليمين ثم اضغط «احسب
                          التقييم الآن» لترى كيف يتم تقييم مهامك العملية وفق معايير
                          محددة:
                        </p>

                        <ul className="mt-5 space-y-3 text-xs text-[#0F172A]">
                          {SAMPLE_GRADER_QUESTIONS.map((q) => (
                            <li
                              key={q.id}
                              className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-3.5 py-2.5"
                            >
                              <span className="font-semibold">{q.rubricTitle}</span>
                              <span
                                dir="ltr"
                                className="font-mono-num font-bold text-[#0284C7]"
                              >
                                {q.maxPoints} نقطة
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="mt-6 rounded-xl border border-slate-200 bg-white p-4 text-xs text-[#475569]">
                        درجة الاجتياز في المهام العملية هي{' '}
                        <strong dir="ltr" className="font-mono-num text-[#059669]">
                          75/100
                        </strong>{' '}
                        للحصول على شهادة Special Course الموثقة وبورتفوليو معتمد.
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </WrapperTag>
  );
}
