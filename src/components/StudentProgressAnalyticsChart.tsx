import React, { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Activity,
  Award,
  BookOpenCheck,
  CalendarClock,
  Minus,
  Plus,
  Target,
  TrendingUp,
} from 'lucide-react';
import {
  MAX_VELOCITY_TARGET,
  MIN_VELOCITY_TARGET,
  buildStudentProgressAnalytics,
  clampVelocityTarget,
  computeProjectedCompletion,
  loadSavedVelocityTarget,
  saveVelocityTarget,
  type AnalyticsTimeRange,
} from '../lib/studentAnalytics';
import type { StudentPortalState } from '../lib/studentPortal';

export interface StudentProgressAnalyticsChartProps {
  portal: StudentPortalState;
}

type ChartViewMode = 'combined' | 'velocity' | 'scores';

const VIEW_MODES: Array<{ id: ChartViewMode; labelAr: string }> = [
  { id: 'combined', labelAr: 'النظرة المجمّعة' },
  { id: 'velocity', labelAr: 'سرعة التعلّم' },
  { id: 'scores', labelAr: 'درجات التكليفات' },
];

const TIME_RANGES: Array<{ id: AnalyticsTimeRange; labelAr: string }> = [
  { id: '4w', labelAr: 'آخر 4 أسابيع' },
  { id: '8w', labelAr: 'آخر 8 أسابيع' },
];

const VELOCITY_PRESETS = [1.5, 3.0, 5.0, 8.0];

/**
 * Real-time Student Progress Analytics Chart powered by Recharts.
 * Reacts live whenever the student completes a module/lesson, submits an assignment,
 * or enrolls in a new course — displaying completed modules, assignment scores,
 * learning velocity over time, and a customized learning velocity target setter
 * with live projected completion date forecasting.
 */
export function StudentProgressAnalyticsChart({
  portal,
}: StudentProgressAnalyticsChartProps) {
  const [viewMode, setViewMode] = useState<ChartViewMode>('combined');
  const [timeRange, setTimeRange] = useState<AnalyticsTimeRange>('8w');
  const [targetVelocity, setTargetVelocity] = useState<number>(() =>
    loadSavedVelocityTarget()
  );

  const analytics = useMemo(
    () => buildStudentProgressAnalytics(portal, timeRange),
    [portal, timeRange]
  );

  const forecast = useMemo(
    () =>
      computeProjectedCompletion({
        totalCompletedModules: analytics.totalCompletedModules,
        totalModules: analytics.totalModules,
        targetVelocityPerWeek: targetVelocity,
        currentVelocityPerWeek: analytics.currentVelocityPerWeek,
      }),
    [
      analytics.totalCompletedModules,
      analytics.totalModules,
      analytics.currentVelocityPerWeek,
      targetVelocity,
    ]
  );

  const handleSetTargetVelocity = (nextRaw: number) => {
    const normalized = saveVelocityTarget(clampVelocityTarget(nextRaw));
    setTargetVelocity(normalized);
  };

  const paceMeta =
    forecast.paceStatus === 'completed'
      ? {
          labelAr: 'تم إكمال جميع الدروس المسجلة',
          toneClass: 'text-[#059669] dark:text-[#34D399]',
        }
      : forecast.paceStatus === 'ahead'
        ? {
            labelAr: `متقدّم عن الهدف (+${forecast.paceGapPerWeek} درس/أسبوع)`,
            toneClass: 'text-[#059669] dark:text-[#34D399]',
          }
        : forecast.paceStatus === 'on-track'
          ? {
              labelAr: 'على المسار الصحيح نحو تاريخ الإكمال',
              toneClass: 'text-[#029CE2]',
            }
          : {
              labelAr: `أبطأ من الهدف بـ ${Math.abs(forecast.paceGapPerWeek)} درس/أسبوع`,
              toneClass: 'text-amber-600 dark:text-amber-400',
            };

  return (
    <section
      aria-label="تحليلات التقدم الدراسي الفورية"
      data-testid="student-progress-analytics-chart"
      className="qeshawy-glass-panel rounded-[26px] p-5 sm:p-6"
    >
      {/* Header + Controls */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200/80 pb-4 lg:flex-row lg:items-center dark:border-slate-800">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#029CE2]">
            <Activity className="h-3.5 w-3.5" aria-hidden="true" />
            <span>تحليلات التقدّم الفورية · تتحدّث تلقائياً مع كل درس وتكليف</span>
          </p>
          <h2 className="mt-1 text-lg font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
            مؤشر الوحدات المكتملة، درجات التكليفات، وسرعة التعلّم
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Chart View Mode Tabs */}
          <div
            role="tablist"
            aria-label="وضع عرض الرسم البياني"
            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white/90 p-1 dark:border-slate-700 dark:bg-slate-900"
          >
            {VIEW_MODES.map((mode) => {
              const active = viewMode === mode.id;
              return (
                <button
                  key={mode.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  data-testid={`analytics-view-${mode.id}`}
                  onClick={() => setViewMode(mode.id)}
                  className={`cursor-pointer whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                    active
                      ? 'bg-[#029CE2] text-white'
                      : 'text-[#475569] hover:text-[#0F172A] dark:text-slate-300 dark:hover:text-white'
                  }`}
                >
                  {mode.labelAr}
                </button>
              );
            })}
          </div>

          {/* Time Window Selector */}
          {viewMode !== 'scores' && (
            <div
              role="group"
              aria-label="النطاق الزمني"
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white/90 p-1 dark:border-slate-700 dark:bg-slate-900"
            >
              {TIME_RANGES.map((r) => {
                const active = timeRange === r.id;
                return (
                  <button
                    key={r.id}
                    type="button"
                    data-testid={`analytics-range-${r.id}`}
                    onClick={() => setTimeRange(r.id)}
                    className={`cursor-pointer whitespace-nowrap rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition-colors ${
                      active
                        ? 'bg-[#0F172A] text-white dark:bg-slate-700'
                        : 'text-[#475569] hover:text-[#0F172A] dark:text-slate-400 dark:hover:text-white'
                    }`}
                  >
                    {r.labelAr}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Real-Time Summary Metric Strip (3 Tabular Figures) */}
      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200/80 bg-white/80 px-4 py-3 dark:border-slate-800 dark:bg-slate-900/70">
          <div className="flex items-center justify-between text-xs text-[#475569] dark:text-slate-400">
            <span>الوحدات والدروس المكتملة</span>
            <BookOpenCheck className="h-4 w-4 text-[#029CE2]" aria-hidden="true" />
          </div>
          <div className="mt-1.5 flex items-baseline justify-between gap-2">
            <span
              dir="ltr"
              data-testid="analytics-completed-modules"
              className="font-mono-num text-xl font-extrabold text-[#0F172A] dark:text-[#F8FAFC]"
            >
              {analytics.totalCompletedModules} / {analytics.totalModules}
            </span>
            <span dir="ltr" className="font-mono-num text-xs font-bold text-[#029CE2]">
              {analytics.completionRatePct}%
            </span>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white/80 px-4 py-3 dark:border-slate-800 dark:bg-slate-900/70">
          <div className="flex items-center justify-between text-xs text-[#475569] dark:text-slate-400">
            <span>متوسط درجات التكليفات</span>
            <Award className="h-4 w-4 text-[#10B981]" aria-hidden="true" />
          </div>
          <div className="mt-1.5 flex items-baseline justify-between gap-2">
            <span
              dir="ltr"
              data-testid="analytics-avg-score"
              className="font-mono-num text-xl font-extrabold text-[#10B981]"
            >
              {analytics.avgAssignmentScore}/100
            </span>
            <span className="text-[11px] font-semibold text-[#64748B] dark:text-slate-400">
              {analytics.completedAssignmentsCount} من {analytics.totalAssignmentsCount} معتمدة
            </span>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white/80 px-4 py-3 dark:border-slate-800 dark:bg-slate-900/70">
          <div className="flex items-center justify-between text-xs text-[#475569] dark:text-slate-400">
            <span>سرعة التعلّم الحالية</span>
            <TrendingUp className="h-4 w-4 text-[#F59E0B]" aria-hidden="true" />
          </div>
          <div className="mt-1.5 flex items-baseline justify-between gap-2">
            <span
              dir="ltr"
              data-testid="analytics-learning-velocity"
              className="font-mono-num text-xl font-extrabold text-[#0F172A] dark:text-[#F8FAFC]"
            >
              {analytics.currentVelocityPerWeek}
            </span>
            <span className="text-[11px] font-semibold text-[#475569] dark:text-slate-400">
              درس / أسبوع{' '}
              <span
                dir="ltr"
                className={`font-mono-num font-bold ${
                  analytics.velocityDeltaPct >= 0 ? 'text-[#10B981]' : 'text-amber-500'
                }`}
              >
                ({analytics.velocityDeltaPct >= 0 ? '+' : ''}
                {analytics.velocityDeltaPct}%)
              </span>
            </span>
          </div>
        </div>
      </div>

      {/* Customized Learning Velocity Target Setter + Projected Completion Date */}
      <div
        data-testid="velocity-target-control"
        className="mt-4 grid grid-cols-1 gap-4 rounded-2xl border border-slate-200/85 bg-white/85 p-4 lg:grid-cols-12 lg:items-center dark:border-slate-800 dark:bg-slate-900/75"
      >
        <div className="lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label
              htmlFor="student-velocity-target-slider"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC]"
            >
              <Target className="h-4 w-4 text-[#029CE2]" aria-hidden="true" />
              <span>هدف سرعة التعلّم الأسبوعي (مخصّص)</span>
            </label>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                data-testid="velocity-target-dec"
                aria-label="تقليل هدف سرعة التعلم بمقدار نصف درس"
                onClick={() => handleSetTargetVelocity(targetVelocity - 0.5)}
                disabled={targetVelocity <= MIN_VELOCITY_TARGET}
                className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-[#0F172A] transition-colors hover:border-[#029CE2] hover:text-[#029CE2] disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                <Minus className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <span
                dir="ltr"
                data-testid="velocity-target-value"
                className="font-mono-num min-w-[78px] rounded-lg bg-[#0F172A] px-2.5 py-1 text-center text-xs font-extrabold text-[#F8FAFC] dark:bg-[#029CE2]"
              >
                {targetVelocity.toFixed(1)} / wk
              </span>
              <button
                type="button"
                data-testid="velocity-target-inc"
                aria-label="زيادة هدف سرعة التعلم بمقدار نصف درس"
                onClick={() => handleSetTargetVelocity(targetVelocity + 0.5)}
                disabled={targetVelocity >= MAX_VELOCITY_TARGET}
                className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-[#0F172A] transition-colors hover:border-[#029CE2] hover:text-[#029CE2] disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="mt-3 flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <input
              id="student-velocity-target-slider"
              data-testid="velocity-target-slider"
              type="range"
              dir="ltr"
              min={MIN_VELOCITY_TARGET}
              max={MAX_VELOCITY_TARGET}
              step={0.5}
              value={targetVelocity}
              onChange={(e) => handleSetTargetVelocity(Number(e.target.value))}
              aria-label="تحديد هدف سرعة التعلم الأسبوعي بالدرس"
              className="h-2 w-full flex-1 cursor-pointer accent-[#029CE2]"
            />

            <div className="flex flex-wrap items-center gap-1.5">
              {VELOCITY_PRESETS.map((presetVal) => {
                const active = Math.abs(targetVelocity - presetVal) < 0.01;
                return (
                  <button
                    key={presetVal}
                    type="button"
                    data-testid={`velocity-preset-${presetVal}`}
                    onClick={() => handleSetTargetVelocity(presetVal)}
                    className={`font-mono-num cursor-pointer rounded-lg border px-2 py-1 text-[11px] font-bold transition-colors ${
                      active
                        ? 'border-[#029CE2] bg-[#029CE2] text-white'
                        : 'border-slate-200 bg-slate-50 text-[#475569] hover:border-[#029CE2]/60 hover:text-[#0F172A] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    {presetVal.toFixed(1)}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Live Projected Completion Date Panel */}
        <div className="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-[#F8FAFC] px-4 py-3 lg:col-span-5 dark:border-slate-800 dark:bg-slate-950/70">
          <div className="flex items-center justify-between gap-2 text-xs text-[#475569] dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5 font-semibold">
              <CalendarClock className="h-3.5 w-3.5 text-[#029CE2]" aria-hidden="true" />
              <span>تاريخ الإكمال المتوقّع</span>
            </span>
            <span className="font-mono-num text-[11px] font-bold text-[#64748B] dark:text-slate-400">
              {forecast.isCompleted
                ? '0 دروس متبقية'
                : `${forecast.remainingModules} درس · ~${forecast.daysRemainingAtTarget} يوم`}
            </span>
          </div>

          <div className="mt-1.5 flex flex-wrap items-baseline justify-between gap-2">
            <p
              data-testid="projected-completion-date"
              className="text-base font-extrabold text-[#0F172A] dark:text-[#F8FAFC]"
            >
              {forecast.projectedDateLabelAr}
            </p>
            {!forecast.isCompleted && (
              <span
                dir="ltr"
                data-testid="projected-completion-iso"
                className="font-mono-num text-[11px] font-semibold text-[#64748B] dark:text-slate-400"
              >
                {forecast.projectedDateIso}
              </span>
            )}
          </div>

          <p
            data-testid="projected-completion-status"
            className={`mt-1 text-[11px] font-bold ${paceMeta.toneClass}`}
          >
            {paceMeta.labelAr}
          </p>
        </div>
      </div>

      {/* SVG Series Legend (immune to CSS color remapping) */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-[#475569] dark:text-slate-300">
        <div className="flex flex-wrap items-center gap-4">
          {viewMode !== 'scores' && (
            <span className="inline-flex items-center gap-1.5 font-semibold">
              <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
                <rect width="10" height="10" rx="2.5" fill="#029CE2" />
              </svg>
              <span>الوحدات المكتملة (تراكمي)</span>
            </span>
          )}
          {(viewMode === 'combined' || viewMode === 'scores') && (
            <span className="inline-flex items-center gap-1.5 font-semibold">
              <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
                <rect width="10" height="10" rx="2.5" fill="#10B981" />
              </svg>
              <span>درجات التكليفات (%)</span>
            </span>
          )}
          {(viewMode === 'combined' || viewMode === 'velocity') && (
            <span className="inline-flex items-center gap-1.5 font-semibold">
              <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
                <rect width="10" height="10" rx="2.5" fill="#F59E0B" />
              </svg>
              <span>سرعة التعلّم (درس/أسبوع)</span>
            </span>
          )}
        </div>

        <span className="text-[11px] text-[#64748B] dark:text-slate-400">
          مرّر المؤشر على النقاط لاستعراض تفاصيل كل أسبوع
        </span>
      </div>

      {/* Recharts Stage */}
      <div
        dir="ltr"
        data-testid="student-analytics-recharts-container"
        className="mt-3 h-[270px] w-full min-w-0 rounded-2xl border border-slate-200/80 bg-white/80 p-3 sm:h-[295px] dark:border-slate-800 dark:bg-slate-950/60"
      >
        <ResponsiveContainer width="100%" height="100%">
          {viewMode === 'combined' ? (
            <ComposedChart
              data={analytics.series}
              margin={{ top: 12, right: 16, left: 4, bottom: 4 }}
            >
              <defs>
                <linearGradient id="studentModulesFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#029CE2" stopOpacity={0.28} />
                  <stop offset="95%" stopColor="#029CE2" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.22)" vertical={false} />
              <XAxis
                dataKey="weekLabelAr"
                tick={{ fontSize: 11, fill: '#64748B' }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                yAxisId="left"
                tick={{ fontSize: 11, fill: '#64748B' }}
                axisLine={false}
                tickLine={false}
                width={32}
              />
              <YAxis
                yAxisId="right"
                orientation="right"
                domain={[0, 100]}
                tick={{ fontSize: 11, fill: '#10B981' }}
                axisLine={false}
                tickLine={false}
                width={36}
                tickFormatter={(v) => `${v}%`}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0F172A',
                  border: '1px solid rgba(148,163,184,0.25)',
                  borderRadius: '14px',
                  color: '#F8FAFC',
                  fontSize: '12px',
                  direction: 'rtl',
                }}
                formatter={(value, name) => {
                  const num = Number(value ?? 0);
                  const key = String(name ?? '');
                  if (key === 'completedModules') return [`${num} وحدة`, 'الوحدات المكتملة'];
                  if (key === 'avgAssignmentScore') return [`${num}/100`, 'متوسط درجات التكليفات'];
                  if (key === 'learningVelocity') return [`${num} درس/أسبوع`, 'سرعة التعلّم'];
                  return [String(num), key];
                }}
              />
              <Area
                yAxisId="left"
                type="monotone"
                dataKey="completedModules"
                stroke="#029CE2"
                strokeWidth={2.5}
                fill="url(#studentModulesFill)"
                isAnimationActive={false}
              />
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="avgAssignmentScore"
                stroke="#10B981"
                strokeWidth={2.5}
                dot={{ r: 4, fill: '#10B981', strokeWidth: 2, stroke: '#FFFFFF' }}
                activeDot={{ r: 5.5 }}
                connectNulls
                isAnimationActive={false}
              />
              <ReferenceLine
                yAxisId="left"
                y={targetVelocity}
                stroke="#0EA5E9"
                strokeDasharray="4 4"
                strokeWidth={1.5}
              />
              <Bar
                yAxisId="left"
                dataKey="learningVelocity"
                fill="#F59E0B"
                radius={[6, 6, 0, 0]}
                barSize={18}
                fillOpacity={0.88}
                isAnimationActive={false}
              />
            </ComposedChart>
          ) : viewMode === 'velocity' ? (
            <AreaChart
              data={analytics.series}
              margin={{ top: 12, right: 16, left: 4, bottom: 4 }}
            >
              <defs>
                <linearGradient id="studentVelocityFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#F59E0B" stopOpacity={0.32} />
                  <stop offset="95%" stopColor="#F59E0B" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.22)" vertical={false} />
              <XAxis
                dataKey="weekLabelAr"
                tick={{ fontSize: 11, fill: '#64748B' }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: '#64748B' }}
                axisLine={false}
                tickLine={false}
                width={34}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0F172A',
                  border: '1px solid rgba(148,163,184,0.25)',
                  borderRadius: '14px',
                  color: '#F8FAFC',
                  fontSize: '12px',
                  direction: 'rtl',
                }}
                formatter={(value, name) => {
                  const num = Number(value ?? 0);
                  const key = String(name ?? '');
                  if (key === 'learningVelocity') return [`${num} درس/أسبوع`, 'سرعة التعلّم'];
                  return [`${num} درس`, 'الدروس المضافة بالأسبوع'];
                }}
              />
              <ReferenceLine
                y={targetVelocity}
                stroke="#029CE2"
                strokeDasharray="4 4"
                strokeWidth={2}
                label={{
                  value: `الهدف المخصّص (${targetVelocity.toFixed(1)})`,
                  position: 'insideTopRight',
                  fill: '#029CE2',
                  fontSize: 10,
                }}
              />
              <Area
                type="monotone"
                dataKey="learningVelocity"
                stroke="#F59E0B"
                strokeWidth={2.6}
                fill="url(#studentVelocityFill)"
                isAnimationActive={false}
              />
            </AreaChart>
          ) : (
            <BarChart
              data={analytics.assignmentScores}
              margin={{ top: 12, right: 16, left: 4, bottom: 4 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.22)" vertical={false} />
              <XAxis
                dataKey="labelAr"
                tick={{ fontSize: 11, fill: '#64748B' }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                domain={[0, 100]}
                tick={{ fontSize: 11, fill: '#64748B' }}
                axisLine={false}
                tickLine={false}
                width={36}
                tickFormatter={(v) => `${v}%`}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0F172A',
                  border: '1px solid rgba(148,163,184,0.25)',
                  borderRadius: '14px',
                  color: '#F8FAFC',
                  fontSize: '12px',
                  direction: 'rtl',
                }}
                formatter={(value: unknown) => {
                  const num = Number(value ?? 0);
                  return [num > 0 ? `${num}/100` : 'قيد الانتظار', 'درجة التقييم (Rubric)'];
                }}
              />
              <ReferenceLine
                y={85}
                stroke="#029CE2"
                strokeDasharray="4 4"
                label={{ value: 'معيار الامتياز 85%', position: 'insideTopRight', fill: '#029CE2', fontSize: 10 }}
              />
              <Bar
                dataKey="score"
                fill="#10B981"
                radius={[8, 8, 0, 0]}
                barSize={38}
                isAnimationActive={false}
              />
            </BarChart>
          )}
        </ResponsiveContainer>
      </div>
    </section>
  );
}
