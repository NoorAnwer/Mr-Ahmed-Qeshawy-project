import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  BookOpen,
  CheckCircle2,
  Clock,
  GraduationCap,
  Layers,
  PauseCircle,
  Radio,
  SlidersHorizontal,
} from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';
import { useLanguage } from '../context/LanguageContext';
import { translateCounterCourseTitle } from '../lib/i18n';
import {
  DEFAULT_LIVE_COUNTER_CONFIG,
  buildCourseCounterCatalog,
  computeLiveCounterSnapshot,
  sanitizeLiveCounterConfig,
  stepLiveStudentTick,
} from '../lib/liveCounter';

/**
 * Interactive Live Academy & Course Counter Bar rendered inside the Courses Hero.
 * Computes net hours, lessons, modules, courses count, live students, entered, and completed students
 * across ALL courses or any selected course, controlled live from the Admin Dashboard.
 */
export function CoursesLiveCounterBar() {
  const { content } = useSiteContent();
  const { lang, isEn } = useLanguage();
  const config = useMemo(
    () =>
      sanitizeLiveCounterConfig(
        content.general.liveCounterConfig ?? DEFAULT_LIVE_COUNTER_CONFIG
      ),
    [content.general.liveCounterConfig]
  );

  const catalog = useMemo(
    () =>
      buildCourseCounterCatalog({
        diploma: content.diploma,
        programs: content.courses.programs,
        paidCourses: content.courses.paidCourses,
      }),
    [content.diploma, content.courses.programs, content.courses.paidCourses]
  );

  const [selectedCourseId, setSelectedCourseId] = useState<string>('all');
  const [liveTickDelta, setLiveTickDelta] = useState<number>(0);
  const directionRef = useRef<1 | -1>(1);

  useEffect(() => {
    if (!config.visible || (config.mode !== 'live' && config.mode !== 'streaming')) {
      setLiveTickDelta(0);
      return;
    }

    const interval = window.setInterval(() => {
      directionRef.current = Math.random() > 0.42 ? 1 : -1;
      setLiveTickDelta((prev) =>
        stepLiveStudentTick(prev, directionRef.current)
      );
    }, config.tickIntervalMs);

    return () => window.clearInterval(interval);
  }, [config.visible, config.mode, config.tickIntervalMs]);

  if (!config.visible) {
    return null;
  }

  const snapshot = computeLiveCounterSnapshot({
    config,
    catalog,
    selectedCourseId,
    liveTickDelta,
  });

  const isStreaming = snapshot.mode === 'streaming';
  const isLive = snapshot.mode === 'live' || isStreaming;
  const isPaused = snapshot.mode === 'paused';

  const modeBadgeLabel = isStreaming
    ? isEn
      ? 'ON AIR · Live Streaming'
      : 'بث مباشر الآن · Live Streaming'
    : isLive
      ? isEn
        ? 'Live Sync Active'
        : 'مباشر الآن · Live Sync'
      : isPaused
        ? isEn
          ? 'Counter Paused'
          : 'العداد متوقف مؤقتاً · Paused'
        : isEn
          ? 'Admin Manual Override'
          : 'إعداد يدوي من لوحة الإدارة';

  const streamHeadline = isEn
    ? config.streamTitleEn || 'Streaming Live · Applied Media Buying Lab'
    : config.streamTitleAr || 'بث مباشر الآن · جلسة تطبيقية للميديا باينج';

  return (
    <div
      data-testid="courses-live-counter"
      data-counter-mode={snapshot.mode}
      aria-label={
        isEn
          ? 'Live academy counter for courses, net hours, lessons, and students'
          : 'العداد المباشر لإحصائيات الكورسات والساعات والمتدربين'
      }
      className={`qeshawy-liquid-glass-dark hero-card-lift mt-10 rounded-[26px] border p-5 backdrop-blur-xl transition-all duration-300 sm:p-6 ${
        isStreaming
          ? 'border-rose-400/35 bg-[#0B1324]/90 shadow-[0_24px_54px_-22px_rgba(244,63,94,0.35)] hover:border-rose-400/55'
          : 'border-[#F8FAFC]/14 bg-[#0B1324]/85 shadow-[0_24px_54px_-24px_rgba(2,156,226,0.35)] hover:border-[#0EA5E9]/40'
      }`}
    >
      {/* Top Bar: Title, Mode Status, and Course Selector */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#F8FAFC]/10 pb-4 lg:flex-row lg:items-center">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2.5">
            {isStreaming ? (
              <span
                data-testid="live-counter-streaming-badge"
                className="inline-flex items-center gap-1.5 rounded-full border border-rose-400/40 bg-rose-500/20 px-2.5 py-0.5 text-[10px] font-extrabold tracking-wider uppercase text-rose-300"
              >
                <Radio className="h-3 w-3 animate-pulse text-rose-400" aria-hidden="true" />
                <span>STREAMING</span>
              </span>
            ) : isLive ? (
              <span
                data-testid="live-counter-live-dot"
                className="relative flex h-2.5 w-2.5 shrink-0"
                aria-hidden="true"
              >
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#10B981] opacity-75" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#10B981]" />
              </span>
            ) : isPaused ? (
              <PauseCircle
                className="h-4 w-4 shrink-0 text-amber-400"
                aria-hidden="true"
              />
            ) : (
              <SlidersHorizontal
                className="h-4 w-4 shrink-0 text-[#38BDF8]"
                aria-hidden="true"
              />
            )}
            <h2 className="text-sm font-extrabold text-[#F8FAFC] sm:text-base">
              {isEn
                ? 'Live Net Course Hours & Student Counter'
                : 'العداد الحي لصافي ساعات الكورسات والطلاب'}
            </h2>
            <span
              data-testid="live-counter-mode-label"
              className={`font-mono-num text-[11px] font-bold ${
                isStreaming
                  ? 'text-rose-300'
                  : isLive
                    ? 'text-[#10B981]'
                    : isPaused
                      ? 'text-amber-300'
                      : 'text-[#38BDF8]'
              }`}
            >
              · {modeBadgeLabel}
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-400">
            {isStreaming
              ? streamHeadline
              : isEn
                ? 'Select a specific course or view net totals across all programs — synced and controlled live from the Admin Dashboard.'
                : 'اختر كورساً محدداً أو استعرض الإجمالي الصافي لجميع البرامج — يُحدَّث ومُتحكَّم به مباشرة من لوحة التحكم.'}
          </p>
        </div>

        {/* Course Picker */}
        <div className="flex shrink-0 items-center gap-2.5">
          <label
            htmlFor="live-counter-course-select"
            className="shrink-0 text-xs font-semibold text-slate-300"
          >
            {isEn ? 'Scope:' : 'نطاق الحساب:'}
          </label>
          <select
            id="live-counter-course-select"
            data-testid="live-counter-course-select"
            value={selectedCourseId}
            onChange={(e) => setSelectedCourseId(e.target.value)}
            className="w-full min-w-[220px] max-w-xs cursor-pointer rounded-xl border border-[#F8FAFC]/20 bg-[#0F172A] px-3.5 py-2 text-xs font-bold text-[#F8FAFC] transition-colors hover:border-[#0EA5E9] focus:border-[#10B981] focus:outline-none focus:ring-2 focus:ring-[#10B981]/30 sm:w-auto"
          >
            <option value="all">
              {isEn
                ? `All Courses (${catalog.length} tracks · Net Total)`
                : `كل الكورسات (${catalog.length} مسارات · الإجمالي الصافي)`}
            </option>
            {catalog.map((course) => (
              <option key={course.id} value={course.id}>
                {isEn
                  ? `${translateCounterCourseTitle(course.id, course.titleAr, lang)} (${course.netHours}h · ${course.lessonsCount} lessons)`
                  : `${course.titleAr} (${course.netHours}h · ${course.lessonsCount} درس)`}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* 5 Live Net Metrics Grid */}
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {/* 1. Net Courses */}
        <div
          data-testid="live-counter-stat-courses"
          className="rounded-2xl border border-[#F8FAFC]/10 bg-[#F8FAFC]/[0.04] px-3.5 py-3 transition-all duration-300 hover:-translate-y-0.5 hover:scale-[1.02] hover:border-[#0EA5E9]/45 hover:shadow-[0_12px_28px_-14px_rgba(14,165,233,0.4)]"
        >
          <div className="flex items-center justify-between text-[11px] font-semibold text-slate-400">
            <span>{isEn ? 'Courses' : 'عدد الكورسات'}</span>
            <Layers className="h-3.5 w-3.5 text-[#38BDF8]" aria-hidden="true" />
          </div>
          <p
            dir="ltr"
            data-testid="live-counter-courses-value"
            className="font-mono-num tabular-nums mt-1.5 text-xl font-black text-[#F8FAFC] sm:text-2xl"
          >
            {snapshot.coursesCount}
          </p>
          <p className="mt-0.5 truncate text-[10.5px] text-slate-400">
            {selectedCourseId === 'all'
              ? isEn
                ? 'Active training tracks'
                : 'مسار تدريبي فعّال'
              : isEn
                ? 'Selected course'
                : 'كورس محدد'}
          </p>
        </div>

        {/* 2. Net Hours */}
        <div
          data-testid="live-counter-stat-hours"
          className="rounded-2xl border border-[#F8FAFC]/10 bg-[#F8FAFC]/[0.04] px-3.5 py-3 transition-all duration-300 hover:-translate-y-0.5 hover:scale-[1.02] hover:border-[#10B981]/45 hover:shadow-[0_12px_28px_-14px_rgba(16,185,129,0.4)]"
        >
          <div className="flex items-center justify-between text-[11px] font-semibold text-slate-400">
            <span>{isEn ? 'Net Hours' : 'صافي الساعات'}</span>
            <Clock className="h-3.5 w-3.5 text-[#10B981]" aria-hidden="true" />
          </div>
          <p
            dir="ltr"
            data-testid="live-counter-hours-value"
            className="font-mono-num tabular-nums mt-1.5 text-xl font-black text-[#10B981] sm:text-2xl"
          >
            {snapshot.netHours}h
          </p>
          <p dir="ltr" className="font-mono-num mt-0.5 text-[10.5px] text-slate-400">
            {snapshot.netMinutes.toLocaleString('en-US')} net min
          </p>
        </div>

        {/* 3. Total Lessons */}
        <div
          data-testid="live-counter-stat-lessons"
          className="rounded-2xl border border-[#F8FAFC]/10 bg-[#F8FAFC]/[0.04] px-3.5 py-3 transition-all duration-300 hover:-translate-y-0.5 hover:scale-[1.02] hover:border-[#0EA5E9]/45 hover:shadow-[0_12px_28px_-14px_rgba(14,165,233,0.4)]"
        >
          <div className="flex items-center justify-between text-[11px] font-semibold text-slate-400">
            <span>{isEn ? 'Lessons' : 'عدد الدروس'}</span>
            <BookOpen className="h-3.5 w-3.5 text-[#38BDF8]" aria-hidden="true" />
          </div>
          <p
            dir="ltr"
            data-testid="live-counter-lessons-value"
            className="font-mono-num tabular-nums mt-1.5 text-xl font-black text-[#F8FAFC] sm:text-2xl"
          >
            {snapshot.totalLessons}
          </p>
          <p className="mt-0.5 text-[10.5px] text-slate-400">
            {isEn
              ? `Across ${snapshot.totalModules} modules`
              : `عبر ${snapshot.totalModules} وحدة تعليمية`}
          </p>
        </div>

        {/* 4. Live Students Online Now */}
        <div
          data-testid="live-counter-stat-live-students"
          className="rounded-2xl border border-[#10B981]/25 bg-[#10B981]/[0.07] px-3.5 py-3 transition-all duration-300 hover:-translate-y-0.5 hover:scale-[1.02] hover:border-[#10B981]/60 hover:shadow-[0_14px_30px_-14px_rgba(16,185,129,0.5)]"
        >
          <div className="flex items-center justify-between text-[11px] font-semibold text-emerald-200">
            <span>{isEn ? 'Live Students' : 'طلاب لايف الآن'}</span>
            <Activity className="h-3.5 w-3.5 text-[#10B981]" aria-hidden="true" />
          </div>
          <p
            dir="ltr"
            data-testid="live-counter-students-value"
            className="font-mono-num tabular-nums mt-1.5 text-xl font-black text-[#34D399] sm:text-2xl"
          >
            {snapshot.liveStudentsNow.toLocaleString('en-US')}
          </p>
          <p className="mt-0.5 text-[10.5px] text-emerald-200/80">
            {isLive
              ? isEn
                ? 'Active in lessons now'
                : 'نشط الآن في الدروس'
              : isPaused
                ? isEn
                  ? 'Auto-tick paused'
                  : 'العد التلقائي متوقف'
                : isEn
                  ? 'Admin calibrated'
                  : 'تقدير مضبوط إدارياً'}
          </p>
        </div>

        {/* 5. Entered vs Completed Students */}
        <div
          data-testid="live-counter-stat-completion"
          className="col-span-2 rounded-2xl border border-[#F8FAFC]/10 bg-[#F8FAFC]/[0.04] px-3.5 py-3 transition-all duration-300 hover:-translate-y-0.5 hover:scale-[1.02] hover:border-amber-400/45 hover:shadow-[0_12px_28px_-14px_rgba(245,158,11,0.4)] sm:col-span-1"
        >
          <div className="flex items-center justify-between text-[11px] font-semibold text-slate-400">
            <span>{isEn ? 'Enrolled / Completed' : 'الداخلون والمكتملون'}</span>
            <GraduationCap className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
          </div>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span
              dir="ltr"
              data-testid="live-counter-entered-value"
              className="font-mono-num tabular-nums text-lg font-black text-[#F8FAFC] sm:text-xl"
            >
              {snapshot.enteredStudents.toLocaleString('en-US')}
            </span>
            <span className="text-[11px] text-slate-400">
              {isEn ? 'joined' : 'دخلوا'}
            </span>
            <span className="text-slate-600">/</span>
            <span
              dir="ltr"
              data-testid="live-counter-completed-value"
              className="font-mono-num tabular-nums text-lg font-black text-amber-300 sm:text-xl"
            >
              {snapshot.completedStudents.toLocaleString('en-US')}
            </span>
            <span className="text-[11px] text-amber-200/80">
              {isEn ? 'finished' : 'أتمّوا'}
            </span>
          </div>
          <p className="mt-0.5 flex items-center gap-1 text-[10.5px] text-slate-400">
            <CheckCircle2 className="h-3 w-3 text-[#10B981]" aria-hidden="true" />
            <span>
              {isEn
                ? `Completion rate: ${snapshot.completionRatePct}%`
                : `نسبة الإكمال: ${snapshot.completionRatePct}%`}
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}
