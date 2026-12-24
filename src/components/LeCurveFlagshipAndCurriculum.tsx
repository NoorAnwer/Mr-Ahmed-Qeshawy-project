import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Clock,
  FileCheck2,
  Filter,
  HelpCircle,
  Lock,
  Play,
  Search,
  Sparkles,
  Wrench,
  X,
} from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';
import { useLanguage } from '../context/LanguageContext';
import { translateDiplomaSection } from '../lib/i18n';
import {
  PLATFORM_MODULE_IDS,
  filterDiplomaModulesAndLessons,
  type Lesson,
  type Module,
} from '../data/smartMarketerDiploma';
import { buildUnifiedDiplomaChartData } from '../lib/lecurveCoursesLayout';
import type { CheckoutPlan, CurrencyCode } from '../lib/pricing';
import { formatDynamicPriceParts } from '../lib/siteContent';
import {
  CoursesHoverScrollStage,
  CoursesRiseUp,
} from './CoursesMotionPrimitives';
import { UnifiedDiplomaChart } from './UnifiedDiplomaChart';

export interface LeCurveFlagshipAndCurriculumProps {
  currency: CurrencyCode;
  onOpenCheckout: (planId: CheckoutPlan['id']) => void;
}

function getSafeVideoEmbed(url: string): {
  type: 'iframe' | 'video' | 'none';
  src: string;
} {
  const trimmed = url.trim();
  if (!trimmed) return { type: 'none', src: '' };
  if (trimmed.startsWith('/uploads/') && !trimmed.includes('..')) {
    return { type: 'video', src: trimmed };
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return { type: 'none', src: '' };
    }
    const host = parsed.hostname.replace(/^www\./, '').toLowerCase();
    if (host === 'youtube.com' || host === 'm.youtube.com') {
      const v = parsed.searchParams.get('v');
      if (v && /^[a-zA-Z0-9_-]{6,20}$/.test(v)) {
        return {
          type: 'iframe',
          src: `https://www.youtube-nocookie.com/embed/${v}`,
        };
      }
      if (parsed.pathname.startsWith('/embed/')) {
        return { type: 'iframe', src: parsed.toString() };
      }
    }
    if (host === 'youtu.be') {
      const id = parsed.pathname.slice(1).split('/')[0];
      if (id && /^[a-zA-Z0-9_-]{6,20}$/.test(id)) {
        return {
          type: 'iframe',
          src: `https://www.youtube-nocookie.com/embed/${id}`,
        };
      }
    }
    if (host === 'vimeo.com' || host === 'player.vimeo.com') {
      const match = parsed.pathname.match(/\/(\d+)/);
      if (match) {
        return {
          type: 'iframe',
          src: `https://player.vimeo.com/video/${match[1]}`,
        };
      }
    }
    if (host === 'loom.com' && parsed.pathname.includes('/share/')) {
      return {
        type: 'iframe',
        src: parsed.toString().replace('/share/', '/embed/'),
      };
    }
    if (/\.(mp4|webm|ogg)(\?|$)/i.test(parsed.pathname)) {
      return { type: 'video', src: parsed.toString() };
    }
    return { type: 'none', src: '' };
  } catch {
    return { type: 'none', src: '' };
  }
}

/**
 * Combines:
 * 1) Featured Flagship Dark Showcase (`bg-[#0F172A] rounded-3xl`) with Single Unified Interactive Chart
 *    + bidirectional `01`–`10` module selector strip.
 * 2) Section `(01)` Interactive Full Curriculum (`10 أجزاء · 107 درس`) with pill filters,
 *    bilingual search, hairline 2-column split, and Free Lesson Preview Modal.
 */
export function LeCurveFlagshipAndCurriculum({
  currency,
  onOpenCheckout,
}: LeCurveFlagshipAndCurriculumProps) {
  const { content } = useSiteContent();
  const { lang, dir, isEn } = useLanguage();
  const diploma = useMemo(
    () => translateDiplomaSection(content.diploma, lang),
    [content.diploma, lang]
  );
  const DirectionalArrow = isEn ? ArrowRight : ArrowLeft;

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedModuleId, setSelectedModuleId] = useState<number | 'all'>('all');
  const [platformsOnly, setPlatformsOnly] = useState(false);
  const [expandedModuleIds, setExpandedModuleIds] = useState<number[]>([1, 4]);
  const [previewLesson, setPreviewLesson] = useState<{
    lesson: Lesson;
    module: Module;
  } | null>(null);

  const chartModel = useMemo(
    () => buildUnifiedDiplomaChartData(diploma),
    [diploma]
  );

  const publishedModules = useMemo(
    () => diploma.modules.filter((m) => m.isPublished),
    [diploma.modules]
  );

  const filteredModules = useMemo(
    () =>
      filterDiplomaModulesAndLessons(publishedModules, {
        search: searchQuery,
        moduleId: selectedModuleId,
        platformsOnly,
        publishedOnly: true,
      }),
    [publishedModules, searchQuery, selectedModuleId, platformsOnly]
  );

  const firstFreePreview = useMemo(() => {
    for (const mod of publishedModules) {
      const freeLesson = mod.lessons.find((l) => l.isPublished && l.isFreePreview);
      if (freeLesson) return { lesson: freeLesson, module: mod };
    }
    const firstMod = publishedModules[0];
    if (firstMod && firstMod.lessons[0]) {
      return { lesson: firstMod.lessons[0], module: firstMod };
    }
    return null;
  }, [publishedModules]);

  const selfPacedPrice = useMemo(
    () =>
      formatDynamicPriceParts(
        content.pricing.plans['advanced-self'].priceUsd,
        currency,
        content.pricing.rates
      ),
    [content.pricing.plans, content.pricing.rates, currency]
  );

  const toggleModuleExpand = (id: number) => {
    setExpandedModuleIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSelectModuleFromShowcase = (moduleId: number) => {
    setPlatformsOnly(false);
    setSearchQuery('');
    setSelectedModuleId(moduleId);
    setExpandedModuleIds((prev) =>
      prev.includes(moduleId) ? prev : [...prev, moduleId]
    );
    const el = document.getElementById('curriculum');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const renderLessonRow = (lesson: Lesson, mod: Module, idx: number) => {
    const canPreview = Boolean(lesson.isFreePreview);
    return (
      <div
        key={lesson.id}
        data-testid={`diploma-lesson-row-${lesson.id}`}
        className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/75 py-3.5 last:border-b-0 dark:border-slate-800/80"
      >
        <div className="flex min-w-0 flex-1 items-start gap-3">
          <span
            dir="ltr"
            className="font-mono-num mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-[11px] font-bold text-[#0F172A] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            {String(idx + 1).padStart(2, '0')}
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                {isEn ? lesson.titleEn : lesson.titleAr}
              </p>
              {canPreview && (
                <span className="rounded-full bg-[#10B981]/15 px-2.5 py-0.5 text-[10px] font-extrabold text-[#059669] dark:text-[#34D399]">
                  {isEn ? 'Free Preview' : 'معاينة مجانية'}
                </span>
              )}
            </div>
            <p
              dir={isEn ? 'rtl' : 'ltr'}
              className="font-mono-num mt-0.5 truncate text-[11px] text-slate-500 text-start"
            >
              {isEn ? lesson.titleAr : lesson.titleEn}
            </p>
            <div className="mt-1.5 flex flex-wrap items-center gap-3 text-[11px] text-[#475569] dark:text-slate-400">
              <span dir="ltr" className="font-mono-num inline-flex items-center gap-1">
                <Clock className="h-3 w-3 text-[#0EA5E9]" />
                {lesson.durationMin}m
              </span>
              {lesson.attachedTool && (
                <span className="inline-flex items-center gap-1 text-[#0EA5E9]">
                  <Wrench className="h-3 w-3" />
                  {lesson.attachedTool}
                </span>
              )}
              {lesson.hasAssignment && (
                <span className="inline-flex items-center gap-1 text-[#10B981]">
                  <FileCheck2 className="h-3 w-3" />
                  {lesson.assignmentTitle || (isEn ? 'Applied Task' : 'تطبيق عملي')}
                </span>
              )}
              {lesson.hasQuiz && (
                <span className="inline-flex items-center gap-1 text-slate-500">
                  <HelpCircle className="h-3 w-3" />
                  Quiz
                </span>
              )}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setPreviewLesson({ lesson, module: mod })}
          className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition-all ${
            canPreview
              ? 'bg-[#10B981] text-[#041310] hover:brightness-105'
              : 'border border-slate-200 bg-white text-[#475569] hover:border-[#0EA5E9] hover:text-[#0F172A] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
          }`}
        >
          {canPreview ? (
            <>
              <Play className="h-3.5 w-3.5 fill-current" />
              <span>{isEn ? 'Watch Free' : 'شاهد مجاناً'}</span>
            </>
          ) : (
            <>
              <Lock className="h-3.5 w-3.5 text-slate-400" />
              <span>{isEn ? 'Details' : 'التفاصيل'}</span>
            </>
          )}
        </button>
      </div>
    );
  };

  const renderModuleLessons = (mod: Module) => {
    const part1 = mod.lessons.filter((l) => (l.part ?? 1) === 1);
    const part2 = mod.lessons.filter((l) => l.part === 2);

    if (part2.length > 0) {
      return (
        <div className="space-y-6">
          <div>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2 dark:border-slate-800">
              <span className="text-xs font-extrabold text-[#10B981]">
                {isEn
                  ? `Part 1 — Setup & Foundations (${part1.length} Lessons)`
                  : `Part 1 — التأسيس والإعداد العملي (${part1.length} دروس)`}
              </span>
              {mod.part1SummaryAr && (
                <span className="text-[11px] text-[#475569] dark:text-slate-400">
                  {mod.part1SummaryAr}
                </span>
              )}
            </div>
            <div>{part1.map((lesson, idx) => renderLessonRow(lesson, mod, idx))}</div>
          </div>

          <div>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2 dark:border-slate-800">
              <span className="text-xs font-extrabold text-[#0EA5E9]">
                {isEn
                  ? `Part 2 — Advanced Execution & Analysis (${part2.length} Lessons)`
                  : `Part 2 — التنفيذ المتقدم والتحليل (${part2.length} دروس)`}
              </span>
              {mod.part2SummaryAr && (
                <span className="text-[11px] text-[#475569] dark:text-slate-400">
                  {mod.part2SummaryAr}
                </span>
              )}
            </div>
            <div>{part2.map((lesson, idx) => renderLessonRow(lesson, mod, idx + part1.length))}</div>
          </div>
        </div>
      );
    }

    return <div>{mod.lessons.map((lesson, idx) => renderLessonRow(lesson, mod, idx))}</div>;
  };

  return (
    <section
      id="smart-diploma"
      className="lecurve-theme-scope scroll-mt-24 bg-[#F8FAFC] py-14 lg:py-20 dark:bg-[#090F1D]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <CoursesRiseUp distance={28} testId="flagship-showcase-rise">
          <CoursesHoverScrollStage parallaxRange={[14, -12]} testId="flagship-showcase-parallax">
            <div
              data-testid="flagship-dark-showcase"
              className="qeshawy-liquid-glass-dark hero-card-lift relative overflow-hidden rounded-3xl border border-slate-800/90 bg-[#0F172A] p-6 text-[#F8FAFC] shadow-[0_32px_80px_-28px_rgba(15,23,42,0.55)] sm:p-8 lg:p-10"
            >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-[#10B981]/14 blur-[100px]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -right-24 h-80 w-80 rounded-full bg-[#0EA5E9]/14 blur-[100px]"
          />

          <div className="relative z-10 grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <div className="flex flex-wrap items-center gap-2.5">
                <span
                  dir="ltr"
                  className="font-mono-num text-xs font-bold tracking-[0.2em] text-[#10B981]"
                >
                  QSH-107 · FLAGSHIP DIPLOMA
                </span>
                <span className="rounded-full border border-[#10B981]/35 bg-[#10B981]/12 px-2.5 py-0.5 text-[10px] font-bold text-[#10B981]">
                  {diploma.version}
                </span>
              </div>

              <h2 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight text-[#F8FAFC] sm:text-4xl lg:text-[42px]">
                {isEn ? diploma.overview.titleEn : diploma.overview.titleAr}
                <span className="text-[#10B981]">.</span>
              </h2>

              <p className="mt-3.5 text-sm leading-relaxed text-slate-300 sm:text-base">
                {diploma.overview.taglineAr}
              </p>

              <div className="mt-6 grid grid-cols-2 divide-y divide-slate-800 border-y border-slate-800">
                <div className="py-3.5 pe-4">
                  <p dir={dir} className="font-mono-num text-2xl font-extrabold text-[#10B981]">
                    {chartModel.totalModules} {isEn ? 'Modules' : 'أجزاء'}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-400">
                    {isEn ? 'From foundations to graduation' : 'من التأسيس حتى التخرج'}
                  </p>
                </div>
                <div className="border-s border-slate-800 py-3.5 ps-4">
                  <p dir={dir} className="font-mono-num text-2xl font-extrabold text-[#F8FAFC]">
                    {chartModel.totalLessons} {isEn ? 'Lessons' : 'درس'}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-400">
                    {isEn ? 'Focused 8-min episodes' : 'قالب 8 دقائق مكثّف'}
                  </p>
                </div>
                <div className="py-3.5 pe-4">
                  <p dir={dir} className="font-mono-num text-2xl font-extrabold text-[#0EA5E9]">
                    {chartModel.totalHours} {isEn ? 'Hours' : 'ساعة'}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-400">
                    {isEn
                      ? `Incl. ${chartModel.platformsHours}h platform labs`
                      : `منها ${chartModel.platformsHours}h تطبيق منصات`}
                  </p>
                </div>
                <div className="border-s border-slate-800 py-3.5 ps-4">
                  <p dir={dir} className="font-mono-num text-2xl font-extrabold text-[#F8FAFC]">
                    {diploma.businessCases.length} {isEn ? 'Cases' : 'حالات عمل'}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-400">
                    {isEn ? 'Real regional projects' : 'مشاريع سوقية حقيقية'}
                  </p>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <span className="block text-[11px] text-slate-400">
                    {isEn ? 'Self-paced starting at' : 'الدراسة الذاتية تبدأ من'}
                  </span>
                  <div className="mt-0.5 flex items-baseline gap-1.5" dir="ltr">
                    <span className="font-mono-num text-3xl font-extrabold text-[#F8FAFC]">
                      {selfPacedPrice.numberText}
                    </span>
                    <span className="font-mono-num text-xs font-semibold text-[#10B981]">
                      {selfPacedPrice.suffixText || currency}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  data-testid="flagship-enroll-cta"
                  onClick={() => onOpenCheckout('advanced-self')}
                  className="group inline-flex h-12 cursor-pointer items-center gap-3 whitespace-nowrap rounded-full bg-[#10B981] ps-6 pe-2 text-sm font-bold text-[#041310] transition hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10B981]"
                >
                  <span>{isEn ? 'Enroll in Diploma' : 'سجّل في الدبلومة الآن'}</span>
                  <span
                    className={`inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#0F172A] text-[#F8FAFC] transition-transform ${
                      isEn ? 'group-hover:translate-x-0.5' : 'group-hover:-translate-x-0.5'
                    }`}
                  >
                    <DirectionalArrow className="h-4 w-4" aria-hidden="true" />
                  </span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex items-center gap-2 rounded-full border border-slate-700/80 bg-slate-900/75 px-3.5 py-1 text-[11px] font-semibold text-slate-200 backdrop-blur-md">
                  <Sparkles className="h-3.5 w-3.5 text-[#10B981]" aria-hidden="true" />
                  <span>
                    {isEn
                      ? 'Updated 2026 · Hours Distribution Map'
                      : 'محدّث 2026 · خريطة توزيع الساعات'}
                  </span>
                </div>

                {firstFreePreview && (
                  <button
                    type="button"
                    data-testid="flagship-free-preview-btn"
                    onClick={() => setPreviewLesson(firstFreePreview)}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#0EA5E9]/40 bg-[#0EA5E9]/15 px-3.5 py-1 text-[11px] font-bold text-[#38BDF8] backdrop-blur-md transition-colors hover:bg-[#0EA5E9] hover:text-[#041310]"
                  >
                    <Play className="h-3 w-3 fill-current" aria-hidden="true" />
                    <span>{isEn ? 'Preview Lesson 01 Free' : 'معاينة الدرس الأول مجاناً'}</span>
                  </button>
                )}
              </div>

              <UnifiedDiplomaChart
                chartModel={chartModel}
                selectedModuleId={selectedModuleId}
                onSelectModule={handleSelectModuleFromShowcase}
              />

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800/90 bg-slate-900/50 px-4 py-2.5 text-[11px] text-slate-300">
                <span>
                  <strong className="text-[#10B981]">
                    {isEn ? 'Episode Format:' : 'قالب الحلقة الواحدة:'}
                  </strong>{' '}
                  {diploma.overview.episodeFormat}
                </span>
                <span className="font-medium text-slate-400">
                  {diploma.overview.lessonDurationRule}
                </span>
              </div>
            </div>
          </div>

          <div className="relative z-10 mt-8 border-t border-slate-800 pt-5">
            <div
              data-testid="showcase-module-strip"
              className="grid grid-cols-2 gap-2 sm:grid-cols-5 lg:grid-cols-10"
            >
              {publishedModules.map((mod) => {
                const isSelected = selectedModuleId === mod.id;
                return (
                  <button
                    key={mod.id}
                    type="button"
                    data-testid={`showcase-strip-mod-${mod.code}`}
                    onClick={() => handleSelectModuleFromShowcase(mod.id)}
                    className={`cursor-pointer rounded-xl border px-3 py-2 text-start transition-all ${
                      isSelected
                        ? 'border-[#10B981] bg-[#10B981]/15'
                        : 'border-slate-800 bg-slate-900/50 hover:border-slate-700 hover:bg-slate-800/60'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span
                        dir="ltr"
                        className={`font-mono-num text-[11px] font-bold ${
                          isSelected ? 'text-[#10B981]' : 'text-slate-400'
                        }`}
                      >
                        {mod.code}
                      </span>
                      <span dir="ltr" className="font-mono-num text-[10px] text-slate-500">
                        {mod.durationMin}m
                      </span>
                    </div>
                    <p className="mt-1 truncate text-[11px] font-semibold text-slate-200">
                      {isEn ? mod.titleEn : mod.titleAr}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
            </div>
          </CoursesHoverScrollStage>
        </CoursesRiseUp>

        {/* ── PART B: SECTION (01) INTERACTIVE CURRICULUM EXPLORER ──────── */}
        <div id="curriculum" className="scroll-mt-28 pt-24 lg:pt-28">
          <CoursesRiseUp distance={24} testId="curriculum-header-rise">
            {/* Editorial Section Header */}
            <div className="flex flex-col justify-between gap-6 border-b border-slate-200 pb-8 lg:flex-row lg:items-end dark:border-slate-800">
            <div>
              <div className="flex items-center gap-3">
                <span
                  dir="ltr"
                  className="font-mono-num text-xs font-bold tracking-[0.2em] text-[#10B981]"
                >
                  (01)
                </span>
                <span aria-hidden="true" className="h-px w-8 bg-slate-300 dark:bg-slate-700" />
                <span
                  dir="ltr"
                  className="font-mono-num text-xs font-semibold uppercase tracking-[0.2em] text-[#0EA5E9]"
                >
                  INTERACTIVE CURRICULUM EXPLORER
                </span>
              </div>
              <h2 className="mt-3 text-3xl font-extrabold leading-tight tracking-tight text-[#0F172A] sm:text-4xl dark:text-[#F8FAFC]">
                {isEn
                  ? `Complete Diploma Curriculum (${chartModel.totalModules} Modules · ${chartModel.totalLessons} Lessons)`
                  : `المنهج الكامل للدبلومة (${chartModel.totalModules} أجزاء · ${chartModel.totalLessons} درس)`}
                <span className="text-[#10B981]">.</span>
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                data-testid="curriculum-platforms-toggle"
                onClick={() => {
                  setPlatformsOnly((prev) => !prev);
                  setSelectedModuleId('all');
                }}
                aria-pressed={platformsOnly}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-xs font-bold transition-all ${
                  platformsOnly
                    ? 'border-[#10B981] bg-[#10B981] text-[#041310]'
                    : 'border-slate-300 bg-white text-[#0F172A] hover:border-[#10B981] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
                }`}
              >
                <Filter className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {isEn
                    ? 'Show 4 Ad Platforms Only (Meta · TikTok · Google · Snap)'
                    : 'عرض المنصات الأربع فقط (Meta · TikTok · Google · Snap)'}
                </span>
              </button>
            </div>
          </div>
          </CoursesRiseUp>

          {/* Search & Module Filter Pills Bar */}
          <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative w-full lg:max-w-md">
              <label htmlFor="curriculum-search-input" className="sr-only">
                {isEn ? 'Search curriculum lessons' : 'ابحث في دروس المنهج'}
              </label>
              <Search
                className="pointer-events-none absolute start-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                id="curriculum-search-input"
                type="search"
                data-testid="curriculum-search-input"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  isEn
                    ? 'Search by lesson title, platform, tool, or skill...'
                    : 'ابحث باسم الدرس، المنصة، الأداة أو المهارة...'
                }
                className="h-11 w-full rounded-full border border-slate-200 bg-white ps-11 pe-10 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#10B981] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-[#F8FAFC]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label={isEn ? 'Clear search' : 'مسح البحث'}
                  className="absolute end-3 top-1/2 -translate-y-1/2 cursor-pointer text-slate-400 hover:text-[#0F172A] dark:hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {/* Pill Filter Row */}
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setSelectedModuleId('all');
                  setPlatformsOnly(false);
                }}
                className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
                  selectedModuleId === 'all' && !platformsOnly
                    ? 'bg-[#0F172A] text-[#F8FAFC] dark:bg-[#10B981] dark:text-[#041310]'
                    : 'border border-slate-200 bg-white text-[#475569] hover:border-[#10B981] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                }`}
              >
                <span>{isEn ? 'All Modules' : 'كل الأجزاء'}</span>
                <span dir="ltr" className="font-mono-num ms-1.5 opacity-75">
                  {chartModel.totalLessons}
                </span>
              </button>

              {publishedModules.map((mod) => {
                const isSelected = selectedModuleId === mod.id;
                return (
                  <button
                    key={mod.id}
                    type="button"
                    data-testid={`curriculum-pill-${mod.code}`}
                    onClick={() => {
                      setPlatformsOnly(false);
                      setSelectedModuleId(isSelected ? 'all' : mod.id);
                      if (!isSelected && !expandedModuleIds.includes(mod.id)) {
                        setExpandedModuleIds((prev) => [...prev, mod.id]);
                      }
                    }}
                    className={`cursor-pointer rounded-full px-3 py-1.5 text-xs font-bold transition-colors ${
                      isSelected
                        ? 'bg-[#10B981] text-[#041310]'
                        : 'border border-slate-200 bg-white text-[#475569] hover:border-[#0EA5E9] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                    }`}
                  >
                    <span dir="ltr" className="font-mono-num">
                      {mod.code}
                    </span>
                    <span className="mx-1 hidden xl:inline">
                      {isEn ? mod.titleEn : mod.titleAr}
                    </span>
                    <span dir="ltr" className="font-mono-num ms-1 text-[10px] opacity-75">
                      {mod.lessonCount}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2-Column Editorial Hairline Split: Sticky Module Index vs Expandable Lessons */}
          <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12">
            {/* Sticky Start Index (4 cols) */}
            <aside className="hidden lg:col-span-4 lg:block">
              <div className="qeshawy-liquid-glass sticky top-24 rounded-3xl p-5">
                <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-slate-800">
                  <span className="text-xs font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                    {isEn ? 'Diploma Module Index' : 'فهرس أجزاء الدبلومة'}
                  </span>
                  <span dir="ltr" className="font-mono-num text-[11px] font-bold text-[#0EA5E9]">
                    01 → 10
                  </span>
                </div>

                <ul className="mt-2 divide-y divide-slate-200/70 dark:divide-slate-800">
                  {publishedModules.map((mod) => {
                    const isPlatform = (PLATFORM_MODULE_IDS as readonly number[]).includes(mod.id);
                    const isSelected = selectedModuleId === mod.id;
                    return (
                      <li key={mod.id}>
                        <button
                          type="button"
                          onClick={() => {
                            setPlatformsOnly(false);
                            setSelectedModuleId(isSelected ? 'all' : mod.id);
                            if (!expandedModuleIds.includes(mod.id)) {
                              setExpandedModuleIds((prev) => [...prev, mod.id]);
                            }
                          }}
                          className={`flex w-full cursor-pointer items-center justify-between gap-2 py-2.5 text-start text-xs transition-colors ${
                            isSelected
                              ? 'font-extrabold text-[#10B981]'
                              : 'font-semibold text-[#475569] hover:text-[#0F172A] dark:text-slate-300 dark:hover:text-white'
                          }`}
                        >
                          <span className="flex min-w-0 items-center gap-2">
                            <span
                              dir="ltr"
                              className={`font-mono-num text-[11px] ${
                                isSelected
                                  ? 'text-[#10B981]'
                                  : isPlatform
                                    ? 'text-[#059669] dark:text-[#34D399]'
                                    : 'text-[#0EA5E9]'
                              }`}
                            >
                              {mod.code}
                            </span>
                            <span className="truncate">
                              {isEn ? mod.titleEn : mod.titleAr}
                            </span>
                          </span>
                          <span dir="ltr" className="font-mono-num shrink-0 text-[10px] text-slate-400">
                            {mod.durationMin}m · {mod.lessonCount}L
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </aside>

            {/* Expandable Borderless Hairline Curriculum (8 cols) */}
            <div className="lg:col-span-8">
              {filteredModules.length === 0 ? (
                <div className="rounded-3xl border border-slate-200 bg-white py-14 text-center dark:border-slate-800 dark:bg-[#0F172A]">
                  <BookOpen className="mx-auto h-8 w-8 text-slate-400" />
                  <p className="mt-3 text-base font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                    {isEn
                      ? 'No lessons match your current search'
                      : 'لم نجد دروساً مطابقة لبحثك'}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedModuleId('all');
                      setPlatformsOnly(false);
                    }}
                    className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#10B981] px-5 py-2 text-xs font-bold text-[#041310]"
                  >
                    {isEn
                      ? `Show all curriculum modules (${chartModel.totalLessons} lessons)`
                      : `عرض كل أجزاء المنهج (${chartModel.totalLessons} درس)`}
                  </button>
                </div>
              ) : (
                <div className="divide-y divide-slate-200 border-y border-slate-200 dark:divide-slate-800 dark:border-slate-800">
                  {filteredModules.map((mod) => {
                    const isOpen =
                      expandedModuleIds.includes(mod.id) ||
                      selectedModuleId === mod.id ||
                      Boolean(searchQuery.trim());
                    const isPlatform = (PLATFORM_MODULE_IDS as readonly number[]).includes(mod.id);

                    return (
                      <article
                        key={mod.id}
                        data-testid={`diploma-module-${mod.code}`}
                        className="py-5"
                      >
                        <button
                          type="button"
                          onClick={() => toggleModuleExpand(mod.id)}
                          aria-expanded={isOpen}
                          className="flex w-full cursor-pointer items-start justify-between gap-4 text-start"
                        >
                          <div className="flex min-w-0 items-start gap-3.5">
                            <span
                              dir="ltr"
                              className={`font-mono-num mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border text-xs font-extrabold ${
                                isOpen
                                  ? 'border-[#10B981] bg-[#10B981] text-[#041310]'
                                  : isPlatform
                                    ? 'border-[#10B981]/35 bg-[#10B981]/10 text-[#059669] dark:text-[#34D399]'
                                    : 'border-slate-300 bg-white text-[#0F172A] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
                              }`}
                            >
                              {mod.code}
                            </span>

                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <h3 className="text-base font-extrabold text-[#0F172A] sm:text-lg dark:text-[#F8FAFC]">
                                  {isEn ? mod.titleEn : mod.titleAr}
                                </h3>
                                {!isEn && (
                                  <span
                                    dir="ltr"
                                    className="font-mono-num text-[11px] font-semibold text-[#0EA5E9]"
                                  >
                                    {mod.titleEn}
                                  </span>
                                )}
                              </div>
                              <p className="mt-1 text-xs leading-relaxed text-[#475569] dark:text-slate-400">
                                {mod.storyProgressionAr}
                              </p>
                              <div className="mt-2 flex flex-wrap items-center gap-3 text-[11px] font-semibold">
                                <span dir="ltr" className="font-mono-num text-[#0EA5E9]">
                                  {mod.durationMin}m · {mod.lessons.length}{' '}
                                  {isEn ? 'lessons' : 'دروس'}
                                </span>
                                <span className="inline-flex items-center gap-1 text-[#059669] dark:text-[#34D399]">
                                  <CheckCircle2 className="h-3.5 w-3.5" />
                                  {isEn ? 'Deliverable: ' : 'المخرج: '}
                                  {mod.deliverableAr}
                                </span>
                              </div>
                            </div>
                          </div>

                          <ChevronDown
                            className={`mt-2 h-5 w-5 shrink-0 text-slate-400 transition-transform duration-200 ${
                              isOpen ? 'rotate-180 text-[#10B981]' : ''
                            }`}
                            aria-hidden="true"
                          />
                        </button>

                        {isOpen && (
                          <div className="qeshawy-liquid-glass mt-5 rounded-2xl p-4 sm:p-5">
                            {renderModuleLessons(mod)}
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Free Lesson Preview / Details Modal */}
      {previewLesson && (
        <div
          role="dialog"
          aria-modal="true"
          dir={dir}
          data-testid="lesson-preview-modal"
          className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-md"
          onClick={() => setPreviewLesson(null)}
        >
          <div
            className="w-full max-w-2xl overflow-hidden rounded-3xl border border-slate-700/80 bg-[#0F172A] text-[#F8FAFC] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-slate-800 px-6 py-5">
              <div>
                <div className="flex items-center gap-2">
                  <span dir="ltr" className="font-mono-num text-xs font-bold text-[#10B981]">
                    {previewLesson.module.code}
                  </span>
                  <span className="text-xs text-slate-400">
                    {isEn ? previewLesson.module.titleEn : previewLesson.module.titleAr}
                  </span>
                </div>
                <h3 className="mt-1.5 text-lg font-extrabold text-[#F8FAFC]">
                  {isEn ? previewLesson.lesson.titleEn : previewLesson.lesson.titleAr}
                </h3>
                <p dir="ltr" className="font-mono-num text-xs text-[#0EA5E9]">
                  {isEn ? previewLesson.lesson.titleAr : previewLesson.lesson.titleEn} ·{' '}
                  {previewLesson.lesson.durationMin}m
                </p>
              </div>
              <button
                type="button"
                aria-label={isEn ? 'Close preview' : 'إغلاق المعاينة'}
                onClick={() => setPreviewLesson(null)}
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-slate-700 text-slate-300 hover:border-[#10B981] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-6">
              {(() => {
                const embed = getSafeVideoEmbed(previewLesson.lesson.videoUrl);
                if (previewLesson.lesson.isFreePreview && embed.type === 'iframe') {
                  return (
                    <div className="aspect-video overflow-hidden rounded-2xl border border-slate-800 bg-black">
                      <iframe
                        src={embed.src}
                        title={
                          isEn
                            ? previewLesson.lesson.titleEn
                            : previewLesson.lesson.titleAr
                        }
                        className="h-full w-full"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    </div>
                  );
                }
                if (previewLesson.lesson.isFreePreview && embed.type === 'video') {
                  return (
                    <div className="aspect-video overflow-hidden rounded-2xl border border-slate-800 bg-black">
                      <video src={embed.src} controls className="h-full w-full" />
                    </div>
                  );
                }
                return (
                  <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-6 text-center">
                    {previewLesson.lesson.isFreePreview ? (
                      <Play className="mx-auto h-10 w-10 text-[#10B981]" />
                    ) : (
                      <Lock className="mx-auto h-10 w-10 text-[#0EA5E9]" />
                    )}
                    <p className="mt-3 text-sm font-bold text-[#F8FAFC]">
                      {previewLesson.lesson.isFreePreview
                        ? isEn
                          ? 'This lesson is unlocked for free preview inside the applied diploma.'
                          : 'هذا الدرس متاح للمعاينة المجانية ضمن الدبلومة التطبيقية.'
                        : isEn
                          ? 'This full lesson is available to enrolled Smart Marketer Diploma students.'
                          : 'هذا الدرس الكامل متاح للمشتركين في دبلومة المسوق الذكي.'}
                    </p>
                    <p className="mt-1.5 text-xs text-slate-400">
                      {previewLesson.lesson.attachedTool
                        ? isEn
                          ? `Included tool: ${previewLesson.lesson.attachedTool}`
                          : `الأداة المرفقة: ${previewLesson.lesson.attachedTool}`
                        : isEn
                          ? 'Includes hands-on execution walkthrough and downloadable templates.'
                          : 'يشمل التطبيق العملي وملفات التنفيذ المرفقة.'}
                    </p>
                  </div>
                );
              })()}

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs text-slate-400">
                  {isEn ? 'Module deliverable: ' : 'المخرج النهائي للجزء: '}
                  {previewLesson.module.deliverableAr}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setPreviewLesson(null);
                    onOpenCheckout('advanced-self');
                  }}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#10B981] px-5 py-2.5 text-xs font-bold text-[#041310] hover:brightness-105"
                >
                  <span>
                    {isEn
                      ? `Unlock all ${chartModel.totalLessons} lessons now`
                      : `افتح كل الـ ${chartModel.totalLessons} درس الآن`}
                  </span>
                  <DirectionalArrow className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
