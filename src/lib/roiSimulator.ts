import { CurrencyCode, convertPrice } from './pricing';

export type RoiChannelPresetId = 'meta' | 'tiktok' | 'google' | 'omni';

export interface RoiChannelPreset {
  id: RoiChannelPresetId;
  label: string;
  subtitle: string;
  baseMonthlySpendUsd: number;
  targetScaleMultiplier: number;
  horizonMonths: 3 | 6 | 12;
  cpcUsd: number;
  cvrPct: number;
  aovUsd: number;
  grossMarginPct: number;
  saturationRatePct: number;
  creativeRefreshLiftPct: number;
}

export interface RoiSimulatorInput {
  currency: CurrencyCode;
  baseMonthlySpend: number;
  targetScaleMultiplier: number; // 1.0 - 6.0
  horizonMonths: 3 | 6 | 12;
  cpc: number;
  cvrPct: number;
  aov: number;
  grossMarginPct: number;
  saturationRatePct: number; // 0 - 35 (% efficiency decay per 1x added spend)
  creativeRefreshLiftPct: number; // 0 - 25 (% fatigue offset via monthly creative testing)
}

export interface RoiScalingCheckpoint {
  multiplier: number;
  label: string;
  monthlySpend: number;
  effectiveCpa: number;
  monthlyOrders: number;
  monthlyRevenue: number;
  monthlyGrossProfit: number;
  monthlyNetProfit: number;
  blendedRoas: number;
  blendedRoiPct: number;
  status: 'scale' | 'sweet_spot' | 'fatigued';
}

export interface RoiMonthlyForecastPoint {
  monthIndex: number;
  label: string;
  spend: number;
  revenue: number;
  netProfit: number;
  cumulativeProfit: number;
  roiPct: number;
  roas: number;
}

export interface RoiSimulationResult {
  totalSpend: number;
  totalRevenue: number;
  totalNetProfit: number;
  blendedRoiPct: number;
  blendedRoas: number;
  targetMonthlySpend: number;
  targetMonthlyNetProfit: number;
  effectiveCpaAtTarget: number;
  optimalMultiplier: number;
  optimalMonthlySpend: number;
  optimalMonthlyNetProfit: number;
  paybackDays: number;
  recommendation: 'scale_fast' | 'optimize_creatives' | 'hold_budget';
  recommendationTitle: string;
  recommendationDetail: string;
  checkpoints: RoiScalingCheckpoint[];
  monthlySeries: RoiMonthlyForecastPoint[];
}

export const ROI_CHANNEL_PRESETS: RoiChannelPreset[] = [
  {
    id: 'meta',
    label: 'Meta Scaling',
    subtitle: 'فيسبوك وإنستغرام · توسّع تدريجي',
    baseMonthlySpendUsd: 4000,
    targetScaleMultiplier: 2.5,
    horizonMonths: 6,
    cpcUsd: 0.45,
    cvrPct: 3.1,
    aovUsd: 68,
    grossMarginPct: 52,
    saturationRatePct: 11,
    creativeRefreshLiftPct: 8,
  },
  {
    id: 'tiktok',
    label: 'TikTok Rapid Test',
    subtitle: 'تيك توك · ضغط إبداعي عالٍ',
    baseMonthlySpendUsd: 3000,
    targetScaleMultiplier: 3.0,
    horizonMonths: 6,
    cpcUsd: 0.28,
    cvrPct: 2.2,
    aovUsd: 54,
    grossMarginPct: 50,
    saturationRatePct: 16,
    creativeRefreshLiftPct: 12,
  },
  {
    id: 'google',
    label: 'Google High-Intent',
    subtitle: 'بحث وتسوق · نية شراء مرتفعة',
    baseMonthlySpendUsd: 5000,
    targetScaleMultiplier: 2.0,
    horizonMonths: 6,
    cpcUsd: 0.85,
    cvrPct: 4.8,
    aovUsd: 92,
    grossMarginPct: 54,
    saturationRatePct: 14,
    creativeRefreshLiftPct: 6,
  },
  {
    id: 'omni',
    label: 'Omni-Channel Mix',
    subtitle: 'Meta + Google + TikTok',
    baseMonthlySpendUsd: 8000,
    targetScaleMultiplier: 3.0,
    horizonMonths: 12,
    cpcUsd: 0.52,
    cvrPct: 3.4,
    aovUsd: 82,
    grossMarginPct: 55,
    saturationRatePct: 8,
    creativeRefreshLiftPct: 10,
  },
];

function clampNum(v: number, min: number, max: number): number {
  if (!Number.isFinite(v)) return min;
  return Math.max(min, Math.min(max, v));
}

export function buildRoiPresetInput(
  presetId: RoiChannelPresetId,
  currency: CurrencyCode
): RoiSimulatorInput {
  const preset =
    ROI_CHANNEL_PRESETS.find((p) => p.id === presetId) ?? ROI_CHANNEL_PRESETS[0];
  return {
    currency,
    baseMonthlySpend: convertPrice(preset.baseMonthlySpendUsd, currency),
    targetScaleMultiplier: preset.targetScaleMultiplier,
    horizonMonths: preset.horizonMonths,
    cpc: Number(
      (
        preset.cpcUsd *
        (convertPrice(100, currency) / 100)
      ).toFixed(2)
    ),
    cvrPct: preset.cvrPct,
    aov: convertPrice(preset.aovUsd, currency),
    grossMarginPct: preset.grossMarginPct,
    saturationRatePct: preset.saturationRatePct,
    creativeRefreshLiftPct: preset.creativeRefreshLiftPct,
  };
}

/**
 * Evaluates a single spend scale multiplier with realistic diminishing returns:
 * Effective CPC rises & CVR softens as spend expands above 1x, partially offset by creative refresh velocity.
 */
function evaluateScalePoint(
  input: RoiSimulatorInput,
  multiplier: number
): Omit<RoiScalingCheckpoint, 'status'> {
  const safeBaseSpend = Math.max(100, Number.isFinite(input.baseMonthlySpend) ? input.baseMonthlySpend : 1000);
  const safeCpc = Math.max(0.05, Number.isFinite(input.cpc) ? input.cpc : 0.5);
  const safeCvr = clampNum(input.cvrPct, 0.2, 25) / 100;
  const safeAov = Math.max(1, Number.isFinite(input.aov) ? input.aov : 50);
  const safeMargin = clampNum(input.grossMarginPct, 5, 95) / 100;
  const satRate = clampNum(input.saturationRatePct, 0, 40) / 100;
  const refreshOffset = clampNum(input.creativeRefreshLiftPct, 0, 30) / 100;

  const extraScale = Math.max(0, multiplier - 1);
  // Net fatigue pressure reduced by monthly creative testing lift
  const netDecayRate = Math.max(0.015, satRate * (1 - refreshOffset * 0.65));
  const cpcInflationFactor = 1 + extraScale * netDecayRate * 0.85;
  const cvrRetentionFactor = 1 / (1 + extraScale * netDecayRate * 0.45);

  const monthlySpend = Math.round(safeBaseSpend * multiplier);
  const effectiveCpc = safeCpc * cpcInflationFactor;
  const effectiveCvr = safeCvr * cvrRetentionFactor;
  const clicks = monthlySpend / effectiveCpc;
  const monthlyOrders = Math.max(0, clicks * effectiveCvr);
  const monthlyRevenue = Math.round(monthlyOrders * safeAov);
  const monthlyGrossProfit = Math.round(monthlyRevenue * safeMargin);
  const monthlyNetProfit = monthlyGrossProfit - monthlySpend;
  const effectiveCpa = monthlyOrders > 0 ? monthlySpend / monthlyOrders : monthlySpend;
  const blendedRoas = monthlySpend > 0 ? monthlyRevenue / monthlySpend : 0;
  const blendedRoiPct = monthlySpend > 0 ? (monthlyNetProfit / monthlySpend) * 100 : 0;

  return {
    multiplier,
    label: `${multiplier}x`,
    monthlySpend,
    effectiveCpa: Math.round(effectiveCpa * 100) / 100,
    monthlyOrders: Math.round(monthlyOrders),
    monthlyRevenue,
    monthlyGrossProfit,
    monthlyNetProfit,
    blendedRoas: Math.round(blendedRoas * 100) / 100,
    blendedRoiPct: Math.round(blendedRoiPct * 10) / 10,
  };
}

export function simulateAdSpendRoi(input: RoiSimulatorInput): RoiSimulationResult {
  const safeTargetMult = clampNum(input.targetScaleMultiplier, 1, 6);
  const safeMonths = input.horizonMonths === 12 ? 12 : input.horizonMonths === 3 ? 3 : 6;

  const rawMultipliers = [1, 1.5, 2, 3, 4, 5];
  if (!rawMultipliers.some((m) => Math.abs(m - safeTargetMult) < 0.05)) {
    rawMultipliers.push(Math.round(safeTargetMult * 10) / 10);
    rawMultipliers.sort((a, b) => a - b);
  }

  const evaluatedPoints = rawMultipliers.map((m) => evaluateScalePoint(input, m));

  // Find the multiplier yielding highest monthly net profit (sweet spot)
  let bestIdx = 0;
  for (let i = 1; i < evaluatedPoints.length; i++) {
    if (evaluatedPoints[i].monthlyNetProfit > evaluatedPoints[bestIdx].monthlyNetProfit) {
      bestIdx = i;
    }
  }
  const bestPoint = evaluatedPoints[bestIdx];

  const checkpoints: RoiScalingCheckpoint[] = evaluatedPoints.map((pt, idx) => ({
    ...pt,
    status:
      idx === bestIdx && pt.monthlyNetProfit > 0
        ? 'sweet_spot'
        : pt.monthlyNetProfit <= 0 || pt.blendedRoiPct < 15
          ? 'fatigued'
          : 'scale',
  }));

  const targetPoint = evaluateScalePoint(input, safeTargetMult);

  // Build progressive monthly ramp from 1x up to targetScaleMultiplier across horizonMonths
  const monthlySeries: RoiMonthlyForecastPoint[] = [];
  let totalSpend = 0;
  let totalRevenue = 0;
  let totalNetProfit = 0;

  for (let m = 1; m <= safeMonths; m++) {
    const progress = (m - 1) / (safeMonths - 1);
    // Smooth ease-out scaling ramp
    const eased = 1 - Math.pow(1 - progress, 1.4);
    const monthMult = 1 + (safeTargetMult - 1) * eased;
    const pt = evaluateScalePoint(input, monthMult);

    totalSpend += pt.monthlySpend;
    totalRevenue += pt.monthlyRevenue;
    totalNetProfit += pt.monthlyNetProfit;

    monthlySeries.push({
      monthIndex: m,
      label: `شهر ${m}`,
      spend: pt.monthlySpend,
      revenue: pt.monthlyRevenue,
      netProfit: pt.monthlyNetProfit,
      cumulativeProfit: totalNetProfit,
      roiPct: pt.blendedRoiPct,
      roas: pt.blendedRoas,
    });
  }

  const blendedRoas = totalSpend > 0 ? Math.round((totalRevenue / totalSpend) * 100) / 100 : 0;
  const blendedRoiPct =
    totalSpend > 0 ? Math.round(((totalNetProfit / totalSpend) * 100) * 10) / 10 : 0;

  const dailyGrossProfit = targetPoint.monthlyGrossProfit / 30;
  const paybackDays =
    dailyGrossProfit > 0
      ? Math.min(365, Math.max(1, Math.round(targetPoint.monthlySpend / dailyGrossProfit)))
      : 365;

  let recommendation: RoiSimulationResult['recommendation'] = 'optimize_creatives';
  let recommendationTitle = 'وسّع الميزانية تدريجياً مع تجديد الإعلانات';
  let recommendationDetail =
    'المضاعف المستهدف مربح، لكن رفع وتيرة اختبار الإعلانات (Creative Refresh) سيحمي الـ CPA من التآكل.';

  if (targetPoint.blendedRoiPct >= 45 && targetPoint.monthlyNetProfit >= bestPoint.monthlyNetProfit * 0.85) {
    recommendation = 'scale_fast';
    recommendationTitle = 'منطقة توسّع آمنة — ارفع الميزانية بثقة';
    recommendationDetail =
      'هامش الربح وصافي العائد قويان عند مستوى التوسع المستهدف؛ يمكنك زيادة الإنفاق بنسبة 20% أسبوعياً مع مراقبة التكرار.';
  } else if (targetPoint.monthlyNetProfit <= 0 || targetPoint.blendedRoiPct < 15) {
    recommendation = 'hold_budget';
    recommendationTitle = 'تحذير تشبع — لا ترفع الميزانية قبل تحسين التحويل';
    recommendationDetail =
      'توسيع الإنفاق عند هذه النسبة يستهلك الهامش بسبب ارتفاع الـ CPC؛ ارفع معدل التحويل أو خفّض التشبع أولاً.';
  }

  return {
    totalSpend,
    totalRevenue,
    totalNetProfit,
    blendedRoiPct,
    blendedRoas,
    targetMonthlySpend: targetPoint.monthlySpend,
    targetMonthlyNetProfit: targetPoint.monthlyNetProfit,
    effectiveCpaAtTarget: targetPoint.effectiveCpa,
    optimalMultiplier: bestPoint.multiplier,
    optimalMonthlySpend: bestPoint.monthlySpend,
    optimalMonthlyNetProfit: bestPoint.monthlyNetProfit,
    paybackDays,
    recommendation,
    recommendationTitle,
    recommendationDetail,
    checkpoints,
    monthlySeries,
  };
}
