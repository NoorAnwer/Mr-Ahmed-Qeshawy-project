import { CurrencyCode } from './pricing';

export type AttributionModelId =
  | 'platform-reported'
  | 'last-click'
  | 'first-click'
  | 'linear'
  | 'data-driven';

export type AttributionWindowId =
  | '7d-click-1d-view'
  | '7d-click'
  | '1d-click';

export type AttributionPresetId = 'cairo' | 'riyadh' | 'dubai' | 'global';

export interface AttributionModelMeta {
  id: AttributionModelId;
  arabicLabel: string;
  englishLabel: string;
  shortDesc: string;
}

export interface AttributionWindowMeta {
  id: AttributionWindowId;
  label: string;
  arabicLabel: string;
  viewThroughFactor: number;
  clickDecayFactor: number;
}

export interface ChannelCampaignInput {
  spend: number;
  reportedConversions: number;
  window: AttributionWindowId;
  /** Percentage of platform-reported conversions coming from view-through (0–70). */
  viewThroughSharePct: number;
  /** Relative strength in upper-funnel discovery / first-touch (0–100). */
  discoveryRolePct: number;
}

export interface MultiChannelAttributionInput {
  currency: CurrencyCode;
  aov: number;
  grossMarginPct: number;
  /** Percentage of true buyers touched by BOTH Meta and TikTok (double-counted by ad platforms, 0–65). */
  overlapRatePct: number;
  model: AttributionModelId;
  meta: ChannelCampaignInput;
  tiktok: ChannelCampaignInput;
}

export interface ChannelAttributionResult {
  channel: 'meta' | 'tiktok';
  spend: number;
  spendSharePct: number;
  reportedConversions: number;
  reportedRevenue: number;
  reportedRoas: number;
  attributedConversions: number;
  attributedRevenue: number;
  attributedRoas: number;
  attributedCpa: number;
  netProfitContribution: number;
  creditSharePct: number;
  /** Percentage delta between attributed ROAS and platform-reported ROAS. */
  roasVariancePct: number;
  /** Estimated incremental lift conversions beyond pure view-through noise. */
  viewThroughInflatedConversions: number;
}

export interface ModelComparisonRow {
  model: AttributionModelId;
  arabicLabel: string;
  englishLabel: string;
  metaConversions: number;
  tiktokConversions: number;
  metaRevenue: number;
  tiktokRevenue: number;
  metaRoas: number;
  tiktokRoas: number;
  metaCreditSharePct: number;
  tiktokCreditSharePct: number;
}

export interface SplitRecommendation {
  currentMetaSharePct: number;
  optimalMetaSharePct: number;
  optimalTikTokSharePct: number;
  optimalMetaSpend: number;
  optimalTikTokSpend: number;
  projectedMer: number;
  projectedNetProfit: number;
  profitLift: number;
  profitLiftPct: number;
  shouldReallocate: boolean;
}

export interface MultiChannelAttributionResult {
  totalSpend: number;
  platformReportedTotalConversions: number;
  platformReportedTotalRevenue: number;
  platformReportedBlendedRoas: number;
  /** Deduplicated true conversions after removing cross-channel overlap & view-through inflation. */
  deduplicatedConversions: number;
  deduplicatedRevenue: number;
  /** True Marketing Efficiency Ratio (Deduplicated Revenue / Total Ad Spend). */
  blendedMer: number;
  /** Percentage by which ad platforms over-report combined revenue vs. true store revenue. */
  overReportingGapPct: number;
  doubleCountedConversions: number;
  breakEvenRoas: number;
  totalNetProfit: number;
  meta: ChannelAttributionResult;
  tiktok: ChannelAttributionResult;
  modelComparison: ModelComparisonRow[];
  splitRecommendation: SplitRecommendation;
  diagnosisLevel: 'healthy' | 'warning' | 'critical';
  diagnosisTitle: string;
  diagnosisDetail: string;
}

export const ATTRIBUTION_MODELS: AttributionModelMeta[] = [
  {
    id: 'data-driven',
    arabicLabel: 'موزون بالبيانات',
    englishLabel: 'Data-Driven',
    shortDesc: 'يوازن بين اكتشاف العميل (40%)، التفاعل المساعد (20%)، وإغلاق البيع (40%).',
  },
  {
    id: 'last-click',
    arabicLabel: 'آخر نقرة',
    englishLabel: 'Last-Click',
    shortDesc: 'يمنح كامل الائتمان للمنصة الأخيرة قبل الشراء (يميل لصالح إعادة الاستهداف على Meta).',
  },
  {
    id: 'first-click',
    arabicLabel: 'أول نقرة',
    englishLabel: 'First-Click',
    shortDesc: 'يمنح الائتمان لأول نقطة اكتشاف للعميل (يُظهر قوة TikTok في جذب جمهور جديد).',
  },
  {
    id: 'linear',
    arabicLabel: 'توزيع متساوٍ',
    englishLabel: 'Linear',
    shortDesc: 'يوزّع الفضل بالتساوي على كل القنوات التي لمست العميل في رحلته.',
  },
  {
    id: 'platform-reported',
    arabicLabel: 'تقارير المنصات',
    englishLabel: 'Platform Reported',
    shortDesc: 'الأرقام الخام كما تظهر في Meta & TikTok Ads Manager قبل إزالة الازدواجية.',
  },
];

export const ATTRIBUTION_WINDOWS: Record<AttributionWindowId, AttributionWindowMeta> = {
  '7d-click-1d-view': {
    id: '7d-click-1d-view',
    label: '7d Click / 1d View',
    arabicLabel: '7 أيام نقر + يوم مشاهدة',
    viewThroughFactor: 1.0,
    clickDecayFactor: 1.0,
  },
  '7d-click': {
    id: '7d-click',
    label: '7d Click Only',
    arabicLabel: '7 أيام نقر فقط',
    viewThroughFactor: 0.25,
    clickDecayFactor: 0.94,
  },
  '1d-click': {
    id: '1d-click',
    label: '1d Click Strict',
    arabicLabel: 'يوم واحد نقر (صارم)',
    viewThroughFactor: 0.08,
    clickDecayFactor: 0.78,
  },
};

export const ATTRIBUTION_WINDOW_LIST: AttributionWindowMeta[] = [
  ATTRIBUTION_WINDOWS['7d-click-1d-view'],
  ATTRIBUTION_WINDOWS['7d-click'],
  ATTRIBUTION_WINDOWS['1d-click'],
];

export interface RegionalAttributionPreset {
  id: AttributionPresetId;
  city: string;
  label: string;
  currency: CurrencyCode;
  aov: number;
  grossMarginPct: number;
  overlapRatePct: number;
  meta: ChannelCampaignInput;
  tiktok: ChannelCampaignInput;
}

export const REGIONAL_ATTRIBUTION_PRESETS: RegionalAttributionPreset[] = [
  {
    id: 'cairo',
    city: 'القاهرة',
    label: 'متجر إلكتروني — القاهرة (EGP)',
    currency: 'EGP',
    aov: 1350,
    grossMarginPct: 52,
    overlapRatePct: 26,
    meta: {
      spend: 75000,
      reportedConversions: 245,
      window: '7d-click-1d-view',
      viewThroughSharePct: 28,
      discoveryRolePct: 42,
    },
    tiktok: {
      spend: 45000,
      reportedConversions: 135,
      window: '7d-click-1d-view',
      viewThroughSharePct: 36,
      discoveryRolePct: 74,
    },
  },
  {
    id: 'riyadh',
    city: 'الرياض',
    label: 'علامة تجارية — الرياض (SAR)',
    currency: 'SAR',
    aov: 320,
    grossMarginPct: 58,
    overlapRatePct: 31,
    meta: {
      spend: 26000,
      reportedConversions: 310,
      window: '7d-click-1d-view',
      viewThroughSharePct: 26,
      discoveryRolePct: 40,
    },
    tiktok: {
      spend: 18000,
      reportedConversions: 205,
      window: '7d-click-1d-view',
      viewThroughSharePct: 34,
      discoveryRolePct: 78,
    },
  },
  {
    id: 'dubai',
    city: 'دبي',
    label: 'توسع خليجي — دبي (AED)',
    currency: 'AED',
    aov: 380,
    grossMarginPct: 60,
    overlapRatePct: 29,
    meta: {
      spend: 32000,
      reportedConversions: 340,
      window: '7d-click-1d-view',
      viewThroughSharePct: 24,
      discoveryRolePct: 45,
    },
    tiktok: {
      spend: 20000,
      reportedConversions: 195,
      window: '7d-click',
      viewThroughSharePct: 22,
      discoveryRolePct: 72,
    },
  },
  {
    id: 'global',
    city: 'دولي',
    label: 'حساب دولي متعدد القنوات (USD)',
    currency: 'USD',
    aov: 95,
    grossMarginPct: 56,
    overlapRatePct: 28,
    meta: {
      spend: 7200,
      reportedConversions: 290,
      window: '7d-click-1d-view',
      viewThroughSharePct: 27,
      discoveryRolePct: 44,
    },
    tiktok: {
      spend: 4800,
      reportedConversions: 180,
      window: '7d-click-1d-view',
      viewThroughSharePct: 35,
      discoveryRolePct: 76,
    },
  },
];

export function buildAttributionPresetInput(
  presetId: AttributionPresetId,
  model: AttributionModelId = 'data-driven'
): MultiChannelAttributionInput {
  const preset =
    REGIONAL_ATTRIBUTION_PRESETS.find((p) => p.id === presetId) ??
    REGIONAL_ATTRIBUTION_PRESETS[1];
  return {
    currency: preset.currency,
    aov: preset.aov,
    grossMarginPct: preset.grossMarginPct,
    overlapRatePct: preset.overlapRatePct,
    model,
    meta: { ...preset.meta },
    tiktok: { ...preset.tiktok },
  };
}

export function getPresetIdForCurrency(currency: CurrencyCode): AttributionPresetId {
  switch (currency) {
    case 'EGP':
      return 'cairo';
    case 'SAR':
      return 'riyadh';
    case 'AED':
      return 'dubai';
    default:
      return 'global';
  }
}

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

function round2(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.round(value * 100) / 100;
}

function computeAdjustedChannelSignals(channel: ChannelCampaignInput) {
  const spend = Math.max(0, Number.isFinite(channel.spend) ? channel.spend : 0);
  const rawReported = Math.max(
    0,
    Number.isFinite(channel.reportedConversions) ? channel.reportedConversions : 0
  );
  const vtShare = clamp(channel.viewThroughSharePct, 0, 70) / 100;
  const discoveryRole = clamp(channel.discoveryRolePct, 5, 95) / 100;
  const win = ATTRIBUTION_WINDOWS[channel.window] ?? ATTRIBUTION_WINDOWS['7d-click-1d-view'];

  // Effective platform-reported conversions given the selected attribution window.
  // Switching from 7d-click-1d-view to 7d-click or 1d-click strips view-through & long-tail click inflation.
  const clickPart = rawReported * (1 - vtShare) * win.clickDecayFactor;
  const viewPart = rawReported * vtShare * win.viewThroughFactor;
  const effectiveReported = clickPart + viewPart;

  // Incremental quality factor: ~55% of view-through conversions would have happened organically/via another channel.
  const viewThroughNoise = viewPart * 0.45;
  const incrementalSignal = Math.max(0, effectiveReported - viewThroughNoise);

  return {
    spend,
    effectiveReported,
    viewThroughNoise,
    incrementalSignal,
    discoveryRole,
    closingRole: 1 - discoveryRole * 0.45,
  };
}

/**
 * Allocates deduplicated true conversions between Meta and TikTok under a given attribution model.
 */
function allocateConversionsForModel(
  model: AttributionModelId,
  metaSig: ReturnType<typeof computeAdjustedChannelSignals>,
  tiktokSig: ReturnType<typeof computeAdjustedChannelSignals>,
  deduplicatedConversions: number
): { metaConversions: number; tiktokConversions: number } {
  if (model === 'platform-reported') {
    return {
      metaConversions: metaSig.effectiveReported,
      tiktokConversions: tiktokSig.effectiveReported,
    };
  }

  if (deduplicatedConversions <= 0) {
    return { metaConversions: 0, tiktokConversions: 0 };
  }

  const totalSignal = metaSig.incrementalSignal + tiktokSig.incrementalSignal;
  if (totalSignal <= 0) {
    const totalSpend = metaSig.spend + tiktokSig.spend;
    const metaFallback = totalSpend > 0 ? metaSig.spend / totalSpend : 0.5;
    return {
      metaConversions: deduplicatedConversions * metaFallback,
      tiktokConversions: deduplicatedConversions * (1 - metaFallback),
    };
  }

  // Separate single-touch (exclusive to one channel) vs shared multi-touch paths
  const rawTotal = metaSig.effectiveReported + tiktokSig.effectiveReported;
  const sharedPool = Math.max(0, rawTotal - deduplicatedConversions);
  const sharedRatio = clamp(sharedPool / Math.max(1, deduplicatedConversions), 0, 0.72);
  const exclusivePool = deduplicatedConversions * (1 - sharedRatio);
  const multiTouchPool = deduplicatedConversions * sharedRatio;

  const baseMetaShare = metaSig.incrementalSignal / totalSignal;
  const baseTikTokShare = 1 - baseMetaShare;

  const metaExclusive = exclusivePool * baseMetaShare;
  const tiktokExclusive = exclusivePool * baseTikTokShare;

  // How the shared multi-touch journeys are credited depends on the attribution model:
  // - Last-Click favors closing/retargeting role (typically stronger on Meta).
  // - First-Click favors upper-funnel discovery role (typically stronger on TikTok).
  // - Linear splits shared journeys 50/50.
  // - Data-Driven blends 40% First-Touch + 20% Linear Assist + 40% Closing efficiency.
  const firstWeightMeta =
    (metaSig.incrementalSignal * metaSig.discoveryRole) /
    Math.max(
      0.0001,
      metaSig.incrementalSignal * metaSig.discoveryRole +
        tiktokSig.incrementalSignal * tiktokSig.discoveryRole
    );

  const lastWeightMeta =
    (metaSig.incrementalSignal * metaSig.closingRole) /
    Math.max(
      0.0001,
      metaSig.incrementalSignal * metaSig.closingRole +
        tiktokSig.incrementalSignal * tiktokSig.closingRole
    );

  let sharedMetaShare = 0.5;
  if (model === 'last-click') {
    sharedMetaShare = clamp(lastWeightMeta * 0.85 + 0.15, 0.12, 0.92);
  } else if (model === 'first-click') {
    sharedMetaShare = clamp(firstWeightMeta, 0.08, 0.88);
  } else if (model === 'linear') {
    sharedMetaShare = 0.5;
  } else {
    // data-driven: 40% discovery + 20% linear + 40% closing
    sharedMetaShare = clamp(
      firstWeightMeta * 0.4 + 0.5 * 0.2 + lastWeightMeta * 0.4,
      0.1,
      0.9
    );
  }

  return {
    metaConversions: metaExclusive + multiTouchPool * sharedMetaShare,
    tiktokConversions: tiktokExclusive + multiTouchPool * (1 - sharedMetaShare),
  };
}

export function simulateMultiChannelAttribution(
  input: MultiChannelAttributionInput
): MultiChannelAttributionResult {
  const aov = Math.max(1, Number.isFinite(input.aov) ? input.aov : 1);
  const marginRatio = clamp(input.grossMarginPct, 10, 95) / 100;
  const overlapRate = clamp(input.overlapRatePct, 0, 65) / 100;

  const metaSig = computeAdjustedChannelSignals(input.meta);
  const tiktokSig = computeAdjustedChannelSignals(input.tiktok);

  const totalSpend = metaSig.spend + tiktokSig.spend;
  const platformReportedTotalConversions =
    metaSig.effectiveReported + tiktokSig.effectiveReported;
  const platformReportedTotalRevenue = platformReportedTotalConversions * aov;
  const platformReportedBlendedRoas =
    totalSpend > 0 ? platformReportedTotalRevenue / totalSpend : 0;

  // Deduplication math:
  // 1) Strip non-incremental view-through overlap noise
  // 2) Deduplicate buyers touched by BOTH Meta & TikTok:
  //    If both platforms claim the overlapping buyers, true unique conversions from the overlapping slice
  //    are reduced by (overlapRate / (1 + overlapRate)) relative to the smaller channel's reach.
  const minChannelConv = Math.min(metaSig.incrementalSignal, tiktokSig.incrementalSignal);
  const crossChannelDoubleCount = minChannelConv * overlapRate;
  const totalIncrementalBase = metaSig.incrementalSignal + tiktokSig.incrementalSignal;
  const deduplicatedConversions = Math.max(
    0,
    totalIncrementalBase - crossChannelDoubleCount
  );
  const doubleCountedConversions = Math.max(
    0,
    platformReportedTotalConversions - deduplicatedConversions
  );

  const deduplicatedRevenue = deduplicatedConversions * aov;
  const blendedMer = totalSpend > 0 ? deduplicatedRevenue / totalSpend : 0;
  const overReportingGapPct =
    deduplicatedRevenue > 0
      ? ((platformReportedTotalRevenue - deduplicatedRevenue) / deduplicatedRevenue) * 100
      : 0;

  const breakEvenRoas = 1 / marginRatio;

  // Build comparison across all 5 attribution models
  const modelComparison: ModelComparisonRow[] = ATTRIBUTION_MODELS.map((metaModel) => {
    const alloc = allocateConversionsForModel(
      metaModel.id,
      metaSig,
      tiktokSig,
      deduplicatedConversions
    );
    const mRev = alloc.metaConversions * aov;
    const tRev = alloc.tiktokConversions * aov;
    const combined = alloc.metaConversions + alloc.tiktokConversions;
    return {
      model: metaModel.id,
      arabicLabel: metaModel.arabicLabel,
      englishLabel: metaModel.englishLabel,
      metaConversions: round2(alloc.metaConversions),
      tiktokConversions: round2(alloc.tiktokConversions),
      metaRevenue: Math.round(mRev),
      tiktokRevenue: Math.round(tRev),
      metaRoas: round2(metaSig.spend > 0 ? mRev / metaSig.spend : 0),
      tiktokRoas: round2(tiktokSig.spend > 0 ? tRev / tiktokSig.spend : 0),
      metaCreditSharePct: round2(
        combined > 0 ? (alloc.metaConversions / combined) * 100 : 50
      ),
      tiktokCreditSharePct: round2(
        combined > 0 ? (alloc.tiktokConversions / combined) * 100 : 50
      ),
    };
  });

  const activeAlloc = allocateConversionsForModel(
    input.model,
    metaSig,
    tiktokSig,
    deduplicatedConversions
  );

  const buildChannelResult = (
    channel: 'meta' | 'tiktok',
    sig: ReturnType<typeof computeAdjustedChannelSignals>,
    attributedConv: number,
    totalAllocatedConv: number
  ): ChannelAttributionResult => {
    const reportedRev = sig.effectiveReported * aov;
    const reportedRoas = sig.spend > 0 ? reportedRev / sig.spend : 0;
    const attributedRev = attributedConv * aov;
    const attributedRoas = sig.spend > 0 ? attributedRev / sig.spend : 0;
    const attributedCpa = attributedConv > 0 ? sig.spend / attributedConv : 0;
    const netProfitContribution = attributedRev * marginRatio - sig.spend;
    const roasVariancePct =
      reportedRoas > 0 ? ((attributedRoas - reportedRoas) / reportedRoas) * 100 : 0;

    return {
      channel,
      spend: Math.round(sig.spend),
      spendSharePct: round2(totalSpend > 0 ? (sig.spend / totalSpend) * 100 : 50),
      reportedConversions: round2(sig.effectiveReported),
      reportedRevenue: Math.round(reportedRev),
      reportedRoas: round2(reportedRoas),
      attributedConversions: round2(attributedConv),
      attributedRevenue: Math.round(attributedRev),
      attributedRoas: round2(attributedRoas),
      attributedCpa: round2(attributedCpa),
      netProfitContribution: Math.round(netProfitContribution),
      creditSharePct: round2(
        totalAllocatedConv > 0 ? (attributedConv / totalAllocatedConv) * 100 : 50
      ),
      roasVariancePct: round2(roasVariancePct),
      viewThroughInflatedConversions: round2(sig.viewThroughNoise),
    };
  };

  const totalAllocatedConv =
    activeAlloc.metaConversions + activeAlloc.tiktokConversions;
  const metaResult = buildChannelResult(
    'meta',
    metaSig,
    activeAlloc.metaConversions,
    totalAllocatedConv
  );
  const tiktokResult = buildChannelResult(
    'tiktok',
    tiktokSig,
    activeAlloc.tiktokConversions,
    totalAllocatedConv
  );

  const totalNetProfit = Math.round(deduplicatedRevenue * marginRatio - totalSpend);

  // Optimal Meta/TikTok budget split simulator using diminishing-returns elasticity (exponent 0.82)
  // around the Data-Driven attributed revenue efficiency per channel.
  const dataDrivenRow =
    modelComparison.find((r) => r.model === 'data-driven') ?? modelComparison[0];
  const currentMetaSharePct =
    totalSpend > 0 ? Math.round((metaSig.spend / totalSpend) * 100) : 50;

  const metaBaseEfficiency =
    metaSig.spend > 0 ? dataDrivenRow.metaRevenue / Math.pow(metaSig.spend, 0.82) : 0;
  const tiktokBaseEfficiency =
    tiktokSig.spend > 0
      ? dataDrivenRow.tiktokRevenue / Math.pow(tiktokSig.spend, 0.82)
      : 0;

  let bestMetaSharePct = currentMetaSharePct;
  let bestRevenue = deduplicatedRevenue;
  let bestProfit = totalNetProfit;

  if (totalSpend > 0 && metaBaseEfficiency > 0 && tiktokBaseEfficiency > 0) {
    for (let pct = 20; pct <= 80; pct += 5) {
      const mSpend = (totalSpend * pct) / 100;
      const tSpend = totalSpend - mSpend;
      const projectedRev =
        metaBaseEfficiency * Math.pow(mSpend, 0.82) +
        tiktokBaseEfficiency * Math.pow(tSpend, 0.82);
      const projectedProf = projectedRev * marginRatio - totalSpend;
      if (projectedProf > bestProfit) {
        bestProfit = projectedProf;
        bestRevenue = projectedRev;
        bestMetaSharePct = pct;
      }
    }
  }

  const optimalMetaSpend = Math.round((totalSpend * bestMetaSharePct) / 100);
  const optimalTikTokSpend = Math.max(0, Math.round(totalSpend - optimalMetaSpend));
  const profitLift = Math.max(0, Math.round(bestProfit - totalNetProfit));
  const profitLiftPct =
    Math.abs(totalNetProfit) > 0
      ? round2((profitLift / Math.abs(totalNetProfit)) * 100)
      : 0;

  const splitRecommendation: SplitRecommendation = {
    currentMetaSharePct,
    optimalMetaSharePct: bestMetaSharePct,
    optimalTikTokSharePct: 100 - bestMetaSharePct,
    optimalMetaSpend,
    optimalTikTokSpend,
    projectedMer: round2(totalSpend > 0 ? bestRevenue / totalSpend : 0),
    projectedNetProfit: Math.round(bestProfit),
    profitLift,
    profitLiftPct,
    shouldReallocate: Math.abs(bestMetaSharePct - currentMetaSharePct) >= 5 && profitLift > 0,
  };

  // Actionable Arabic executive diagnosis
  let diagnosisLevel: 'healthy' | 'warning' | 'critical' = 'healthy';
  let diagnosisTitle = 'توزيع متوازن وربحية حقيقية واضحة عبر Meta و TikTok';
  let diagnosisDetail =
    'إجمالي العائد المدمج (MER) أعلى من نقطة التعادل مع فجوة إسناد مضبوطة. يمكنك التوسّع تدريجياً مع الحفاظ على قياس الـ MER الأسبوعي.';

  if (blendedMer < breakEvenRoas) {
    diagnosisLevel = 'critical';
    diagnosisTitle = 'تنبيه: العائد الحقيقي (MER) دون نقطة التعادل رغم أرقام المنصات';
    diagnosisDetail = `تقارير المنصات تُظهر عائد ${round2(platformReportedBlendedRoas)}x لكن بعد إزالة التداخل (${Math.round(overReportingGapPct)}%) يصبح العائد الحقيقي ${round2(blendedMer)}x وهو أقل من نقطة التعادل (${round2(breakEvenRoas)}x). أوقف حملات View-Through الضعيفة وراجع العروض قبل ضخ ميزانية إضافية.`;
  } else if (overReportingGapPct >= 28) {
    diagnosisLevel = 'warning';
    diagnosisTitle = `فجوة تضخيم إسناد مرتفعة (+${Math.round(overReportingGapPct)}%) بين Meta و TikTok`;
    diagnosisDetail =
      'هناك تداخل واضح بين جمهور Meta و TikTok أو اعتماد مرتفع على نوافذ المشاهدة (View-Through). قارن نموذج "أول نقرة" مع "آخر نقرة" قبل إيقاف TikTok؛ فغالباً ما يغذي TikTok قمع إعادة الاستهداف على Meta.';
  } else if (splitRecommendation.shouldReallocate) {
    diagnosisLevel = 'healthy';
    diagnosisTitle = `فرصة رفع صافي الربح عبر إعادة توزيع الميزانية (${bestMetaSharePct}% Meta / ${100 - bestMetaSharePct}% TikTok)`;
    diagnosisDetail =
      'بناءً على نموذج الإسناد الموزون بالبيانات ومعامل تناقص العوائد، نقل جزء من الميزانية نحو القناة الأعلى كفاءة هامشية يرفع العائد المدمج دون زيادة إجمالي الصرف.';
  }

  return {
    totalSpend: Math.round(totalSpend),
    platformReportedTotalConversions: round2(platformReportedTotalConversions),
    platformReportedTotalRevenue: Math.round(platformReportedTotalRevenue),
    platformReportedBlendedRoas: round2(platformReportedBlendedRoas),
    deduplicatedConversions: round2(deduplicatedConversions),
    deduplicatedRevenue: Math.round(deduplicatedRevenue),
    blendedMer: round2(blendedMer),
    overReportingGapPct: round2(overReportingGapPct),
    doubleCountedConversions: round2(doubleCountedConversions),
    breakEvenRoas: round2(breakEvenRoas),
    totalNetProfit,
    meta: metaResult,
    tiktok: tiktokResult,
    modelComparison,
    splitRecommendation,
    diagnosisLevel,
    diagnosisTitle,
    diagnosisDetail,
  };
}
