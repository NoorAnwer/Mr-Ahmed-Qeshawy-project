import {
  CurrencyCode,
  CURRENCIES,
  formatCurrencyAmount,
  isValidEmail,
  isValidPhone,
  FormValidationResult,
} from './pricing';

/* ============================================================================
   1. LIVE ROAS / CAC, LTV & BREAK-EVEN CALCULATOR ENGINE
   ============================================================================ */
export interface GrowthCalculatorInput {
  currency: CurrencyCode;
  adSpend: number;
  orders: number;
  aov: number;
  grossMarginPct: number;
  /** Optional average purchases per customer over 12 months (default 1) */
  repeatPurchases?: number;
  /** Optional payment / shipping / COD fee per order in selected currency (default 0) */
  fulfillmentFeePerOrder?: number;
  /** Optional funnel conversion rate % for traffic simulation (default 2.2) */
  conversionRatePct?: number;
  /** Optional CPC in selected currency for funnel simulation */
  cpc?: number;
}

export type GrowthHealthStatus = 'profitable' | 'breakeven' | 'losing';

export interface GrowthCalculatorResult {
  revenue: number;
  roas: number;
  cac: number;
  grossProfit: number;
  totalFulfillmentFees: number;
  contributionProfitBeforeAds: number;
  netProfit: number;
  breakEvenRoas: number;
  maxAllowableCac: number;
  profitMarginAfterAdsPct: number;
  /** Customer Lifetime Value (gross contribution across repeat orders) */
  ltv: number;
  /** LTV divided by CAC */
  ltvToCac: number;
  /** Orders needed to pay back CAC */
  cacPaybackOrders: number;
  /** Estimated clicks & CPC from funnel */
  estimatedClicks: number;
  impliedCpc: number;
  status: GrowthHealthStatus;
  statusLabel: string;
  diagnosticNote: string;
  recommendedPlanId: 'starter-toolkit' | 'advanced-cohort';
}

export type MediaBuyerDecision = 'scale' | 'optimize' | 'pause' | 'idle';

export interface MediaBuyerKpis {
  /** Profit on Ad Spend = contributionProfitBeforeAds / adSpend (1.0x = break-even) */
  poas: number;
  /** Advertising Cost of Sales = (adSpend / revenue) * 100 */
  adSpendToRevenuePct: number;
  /** Safety margin between current CAC and Max Allowable CAC as % */
  cpaHeadroomPct: number;
  /** Safety margin between current ROAS and Break-Even ROAS as % */
  roasBufferPct: number;
  /** Recommended Cost Cap / Target CPA for safe scaling (80% of Max Allowable CAC) */
  targetScaleCac: number;
  /** Earnings per click (Revenue / Estimated Clicks) */
  revenuePerClick: number;
  /** Maximum profitable CPC given conversion rate and Max Allowable CAC */
  maxAllowableCpc: number;
  decision: MediaBuyerDecision;
  decisionTitle: string;
  decisionSummary: string;
  decisionBadge: string;
}

export interface ScalingProjectionPoint {
  multiplierLabel: string;
  multiplier: number;
  adSpend: number;
  revenue: number;
  netProfit: number;
  roas: number;
  cac: number;
}

export interface UnitEconomicsBar {
  id: string;
  label: string;
  amount: number;
  fill: string;
}

export interface SavedCalculatorScenario {
  id: string;
  name: string;
  input: GrowthCalculatorInput;
  result: GrowthCalculatorResult;
}

export type ComparisonSlotKey = 'A' | 'B';

export interface BudgetScenarioSlot {
  slot: ComparisonSlotKey;
  name: string;
  input: GrowthCalculatorInput;
  result: GrowthCalculatorResult;
  savedAt: string;
}

export interface ScenarioComparisonBarRow {
  id: 'adSpend' | 'revenue' | 'grossProfit' | 'netProfit';
  label: string;
  scenarioA: number;
  scenarioB: number;
}

export interface ScenarioComparisonAnalysis {
  winner: 'A' | 'B' | 'tie';
  betterRoasSlot: 'A' | 'B' | 'tie';
  lowerCacSlot: 'A' | 'B' | 'tie';
  mixedCurrency: boolean;
  displayCurrency: CurrencyCode;
  /** Deltas expressed as (B - A) in displayCurrency (or native currency when same) */
  adSpendDelta: number;
  adSpendDeltaPct: number | null;
  ordersDelta: number;
  ordersDeltaPct: number | null;
  revenueDelta: number;
  revenueDeltaPct: number | null;
  netProfitDelta: number;
  netProfitDeltaPct: number | null;
  roasDelta: number;
  cacDelta: number;
  cacDeltaPct: number | null;
  ltvToCacDelta: number;
  profitMarginDeltaPct: number;
  verdictTitle: string;
  verdictSummary: string;
  chartRows: ScenarioComparisonBarRow[];
}

export interface RegionalCalculatorPreset {
  id: string;
  label: string;
  city: string;
  input: GrowthCalculatorInput;
}

export const REGIONAL_CALCULATOR_PRESETS: RegionalCalculatorPreset[] = [
  {
    id: 'cairo-ecom',
    label: 'متجر إلكتروني — القاهرة',
    city: 'القاهرة',
    input: {
      currency: 'EGP',
      adSpend: 60000,
      orders: 220,
      aov: 1150,
      grossMarginPct: 45,
      repeatPurchases: 1.6,
      fulfillmentFeePerOrder: 65,
      conversionRatePct: 2.1,
    },
  },
  {
    id: 'riyadh-fashion',
    label: 'براند أزياء — الرياض',
    city: 'الرياض',
    input: {
      currency: 'SAR',
      adSpend: 18000,
      orders: 260,
      aov: 295,
      grossMarginPct: 50,
      repeatPurchases: 1.9,
      fulfillmentFeePerOrder: 22,
      conversionRatePct: 2.4,
    },
  },
  {
    id: 'dubai-b2b',
    label: 'خدمات B2B — دبي',
    city: 'دبي',
    input: {
      currency: 'AED',
      adSpend: 22000,
      orders: 42,
      aov: 1950,
      grossMarginPct: 55,
      repeatPurchases: 2.4,
      fulfillmentFeePerOrder: 45,
      conversionRatePct: 3.1,
    },
  },
  {
    id: 'global-usd',
    label: 'حملة دولية — USD',
    city: 'دولي',
    input: {
      currency: 'USD',
      adSpend: 3500,
      orders: 140,
      aov: 95,
      grossMarginPct: 48,
      repeatPurchases: 1.8,
      fulfillmentFeePerOrder: 6,
      conversionRatePct: 2.3,
    },
  },
  {
    id: 'audit-losing',
    label: 'حملة خاسرة (للتشخيص)',
    city: 'تشخيص',
    input: {
      currency: 'SAR',
      adSpend: 24000,
      orders: 135,
      aov: 260,
      grossMarginPct: 38,
      repeatPurchases: 1.2,
      fulfillmentFeePerOrder: 25,
      conversionRatePct: 1.1,
    },
  },
];

export type BusinessModelId = 'ecommerce' | 'b2b' | 'saas';

export interface BusinessModelPreset {
  id: BusinessModelId;
  presetKey: `model-${BusinessModelId}`;
  arabicLabel: string;
  englishLabel: string;
  targetRoasLabel: string;
  targetMarginLabel: string;
  targetLtvCacLabel: string;
  benchmarkSummary: string;
  recommendedMode: 'quick' | 'advanced';
  /** Base benchmark figures in USD (automatically scaled to active currency) */
  usdBaseInput: Omit<GrowthCalculatorInput, 'currency'>;
}

export const BUSINESS_MODEL_PRESETS: BusinessModelPreset[] = [
  {
    id: 'ecommerce',
    presetKey: 'model-ecommerce',
    arabicLabel: 'التجارة الإلكترونية',
    englishLabel: 'E-commerce',
    targetRoasLabel: 'ROAS 3.5x+',
    targetMarginLabel: 'هامش 45%',
    targetLtvCacLabel: 'LTV:CAC 2.5x+',
    benchmarkSummary:
      'معيار المتاجر الإلكترونية (DTC): هامش ربح متوسط وتكاليف شحن ودفع، مع استهداف عائد إعلاني فوق 3.5x وتعزيز الربحية عبر تكرار الشراء.',
    recommendedMode: 'quick',
    usdBaseInput: {
      adSpend: 5000,
      orders: 200,
      aov: 95,
      grossMarginPct: 45,
      repeatPurchases: 1.8,
      fulfillmentFeePerOrder: 8,
      conversionRatePct: 2.4,
    },
  },
  {
    id: 'b2b',
    presetKey: 'model-b2b',
    arabicLabel: 'توليد عملاء B2B',
    englishLabel: 'B2B Lead Gen',
    targetRoasLabel: 'ROAS 4.5x+',
    targetMarginLabel: 'هامش 68%',
    targetLtvCacLabel: 'LTV:CAC 4.0x+',
    benchmarkSummary:
      'معيار خدمات الشركات (B2B): حجم صفقات أقل بقيمة عقد عالية (High-Ticket) وهامش ربح مرتفع؛ الأولوية لتكلفة العميل المؤهل (CAC) وجودة المبيعات.',
    recommendedMode: 'quick',
    usdBaseInput: {
      adSpend: 6000,
      orders: 12,
      aov: 2400,
      grossMarginPct: 68,
      repeatPurchases: 2.5,
      fulfillmentFeePerOrder: 120,
      conversionRatePct: 1.6,
    },
  },
  {
    id: 'saas',
    presetKey: 'model-saas',
    arabicLabel: 'البرمجيات السحابية',
    englishLabel: 'SaaS',
    targetRoasLabel: 'Payback < 2',
    targetMarginLabel: 'هامش 82%',
    targetLtvCacLabel: 'LTV:CAC 5.0x+',
    benchmarkSummary:
      'معيار شركات الـ SaaS: هامش إجمالي مرتفع جداً (80%+) وعائد تراكمي عبر الاشتراكات المتكررة؛ القرار التنفيذي يُقاس بنسبة LTV:CAC وفترة استرداد الـ CAC.',
    recommendedMode: 'advanced',
    usdBaseInput: {
      adSpend: 8000,
      orders: 64,
      aov: 195,
      grossMarginPct: 82,
      repeatPurchases: 4.5,
      fulfillmentFeePerOrder: 8,
      conversionRatePct: 3.2,
    },
  },
];

function roundCurrencyBenchmark(value: number, currency: CurrencyCode): number {
  if (value <= 0) return 0;
  if (currency === 'EGP') {
    if (value >= 10000) return Math.round(value / 1000) * 1000;
    if (value >= 500) return Math.round(value / 50) * 50;
    return Math.round(value / 10) * 10;
  }
  if (currency === 'SAR' || currency === 'AED') {
    if (value >= 5000) return Math.round(value / 500) * 500;
    if (value >= 200) return Math.round(value / 10) * 10;
    return Math.round(value / 5) * 5;
  }
  return Math.round(value);
}

/**
 * Builds realistic benchmark calculator inputs for E-commerce, B2B Lead Gen, or SaaS
 * scaled cleanly into the user's selected regional currency (USD, EGP, SAR, AED).
 */
export function buildBusinessModelInput(
  modelId: BusinessModelId,
  currency: CurrencyCode
): GrowthCalculatorInput {
  const preset =
    BUSINESS_MODEL_PRESETS.find((item) => item.id === modelId) ??
    BUSINESS_MODEL_PRESETS[0];
  const rate = CURRENCIES[currency].rateFromUsd;
  const base = preset.usdBaseInput;

  return {
    currency,
    adSpend: roundCurrencyBenchmark(base.adSpend * rate, currency),
    orders: base.orders,
    aov: roundCurrencyBenchmark(base.aov * rate, currency),
    grossMarginPct: base.grossMarginPct,
    repeatPurchases: base.repeatPurchases,
    fulfillmentFeePerOrder: roundCurrencyBenchmark(
      (base.fulfillmentFeePerOrder ?? 0) * rate,
      currency
    ),
    conversionRatePct: base.conversionRatePct,
  };
}

/**
 * Computes clamped fill percentage [0, 100] representing current CAC utilization
 * relative to Max Allowable CAC (used by the animated CAC gauge in the calculator).
 */
export function computeCacHealthPercent(
  cac: number,
  maxAllowableCac: number
): number {
  if (!Number.isFinite(cac) || cac <= 0) return 0;
  if (!Number.isFinite(maxAllowableCac) || maxAllowableCac <= 0) return 100;
  return Math.max(4, Math.min(100, Math.round((cac / maxAllowableCac) * 100)));
}

export function calculateGrowthMetrics(
  input: GrowthCalculatorInput
): GrowthCalculatorResult {
  const adSpend = Math.max(0, Number.isFinite(input.adSpend) ? input.adSpend : 0);
  const orders = Math.max(0, Number.isFinite(input.orders) ? input.orders : 0);
  const aov = Math.max(0, Number.isFinite(input.aov) ? input.aov : 0);
  const grossMarginPct = Math.min(
    95,
    Math.max(5, Number.isFinite(input.grossMarginPct) ? input.grossMarginPct : 40)
  );
  const repeatPurchases = Math.min(
    12,
    Math.max(
      1,
      Number.isFinite(input.repeatPurchases ?? 1)
        ? (input.repeatPurchases ?? 1)
        : 1
    )
  );
  const fulfillmentFeePerOrder = Math.max(
    0,
    Number.isFinite(input.fulfillmentFeePerOrder ?? 0)
      ? (input.fulfillmentFeePerOrder ?? 0)
      : 0
  );
  const conversionRatePct = Math.min(
    25,
    Math.max(
      0.2,
      Number.isFinite(input.conversionRatePct ?? 2.2)
        ? (input.conversionRatePct ?? 2.2)
        : 2.2
    )
  );

  const revenue = orders * aov;
  const roas = adSpend > 0 ? revenue / adSpend : 0;
  const cac = orders > 0 ? adSpend / orders : 0;
  const marginRatio = grossMarginPct / 100;
  const grossProfit = revenue * marginRatio;
  const totalFulfillmentFees = orders * fulfillmentFeePerOrder;
  const contributionPerOrder = Math.max(0, aov * marginRatio - fulfillmentFeePerOrder);
  const contributionProfitBeforeAds = grossProfit - totalFulfillmentFees;
  const netProfit = contributionProfitBeforeAds - adSpend;

  const effectiveContributionRatio =
    aov > 0 ? contributionPerOrder / aov : marginRatio;
  const breakEvenRoas =
    effectiveContributionRatio > 0 ? 1 / effectiveContributionRatio : 0;
  const maxAllowableCac = contributionPerOrder;
  const profitMarginAfterAdsPct = revenue > 0 ? (netProfit / revenue) * 100 : 0;

  const ltv = contributionPerOrder * repeatPurchases;
  const ltvToCac = cac > 0 ? ltv / cac : 0;
  const cacPaybackOrders =
    contributionPerOrder > 0 && cac > 0 ? cac / contributionPerOrder : 0;

  const estimatedClicks =
    orders > 0 ? Math.round(orders / (conversionRatePct / 100)) : 0;
  const impliedCpc = estimatedClicks > 0 ? adSpend / estimatedClicks : 0;

  let status: GrowthHealthStatus;
  let statusLabel: string;
  let diagnosticNote: string;
  let recommendedPlanId: 'starter-toolkit' | 'advanced-cohort';

  if (adSpend === 0 || orders === 0) {
    status = 'breakeven';
    statusLabel = 'أدخل بيانات الحملة للتشخيص';
    diagnosticNote =
      'أدخل قيمة الإنفاق الإعلاني وعدد الطلبات ومتوسط قيمة الطلب لحساب نقطة التعادل وحد الاستحواذ الأقصى (Max CAC).';
    recommendedPlanId = 'starter-toolkit';
  } else if (roas >= breakEvenRoas * 1.15 && netProfit > 0) {
    status = 'profitable';
    statusLabel = 'حملة مربحة وقابلة للتوسع (Scaling)';
    diagnosticNote = `عائدك الحالي (${roas.toFixed(2)}x) يتجاوز نقطة التعادل (${breakEvenRoas.toFixed(2)}x) بهامش أمان قوي${repeatPurchases > 1 ? `، ونسبة LTV:CAC تبلغ ${ltvToCac.toFixed(1)}x` : ''}. يمكنك البدء بالتوسع التدريجي مع مراقبة تكلفة الاستحواذ ألا تتجاوز ${formatCurrencyAmount(maxAllowableCac, input.currency)}.`;
    recommendedPlanId = 'advanced-cohort';
  } else if (roas >= breakEvenRoas * 0.92 && breakEvenRoas > 0) {
    status = 'breakeven';
    statusLabel = 'قريبة من نقطة التعادل (تحتاج تحسين)';
    diagnosticNote = `الحملة تدور حول نقطة التعادل (${breakEvenRoas.toFixed(2)}x). قبل زيادة الميزانية، راجع نافذة الإحالة (Attribution) وارفع معدل التحويل أو متوسط السلة (AOV) لتوسيع هامش الأمان.`;
    recommendedPlanId = 'advanced-cohort';
  } else {
    status = 'losing';
    statusLabel = 'تستنزف الميزانية — أوقف التوسع وشخّص الفانل';
    diagnosticNote = `تكلفة الاستحواذ الحالية (${formatCurrencyAmount(cac, input.currency)}) أعلى من الحد الأقصى المربح (${formatCurrencyAmount(maxAllowableCac, input.currency)}). شخّص فجوة CPM مقابل CPA والكرييتف وتكاليف الشحن قبل ضخ أي إنفاق إضافي.`;
    recommendedPlanId = 'advanced-cohort';
  }

  return {
    revenue,
    roas,
    cac,
    grossProfit,
    totalFulfillmentFees,
    contributionProfitBeforeAds,
    netProfit,
    breakEvenRoas,
    maxAllowableCac,
    profitMarginAfterAdsPct,
    ltv,
    ltvToCac,
    cacPaybackOrders,
    estimatedClicks,
    impliedCpc,
    status,
    statusLabel,
    diagnosticNote,
    recommendedPlanId,
  };
}

/**
 * Computes advanced media-buying decision KPIs (POAS, ACoS, CPA headroom,
 * recommended Target CPA / Cost Cap, EPC, Max Allowable CPC, and Scale/Optimize/Pause verdict).
 */
export function computeMediaBuyerKpis(
  input: GrowthCalculatorInput,
  result: GrowthCalculatorResult
): MediaBuyerKpis {
  const adSpend = Math.max(0, Number.isFinite(input.adSpend) ? input.adSpend : 0);
  const conversionRatePct = Math.min(
    25,
    Math.max(
      0.2,
      Number.isFinite(input.conversionRatePct ?? 2.2)
        ? (input.conversionRatePct ?? 2.2)
        : 2.2
    )
  );

  const poas =
    adSpend > 0 ? result.contributionProfitBeforeAds / adSpend : 0;
  const adSpendToRevenuePct =
    result.revenue > 0 ? (adSpend / result.revenue) * 100 : 0;
  const cpaHeadroomPct =
    result.maxAllowableCac > 0 && result.cac > 0
      ? ((result.maxAllowableCac - result.cac) / result.maxAllowableCac) * 100
      : 0;
  const roasBufferPct =
    result.breakEvenRoas > 0 && result.roas > 0
      ? ((result.roas - result.breakEvenRoas) / result.breakEvenRoas) * 100
      : 0;
  const targetScaleCac = Math.max(0, result.maxAllowableCac * 0.8);
  const revenuePerClick =
    result.estimatedClicks > 0 ? result.revenue / result.estimatedClicks : 0;
  const maxAllowableCpc = Math.max(
    0,
    result.maxAllowableCac * (conversionRatePct / 100)
  );

  let decision: MediaBuyerDecision;
  let decisionTitle: string;
  let decisionSummary: string;
  let decisionBadge: string;

  if (adSpend <= 0 || result.revenue <= 0) {
    decision = 'idle';
    decisionBadge = 'بانتظار البيانات';
    decisionTitle = 'أدخل الإنفاق والطلبات لتفعيل إشارة القرار';
    decisionSummary =
      'بمجرد إدخال أرقام الحملة سيحسب المختبر POAS و Target CPA و Max CPC تلقائياً.';
  } else if (poas >= 1.25 && cpaHeadroomPct >= 20) {
    decision = 'scale';
    decisionBadge = 'Scale · توسّع تدريجي';
    decisionTitle = 'ارفع الميزانية بنسبة 20% إلى 30% مع مراقبة tCPA';
    decisionSummary = `ربح الإعلان POAS يبلغ ${poas.toFixed(2)}x وهامش أمان الـ CAC موجب (${cpaHeadroomPct.toFixed(1)}%). ثبّت Cost Cap حول ${formatCurrencyAmount(targetScaleCac, input.currency)} للحفاظ على الربحية.`;
  } else if (poas >= 0.95) {
    decision = 'optimize';
    decisionBadge = 'Optimize · حسّن الكفاءة';
    decisionTitle = 'ثبّت الميزانية وحسّن الكرييتف ونسبة التحويل';
    decisionSummary = `الحملة قريبة من التعادل (POAS ${poas.toFixed(2)}x). قبل ضخ ميزانية إضافية، اخفض CPC إلى ما دون ${formatCurrencyAmount(maxAllowableCpc, input.currency)} أو ارفع معدل التحويل.`;
  } else {
    decision = 'pause';
    decisionBadge = 'Pause / Audit · تشخيص عاجل';
    decisionTitle = 'أوقف التوسع فوراً وراجع العرض والـ CPA';
    decisionSummary = `كل وحدة إنفاق تخسر (POAS ${poas.toFixed(2)}x) وتكلفة الاستحواذ تتجاوز الحد المسموح بـ ${Math.abs(cpaHeadroomPct).toFixed(1)}%. ركّز على إعادة هيكلة الكرييتف وزيادة قيمة السلة.`;
  }

  return {
    poas,
    adSpendToRevenuePct,
    cpaHeadroomPct,
    roasBufferPct,
    targetScaleCac,
    revenuePerClick,
    maxAllowableCpc,
    decision,
    decisionTitle,
    decisionSummary,
    decisionBadge,
  };
}

/**
 * Generates a 5-point What-If budget scaling curve.
 * When `applyDiminishingReturns` is true, each 100% increase in budget assumes a realistic
 * +12% CPA inflation (matching Meta/TikTok scaling saturation).
 */
export function buildScalingProjection(
  input: GrowthCalculatorInput,
  options?: {
    cacChangePct?: number;
    aovChangePct?: number;
    applyDiminishingReturns?: boolean;
  }
): ScalingProjectionPoint[] {
  const cacChangePct = options?.cacChangePct ?? 0;
  const aovChangePct = options?.aovChangePct ?? 0;
  const diminishing = options?.applyDiminishingReturns ?? true;

  const baseResult = calculateGrowthMetrics(input);
  const adjustedAov = Math.max(1, input.aov * (1 + aovChangePct / 100));
  const baseCac = Math.max(0.01, baseResult.cac * (1 + cacChangePct / 100));

  const multipliers = [
    { label: '0.5x', mult: 0.5 },
    { label: '1.0x (حالي)', mult: 1.0 },
    { label: '1.5x', mult: 1.5 },
    { label: '2.0x', mult: 2.0 },
    { label: '3.0x', mult: 3.0 },
  ];

  return multipliers.map(({ label, mult }) => {
    const scaledSpend = Math.round(input.adSpend * mult);
    const saturationFactor =
      diminishing && mult > 1 ? 1 + (mult - 1) * 0.12 : 1;
    const projectedCac = baseCac * saturationFactor;
    const projectedOrders =
      scaledSpend > 0 && projectedCac > 0
        ? Math.max(0, Math.round(scaledSpend / projectedCac))
        : 0;

    const res = calculateGrowthMetrics({
      ...input,
      adSpend: scaledSpend,
      orders: projectedOrders,
      aov: adjustedAov,
    });

    return {
      multiplierLabel: label,
      multiplier: mult,
      adSpend: scaledSpend,
      revenue: Math.round(res.revenue),
      netProfit: Math.round(res.netProfit),
      roas: Number(res.roas.toFixed(2)),
      cac: Math.round(res.cac),
    };
  });
}

export function buildUnitEconomicsBreakdown(
  input: GrowthCalculatorInput,
  result: GrowthCalculatorResult
): UnitEconomicsBar[] {
  const cogs = Math.max(0, Math.round(result.revenue - result.grossProfit));
  const fees = Math.max(0, Math.round(result.totalFulfillmentFees));
  const adSpend = Math.max(0, Math.round(input.adSpend));
  const netProfit = Math.round(result.netProfit);

  return [
    {
      id: 'revenue',
      label: 'الإيرادات',
      amount: Math.round(result.revenue),
      fill: '#0F172A',
    },
    {
      id: 'cogs',
      label: 'تكلفة المنتج',
      amount: cogs,
      fill: '#64748B',
    },
    ...(fees > 0
      ? [
          {
            id: 'fees',
            label: 'الشحن والدفع',
            amount: fees,
            fill: '#94A3B8',
          },
        ]
      : []),
    {
      id: 'ads',
      label: 'الإنفاق الإعلاني',
      amount: adSpend,
      fill: '#0EA5E9',
    },
    {
      id: 'profit',
      label: netProfit >= 0 ? 'صافي الربح' : 'صافي الخسارة',
      amount: netProfit,
      fill: netProfit >= 0 ? '#10B981' : '#F59E0B',
    },
  ];
}

export function formatCalculatorSummaryText(
  input: GrowthCalculatorInput,
  result: GrowthCalculatorResult
): string {
  const cur = input.currency;
  return [
    `📊 تشخيص ROAS & CAC — مختبر النمو الحديث (Qeshawy)`,
    `• العملة: ${cur} | الإنفاق: ${formatCurrencyAmount(input.adSpend, cur)} | الطلبات: ${input.orders} | AOV: ${formatCurrencyAmount(input.aov, cur)}`,
    `• العائد ROAS: ${result.roas.toFixed(2)}x (نقطة التعادل: ${result.breakEvenRoas.toFixed(2)}x)`,
    `• تكلفة الاستحواذ CAC: ${formatCurrencyAmount(result.cac, cur)} (الحد الأقصى المربح: ${formatCurrencyAmount(result.maxAllowableCac, cur)})`,
    `• LTV:CAC: ${result.ltvToCac.toFixed(2)}x | صافي الربح: ${result.netProfit < 0 ? '-' : ''}${formatCurrencyAmount(Math.abs(result.netProfit), cur)} (${result.profitMarginAfterAdsPct.toFixed(1)}%)`,
    `• التوصية: ${result.statusLabel}`,
  ].join('\n');
}

export function buildCalculatorCsv(
  input: GrowthCalculatorInput,
  result: GrowthCalculatorResult,
  leadName?: string
): string {
  const cur = CURRENCIES[input.currency];
  const rows: string[][] = [
    ['Qeshawy Modern Growth Lab — ROAS / CAC & LTV Economics Sheet'],
    ['Prepared For', leadName?.trim() || 'Guest'],
    ['Currency', `${input.currency} (${cur.arabicLabel})`],
    [],
    ['Metric', 'Arabic Label', 'Value'],
    ['Ad Spend', 'الإنفاق الإعلاني', String(Math.round(input.adSpend))],
    ['Orders', 'عدد الطلبات', String(Math.round(input.orders))],
    ['AOV', 'متوسط قيمة الطلب', String(Math.round(input.aov))],
    ['Gross Margin %', 'هامش الربح الإجمالي %', `${input.grossMarginPct}%`],
    ['Fulfillment Fee / Order', 'تكلفة الشحن والدفع للطلب', String(Math.round(input.fulfillmentFeePerOrder ?? 0))],
    ['Repeat Purchases (12m)', 'معدل تكرار الشراء', `${(input.repeatPurchases ?? 1).toFixed(1)}x`],
    ['Total Revenue', 'إجمالي الإيرادات', String(Math.round(result.revenue))],
    ['ROAS', 'العائد على الإنفاق الإعلاني', `${result.roas.toFixed(2)}x`],
    ['Break-Even ROAS', 'نقطة التعادل ROAS', `${result.breakEvenRoas.toFixed(2)}x`],
    ['Actual CAC', 'تكلفة الاستحواذ الفعلية CAC', String(Math.round(result.cac))],
    ['Max Allowable CAC', 'الحد الأقصى لتكلفة الاستحواذ', String(Math.round(result.maxAllowableCac))],
    ['Customer LTV', 'القيمة الدائمة للعميل LTV', String(Math.round(result.ltv))],
    ['LTV : CAC Ratio', 'نسبة LTV إلى CAC', `${result.ltvToCac.toFixed(2)}x`],
    ['CAC Payback (Orders)', 'عدد الطلبات لاسترداد CAC', result.cacPaybackOrders.toFixed(2)],
    ['Net Profit After Ads', 'صافي الربح بعد الإعلانات', String(Math.round(result.netProfit))],
    ['Status', 'التشخيص', result.statusLabel],
  ];

  const csvBody = rows
    .map((cols) =>
      cols.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')
    )
    .join('\r\n');

  // Prefix UTF-8 BOM so Excel displays Arabic cleanly without mojibake
  return `\uFEFF${csvBody}`;
}

/**
 * Wraps a GrowthCalculatorInput into a fully calculated BudgetScenarioSlot (A or B).
 */
export function createBudgetScenarioSlot(
  slot: ComparisonSlotKey,
  name: string,
  input: GrowthCalculatorInput,
  savedAt?: string
): BudgetScenarioSlot {
  const cleanInput: GrowthCalculatorInput = {
    currency: input.currency,
    adSpend: Math.max(0, Number.isFinite(input.adSpend) ? input.adSpend : 0),
    orders: Math.max(0, Number.isFinite(input.orders) ? input.orders : 0),
    aov: Math.max(0, Number.isFinite(input.aov) ? input.aov : 0),
    grossMarginPct: Math.min(
      95,
      Math.max(5, Number.isFinite(input.grossMarginPct) ? input.grossMarginPct : 45)
    ),
    repeatPurchases: Math.min(
      12,
      Math.max(1, Number.isFinite(input.repeatPurchases ?? 1) ? (input.repeatPurchases ?? 1) : 1)
    ),
    fulfillmentFeePerOrder: Math.max(
      0,
      Number.isFinite(input.fulfillmentFeePerOrder ?? 0)
        ? (input.fulfillmentFeePerOrder ?? 0)
        : 0
    ),
    conversionRatePct: Math.min(
      25,
      Math.max(
        0.2,
        Number.isFinite(input.conversionRatePct ?? 2.2)
          ? (input.conversionRatePct ?? 2.2)
          : 2.2
      )
    ),
  };

  return {
    slot,
    name: name.trim() || (slot === 'A' ? 'الميزانية A' : 'الميزانية B'),
    input: cleanInput,
    result: calculateGrowthMetrics(cleanInput),
    savedAt: savedAt ?? new Date().toISOString(),
  };
}

/**
 * Generates a realistic alternative media buying budget from a baseline input
 * (e.g., 1.8x scaling budget with modest +8% CPA saturation or custom efficiency).
 */
export function buildScaledBudgetVariant(
  sourceInput: GrowthCalculatorInput,
  budgetMultiplier = 1.75,
  cacChangePct = 8,
  aovChangePct = 5
): GrowthCalculatorInput {
  const baseResult = calculateGrowthMetrics(sourceInput);
  const nextSpend = Math.max(0, Math.round(sourceInput.adSpend * budgetMultiplier));
  const nextAov = Math.max(1, Math.round(sourceInput.aov * (1 + aovChangePct / 100)));
  const baseCac = baseResult.cac > 0 ? baseResult.cac : 1;
  const projectedCac = Math.max(0.01, baseCac * (1 + cacChangePct / 100));
  const nextOrders =
    nextSpend > 0 && sourceInput.orders > 0
      ? Math.max(1, Math.round(nextSpend / projectedCac))
      : sourceInput.orders;

  return {
    ...sourceInput,
    adSpend: nextSpend,
    orders: nextOrders,
    aov: nextAov,
  };
}

function convertAmountBetweenCurrencies(
  amount: number,
  from: CurrencyCode,
  to: CurrencyCode
): number {
  if (from === to) return amount;
  const fromRate = CURRENCIES[from].rateFromUsd || 1;
  const toRate = CURRENCIES[to].rateFromUsd || 1;
  return (amount / fromRate) * toRate;
}

function safePercentDelta(baseValue: number, nextValue: number): number | null {
  if (!Number.isFinite(baseValue) || Math.abs(baseValue) < 1e-6) return null;
  return ((nextValue - baseValue) / Math.abs(baseValue)) * 100;
}

/**
 * Compares two media buying budget scenarios (A vs B) side by side, normalizing
 * mixed currencies into Scenario A's currency for apples-to-apples deltas & charts.
 */
export function compareBudgetScenarios(
  scenarioA: BudgetScenarioSlot,
  scenarioB: BudgetScenarioSlot
): ScenarioComparisonAnalysis {
  const mixedCurrency = scenarioA.input.currency !== scenarioB.input.currency;
  const displayCurrency = scenarioA.input.currency;

  const normB = (val: number) =>
    convertAmountBetweenCurrencies(val, scenarioB.input.currency, displayCurrency);

  const aSpend = scenarioA.input.adSpend;
  const bSpend = normB(scenarioB.input.adSpend);
  const aRevenue = scenarioA.result.revenue;
  const bRevenue = normB(scenarioB.result.revenue);
  const aGross = scenarioA.result.grossProfit;
  const bGross = normB(scenarioB.result.grossProfit);
  const aNet = scenarioA.result.netProfit;
  const bNet = normB(scenarioB.result.netProfit);
  const aCac = scenarioA.result.cac;
  const bCac = normB(scenarioB.result.cac);

  const adSpendDelta = bSpend - aSpend;
  const ordersDelta = scenarioB.input.orders - scenarioA.input.orders;
  const revenueDelta = bRevenue - aRevenue;
  const netProfitDelta = bNet - aNet;
  const roasDelta = scenarioB.result.roas - scenarioA.result.roas;
  const cacDelta = bCac - aCac;
  const ltvToCacDelta = scenarioB.result.ltvToCac - scenarioA.result.ltvToCac;
  const profitMarginDeltaPct =
    scenarioB.result.profitMarginAfterAdsPct -
    scenarioA.result.profitMarginAfterAdsPct;

  const tieThreshold = Math.max(1, Math.abs(aNet) * 0.005);
  let winner: 'A' | 'B' | 'tie' = 'tie';
  if (netProfitDelta > tieThreshold) winner = 'B';
  else if (netProfitDelta < -tieThreshold) winner = 'A';

  let betterRoasSlot: 'A' | 'B' | 'tie' = 'tie';
  if (roasDelta > 0.02) betterRoasSlot = 'B';
  else if (roasDelta < -0.02) betterRoasSlot = 'A';

  let lowerCacSlot: 'A' | 'B' | 'tie' = 'tie';
  if (aCac > 0 && bCac > 0) {
    if (cacDelta < -0.01) lowerCacSlot = 'B';
    else if (cacDelta > 0.01) lowerCacSlot = 'A';
  }

  const absProfitDiffFormatted = `\u2066${formatCurrencyAmount(
    Math.abs(netProfitDelta),
    displayCurrency
  )}\u2069`;

  let verdictTitle: string;
  let verdictSummary: string;

  if (winner === 'B') {
    verdictTitle = `«${scenarioB.name}» يتفوق بصافي ربح أعلى بـ ${absProfitDiffFormatted}`;
    verdictSummary =
      roasDelta >= 0
        ? `يحقق السيناريو B صافي ربح أعلى مع عائد ROAS أفضل (${scenarioB.result.roas.toFixed(2)}x مقابل ${scenarioA.result.roas.toFixed(2)}x)، ما يجعله الخيار الأقوى لتخصيص الميزانية.`
        : `رغم أن العائد ROAS أقل قليلاً (${scenarioB.result.roas.toFixed(2)}x مقابل ${scenarioA.result.roas.toFixed(2)}x)، إلا أن حجم الميزانية B يولّد صافي ربح فعلي أكبر بمقدار ${absProfitDiffFormatted}.`;
  } else if (winner === 'A') {
    verdictTitle = `«${scenarioA.name}» يتفوق بصافي ربح أعلى بـ ${absProfitDiffFormatted}`;
    verdictSummary =
      adSpendDelta > 0
        ? `زيادة الإنفاق في السيناريو B لم تُترجم لربح أعلى بسبب ضغط تكلفة الاستحواذ CAC؛ حافظ على كفاءة السيناريو A (${scenarioA.result.roas.toFixed(2)}x) قبل التوسع.`
        : `يحقق السيناريو A صافي ربح أعلى (\u2066${formatCurrencyAmount(Math.abs(aNet), displayCurrency)}\u2069) مع كفاءة أفضل لتوزيع الإنفاق الإعلاني.`;
  } else {
    verdictTitle = 'الميزانيتان متعادلتان تقريباً في صافي الربح';
    verdictSummary =
      'الفارق في صافي الربح ضئيل جداً؛ اختر السيناريو ذو تكلفة الاستحواذ (CAC) الأقل أو هامش الأمان الأعلى فوق نقطة التعادل.';
  }

  const chartRows: ScenarioComparisonBarRow[] = [
    {
      id: 'adSpend',
      label: 'الإنفاق الإعلاني',
      scenarioA: Math.round(aSpend),
      scenarioB: Math.round(bSpend),
    },
    {
      id: 'revenue',
      label: 'الإيرادات',
      scenarioA: Math.round(aRevenue),
      scenarioB: Math.round(bRevenue),
    },
    {
      id: 'grossProfit',
      label: 'الربح الإجمالي',
      scenarioA: Math.round(aGross),
      scenarioB: Math.round(bGross),
    },
    {
      id: 'netProfit',
      label: 'صافي الربح',
      scenarioA: Math.round(aNet),
      scenarioB: Math.round(bNet),
    },
  ];

  return {
    winner,
    betterRoasSlot,
    lowerCacSlot,
    mixedCurrency,
    displayCurrency,
    adSpendDelta,
    adSpendDeltaPct: safePercentDelta(aSpend, bSpend),
    ordersDelta,
    ordersDeltaPct: safePercentDelta(scenarioA.input.orders, scenarioB.input.orders),
    revenueDelta,
    revenueDeltaPct: safePercentDelta(aRevenue, bRevenue),
    netProfitDelta,
    netProfitDeltaPct: safePercentDelta(aNet, bNet),
    roasDelta,
    cacDelta,
    cacDeltaPct: safePercentDelta(aCac, bCac),
    ltvToCacDelta,
    profitMarginDeltaPct,
    verdictTitle,
    verdictSummary,
    chartRows,
  };
}

export function formatScenarioComparisonSummary(
  scenarioA: BudgetScenarioSlot,
  scenarioB: BudgetScenarioSlot,
  analysis: ScenarioComparisonAnalysis
): string {
  const curA = scenarioA.input.currency;
  const curB = scenarioB.input.currency;
  return [
    `مقارنة ميزانيات الإعلانات — مختبر النمو (Qeshawy)`,
    `• السيناريو A (${scenarioA.name}): إنفاق ${formatCurrencyAmount(scenarioA.input.adSpend, curA)} | ROAS ${scenarioA.result.roas.toFixed(2)}x | CAC ${formatCurrencyAmount(scenarioA.result.cac, curA)} | صافي الربح ${scenarioA.result.netProfit < 0 ? '-' : ''}${formatCurrencyAmount(Math.abs(scenarioA.result.netProfit), curA)}`,
    `• السيناريو B (${scenarioB.name}): إنفاق ${formatCurrencyAmount(scenarioB.input.adSpend, curB)} | ROAS ${scenarioB.result.roas.toFixed(2)}x | CAC ${formatCurrencyAmount(scenarioB.result.cac, curB)} | صافي الربح ${scenarioB.result.netProfit < 0 ? '-' : ''}${formatCurrencyAmount(Math.abs(scenarioB.result.netProfit), curB)}`,
    `• الخلاصة: ${analysis.verdictTitle}`,
  ].join('\n');
}

export function buildScenarioComparisonCsv(
  scenarioA: BudgetScenarioSlot,
  scenarioB: BudgetScenarioSlot,
  analysis: ScenarioComparisonAnalysis,
  leadName?: string
): string {
  const cur = analysis.displayCurrency;
  const sign = (v: number) => (v > 0 ? '+' : v < 0 ? '-' : '');
  const rows: string[][] = [
    ['Qeshawy Modern Growth Lab — Media Buying Budget A/B Comparison'],
    ['Prepared For', leadName?.trim() || 'Guest'],
    ['Comparison Currency', cur],
    ['Winner', analysis.winner === 'tie' ? 'Tie' : `Scenario ${analysis.winner}`],
    [],
    ['Metric', scenarioA.name, scenarioB.name, 'Delta (B - A)'],
    [
      'Ad Spend',
      formatCurrencyAmount(scenarioA.input.adSpend, scenarioA.input.currency),
      formatCurrencyAmount(scenarioB.input.adSpend, scenarioB.input.currency),
      `${sign(analysis.adSpendDelta)}${formatCurrencyAmount(Math.abs(analysis.adSpendDelta), cur)}`,
    ],
    [
      'Orders',
      String(scenarioA.input.orders),
      String(scenarioB.input.orders),
      `${sign(analysis.ordersDelta)}${Math.abs(analysis.ordersDelta)}`,
    ],
    [
      'AOV',
      formatCurrencyAmount(scenarioA.input.aov, scenarioA.input.currency),
      formatCurrencyAmount(scenarioB.input.aov, scenarioB.input.currency),
      '—',
    ],
    [
      'Gross Margin %',
      `${scenarioA.input.grossMarginPct}%`,
      `${scenarioB.input.grossMarginPct}%`,
      `${sign(scenarioB.input.grossMarginPct - scenarioA.input.grossMarginPct)}${Math.abs(scenarioB.input.grossMarginPct - scenarioA.input.grossMarginPct)}%`,
    ],
    [
      'Revenue',
      formatCurrencyAmount(scenarioA.result.revenue, scenarioA.input.currency),
      formatCurrencyAmount(scenarioB.result.revenue, scenarioB.input.currency),
      `${sign(analysis.revenueDelta)}${formatCurrencyAmount(Math.abs(analysis.revenueDelta), cur)}`,
    ],
    [
      'ROAS',
      `${scenarioA.result.roas.toFixed(2)}x`,
      `${scenarioB.result.roas.toFixed(2)}x`,
      `${sign(analysis.roasDelta)}${Math.abs(analysis.roasDelta).toFixed(2)}x`,
    ],
    [
      'Break-Even ROAS',
      `${scenarioA.result.breakEvenRoas.toFixed(2)}x`,
      `${scenarioB.result.breakEvenRoas.toFixed(2)}x`,
      '—',
    ],
    [
      'CAC',
      formatCurrencyAmount(scenarioA.result.cac, scenarioA.input.currency),
      formatCurrencyAmount(scenarioB.result.cac, scenarioB.input.currency),
      `${sign(analysis.cacDelta)}${formatCurrencyAmount(Math.abs(analysis.cacDelta), cur)}`,
    ],
    [
      'LTV : CAC',
      `${scenarioA.result.ltvToCac.toFixed(2)}x`,
      `${scenarioB.result.ltvToCac.toFixed(2)}x`,
      `${sign(analysis.ltvToCacDelta)}${Math.abs(analysis.ltvToCacDelta).toFixed(2)}x`,
    ],
    [
      'Net Profit After Ads',
      `${scenarioA.result.netProfit < 0 ? '-' : ''}${formatCurrencyAmount(Math.abs(scenarioA.result.netProfit), scenarioA.input.currency)}`,
      `${scenarioB.result.netProfit < 0 ? '-' : ''}${formatCurrencyAmount(Math.abs(scenarioB.result.netProfit), scenarioB.input.currency)}`,
      `${sign(analysis.netProfitDelta)}${formatCurrencyAmount(Math.abs(analysis.netProfitDelta), cur)}`,
    ],
    ['Verdict', analysis.verdictTitle, '', ''],
  ];

  const csvBody = rows
    .map((cols) =>
      cols.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')
    )
    .join('\r\n');

  return `\uFEFF${csvBody}`;
}

/* ============================================================================
   2. LIVE SAMPLE CAPSTONE ASSIGNMENT GRADER (META ADS CPM vs CPA & ATTRIBUTION)
   ============================================================================ */
export interface GraderOption {
  id: string;
  label: string;
  points: number;
  feedback: string;
}

export interface GraderQuestion {
  id: 'attribution' | 'cpm_cpa' | 'scaling';
  rubricTitle: string;
  maxPoints: number;
  prompt: string;
  options: GraderOption[];
}

export const SAMPLE_CAMPAIGN_ROWS = [
  {
    name: 'الحملة A (توسيع واسع)',
    cpm: '$4.20',
    ctr: '0.9%',
    cpa: '$18.50',
    roas: '1.8x',
    attribution: '7-day click',
    note: 'CPM أرخص 44%',
  },
  {
    name: 'الحملة B (زوايا بيعية محددة)',
    cpm: '$7.50',
    ctr: '2.4%',
    cpa: '$9.80',
    roas: '4.3x',
    attribution: '7-day click + 1-day view',
    note: 'CPA أقل 47%',
  },
] as const;

export const SAMPLE_GRADER_QUESTIONS: GraderQuestion[] = [
  {
    id: 'attribution',
    rubricTitle: 'دقة قراءة Attribution Window',
    maxPoints: 30,
    prompt:
      'أوقفت الحملة B بالأمس، لكنك لاحظت اليوم تسجيل 6 مبيعات جديدة منسوبة لها. ما التفسير الصحيح؟',
    options: [
      {
        id: 'attr-correct',
        label:
          'المبيعات ناتجة عن نافذة الإحالة (7-day click) لعملاء نقروا قبل الإيقاف وأتموا الشراء لاحقاً.',
        points: 30,
        feedback:
          'قراءة احترافية 100%: فهم نافذة الإحالة يمنعك من قراءة الأداء بشكل متسرع أو إيقاف حملات مربحة بالخطأ.',
      },
      {
        id: 'attr-partial',
        label: 'تأخر في تحديث تقارير Meta Ads فقط، وتُحتسب كمبيعات مجانية لاحقاً.',
        points: 15,
        feedback:
          'إجابة جزئية: يوجد بالفعل تأخير تقارير أحياناً، لكن السبب الجوهري هو نافذة الإحالة (Attribution Window) للنقرات السابقة.',
      },
      {
        id: 'attr-wrong',
        label: 'خطأ في الـ Pixel ويجب حذف الحملة فوراً لإيقاف احتساب مبيعات وهمية.',
        points: 0,
        feedback:
          'تشخيص غير دقيق: هذه ليست مبيعات وهمية، بل تحويلات متأخرة ضمن نافذة الإحالة. نغطي هذا بالتفصيل في الوحدة M02.',
      },
    ],
  },
  {
    id: 'cpm_cpa',
    rubricTitle: 'تشخيص فجوة CPM مقابل CPA',
    maxPoints: 35,
    prompt:
      'الحملة A سعر الألف ظهور (CPM) فيها أرخص بنسبة 44% ($4.20 مقابل $7.50)، ومع ذلك تكلفة البيع (CPA) أغلى. لماذا؟',
    options: [
      {
        id: 'cpm-correct',
        label:
          'جمهور وكرييتف الحملة A يجذبان وصولاً رخيصاً منخفض النية الشرائية (CTR 0.9%)، بينما الحملة B تستقطب مشترياً أعلى جودة (CTR 2.4%).',
        points: 35,
        feedback:
          'ممتاز! هذا هو مبدأ مختبر القيشاوي الأساسي: لا تلاحق أرخص CPM على حساب جودة النية الشرائية وتكلفة الاستحواذ الحقيقية.',
      },
      {
        id: 'cpm-partial',
        label: 'لأن الحملة B تستخدم ميزانية أعلى مما يجبر الخوارزمية على تقليل CPA.',
        points: 15,
        feedback:
          'غير مكتمل: الميزانية وحدها لا تخفض CPA؛ العامل الحاسم هنا هو فجوة الـ CTR وجودة الرسالة البيعية والجمهور.',
      },
      {
        id: 'cpm-wrong',
        label: 'يجب نقل كل الميزانية للحملة A لأن انخفاض CPM يعني ربحاً أعلى على المدى الطويل.',
        points: 0,
        feedback:
          'خطأ شائع ومكلف: التوسع في الحملة A سيضاعف الهدر لأن ROAS عند 1.8x غالباً تحت نقطة التعادل.',
      },
    ],
  },
  {
    id: 'scaling',
    rubricTitle: 'خطة القرار وتعديل الميزانية',
    maxPoints: 35,
    prompt:
      'إذا كانت نقطة التعادل (Break-Even ROAS) للمتجر هي 2.2x، ما القرار التنفيذي الأصح للأسبوع القادم؟',
    options: [
      {
        id: 'scale-correct',
        label:
          'إيقاف أو إعادة اختبار كرييتف الحملة A، وتوسيع ميزانية الحملة B تدريجياً (15–20% كل 48 ساعة) مع تتبع CPA.',
        points: 35,
        feedback:
          'قرار تنفيذي منضبط: تحافظ على استقرار مرحلة التعلم (Learning Phase) وتوقف نزيف الحملة الخاسرة.',
      },
      {
        id: 'scale-partial',
        label: 'مضاعفة ميزانية الحملة B بنسبة 300% دفعة واحدة اليوم لتعويض خسائر الحملة A.',
        points: 18,
        feedback:
          'الاتجاه صحيح نحو الحملة B، لكن القفز 300% دفعة واحدة يربك الخوارزمية ويرفع CPA فجأة.',
      },
      {
        id: 'scale-wrong',
        label: 'إيقاف الحملتين تماماً وتغيير الحساب الإعلاني بالكامل.',
        points: 0,
        feedback:
          'تجنّب إيقاف الحملة الرابحة (ROAS 4.3x مقابل تعادل 2.2x)؛ المشكلة في الحملة A وليست في الحساب الإعلاني.',
      },
    ],
  },
];

export type GraderAnswers = Partial<Record<GraderQuestion['id'], string>>;

export interface GraderCriterionResult {
  id: GraderQuestion['id'];
  rubricTitle: string;
  score: number;
  maxPoints: number;
  status: 'excellent' | 'partial' | 'needs-work';
  feedback: string;
}

export interface SampleGraderResult {
  totalScore: number;
  maxScore: number;
  passed: boolean;
  gradeLabel: string;
  summary: string;
  criteria: GraderCriterionResult[];
}

export function gradeSampleAssignment(answers: GraderAnswers): SampleGraderResult {
  const criteria: GraderCriterionResult[] = SAMPLE_GRADER_QUESTIONS.map((q) => {
    const selectedId = answers[q.id];
    const picked = q.options.find((o) => o.id === selectedId);
    const score = picked ? picked.points : 0;
    const status: GraderCriterionResult['status'] =
      score === q.maxPoints ? 'excellent' : score > 0 ? 'partial' : 'needs-work';

    return {
      id: q.id,
      rubricTitle: q.rubricTitle,
      score,
      maxPoints: q.maxPoints,
      status,
      feedback: picked
        ? picked.feedback
        : 'لم يتم اختيار إجابة لهذا المعيار بعد.',
    };
  });

  const totalScore = criteria.reduce((sum, c) => sum + c.score, 0);
  const maxScore = criteria.reduce((sum, c) => sum + c.maxPoints, 0);
  const passed = totalScore >= 75;

  let gradeLabel: string;
  let summary: string;

  if (totalScore >= 90) {
    gradeLabel = 'ممتاز — مؤهل لمستوى الدفعة التطبيقية';
    summary =
      'لديك أساس تحليلي قوي جداً في قراءة الإحالة وتكلفة الاستحواذ. في الدفعة التطبيقية ستبني على هذا المستوى بإدارة ميزانيات متعددة القنوات ومشروع تخرج معتمد.';
  } else if (passed) {
    gradeLabel = 'مجتاز — جاهز لصقل منهجية التوسع';
    summary =
      'اجتزت معيار التقييم التجريبي، وهناك تفاصيل دقيقة في التوسع وقراءة الأرقام ستضاعف كفاءة حملاتك داخل دبلوم التسويق الرقمي المتكامل.';
  } else {
    gradeLabel = 'يحتاج تأسيساً تطبيقياً قبل إدارة الميزانيات';
    summary =
      'هذه النتيجة تحمي ميزانيتك من أخطاء شائعة ومكلفة. ابدأ بـ «حزمة الأدوات والتأسيس» أو «الدبلوم المتكامل» لإتقان قراءة شجرة المقاييس من الصفر.';
  }

  return {
    totalScore,
    maxScore,
    passed,
    gradeLabel,
    summary,
    criteria,
  };
}

export function buildRubricReportHtml(
  result: SampleGraderResult,
  leadName?: string
): string {
  const rows = result.criteria
    .map(
      (c) => `
      <tr>
        <td><strong>${c.rubricTitle}</strong><br/><span style="color:#475569;font-size:12px;">${c.feedback}</span></td>
        <td style="text-align:left;direction:ltr;font-weight:700;color:${c.status === 'excellent' ? '#059669' : c.status === 'partial' ? '#0284C7' : '#DC2626'}">${c.score}/${c.maxPoints}</td>
      </tr>`
    )
    .join('');

  return `<!doctype html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <title>تقرير تقييم المهمة التجريبية — Qeshawy Growth Lab</title>
  <style>
    body { font-family: system-ui, -apple-system, 'Segoe UI', Tahoma, sans-serif; background: #F8FAFC; color: #0F172A; margin: 0; padding: 32px 16px; line-height: 1.6; }
    .box { max-width: 700px; margin: 0 auto; background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 20px; overflow: hidden; }
    .head { background: #0F172A; color: #FFFFFF; padding: 24px 28px; display: flex; justify-content: space-between; align-items: center; gap: 16px; flex-wrap: wrap; }
    .score { font-size: 28px; font-weight: 800; color: #10B981; direction: ltr; }
    .body { padding: 24px 28px; }
    table { width: 100%; border-collapse: collapse; margin-top: 12px; }
    th, td { text-align: right; padding: 12px 10px; border-bottom: 1px solid #E2E8F0; font-size: 14px; }
    th { font-size: 12px; color: #475569; background: #F8FAFC; }
    .summary { background: #ECFDF5; border: 1px solid #A7F3D0; border-radius: 14px; padding: 14px 16px; font-size: 13px; color: #065F46; margin-top: 16px; }
  </style>
</head>
<body>
  <div class="box">
    <div class="head">
      <div>
        <div style="font-size:12px;color:#38BDF8;font-weight:600;">Special Course Academy · Rubric Assessment</div>
        <h1 style="margin:4px 0 0;font-size:19px;">تقرير تقييم المهمة التطبيقية التجريبية</h1>
        <div style="font-size:12px;color:#CBD5E1;margin-top:4px;">المتدرب: ${leadName?.trim() || 'زائر مختبر القيشاوي'}</div>
      </div>
      <div class="score">${result.totalScore}/${result.maxScore}</div>
    </div>
    <div class="body">
      <p style="font-weight:700;margin:0 0 8px;">التقدير: ${result.gradeLabel}</p>
      <table>
        <thead><tr><th>معيار التقييم والملاحظات التنفيذية</th><th style="text-align:left">الدرجة</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
      <div class="summary">${result.summary}</div>
    </div>
  </div>
</body>
</html>`;
}

/* ============================================================================
   3. TOOL LEAD CAPTURE VALIDATION & FILE DOWNLOAD HELPER
   ============================================================================ */
export interface ToolLeadInput {
  fullName: string;
  email: string;
  phone: string;
}

export function validateToolLead(input: ToolLeadInput): FormValidationResult {
  const errors: Record<string, string> = {};

  if (input.fullName.trim().length < 2) {
    errors.fullName = 'يرجى إدخال اسمك (حرفين على الأقل) لتخصيص الملف.';
  }
  if (!isValidEmail(input.email)) {
    errors.email = 'يرجى إدخال بريد إلكتروني صحيح لاستلام القالب.';
  }
  if (input.phone.trim() && !isValidPhone(input.phone)) {
    errors.phone = 'يرجى إدخال رقم واتساب صحيح مع رمز الدولة أو تركه فارغاً.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function triggerBrowserDownload(
  filename: string,
  content: string,
  mimeType: string
): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
