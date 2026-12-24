export interface KpiCounterSpec {
  id: string;
  target: number;
  suffix?: string;
  prefix?: string;
  decimals?: number;
  label: string;
  sublabel?: string;
}

/**
 * Smooth ease-out exponential curve — crisp rapid rise with an unhurried precision settle.
 */
export function easeOutExpo(progress: number): number {
  const clamped = Math.max(0, Math.min(1, progress));
  if (clamped >= 1) return 1;
  if (clamped <= 0) return 0;
  return 1 - Math.pow(2, -10 * clamped);
}

/**
 * Smooth ease-out quartic curve for secondary progress bars and numeric transitions.
 */
export function easeOutQuart(progress: number): number {
  const clamped = Math.max(0, Math.min(1, progress));
  return 1 - Math.pow(1 - clamped, 4);
}

/**
 * Computes the interpolated value between start and target at a normalized progress [0..1].
 */
export function computeCountUpValue(
  start: number,
  target: number,
  progress: number,
  decimals = 0,
  easing: 'expo' | 'quart' = 'expo'
): number {
  const safeStart = Number.isFinite(start) ? start : 0;
  const safeTarget = Number.isFinite(target) ? target : 0;
  const clamped = Math.max(0, Math.min(1, Number.isFinite(progress) ? progress : 0));

  if (clamped >= 1) return safeTarget;
  if (clamped <= 0) return safeStart;

  const eased = easing === 'expo' ? easeOutExpo(clamped) : easeOutQuart(clamped);
  const raw = safeStart + (safeTarget - safeStart) * eased;
  const safeDecimals = Math.max(0, Math.min(4, Math.floor(decimals)));

  if (safeDecimals === 0) {
    return Math.round(raw);
  }
  const factor = Math.pow(10, safeDecimals);
  return Math.round(raw * factor) / factor;
}

/**
 * Formats a numeric KPI value deterministically using tabular-friendly Latin digits.
 */
export function formatKpiNumber(value: number, decimals = 0): string {
  const safe = Number.isFinite(value) ? value : 0;
  const safeDecimals = Math.max(0, Math.min(4, Math.floor(decimals)));
  if (safeDecimals > 0) {
    return safe.toLocaleString('en-US', {
      minimumFractionDigits: safeDecimals,
      maximumFractionDigits: safeDecimals,
    });
  }
  return Math.round(safe).toLocaleString('en-US');
}

/**
 * Formats the complete accessible KPI string (prefix + formatted target + suffix).
 */
export function formatKpiFullText(spec: Pick<KpiCounterSpec, 'target' | 'prefix' | 'suffix' | 'decimals'>): string {
  const prefix = spec.prefix ?? '';
  const suffix = spec.suffix ?? '';
  return `${prefix}${formatKpiNumber(spec.target, spec.decimals ?? 0)}${suffix}`;
}

/**
 * Computes staggered animation durations & delays so adjacent KPI counters settle in a smooth wave.
 */
export function computeStaggeredTiming(
  index: number,
  baseDurationMs = 1350,
  stepDurationMs = 120,
  stepDelayMs = 90
): { durationMs: number; delayMs: number } {
  const safeIndex = Math.max(0, Math.floor(index));
  return {
    durationMs: Math.min(2400, baseDurationMs + safeIndex * stepDurationMs),
    delayMs: Math.min(600, safeIndex * stepDelayMs),
  };
}

export interface ScrollCountUpFrame {
  value: number;
  formatted: string;
  rawProgress: number;
  easedProgress: number;
  barScaleX: number;
  settled: boolean;
  /** Subtle arrival highlight intensity [0..1] peaking right as the counter lands. */
  settleGlow: number;
}

/**
 * Pure frame calculator for scroll-triggered KPI count-up cards.
 * Separates delay, ease-out-expo digit settling, ease-out-quart bar sweep, and arrival highlight.
 */
export function computeScrollCountUpFrame(params: {
  elapsedMs: number;
  delayMs?: number;
  durationMs?: number;
  target: number;
  decimals?: number;
  reducedMotion?: boolean;
}): ScrollCountUpFrame {
  const {
    elapsedMs,
    delayMs = 0,
    durationMs = 1500,
    target,
    decimals = 0,
    reducedMotion = false,
  } = params;

  const safeTarget = Number.isFinite(target) ? target : 0;
  const safeDecimals = Math.max(0, Math.min(4, Math.floor(decimals)));

  if (reducedMotion) {
    return {
      value: safeTarget,
      formatted: formatKpiNumber(safeTarget, safeDecimals),
      rawProgress: 1,
      easedProgress: 1,
      barScaleX: 1,
      settled: true,
      settleGlow: 0,
    };
  }

  const safeDuration = Math.max(350, durationMs);
  const safeDelay = Math.max(0, delayMs);
  const activeElapsed = Math.max(0, elapsedMs - safeDelay);
  const rawProgress = Math.max(0, Math.min(1, activeElapsed / safeDuration));
  const easedProgress = easeOutExpo(rawProgress);
  const barScaleX = Math.max(0.03, easeOutQuart(rawProgress));
  const value = computeCountUpValue(0, safeTarget, rawProgress, safeDecimals, 'expo');
  const settled = rawProgress >= 1;

  // Brief subtle settle glow between 85% and 100%, fading smoothly to 0 on arrival
  let settleGlow = 0;
  if (rawProgress >= 0.85 && rawProgress < 1) {
    const local = (rawProgress - 0.85) / 0.15;
    settleGlow = Math.sin(local * Math.PI);
  }

  return {
    value,
    formatted: formatKpiNumber(value, safeDecimals),
    rawProgress,
    easedProgress,
    barScaleX,
    settled,
    settleGlow,
  };
}

/**
 * Formats zero-padded editorial index labels ("01", "02", ...).
 */
export function formatKpiIndex(index: number): string {
  const safe = Math.max(0, Math.floor(index)) + 1;
  return String(safe).padStart(2, '0');
}

export interface HeroSuccessMetricSpec extends KpiCounterSpec {
  accentColor: 'emerald' | 'sky' | 'amber';
  badgeTag: string;
}

/**
 * Deterministic Student Success Metric Badges rendered inside the Courses Hero banner
 * with staggered IntersectionObserver count-up animations.
 */
export const COURSES_HERO_SUCCESS_METRICS: HeroSuccessMetricSpec[] = [
  {
    id: 'active-learners',
    target: 540,
    suffix: '+',
    decimals: 0,
    label: 'متدرب نشط',
    sublabel: 'في القاهرة والرياض ودبي',
    badgeTag: 'Active Learners',
    accentColor: 'emerald',
  },
  {
    id: 'completion-rate',
    target: 94,
    suffix: '%',
    decimals: 0,
    label: 'معدل إكمال المسارات',
    sublabel: 'بالتكليفات التطبيقية المقيّمة',
    badgeTag: 'Completion Rate',
    accentColor: 'sky',
  },
  {
    id: 'salary-growth',
    target: 42,
    prefix: '+',
    suffix: '%',
    decimals: 0,
    label: 'متوسط نمو الدخل والرواتب',
    sublabel: 'خلال 6 أشهر بعد التخرج',
    badgeTag: 'Avg. Salary Growth',
    accentColor: 'amber',
  },
];

