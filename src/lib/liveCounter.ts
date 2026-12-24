import type { SmartMarketerDiplomaData } from '../data/smartMarketerDiploma';
import { computeDiplomaStats } from '../data/smartMarketerDiploma';
import type { ProgramItem } from './data';
import type { PaidCourseItem } from './mediaLibrary';

export type LiveCounterMode = 'live' | 'streaming' | 'paused' | 'manual';

export interface LiveCounterConfig {
  /** Whether the live counter bar is visible on the public Courses page */
  visible: boolean;
  /** 'live' = auto-ticks; 'streaming' = live broadcast streaming pulse + stream session badge; 'paused' = frozen; 'manual' = admin overrides */
  mode: LiveCounterMode;
  /** Optional custom stream banner label when mode === 'streaming' */
  streamTitleAr?: string;
  streamTitleEn?: string;
  /** Live tick interval in ms when mode === 'live' or 'streaming' */
  tickIntervalMs: number;
  /** Baseline live students online/watching across the academy */
  baseLiveStudents: number;
  /** Baseline cumulative students entered/enrolled */
  baseEnteredStudents: number;
  /** Baseline cumulative students completed/graduated */
  baseCompletedStudents: number;
  /** Optional manual override for total courses when mode === 'manual' */
  manualTotalCourses: number | null;
  /** Optional manual override for net course hours when mode === 'manual' */
  manualTotalHours: number | null;
  /** Optional manual override for total lessons when mode === 'manual' */
  manualTotalLessons: number | null;
}

export const DEFAULT_LIVE_COUNTER_CONFIG: LiveCounterConfig = {
  visible: true,
  mode: 'live',
  streamTitleAr: 'بث مباشر الآن · جلسة تطبيقية للميديا باينج مع م. أحمد القيشاوي',
  streamTitleEn: 'Streaming Live · Applied Media Buying Lab with Eng. Ahmed Qeshawy',
  tickIntervalMs: 3200,
  baseLiveStudents: 542,
  baseEnteredStudents: 618,
  baseCompletedStudents: 486,
  manualTotalCourses: null,
  manualTotalHours: null,
  manualTotalLessons: null,
};

export interface CourseCounterEntry {
  id: string;
  titleAr: string;
  categoryAr: string;
  lessonsCount: number;
  modulesCount: number;
  netMinutes: number;
  netHours: number;
  /** Share weight [0..1] of total academy student traffic */
  studentShareWeight: number;
  completionRateRatio: number;
}

export interface LiveCounterSnapshot {
  selectedCourseId: string;
  selectedCourseTitleAr: string;
  mode: LiveCounterMode;
  visible: boolean;
  coursesCount: number;
  netHours: number;
  netMinutes: number;
  totalLessons: number;
  totalModules: number;
  liveStudentsNow: number;
  enteredStudents: number;
  completedStudents: number;
  completionRatePct: number;
}

function clampInt(value: unknown, min: number, max: number, fallback: number): number {
  const num = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(min, Math.min(max, Math.round(num)));
}

function clampOptionalNonNegInt(value: unknown, max: number): number | null {
  if (value === null || value === undefined || value === '') return null;
  const num = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(num) || num < 0) return null;
  return Math.min(max, Math.round(num));
}

export function sanitizeLiveCounterConfig(raw: unknown): LiveCounterConfig {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_LIVE_COUNTER_CONFIG };
  }
  const obj = raw as Partial<LiveCounterConfig>;
  const mode: LiveCounterMode =
    obj.mode === 'paused' ||
    obj.mode === 'manual' ||
    obj.mode === 'live' ||
    obj.mode === 'streaming'
      ? obj.mode
      : 'live';

  const baseLiveStudents = clampInt(
    obj.baseLiveStudents,
    0,
    99999,
    DEFAULT_LIVE_COUNTER_CONFIG.baseLiveStudents
  );
  const baseEnteredStudents = clampInt(
    obj.baseEnteredStudents,
    0,
    999999,
    DEFAULT_LIVE_COUNTER_CONFIG.baseEnteredStudents
  );
  const baseCompletedStudents = clampInt(
    obj.baseCompletedStudents,
    0,
    999999,
    DEFAULT_LIVE_COUNTER_CONFIG.baseCompletedStudents
  );

  return {
    visible: typeof obj.visible === 'boolean' ? obj.visible : true,
    mode,
    streamTitleAr:
      typeof obj.streamTitleAr === 'string' && obj.streamTitleAr.trim()
        ? obj.streamTitleAr.trim().slice(0, 140)
        : DEFAULT_LIVE_COUNTER_CONFIG.streamTitleAr,
    streamTitleEn:
      typeof obj.streamTitleEn === 'string' && obj.streamTitleEn.trim()
        ? obj.streamTitleEn.trim().slice(0, 140)
        : DEFAULT_LIVE_COUNTER_CONFIG.streamTitleEn,
    tickIntervalMs: clampInt(
      obj.tickIntervalMs,
      1500,
      30000,
      DEFAULT_LIVE_COUNTER_CONFIG.tickIntervalMs
    ),
    baseLiveStudents,
    baseEnteredStudents: Math.max(baseLiveStudents, baseEnteredStudents),
    baseCompletedStudents: Math.min(
      Math.max(baseLiveStudents, baseEnteredStudents),
      baseCompletedStudents
    ),
    manualTotalCourses: clampOptionalNonNegInt(obj.manualTotalCourses, 500),
    manualTotalHours: clampOptionalNonNegInt(obj.manualTotalHours, 10000),
    manualTotalLessons: clampOptionalNonNegInt(obj.manualTotalLessons, 50000),
  };
}

/**
 * Estimates net video/workshop hours & lessons from Arabic/English duration strings
 * (e.g. "8 أسابيع · 36 درساً", "12 درساً تطبيقياً", "6 أسابيع", "15h")
 */
function parseDurationStats(
  durationText: string,
  curriculumModulesCount: number
): { lessons: number; minutes: number } {
  const text = durationText || '';
  const lessonsMatch = text.match(/(\d+)\s*(?:درس|دروس|جلسة|جلسات|lesson)/i);
  const hoursMatch = text.match(/(\d+(?:\.\d+)?)\s*(?:ساعة|ساعات|h\b|hr|hrs)/i);
  const weeksMatch = text.match(/(\d+)\s*(?:أسبوع|أسابيع|اسبوع|اسابيع|week)/i);
  const monthsMatch = text.match(/(\d+)\s*(?:شهر|أشهر|اشهر|month)/i);

  let lessons = lessonsMatch ? Number(lessonsMatch[1]) : 0;
  if (!lessons) {
    if (weeksMatch) {
      lessons = Math.max(6, Number(weeksMatch[1]) * 3);
    } else if (monthsMatch) {
      lessons = Math.max(8, Number(monthsMatch[1]) * 6);
    } else {
      lessons = Math.max(4, curriculumModulesCount * 4);
    }
  }

  let minutes = 0;
  if (hoursMatch) {
    minutes = Math.round(Number(hoursMatch[1]) * 60);
  } else {
    // Average focused 25 min net instructional + applied lab per lesson
    minutes = lessons * 25;
  }

  return { lessons, minutes };
}

/**
 * Builds the live searchable course list for the Courses Live Counter
 * without double-counting the flagship diploma across programs & diploma sections.
 */
export function buildCourseCounterCatalog(params: {
  diploma: SmartMarketerDiplomaData;
  programs: ProgramItem[];
  paidCourses: PaidCourseItem[];
}): CourseCounterEntry[] {
  const { diploma, programs, paidCourses } = params;
  const entries: CourseCounterEntry[] = [];

  // 1. Flagship Smart Marketer Diploma (exact module & lesson duration sum)
  const diplomaStats = computeDiplomaStats(diploma);
  const publishedMinutes = diploma.modules
    .filter((m) => m.isPublished)
    .flatMap((m) => m.lessons.filter((l) => l.isPublished))
    .reduce((sum, l) => sum + (l.durationMin || 0), 0);
  const diplomaNetMinutes =
    publishedMinutes > 0 ? publishedMinutes : diplomaStats.totalDurationMin;

  entries.push({
    id: 'smart-marketer-diploma',
    titleAr: diploma.overview.titleAr || 'دبلومة المسوق الذكي (الميديا باينج التطبيقي)',
    categoryAr: 'الدبلومة الرئيسية',
    lessonsCount: diplomaStats.publishedLessons || diplomaStats.totalLessons,
    modulesCount: diplomaStats.publishedModules || diplomaStats.totalModules,
    netMinutes: diplomaNetMinutes,
    netHours: Math.round((diplomaNetMinutes / 60) * 10) / 10,
    studentShareWeight: 0.42,
    completionRateRatio: 0.84,
  });

  // 2. Specialized Tracks from Programs catalog
  const weightMap: Record<string, { weight: number; comp: number }> = {
    'growth-masterclass': { weight: 0.22, comp: 0.81 },
    'pmo-governance': { weight: 0.16, comp: 0.79 },
    'personal-branding': { weight: 0.11, comp: 0.86 },
    'mentorship-exec': { weight: 0.09, comp: 0.91 },
  };

  const pairedPaidIds = new Set<string>();

  for (const prog of programs) {
    const paidMatch = paidCourses.find(
      (c) =>
        c.active &&
        ((prog.id === 'growth-masterclass' && c.id === 'paid-growth-cohort') ||
          (prog.id === 'pmo-governance' && c.id === 'paid-pmo-scale') ||
          c.id === `paid-${prog.id}`)
    );
    if (paidMatch) {
      pairedPaidIds.add(paidMatch.id);
    }
    const parsed = parseDurationStats(
      paidMatch?.duration || prog.durationLabel,
      prog.curriculum.length
    );
    const resolvedLessons =
      paidMatch && paidMatch.lessonsCount > 0
        ? Math.max(parsed.lessons, paidMatch.lessonsCount)
        : parsed.lessons;
    const resolvedMinutes =
      paidMatch && paidMatch.lessonsCount > 0 && !/(\d+(?:\.\d+)?)\s*(?:ساعة|ساعات|h\b|hr|hrs)/i.test(paidMatch.duration || prog.durationLabel)
        ? resolvedLessons * 25
        : parsed.minutes;
    const meta = weightMap[prog.id] ?? { weight: 0.1, comp: 0.78 };
    entries.push({
      id: prog.id,
      titleAr: prog.title,
      categoryAr: prog.categoryLabel,
      lessonsCount: resolvedLessons,
      modulesCount: Math.max(1, prog.curriculum.length),
      netMinutes: resolvedMinutes,
      netHours: Math.round((resolvedMinutes / 60) * 10) / 10,
      studentShareWeight: meta.weight,
      completionRateRatio: meta.comp,
    });
  }

  // 3. Any additional active Paid Courses (e.g. Starter Toolkit or Admin-created paid courses)
  for (const course of paidCourses) {
    if (!course.active || pairedPaidIds.has(course.id)) continue;
    const parsed = parseDurationStats(course.duration, 2);
    const lessonsCount = course.lessonsCount > 0 ? course.lessonsCount : parsed.lessons;
    const hasExplicitHours = /(\d+(?:\.\d+)?)\s*(?:ساعة|ساعات|h\b|hr|hrs)/i.test(
      course.duration || ''
    );
    const netMinutes = hasExplicitHours ? parsed.minutes : lessonsCount * 25;
    entries.push({
      id: course.id,
      titleAr: course.title,
      categoryAr: course.badge || 'برامج الدفع المباشر',
      lessonsCount,
      modulesCount: Math.max(2, Math.round(lessonsCount / 3)),
      netMinutes,
      netHours: Math.round((netMinutes / 60) * 10) / 10,
      studentShareWeight: course.id === 'paid-starter-toolkit' ? 0.12 : 0.1,
      completionRateRatio: 0.89,
    });
  }

  return entries;
}

export interface CatalogSummaryTotals {
  coursesCount: number;
  netMinutes: number;
  netHours: number;
  totalLessons: number;
  totalModules: number;
}

/**
 * Returns exact non-overridden catalog totals summed directly from live course data.
 */
export function computeCatalogSummaryTotals(
  catalog: CourseCounterEntry[]
): CatalogSummaryTotals {
  const coursesCount = catalog.length;
  const netMinutes = catalog.reduce((sum, c) => sum + c.netMinutes, 0);
  const netHours = Math.round((netMinutes / 60) * 10) / 10;
  const totalLessons = catalog.reduce((sum, c) => sum + c.lessonsCount, 0);
  const totalModules = catalog.reduce((sum, c) => sum + c.modulesCount, 0);

  return {
    coursesCount,
    netMinutes,
    netHours,
    totalLessons,
    totalModules,
  };
}

/**
 * Steps live active student count within smooth realistic bounds when mode === 'live'.
 */
export function stepLiveStudentTick(
  currentDelta: number,
  tickDirection: 1 | -1 = 1
): number {
  const next = currentDelta + tickDirection * 2;
  if (next > 24) return 20;
  if (next < -12) return -8;
  return next;
}

/**
 * Computes exact net metrics for either ALL courses ('all') or any selected course,
 * respecting Admin's mode ('live' | 'paused' | 'manual') and overrides.
 */
export function computeLiveCounterSnapshot(params: {
  config: LiveCounterConfig;
  catalog: CourseCounterEntry[];
  selectedCourseId: string;
  liveTickDelta?: number;
}): LiveCounterSnapshot {
  const config = sanitizeLiveCounterConfig(params.config);
  const { catalog, selectedCourseId, liveTickDelta = 0 } = params;
  const activeDelta =
    config.mode === 'live' || config.mode === 'streaming' ? liveTickDelta : 0;

  const isAll = !selectedCourseId || selectedCourseId === 'all';
  const matchedCourse = !isAll
    ? catalog.find((c) => c.id === selectedCourseId)
    : undefined;

  if (!matchedCourse) {
    const rawCourses = catalog.length;
    const rawMinutes = catalog.reduce((sum, c) => sum + c.netMinutes, 0);
    const rawHours = Math.round((rawMinutes / 60) * 10) / 10;
    const rawLessons = catalog.reduce((sum, c) => sum + c.lessonsCount, 0);
    const rawModules = catalog.reduce((sum, c) => sum + c.modulesCount, 0);

    const coursesCount =
      config.mode === 'manual' && config.manualTotalCourses !== null
        ? config.manualTotalCourses
        : rawCourses;
    const netHours =
      config.mode === 'manual' && config.manualTotalHours !== null
        ? config.manualTotalHours
        : rawHours;
    const totalLessons =
      config.mode === 'manual' && config.manualTotalLessons !== null
        ? config.manualTotalLessons
        : rawLessons;

    const liveStudentsNow = Math.max(0, config.baseLiveStudents + activeDelta);
    const enteredStudents = Math.max(
      liveStudentsNow,
      config.baseEnteredStudents + Math.max(0, activeDelta)
    );
    const completedStudents = Math.min(
      enteredStudents,
      Math.max(
        0,
        config.baseCompletedStudents + (activeDelta > 4 ? 1 : 0)
      )
    );
    const completionRatePct =
      enteredStudents > 0
        ? Math.min(100, Math.round((completedStudents / enteredStudents) * 100))
        : 0;

    return {
      selectedCourseId: 'all',
      selectedCourseTitleAr: 'كل الكورسات والمسارات (الإجمالي الصافي)',
      mode: config.mode,
      visible: config.visible,
      coursesCount,
      netHours,
      netMinutes: Math.round(netHours * 60),
      totalLessons,
      totalModules: rawModules,
      liveStudentsNow,
      enteredStudents,
      completedStudents,
      completionRatePct,
    };
  }

  // Single selected course metrics
  const totalWeight = catalog.reduce((sum, c) => sum + c.studentShareWeight, 0) || 1;
  const share = matchedCourse.studentShareWeight / totalWeight;

  const isLiveTicking = config.mode === 'live' || config.mode === 'streaming';
  const liveStudentsNow = Math.max(
    1,
    Math.round(config.baseLiveStudents * share) +
      (isLiveTicking ? Math.round(activeDelta * share) : 0)
  );
  const enteredStudents = Math.max(
    liveStudentsNow,
    Math.round(config.baseEnteredStudents * share) +
      (isLiveTicking && activeDelta > 0 ? 1 : 0)
  );
  const completedStudents = Math.min(
    enteredStudents,
    Math.max(
      0,
      Math.round(enteredStudents * matchedCourse.completionRateRatio)
    )
  );
  const completionRatePct =
    enteredStudents > 0
      ? Math.min(100, Math.round((completedStudents / enteredStudents) * 100))
      : 0;

  return {
    selectedCourseId: matchedCourse.id,
    selectedCourseTitleAr: matchedCourse.titleAr,
    mode: config.mode,
    visible: config.visible,
    coursesCount: 1,
    netHours: matchedCourse.netHours,
    netMinutes: matchedCourse.netMinutes,
    totalLessons: matchedCourse.lessonsCount,
    totalModules: matchedCourse.modulesCount,
    liveStudentsNow,
    enteredStudents,
    completedStudents,
    completionRatePct,
  };
}
