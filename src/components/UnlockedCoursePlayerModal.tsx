import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileSpreadsheet,
  FileText,
  Play,
  Sparkles,
  Subtitles,
  Unlock,
  X,
} from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';
import { useLanguage } from '../context/LanguageContext';
import {
  buildLessonCaptions,
  type SiteLanguage,
} from '../lib/i18n';
import { PROGRAMS } from '../lib/data';
import {
  STUDENT_COURSE_CATALOG,
  type EnrolledCourseProgress,
} from '../lib/studentPortal';

export interface UnlockedCoursePlayerModalProps {
  courseId: string;
  enrollment: EnrolledCourseProgress;
  isCertificateUnlocked: boolean;
  onAdvanceLesson: () => void;
  onJumpToAssignments: () => void;
  onOpenCertificate: () => void;
  onClose: () => void;
}

interface PlayerLessonItem {
  id: string;
  index: number;
  titleAr: string;
  titleEn: string;
  durationLabel: string;
  deliverableAr: string;
  deliverableEn?: string;
  attachedTool?: string;
}

export function UnlockedCoursePlayerModal({
  courseId,
  enrollment,
  isCertificateUnlocked,
  onAdvanceLesson,
  onJumpToAssignments,
  onOpenCertificate,
  onClose,
}: UnlockedCoursePlayerModalProps) {
  const { content } = useSiteContent();
  const { lang, dir, isEn } = useLanguage();

  const [captionsEnabled, setCaptionsEnabled] = useState<boolean>(true);
  const [captionLang, setCaptionLang] = useState<SiteLanguage>(lang);
  const [activeCueIndex, setActiveCueIndex] = useState<number>(0);
  const [transcriptOpen, setTranscriptOpen] = useState<boolean>(false);

  // Sync default caption language whenever site language switches
  useEffect(() => {
    setCaptionLang(lang);
  }, [lang]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const meta = useMemo(
    () =>
      STUDENT_COURSE_CATALOG.find((c) => c.id === courseId) ??
      STUDENT_COURSE_CATALOG[0],
    [courseId]
  );

  const lessons = useMemo<PlayerLessonItem[]>(() => {
    const count = Math.max(1, enrollment.totalLessons);

    if (courseId === 'growth-masterclass' || courseId === 'meta-attribution') {
      const sourceModules =
        courseId === 'meta-attribution'
          ? content.diploma.modules.filter((m) =>
              [3, 4, 5, 6, 8].includes(m.id)
            )
          : content.diploma.modules;

      const flatLessons = sourceModules.flatMap((mod) =>
        mod.lessons.map((l) => ({
          id: l.id,
          titleAr: l.titleAr,
          titleEn: l.titleEn,
          durationLabel: `${l.durationMin}m`,
          deliverableAr: mod.deliverableAr,
          deliverableEn: `Complete applied deliverable for ${mod.titleEn}`,
          attachedTool: l.attachedTool,
        }))
      );

      if (flatLessons.length > 0) {
        return Array.from({ length: count }, (_, idx) => {
          const item = flatLessons[idx % flatLessons.length];
          return {
            ...item,
            id: `${courseId}-lesson-${idx + 1}`,
            index: idx + 1,
          };
        });
      }
    }

    const programMatch =
      courseId === 'pmo-governance'
        ? PROGRAMS.find((p) => p.id === 'pmo-governance')
        : PROGRAMS.find((p) => p.id === 'growth-masterclass');

    const curriculumTopics =
      programMatch?.curriculum.flatMap((mod) =>
        mod.topics.map((topic) => ({
          titleAr: topic,
          titleEn: `${mod.code} · Applied Practice`,
          durationLabel: mod.duration,
          deliverableAr: mod.deliverable,
          deliverableEn: `Deliverable for module ${mod.code}`,
          attachedTool: programMatch.toolsIncluded[0],
        }))
      ) ?? [];

    if (curriculumTopics.length > 0) {
      return Array.from({ length: count }, (_, idx) => {
        const item = curriculumTopics[idx % curriculumTopics.length];
        return {
          ...item,
          id: `${courseId}-lesson-${idx + 1}`,
          index: idx + 1,
        };
      });
    }

    return Array.from({ length: count }, (_, idx) => ({
      id: `${courseId}-lesson-${idx + 1}`,
      index: idx + 1,
      titleAr: `${meta.titleAr} — الدرس التطبيقي ${idx + 1}`,
      titleEn: `${meta.titleEn} · Session ${idx + 1}`,
      durationLabel: '20m',
      deliverableAr: meta.outcomesAr[idx % meta.outcomesAr.length] || 'تطبيق عملي موجه',
      deliverableEn: `Guided execution worksheet for session ${idx + 1}`,
      attachedTool: isEn ? 'Execution & ROI Calculator Sheet' : 'حاسبة وشيتات التنفيذ العملية',
    }));
  }, [courseId, enrollment.totalLessons, content.diploma.modules, meta, isEn]);

  const initialIdx = Math.min(
    lessons.length - 1,
    Math.max(0, enrollment.completedLessons < lessons.length ? enrollment.completedLessons : 0)
  );
  const [selectedIndex, setSelectedIndex] = useState<number>(initialIdx);
  const activeLesson = lessons[selectedIndex] ?? lessons[0];

  useEffect(() => {
    setActiveCueIndex(0);
  }, [selectedIndex]);

  const captionsPayload = useMemo(
    () =>
      buildLessonCaptions(
        {
          titleAr: activeLesson.titleAr,
          titleEn: activeLesson.titleEn,
          deliverableAr: activeLesson.deliverableAr,
          deliverableEn: activeLesson.deliverableEn,
          attachedTool: activeLesson.attachedTool,
          durationLabel: activeLesson.durationLabel,
        },
        captionLang
      ),
    [activeLesson, captionLang]
  );

  const activeCue =
    captionsPayload.cues[activeCueIndex] ?? captionsPayload.cues[0];

  const progressPct = Math.round(
    (Math.min(enrollment.completedLessons, enrollment.totalLessons) /
      Math.max(1, enrollment.totalLessons)) *
      100
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      dir={dir}
      aria-labelledby="unlocked-course-player-title"
      data-testid="unlocked-course-player-modal"
      className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-md overflow-y-auto"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="my-auto w-full max-w-4xl overflow-hidden rounded-3xl border border-slate-700/80 bg-[#0F172A] text-[#F8FAFC] shadow-2xl"
      >
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-800 px-6 py-5">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#10B981]/40 bg-[#10B981]/15 px-3 py-0.5 text-[11px] font-bold text-[#34D399]">
                <Unlock className="h-3 w-3" aria-hidden="true" />
                <span>
                  {isEn ? 'Fully Unlocked in Your Account' : 'مفتوح بالكامل في حسابك'}
                </span>
              </span>
              <span dir="ltr" className="font-mono-num text-[11px] font-bold text-[#38BDF8]">
                {meta.code} · {enrollment.completedLessons}/{enrollment.totalLessons}{' '}
                {isEn ? 'lessons' : 'دروس'} ({progressPct}%)
              </span>
            </div>
            <h3
              id="unlocked-course-player-title"
              className="mt-2 text-lg font-extrabold text-white sm:text-xl"
            >
              {isEn ? meta.titleEn : meta.titleAr}
            </h3>
          </div>

          <button
            type="button"
            data-testid="close-unlocked-course-player-btn"
            onClick={onClose}
            aria-label={isEn ? 'Close course player' : 'إغلاق نافذة الكورس'}
            className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-slate-700 text-slate-300 hover:border-[#10B981] hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body Split */}
        <div className="grid grid-cols-1 gap-5 p-6 lg:grid-cols-12">
          {/* Active Lesson Stage (7 cols) */}
          <div className="space-y-4 lg:col-span-7">
            <div className="relative overflow-hidden rounded-2xl border border-slate-800 bg-gradient-to-br from-[#0B1222] via-[#111C31] to-[#0EA5E9]/15 p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 font-bold text-[#10B981]">
                  <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                  <span>
                    {isEn ? `Lesson #${activeLesson.index}` : `الدرس رقم ${activeLesson.index}`}
                  </span>
                </span>

                <div className="flex items-center gap-2">
                  {/* Captions CC Toggle */}
                  <button
                    type="button"
                    data-testid="player-cc-toggle-btn"
                    aria-pressed={captionsEnabled}
                    onClick={() => setCaptionsEnabled((v) => !v)}
                    className={`inline-flex cursor-pointer items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-bold transition-colors ${
                      captionsEnabled
                        ? 'border-[#10B981]/60 bg-[#10B981]/20 text-[#34D399]'
                        : 'border-slate-700 bg-slate-900/70 text-slate-400 hover:text-white'
                    }`}
                  >
                    <Subtitles className="h-3.5 w-3.5" aria-hidden="true" />
                    <span dir="ltr" className="font-mono-num">
                      CC
                    </span>
                  </button>

                  {/* Caption Language Switch (AR / EN) */}
                  <button
                    type="button"
                    data-testid="player-cc-lang-btn"
                    onClick={() =>
                      setCaptionLang((prev) => (prev === 'ar' ? 'en' : 'ar'))
                    }
                    className="inline-flex cursor-pointer items-center rounded-full border border-slate-700 bg-slate-900/80 px-2.5 py-1 font-mono-num text-[11px] font-bold text-[#38BDF8] transition-colors hover:border-[#38BDF8]"
                    title={
                      isEn ? 'Switch caption language' : 'تبديل لغة الترجمة النصية'
                    }
                  >
                    {captionLang === 'ar' ? 'AR' : 'EN'}
                  </button>

                  {/* Transcript Toggle */}
                  <button
                    type="button"
                    data-testid="player-transcript-toggle-btn"
                    aria-expanded={transcriptOpen}
                    onClick={() => setTranscriptOpen((v) => !v)}
                    className={`inline-flex cursor-pointer items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-bold transition-colors ${
                      transcriptOpen
                        ? 'border-[#0EA5E9]/60 bg-[#0EA5E9]/20 text-[#38BDF8]'
                        : 'border-slate-700 bg-slate-900/70 text-slate-300 hover:text-white'
                    }`}
                  >
                    <FileText className="h-3 w-3" aria-hidden="true" />
                    <span>{isEn ? 'Transcript' : 'النص'}</span>
                  </button>

                  <span
                    dir="ltr"
                    className="font-mono-num inline-flex items-center gap-1 text-slate-300"
                  >
                    <Clock className="h-3.5 w-3.5 text-[#38BDF8]" aria-hidden="true" />
                    {activeLesson.durationLabel}
                  </span>
                </div>
              </div>

              <h4 className="mt-3 text-lg font-extrabold leading-snug text-white">
                {isEn ? activeLesson.titleEn : activeLesson.titleAr}
              </h4>
              <p dir="ltr" className="font-mono-num mt-1 text-xs text-[#38BDF8] text-start">
                {isEn ? activeLesson.titleAr : activeLesson.titleEn}
              </p>

              {/* Live Captions (CC) Subtitle Overlay Bar */}
              {captionsEnabled && activeCue && (
                <div
                  dir={captionLang === 'en' ? 'ltr' : 'rtl'}
                  data-testid="player-cc-overlay"
                  className="mt-4 rounded-xl border border-slate-700/80 bg-slate-950/90 px-4 py-3 text-xs leading-relaxed text-[#F8FAFC] shadow-inner"
                >
                  <div className="mb-1.5 flex items-center justify-between gap-2 text-[10px]">
                    <span className="inline-flex items-center gap-1 font-mono-num font-bold uppercase tracking-wider text-[#34D399]">
                      <Subtitles className="h-3 w-3" aria-hidden="true" />
                      CC · {captionLang.toUpperCase()} · {activeCue.time}
                    </span>
                    <div className="flex items-center gap-1">
                      {captionsPayload.cues.map((cue, idx) => (
                        <button
                          key={cue.time}
                          type="button"
                          onClick={() => setActiveCueIndex(idx)}
                          className={`cursor-pointer rounded px-1.5 py-0.5 font-mono-num text-[10px] transition-colors ${
                            idx === activeCueIndex
                              ? 'bg-[#10B981] font-bold text-[#041310]'
                              : 'bg-slate-800 text-slate-400 hover:text-white'
                          }`}
                        >
                          {cue.time}
                        </button>
                      ))}
                    </div>
                  </div>
                  <p className="font-medium text-slate-100">{activeCue.text}</p>
                </div>
              )}

              {/* Collapsible Full Bilingual Transcript */}
              {transcriptOpen && (
                <div
                  dir={captionLang === 'en' ? 'ltr' : 'rtl'}
                  data-testid="player-transcript-panel"
                  className="mt-3 max-h-40 space-y-2 overflow-y-auto rounded-xl border border-[#0EA5E9]/35 bg-slate-950/85 p-3.5 text-xs"
                >
                  <p className="font-bold text-[#38BDF8]">
                    {captionLang === 'en'
                      ? 'Full Lesson Transcript (Clickable Timestamps)'
                      : 'النص الكامل للدرس (اضغط على التوقيت للانتقال)'}
                  </p>
                  {captionsPayload.cues.map((cue, idx) => (
                    <button
                      key={cue.time}
                      type="button"
                      onClick={() => {
                        setCaptionsEnabled(true);
                        setActiveCueIndex(idx);
                      }}
                      className={`flex w-full cursor-pointer items-start gap-2.5 rounded-lg px-2 py-1.5 text-start transition-colors ${
                        idx === activeCueIndex
                          ? 'bg-[#10B981]/15 text-white'
                          : 'text-slate-300 hover:bg-slate-900'
                      }`}
                    >
                      <span
                        dir="ltr"
                        className="font-mono-num shrink-0 font-bold text-[#10B981]"
                      >
                        {cue.time}
                      </span>
                      <span className="leading-relaxed">{cue.text}</span>
                    </button>
                  ))}
                </div>
              )}

              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3 text-xs">
                  <p className="flex items-center gap-1.5 font-bold text-[#10B981]">
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{isEn ? 'Lesson Deliverable' : 'المخرج العملي للدرس'}</span>
                  </p>
                  <p className="mt-1 leading-relaxed text-slate-300">
                    {isEn
                      ? activeLesson.deliverableEn || activeLesson.deliverableAr
                      : activeLesson.deliverableAr}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3 text-xs">
                  <p className="flex items-center gap-1.5 font-bold text-[#38BDF8]">
                    <FileSpreadsheet className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{isEn ? 'Attached Tool & Sheet' : 'الأداة والشيت المرفق'}</span>
                  </p>
                  <p className="mt-1 leading-relaxed text-slate-300">
                    {activeLesson.attachedTool ||
                      (isEn
                        ? 'Module execution sheet & KPI calculator'
                        : 'شيت التنفيذ وحاسبة الأداء المرفقة بالوحدة')}
                  </p>
                </div>
              </div>
            </div>

            {/* Action Bar */}
            <div className="flex flex-wrap items-center gap-2.5">
              {enrollment.completedLessons < enrollment.totalLessons && (
                <button
                  type="button"
                  data-testid="player-mark-lesson-complete-btn"
                  onClick={() => {
                    onAdvanceLesson();
                    if (selectedIndex < lessons.length - 1) {
                      setSelectedIndex((i) => Math.min(lessons.length - 1, i + 1));
                    }
                  }}
                  className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#10B981] px-5 py-2.5 text-xs font-bold text-[#041310] transition hover:brightness-105"
                >
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {isEn
                      ? 'Mark Lesson Complete & Continue'
                      : 'إتمام الدرس الحالي والانتقال للتالي'}
                  </span>
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onJumpToAssignments();
                }}
                className="inline-flex cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-slate-700 bg-slate-900 px-4 py-2.5 text-xs font-bold text-slate-200 transition hover:border-[#0EA5E9] hover:text-white"
              >
                <ClipboardCheck className="h-3.5 w-3.5 text-[#0EA5E9]" aria-hidden="true" />
                <span>{isEn ? 'Applied Assignments' : 'التكليفات العملية'}</span>
              </button>

              {isCertificateUnlocked && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenCertificate();
                  }}
                  className="inline-flex cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-[#10B981]/50 bg-[#10B981]/15 px-4 py-2.5 text-xs font-bold text-[#34D399] transition hover:bg-[#10B981] hover:text-[#041310]"
                >
                  <Award className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{isEn ? 'View Certificate' : 'عرض الشهادة'}</span>
                </button>
              )}
            </div>
          </div>

          {/* Lessons Checklist (5 cols) */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 lg:col-span-5">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3 text-xs font-bold">
              <span className="inline-flex items-center gap-1.5 text-white">
                <BookOpen className="h-3.5 w-3.5 text-[#10B981]" aria-hidden="true" />
                <span>
                  {isEn
                    ? `Unlocked Lessons (${lessons.length})`
                    : `قائمة الدروس المفتوحة (${lessons.length})`}
                </span>
              </span>
              <span className="text-[11px] text-[#34D399]">
                {isEn ? 'Full Access' : 'وصول كامل'}
              </span>
            </div>

            <div className="mt-3 max-h-80 space-y-1.5 overflow-y-auto pe-1">
              {lessons.map((lesson, idx) => {
                const isCurrent = idx === selectedIndex;
                const isDone = idx < enrollment.completedLessons;
                return (
                  <button
                    key={lesson.id}
                    type="button"
                    onClick={() => setSelectedIndex(idx)}
                    className={`flex w-full cursor-pointer items-center justify-between gap-2.5 rounded-xl border px-3 py-2.5 text-start text-xs transition-colors ${
                      isCurrent
                        ? 'border-[#10B981] bg-[#10B981]/15 text-white'
                        : 'border-slate-800/80 bg-slate-950/60 text-slate-300 hover:border-slate-700 hover:bg-slate-800/70'
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span
                        dir="ltr"
                        className={`font-mono-num inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
                          isDone
                            ? 'bg-[#10B981] text-[#041310]'
                            : isCurrent
                              ? 'bg-[#0EA5E9] text-white'
                              : 'bg-slate-800 text-slate-400'
                        }`}
                      >
                        {isDone ? '✓' : lesson.index}
                      </span>
                      <span className="truncate font-semibold">
                        {isEn ? lesson.titleEn : lesson.titleAr}
                      </span>
                    </div>
                    <span dir="ltr" className="font-mono-num shrink-0 text-[10px] text-slate-400">
                      {lesson.durationLabel}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
