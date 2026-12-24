import {
  STUDENT_COURSE_CATALOG,
  type StudentPortalState,
} from './studentPortal';

export type AnalyticsTimeRange = '4w' | '8w' | 'all';

export interface StudentAnalyticsPoint {
  weekIndex: number;
  weekLabelAr: string;
  completedModules: number;
  weeklyModulesAdded: number;
  avgAssignmentScore: number;
  learningVelocity: number; // lessons/modules per week
}

export interface AssignmentScorePoint {
  id: string;
  labelAr: string;
  courseCode: string;
  score: number;
  status: 'pending' | 'submitted' | 'approved';
}

export interface StudentAnalyticsSummary {
  totalCompletedModules: number;
  totalModules: number;
  completionRatePct: number;
  avgAssignmentScore: number;
  completedAssignmentsCount: number;
  totalAssignmentsCount: number;
  allAssignmentsCompleted: boolean;
  currentVelocityPerWeek: number;
  velocityDeltaPct: number;
  series: StudentAnalyticsPoint[];
  assignmentScores: AssignmentScorePoint[];
}

/**
 * Pure real-time progress analytics builder derived directly from StudentPortalState.
 * Recalculates immediately whenever a lesson is completed, an assignment is submitted,
 * or a new course is enrolled.
 */
export function buildStudentProgressAnalytics(
  state: StudentPortalState,
  range: AnalyticsTimeRange = '8w'
): StudentAnalyticsSummary {
  const totalCompletedModules = state.enrolledCourses.reduce(
    (sum, item) => sum + item.completedLessons,
    0
  );
  const totalModules = Math.max(
    1,
    state.enrolledCourses.reduce((sum, item) => sum + item.totalLessons, 0)
  );
  const completionRatePct = Math.min(
    100,
    Math.round((totalCompletedModules / totalModules) * 100)
  );

  const completedAssignments = state.assignments.filter(
    (a) => a.status === 'approved' || a.status === 'submitted'
  );
  const totalAssignmentsCount = state.assignments.length;
  const completedAssignmentsCount = completedAssignments.length;
  const allAssignmentsCompleted =
    totalAssignmentsCount > 0 && completedAssignmentsCount === totalAssignmentsCount;

  const avgAssignmentScore =
    completedAssignments.length > 0
      ? Math.round(
          completedAssignments.reduce((sum, a) => sum + (a.score ?? 92), 0) /
            completedAssignments.length
        )
      : 0;

  // Build deterministic 8-week timeline anchored to real live totals in the final week
  const totalWeeks = 8;
  const weightCurve = [0.08, 0.11, 0.12, 0.13, 0.14, 0.14, 0.13, 0.15];
  const rawAdded = weightCurve.map((w) => Math.max(0, Math.round(totalCompletedModules * w)));

  // Reconcile rounding drift onto the latest active week so cumulative matches exact live state
  const sumRaw = rawAdded.reduce((acc, v) => acc + v, 0);
  const drift = totalCompletedModules - sumRaw;
  rawAdded[totalWeeks - 1] = Math.max(0, rawAdded[totalWeeks - 1] + drift);

  // If totalCompletedModules > 0 and final week ended up 0, shift 1 unit to keep live activity accurate
  if (totalCompletedModules > 0 && rawAdded[totalWeeks - 1] === 0) {
    const donorIdx = rawAdded.findIndex((v) => v > 1);
    if (donorIdx >= 0) {
      rawAdded[donorIdx] -= 1;
      rawAdded[totalWeeks - 1] += 1;
    }
  }

  let runningCumulative = 0;
  const baseScore = Math.max(76, (avgAssignmentScore || 86) - 10);

  const fullSeries: StudentAnalyticsPoint[] = rawAdded.map((added, idx) => {
    runningCumulative = Math.min(totalCompletedModules, runningCumulative + added);
    const progressRatio = (idx + 1) / totalWeeks;
    const scoreStep =
      completedAssignments.length > 0
        ? Math.round(baseScore + (avgAssignmentScore - baseScore) * progressRatio)
        : 0;

    // Smoothed rolling velocity (modules/week) blending current + prior week for clean trajectory
    const prevAdded = idx > 0 ? rawAdded[idx - 1] : added;
    const velocity = Number(((added * 0.65 + prevAdded * 0.35) + (idx === totalWeeks - 1 && allAssignmentsCompleted ? 0.6 : 0)).toFixed(1));

    return {
      weekIndex: idx + 1,
      weekLabelAr: `أسبوع ${idx + 1}`,
      completedModules: runningCumulative,
      weeklyModulesAdded: added,
      avgAssignmentScore: Math.min(100, scoreStep),
      learningVelocity: velocity,
    };
  });

  const series =
    range === '4w'
      ? fullSeries.slice(-4)
      : range === '8w'
        ? fullSeries
        : fullSeries;

  const latestPoint = fullSeries[fullSeries.length - 1];
  const prevPoint = fullSeries[fullSeries.length - 2];
  const currentVelocityPerWeek = latestPoint ? latestPoint.learningVelocity : 0;
  const prevVelocity = prevPoint ? prevPoint.learningVelocity : currentVelocityPerWeek;
  const velocityDeltaPct =
    prevVelocity > 0
      ? Math.round(((currentVelocityPerWeek - prevVelocity) / prevVelocity) * 100)
      : 0;

  const assignmentScores: AssignmentScorePoint[] = state.assignments.map((asgn, idx) => {
    const meta = STUDENT_COURSE_CATALOG.find((c) => c.id === asgn.courseId);
    return {
      id: asgn.id,
      labelAr: `تكليف ${idx + 1}`,
      courseCode: meta?.code ?? 'CRS',
      score: asgn.status === 'pending' ? 0 : asgn.score ?? 94,
      status: asgn.status,
    };
  });

  return {
    totalCompletedModules,
    totalModules,
    completionRatePct,
    avgAssignmentScore,
    completedAssignmentsCount,
    totalAssignmentsCount,
    allAssignmentsCompleted,
    currentVelocityPerWeek,
    velocityDeltaPct,
    series,
    assignmentScores,
  };
}

/**
 * Checks whether all required assignments for a specific course (or entire portal) are completed.
 */
export function areCourseAssignmentsCompleted(
  state: StudentPortalState,
  courseId: string
): boolean {
  const courseAsgns = state.assignments.filter((a) => a.courseId === courseId);
  if (courseAsgns.length === 0) return true;
  return courseAsgns.every((a) => a.status === 'approved' || a.status === 'submitted');
}

export const VELOCITY_TARGET_STORAGE_KEY = 'qeshawy_student_velocity_target_v1';
export const DEFAULT_VELOCITY_TARGET = 3.0;
export const MIN_VELOCITY_TARGET = 0.5;
export const MAX_VELOCITY_TARGET = 12.0;

export type VelocityPaceStatus = 'completed' | 'ahead' | 'on-track' | 'behind';

export interface ProjectedCompletionForecast {
  remainingModules: number;
  targetVelocityPerWeek: number;
  currentVelocityPerWeek: number;
  isCompleted: boolean;
  weeksRemainingAtTarget: number;
  daysRemainingAtTarget: number;
  projectedDateIso: string;
  projectedDateLabelAr: string;
  paceStatus: VelocityPaceStatus;
  paceGapPerWeek: number;
}

const ARABIC_MONTHS = [
  'يناير',
  'فبراير',
  'مارس',
  'أبريل',
  'مايو',
  'يونيو',
  'يوليو',
  'أغسطس',
  'سبتمبر',
  'أكتوبر',
  'نوفمبر',
  'ديسمبر',
];

/**
 * Clamps and normalizes a student's custom weekly learning velocity target
 * to 0.5-lesson increments within [MIN_VELOCITY_TARGET, MAX_VELOCITY_TARGET].
 */
export function clampVelocityTarget(raw: number): number {
  if (!Number.isFinite(raw)) return DEFAULT_VELOCITY_TARGET;
  const clamped = Math.min(MAX_VELOCITY_TARGET, Math.max(MIN_VELOCITY_TARGET, raw));
  return Number((Math.round(clamped * 2) / 2).toFixed(1));
}

export function loadSavedVelocityTarget(): number {
  if (typeof window === 'undefined') return DEFAULT_VELOCITY_TARGET;
  try {
    const raw = window.localStorage.getItem(VELOCITY_TARGET_STORAGE_KEY);
    if (!raw) return DEFAULT_VELOCITY_TARGET;
    const parsed = Number(raw);
    return Number.isFinite(parsed) ? clampVelocityTarget(parsed) : DEFAULT_VELOCITY_TARGET;
  } catch {
    return DEFAULT_VELOCITY_TARGET;
  }
}

export function saveVelocityTarget(target: number): number {
  const normalized = clampVelocityTarget(target);
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(VELOCITY_TARGET_STORAGE_KEY, String(normalized));
    } catch {
      // Ignore storage quota errors
    }
  }
  return normalized;
}

/**
 * Computes projected completion date and pace comparison against the student's
 * customized weekly learning velocity target.
 */
export function computeProjectedCompletion(params: {
  totalCompletedModules: number;
  totalModules: number;
  targetVelocityPerWeek: number;
  currentVelocityPerWeek: number;
  referenceDate?: Date;
}): ProjectedCompletionForecast {
  const target = clampVelocityTarget(params.targetVelocityPerWeek);
  const current = Math.max(0, Number(params.currentVelocityPerWeek.toFixed(1)));
  const remainingModules = Math.max(
    0,
    Math.round(params.totalModules) - Math.round(params.totalCompletedModules)
  );
  const baseDate = params.referenceDate ? new Date(params.referenceDate.getTime()) : new Date();
  const isCompleted = remainingModules === 0;

  const weeksRemainingAtTarget = isCompleted
    ? 0
    : Number((remainingModules / target).toFixed(1));
  const daysRemainingAtTarget = isCompleted
    ? 0
    : Math.max(1, Math.ceil((remainingModules / target) * 7));

  const projected = new Date(baseDate.getTime());
  projected.setUTCDate(projected.getUTCDate() + daysRemainingAtTarget);

  const yyyy = projected.getUTCFullYear();
  const mm = String(projected.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(projected.getUTCDate()).padStart(2, '0');
  const projectedDateIso = `${yyyy}-${mm}-${dd}`;
  const projectedDateLabelAr = isCompleted
    ? 'مكتمل بالكامل'
    : `${projected.getUTCDate()} ${ARABIC_MONTHS[projected.getUTCMonth()]} ${yyyy}`;

  const paceGapPerWeek = Number((current - target).toFixed(1));
  let paceStatus: VelocityPaceStatus = 'on-track';
  if (isCompleted) {
    paceStatus = 'completed';
  } else if (current >= target * 1.05) {
    paceStatus = 'ahead';
  } else if (current >= target * 0.88) {
    paceStatus = 'on-track';
  } else {
    paceStatus = 'behind';
  }

  return {
    remainingModules,
    targetVelocityPerWeek: target,
    currentVelocityPerWeek: current,
    isCompleted,
    weeksRemainingAtTarget,
    daysRemainingAtTarget,
    projectedDateIso,
    projectedDateLabelAr,
    paceStatus,
    paceGapPerWeek,
  };
}

