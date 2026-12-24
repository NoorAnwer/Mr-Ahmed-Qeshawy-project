import React, { useMemo, useState } from 'react';
import {
  Activity,
  BookOpen,
  Clock,
  Eye,
  EyeOff,
  Gauge,
  GraduationCap,
  Layers,
  Minus,
  Pause,
  Play,
  Plus,
  Radio,
  RefreshCw,
  RotateCcw,
  Save,
  SlidersHorizontal,
} from 'lucide-react';
import type { SiteContent } from '../lib/siteContent';
import {
  DEFAULT_LIVE_COUNTER_CONFIG,
  buildCourseCounterCatalog,
  computeCatalogSummaryTotals,
  computeLiveCounterSnapshot,
  sanitizeLiveCounterConfig,
  type LiveCounterConfig,
  type LiveCounterMode,
} from '../lib/liveCounter';

export interface AdminLiveCounterPanelProps {
  content: SiteContent;
  config: LiveCounterConfig;
  liveTickDelta: number;
  saving: boolean;
  isAdmin: boolean;
  onUpdateConfig: (nextConfig: LiveCounterConfig, persistToCloud: boolean) => void;
}

const MODE_OPTIONS: Array<{
  id: LiveCounterMode;
  label: string;
  labelAr: string;
  icon: typeof Play;
}> = [
  { id: 'live', label: 'Live Auto', labelAr: 'تحديث لايف تلقائي', icon: Play },
  { id: 'streaming', label: 'Streaming', labelAr: 'بث مباشر مستمر', icon: Radio },
  { id: 'paused', label: 'Pause', labelAr: 'إيقاف مؤقت', icon: Pause },
  {
    id: 'manual',
    label: 'Manual',
    labelAr: 'ضبط الأرقام يدوياً',
    icon: SlidersHorizontal,
  },
];

const TICK_INTERVAL_PRESETS = [
  { ms: 1500, label: '1.5s Fast' },
  { ms: 3200, label: '3.2s Balanced' },
  { ms: 6000, label: '6s Calm' },
  { ms: 10000, label: '10s Slow' },
];

export function AdminLiveCounterPanel({
  content,
  config,
  liveTickDelta,
  saving,
  isAdmin,
  onUpdateConfig,
}: AdminLiveCounterPanelProps) {
  const [inspectCourseId, setInspectCourseId] = useState<string>('all');

  const safeConfig = useMemo(() => sanitizeLiveCounterConfig(config), [config]);

  const catalog = useMemo(
    () =>
      buildCourseCounterCatalog({
        diploma: content.diploma,
        programs: content.courses.programs,
        paidCourses: content.courses.paidCourses,
      }),
    [content.diploma, content.courses.programs, content.courses.paidCourses]
  );

  const catalogTotals = useMemo(
    () => computeCatalogSummaryTotals(catalog),
    [catalog]
  );

  const snapshot = useMemo(
    () =>
      computeLiveCounterSnapshot({
        config: safeConfig,
        catalog,
        selectedCourseId: inspectCourseId,
        liveTickDelta,
      }),
    [safeConfig, catalog, inspectCourseId, liveTickDelta]
  );

  const handleModeSelect = (nextMode: LiveCounterMode) => {
    onUpdateConfig(
      sanitizeLiveCounterConfig({ ...safeConfig, mode: nextMode }),
      false
    );
  };

  const handleVisibilityToggle = () => {
    onUpdateConfig(
      sanitizeLiveCounterConfig({ ...safeConfig, visible: !safeConfig.visible }),
      false
    );
  };

  const handleTickIntervalSelect = (ms: number) => {
    onUpdateConfig(
      sanitizeLiveCounterConfig({ ...safeConfig, tickIntervalMs: ms }),
      false
    );
  };

  const handleStepField = (
    field: 'baseLiveStudents' | 'baseEnteredStudents' | 'baseCompletedStudents',
    delta: number
  ) => {
    const nextVal = Math.max(0, safeConfig[field] + delta);
    onUpdateConfig(
      sanitizeLiveCounterConfig({ ...safeConfig, [field]: nextVal }),
      false
    );
  };

  const handleNumericField = (
    field:
      | 'baseLiveStudents'
      | 'baseEnteredStudents'
      | 'baseCompletedStudents'
      | 'manualTotalCourses'
      | 'manualTotalHours'
      | 'manualTotalLessons',
    rawValue: string
  ) => {
    if (
      field === 'manualTotalCourses' ||
      field === 'manualTotalHours' ||
      field === 'manualTotalLessons'
    ) {
      const parsed = rawValue.trim() === '' ? null : Number(rawValue);
      onUpdateConfig(
        sanitizeLiveCounterConfig({
          ...safeConfig,
          [field]: parsed,
        }),
        false
      );
      return;
    }

    const parsed = Math.max(0, Math.round(Number(rawValue) || 0));
    onUpdateConfig(
      sanitizeLiveCounterConfig({
        ...safeConfig,
        [field]: parsed,
      }),
      false
    );
  };

  const handleSyncExactCatalog = () => {
    onUpdateConfig(
      sanitizeLiveCounterConfig({
        ...safeConfig,
        manualTotalCourses: null,
        manualTotalHours: null,
        manualTotalLessons: null,
      }),
      false
    );
  };

  const handleResetDefaults = () => {
    onUpdateConfig({ ...DEFAULT_LIVE_COUNTER_CONFIG }, false);
  };

  return (
    <section
      id="admin-live-counter-panel"
      data-testid="admin-live-counter-panel"
      aria-label="Live Course and Student Counter Controls"
      className="cb-pane col-span-12 p-5 max-sm:p-4"
    >
      {/* Header Row */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--cb-line)] pb-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[var(--cb-primary-soft)] text-[var(--cb-primary-ink)]">
              <Activity size={17} aria-hidden="true" />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-[15px] font-semibold">
                  Live Academy &amp; Course Counter Control
                </h2>
                <span
                  data-testid="admin-live-counter-status-badge"
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                    safeConfig.mode === 'streaming'
                      ? 'bg-rose-500/15 text-rose-500'
                      : safeConfig.mode === 'live'
                        ? 'bg-[var(--cb-up-soft)] text-[var(--cb-up)]'
                        : safeConfig.mode === 'paused'
                          ? 'bg-[var(--cb-warn-soft)] text-[var(--cb-warn)]'
                          : 'bg-[var(--cb-primary-soft)] text-[var(--cb-primary-ink)]'
                  }`}
                >
                  {safeConfig.mode === 'streaming'
                    ? 'Streaming Live · بث مباشر'
                    : safeConfig.mode === 'live'
                      ? 'Live Active · لايف'
                      : safeConfig.mode === 'paused'
                        ? 'Paused · متوقف'
                        : 'Manual · ضبط يدوي'}
                </span>
              </div>
              <p className="cb-muted text-[12px]">
                تحكم متقدم في العداد المباشر وعدادات الهيرو: ساعات الكورسات الفعلية، عدد الدروس، الطلاب الأونلاين، وإيقاف أو تشغيل التحديث الحي.
              </p>
            </div>
          </div>
        </div>

        {/* Mode Switcher + Visibility + Save */}
        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Live counter mode"
            className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-[var(--cb-line)] bg-[var(--cb-surface-2)] p-1"
          >
            {MODE_OPTIONS.map((opt) => {
              const Icon = opt.icon;
              const active = safeConfig.mode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  data-testid={`admin-live-counter-mode-${opt.id}`}
                  onClick={() => handleModeSelect(opt.id)}
                  className={`cb-btn cb-btn-sm ${
                    active
                      ? 'cb-btn-ink'
                      : 'border-transparent bg-transparent text-[var(--cb-muted)] shadow-none hover:text-[var(--cb-ink)]'
                  }`}
                >
                  <Icon size={12} aria-hidden="true" />
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            data-testid="admin-live-counter-visibility-btn"
            onClick={handleVisibilityToggle}
            className="cb-btn cb-btn-sm"
            title="Show or hide the live counter bar on the Courses page"
          >
            {safeConfig.visible ? (
              <>
                <Eye size={13} aria-hidden="true" />
                <span>Visible on Site</span>
              </>
            ) : (
              <>
                <EyeOff size={13} aria-hidden="true" />
                <span>Hidden on Site</span>
              </>
            )}
          </button>

          <button
            type="button"
            data-testid="admin-live-counter-save-btn"
            disabled={saving}
            onClick={() => onUpdateConfig(safeConfig, true)}
            className="cb-btn cb-btn-emerald cb-btn-sm"
          >
            <Save size={13} aria-hidden="true" />
            <span>
              {saving ? 'Saving…' : isAdmin ? 'Publish Counter' : 'Apply Live'}
            </span>
          </button>
        </div>
      </div>

      {/* Live Preview Telemetry Strip + Course Selector */}
      <div className="mt-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="grid flex-1 grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
          <div className="rounded-xl border border-[var(--cb-line)] bg-[var(--cb-surface-2)] px-3 py-2.5">
            <span className="cb-muted flex items-center gap-1 text-[11px] font-medium">
              <Layers size={12} aria-hidden="true" />
              <span>Courses</span>
            </span>
            <p className="font-mono-num tabular-nums mt-1 text-[17px] font-bold">
              {snapshot.coursesCount}
            </p>
          </div>
          <div className="rounded-xl border border-[var(--cb-line)] bg-[var(--cb-surface-2)] px-3 py-2.5">
            <span className="cb-muted flex items-center gap-1 text-[11px] font-medium">
              <Clock size={12} aria-hidden="true" />
              <span>Net Hours</span>
            </span>
            <p className="font-mono-num tabular-nums mt-1 text-[17px] font-bold text-[var(--cb-up)]">
              {snapshot.netHours}h
            </p>
          </div>
          <div className="rounded-xl border border-[var(--cb-line)] bg-[var(--cb-surface-2)] px-3 py-2.5">
            <span className="cb-muted flex items-center gap-1 text-[11px] font-medium">
              <BookOpen size={12} aria-hidden="true" />
              <span>Lessons</span>
            </span>
            <p className="font-mono-num tabular-nums mt-1 text-[17px] font-bold">
              {snapshot.totalLessons}
            </p>
          </div>
          <div className="rounded-xl border border-[var(--cb-line)] bg-[var(--cb-surface-2)] px-3 py-2.5">
            <span className="cb-muted flex items-center gap-1 text-[11px] font-medium">
              <Activity size={12} aria-hidden="true" />
              <span>Live Students</span>
            </span>
            <p
              data-testid="admin-live-counter-students-preview"
              className="font-mono-num tabular-nums mt-1 text-[17px] font-bold text-[var(--cb-primary-ink)]"
            >
              {snapshot.liveStudentsNow}
            </p>
          </div>
          <div className="col-span-2 rounded-xl border border-[var(--cb-line)] bg-[var(--cb-surface-2)] px-3 py-2.5 sm:col-span-1">
            <span className="cb-muted flex items-center gap-1 text-[11px] font-medium">
              <GraduationCap size={12} aria-hidden="true" />
              <span>Entered / Done</span>
            </span>
            <p className="font-mono-num tabular-nums mt-1 text-[15px] font-bold">
              {snapshot.enteredStudents}{' '}
              <span className="cb-muted text-[12px] font-normal">
                / {snapshot.completedStudents} ({snapshot.completionRatePct}%)
              </span>
            </p>
          </div>
        </div>

        <div className="shrink-0">
          <label className="block">
            <span className="cb-muted mb-1 block text-[11px] font-medium">
              Inspect Course Net Stats
            </span>
            <select
              data-testid="admin-live-counter-course-select"
              value={inspectCourseId}
              onChange={(e) => setInspectCourseId(e.target.value)}
              className="cb-input h-9 min-w-[210px] text-xs font-semibold"
            >
              <option value="all">
                All Courses ({catalogTotals.coursesCount} · {catalogTotals.netHours}h · {catalogTotals.totalLessons}L)
              </option>
              {catalog.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.titleAr} ({c.netHours}h · {c.lessonsCount}L)
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {/* Tick Frequency & Catalog Auto-Sync Row */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--cb-line)] bg-[var(--cb-surface-2)] px-3.5 py-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="cb-muted inline-flex items-center gap-1.5 text-[11px] font-semibold">
            <Gauge size={13} aria-hidden="true" />
            <span>Live Tick Speed:</span>
          </span>
          <div className="inline-flex flex-wrap items-center gap-1">
            {TICK_INTERVAL_PRESETS.map((preset) => {
              const active = safeConfig.tickIntervalMs === preset.ms;
              return (
                <button
                  key={preset.ms}
                  type="button"
                  data-testid={`admin-live-counter-interval-${preset.ms}`}
                  onClick={() => handleTickIntervalSelect(preset.ms)}
                  className={`cursor-pointer rounded-lg px-2.5 py-1 text-[11px] font-bold transition-colors ${
                    active
                      ? 'bg-[var(--cb-primary)] text-white'
                      : 'border border-[var(--cb-line)] bg-[var(--cb-surface)] text-[var(--cb-muted)] hover:text-[var(--cb-ink)]'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono-num text-[11px] font-semibold text-[var(--cb-muted)]">
            Real Catalog Sum: {catalogTotals.coursesCount} tracks · {catalogTotals.netHours}h ·{' '}
            {catalogTotals.totalLessons} lessons
          </span>
          <button
            type="button"
            data-testid="admin-live-counter-sync-catalog-btn"
            onClick={handleSyncExactCatalog}
            className="cb-btn cb-btn-sm"
            title="Clear manual overrides and bind directly to live course catalog totals"
          >
            <RefreshCw size={12} aria-hidden="true" />
            <span>Sync Real Totals</span>
          </button>
        </div>
      </div>

      {/* Live Streaming Broadcast Caption (shown when mode === 'streaming') */}
      {safeConfig.mode === 'streaming' && (
        <div
          data-testid="admin-live-counter-stream-fields"
          className="mt-3 grid grid-cols-1 gap-3 rounded-xl border border-rose-500/30 bg-rose-500/5 p-3.5 sm:grid-cols-2"
        >
          <label className="block">
            <span className="mb-1 flex items-center gap-1.5 text-[11px] font-bold text-rose-500">
              <Radio size={12} aria-hidden="true" />
              <span>عنوان البث المباشر (عربي)</span>
            </span>
            <input
              type="text"
              data-testid="admin-live-counter-stream-ar"
              value={safeConfig.streamTitleAr ?? ''}
              onChange={(e) =>
                onUpdateConfig(
                  sanitizeLiveCounterConfig({
                    ...safeConfig,
                    streamTitleAr: e.target.value,
                  }),
                  false
                )
              }
              placeholder="بث مباشر الآن · جلسة تطبيقية للميديا باينج"
              className="cb-input h-9 text-xs"
            />
          </label>
          <label className="block">
            <span className="mb-1 flex items-center gap-1.5 text-[11px] font-bold text-rose-500">
              <Radio size={12} aria-hidden="true" />
              <span>Live Stream Headline (English)</span>
            </span>
            <input
              type="text"
              data-testid="admin-live-counter-stream-en"
              value={safeConfig.streamTitleEn ?? ''}
              onChange={(e) =>
                onUpdateConfig(
                  sanitizeLiveCounterConfig({
                    ...safeConfig,
                    streamTitleEn: e.target.value,
                  }),
                  false
                )
              }
              placeholder="Streaming Live · Applied Media Buying Lab"
              className="cb-input h-9 text-xs"
            />
          </label>
        </div>
      )}

      {/* Adjustable Controls Row (Student Baselines + Quick Steppers + Optional Manual Overrides) */}
      <div className="mt-4 grid grid-cols-1 gap-3 border-t border-[var(--cb-line)] pt-4 sm:grid-cols-2 lg:grid-cols-6">
        <div>
          <span className="cb-muted mb-1 block text-[11px] font-medium">
            Live Students Base
          </span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              aria-label="Decrease live students by 5"
              onClick={() => handleStepField('baseLiveStudents', -5)}
              className="cb-btn cb-btn-sm h-9 shrink-0 px-2"
            >
              <Minus size={11} />
            </button>
            <input
              type="number"
              min={0}
              data-testid="admin-live-counter-input-live"
              value={safeConfig.baseLiveStudents}
              onChange={(e) => handleNumericField('baseLiveStudents', e.target.value)}
              className="cb-input font-mono-num h-9 min-w-0 flex-1 text-center text-xs font-bold"
            />
            <button
              type="button"
              aria-label="Increase live students by 5"
              onClick={() => handleStepField('baseLiveStudents', 5)}
              className="cb-btn cb-btn-sm h-9 shrink-0 px-2"
            >
              <Plus size={11} />
            </button>
          </div>
        </div>

        <div>
          <span className="cb-muted mb-1 block text-[11px] font-medium">
            Entered Students
          </span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              aria-label="Decrease entered students by 5"
              onClick={() => handleStepField('baseEnteredStudents', -5)}
              className="cb-btn cb-btn-sm h-9 shrink-0 px-2"
            >
              <Minus size={11} />
            </button>
            <input
              type="number"
              min={0}
              data-testid="admin-live-counter-input-entered"
              value={safeConfig.baseEnteredStudents}
              onChange={(e) => handleNumericField('baseEnteredStudents', e.target.value)}
              className="cb-input font-mono-num h-9 min-w-0 flex-1 text-center text-xs font-bold"
            />
            <button
              type="button"
              aria-label="Increase entered students by 5"
              onClick={() => handleStepField('baseEnteredStudents', 5)}
              className="cb-btn cb-btn-sm h-9 shrink-0 px-2"
            >
              <Plus size={11} />
            </button>
          </div>
        </div>

        <div>
          <span className="cb-muted mb-1 block text-[11px] font-medium">
            Completed Students
          </span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              aria-label="Decrease completed students by 5"
              onClick={() => handleStepField('baseCompletedStudents', -5)}
              className="cb-btn cb-btn-sm h-9 shrink-0 px-2"
            >
              <Minus size={11} />
            </button>
            <input
              type="number"
              min={0}
              data-testid="admin-live-counter-input-completed"
              value={safeConfig.baseCompletedStudents}
              onChange={(e) => handleNumericField('baseCompletedStudents', e.target.value)}
              className="cb-input font-mono-num h-9 min-w-0 flex-1 text-center text-xs font-bold"
            />
            <button
              type="button"
              aria-label="Increase completed students by 5"
              onClick={() => handleStepField('baseCompletedStudents', 5)}
              className="cb-btn cb-btn-sm h-9 shrink-0 px-2"
            >
              <Plus size={11} />
            </button>
          </div>
        </div>

        <label className="block">
          <span className="cb-muted mb-1 block text-[11px] font-medium">
            Manual Courses (Auto: {catalogTotals.coursesCount})
          </span>
          <input
            type="number"
            min={0}
            placeholder={`Auto (${catalogTotals.coursesCount})`}
            data-testid="admin-live-counter-input-courses"
            value={safeConfig.manualTotalCourses ?? ''}
            onChange={(e) => handleNumericField('manualTotalCourses', e.target.value)}
            className="cb-input font-mono-num h-9 text-xs"
          />
        </label>

        <label className="block">
          <span className="cb-muted mb-1 block text-[11px] font-medium">
            Manual Hours (Auto: {catalogTotals.netHours}h)
          </span>
          <input
            type="number"
            min={0}
            placeholder={`Auto (${catalogTotals.netHours})`}
            data-testid="admin-live-counter-input-hours"
            value={safeConfig.manualTotalHours ?? ''}
            onChange={(e) => handleNumericField('manualTotalHours', e.target.value)}
            className="cb-input font-mono-num h-9 text-xs"
          />
        </label>

        <div className="flex items-end gap-2">
          <label className="block flex-1">
            <span className="cb-muted mb-1 block text-[11px] font-medium">
              Manual Lessons (Auto: {catalogTotals.totalLessons})
            </span>
            <input
              type="number"
              min={0}
              placeholder={`Auto (${catalogTotals.totalLessons})`}
              data-testid="admin-live-counter-input-lessons"
              value={safeConfig.manualTotalLessons ?? ''}
              onChange={(e) => handleNumericField('manualTotalLessons', e.target.value)}
              className="cb-input font-mono-num h-9 text-xs"
            />
          </label>
          <button
            type="button"
            title="Reset counter to defaults"
            data-testid="admin-live-counter-reset-btn"
            onClick={handleResetDefaults}
            className="cb-btn cb-btn-sm h-9 shrink-0 px-2.5"
          >
            <RotateCcw size={13} aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Live Per-Course Net Breakdown Mini-Strip */}
      <div className="mt-4 grid grid-cols-1 gap-2 border-t border-[var(--cb-line)] pt-3 sm:grid-cols-2 lg:grid-cols-3">
        {catalog.map((item) => {
          const isInspected = inspectCourseId === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() =>
                setInspectCourseId((prev) => (prev === item.id ? 'all' : item.id))
              }
              className={`flex cursor-pointer items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left transition-colors ${
                isInspected
                  ? 'border-[var(--cb-primary)] bg-[var(--cb-primary-soft)]'
                  : 'border-[var(--cb-line)] bg-[var(--cb-surface-2)] hover:border-[var(--cb-primary)]'
              }`}
            >
              <div className="min-w-0">
                <p className="truncate text-[11.5px] font-semibold text-[var(--cb-ink)]">
                  {item.titleAr}
                </p>
                <p className="cb-muted text-[10px]">
                  {item.categoryAr} · {item.modulesCount} units
                </p>
              </div>
              <span className="font-mono-num shrink-0 text-[11px] font-bold text-[var(--cb-up)]">
                {item.netHours}h · {item.lessonsCount}L
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
