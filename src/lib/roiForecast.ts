import {
  AED_EXCHANGE_RATE,
  EGP_EXCHANGE_RATE,
  SAR_EXCHANGE_RATE,
  type CurrencyCode,
} from './pricing';

export type ForecastTrackId = 'starter' | 'diploma' | 'cohort';

export interface RoiForecastInput {
  /** Monthly ad budget in USD (base normalized currency) */
  monthlyAdSpendUsd: number;
  /** Baseline ROAS before applying Qeshawy frameworks (e.g., 1.8x) */
  currentRoas: number;
  /** Selected learning track determining implementation speed & optimization lift */
  track: ForecastTrackId;
  /** Display currency */
  currency: CurrencyCode;
}

export interface RoiForecastMonthPoint {
  monthIndex: number;
  monthLabel: string;
  monthShort: string;
  baselineRevenue: number;
  projectedRevenue: number;
  monthlyUpside: number;
  cumulativeUpside: number;
  projectedRoas: number;
  adSpend: number;
  netCumulativeAfterFee: number;
}

export interface RoiForecastSummary {
  points: RoiForecastMonthPoint[];
  courseFeeConverted: number;
  totalBaseline12m: number;
  totalProjected12m: number;
  totalNetUpside12m: number;
  estimatedRoiPct: number;
  month12Roas: number;
  paybackMonth: number | null;
  currencySymbol: string;
}

export interface ForecastTrackConfig {
  id: ForecastTrackId;
  labelAr: string;
  sublabelAr: string;
  feeUsd: number;
  roasLiftMultiplier: number; // e.g., 0.58 => +58% ROAS uplift at full mastery
  rampWeights: readonly number[]; // 12 monthly mastery weights (0..1)
}

export const FORECAST_TRACK_CONFIGS: Record<ForecastTrackId, ForecastTrackConfig> = {
  starter: {
    id: 'starter',
    labelAr: 'حزمة البداية',
    sublabelAr: 'تأسيس + قوالب',
    feeUsd: 29,
    roasLiftMultiplier: 0.28,
    rampWeights: [0.18, 0.32, 0.48, 0.62, 0.74, 0.82, 0.88, 0.92, 0.95, 0.97, 0.99, 1.0],
  },
  diploma: {
    id: 'diploma',
    labelAr: 'دبلومة المسوق الذكي',
    sublabelAr: '107 درس + أدوات QESH',
    feeUsd: 149,
    roasLiftMultiplier: 0.54,
    rampWeights: [0.22, 0.42, 0.64, 0.8, 0.9, 0.95, 0.98, 1.0, 1.0, 1.0, 1.0, 1.0],
  },
  cohort: {
    id: 'cohort',
    labelAr: 'الدفعة التفاعلية',
    sublabelAr: 'إشراف ومراجعة فردية',
    feeUsd: 249,
    roasLiftMultiplier: 0.76,
    rampWeights: [0.3, 0.56, 0.78, 0.92, 0.98, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0],
  },
};

const CURRENCY_RATES: Record<CurrencyCode, { rate: number; symbol: string }> = {
  USD: { rate: 1, symbol: '$' },
  EGP: { rate: EGP_EXCHANGE_RATE, symbol: 'ج.م' },
  SAR: { rate: SAR_EXCHANGE_RATE, symbol: 'ر.س' },
  AED: { rate: AED_EXCHANGE_RATE, symbol: 'د.إ' },
};

const ARABIC_MONTH_SHORT = [
  'ش 1',
  'ش 2',
  'ش 3',
  'ش 4',
  'ش 5',
  'ش 6',
  'ش 7',
  'ش 8',
  'ش 9',
  'ش 10',
  'ش 11',
  'ش 12',
] as const;

export function clampNumber(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

export function formatForecastCurrency(amount: number, currency: CurrencyCode): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  const absFormatted = Math.abs(safe).toLocaleString('en-US');
  const sign = safe < 0 ? '-' : '';
  if (currency === 'USD') {
    return `${sign}$${absFormatted}`;
  }
  const { symbol } = CURRENCY_RATES[currency];
  return `${sign}${absFormatted} ${symbol}`;
}

export function formatCompactAxisValue(amount: number, currency: CurrencyCode): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  const abs = Math.abs(safe);
  const sign = safe < 0 ? '-' : '';
  const prefix = currency === 'USD' ? '$' : '';
  if (abs >= 1_000_000) {
    return `${sign}${prefix}${(abs / 1_000_000).toFixed(1)}M`;
  }
  if (abs >= 1_000) {
    return `${sign}${prefix}${(abs / 1_000).toFixed(0)}K`;
  }
  return `${sign}${prefix}${Math.round(abs)}`;
}

/**
 * Pure 12-month ROI forecast projection for the Qeshawy Course Preview chart.
 * Models progressive mastery across 12 months with realistic compounding ROAS improvements,
 * comparing baseline ad returns against Qeshawy-optimized returns.
 */
export function buildRoiForecastSeries(input: RoiForecastInput): RoiForecastSummary {
  const spendUsd = clampNumber(input.monthlyAdSpendUsd, 250, 25000);
  const baseRoas = clampNumber(input.currentRoas, 0.8, 5.0);
  const trackCfg = FORECAST_TRACK_CONFIGS[input.track] ?? FORECAST_TRACK_CONFIGS.diploma;
  const currencyMeta = CURRENCY_RATES[input.currency] ?? CURRENCY_RATES.USD;

  const rate = currencyMeta.rate;
  const courseFeeConverted = Math.round(trackCfg.feeUsd * rate);

  let cumulativeUpside = 0;
  let totalBaseline12m = 0;
  let totalProjected12m = 0;
  let paybackMonth: number | null = null;

  const points: RoiForecastMonthPoint[] = trackCfg.rampWeights.map((weight, idx) => {
    const monthIndex = idx + 1;
    // Slight realistic scaling as winning creatives & audiences compound (+2% spend efficiency per quarter)
    const quarterEfficiencyBonus = 1 + Math.floor(idx / 3) * 0.03;
    const effectiveLift = trackCfg.roasLiftMultiplier * weight * quarterEfficiencyBonus;
    const projectedRoas = Number((baseRoas * (1 + effectiveLift)).toFixed(2));

    const adSpend = Math.round(spendUsd * rate);
    const baselineRevenue = Math.round(spendUsd * baseRoas * rate);
    const projectedRevenue = Math.round(spendUsd * projectedRoas * rate);
    const monthlyUpside = Math.max(0, projectedRevenue - baselineRevenue);

    cumulativeUpside += monthlyUpside;
    totalBaseline12m += baselineRevenue;
    totalProjected12m += projectedRevenue;

    const netCumulativeAfterFee = cumulativeUpside - courseFeeConverted;
    if (paybackMonth === null && netCumulativeAfterFee >= 0) {
      paybackMonth = monthIndex;
    }

    return {
      monthIndex,
      monthLabel: `الشهر ${monthIndex}`,
      monthShort: ARABIC_MONTH_SHORT[idx],
      baselineRevenue,
      projectedRevenue,
      monthlyUpside,
      cumulativeUpside,
      projectedRoas,
      adSpend,
      netCumulativeAfterFee,
    };
  });

  const totalNetUpside12m = cumulativeUpside - courseFeeConverted;
  const estimatedRoiPct =
    courseFeeConverted > 0
      ? Math.round((totalNetUpside12m / courseFeeConverted) * 100)
      : 0;
  const month12Roas = points[points.length - 1]?.projectedRoas ?? baseRoas;

  return {
    points,
    courseFeeConverted,
    totalBaseline12m,
    totalProjected12m,
    totalNetUpside12m,
    estimatedRoiPct,
    month12Roas,
    paybackMonth,
    currencySymbol: currencyMeta.symbol,
  };
}
