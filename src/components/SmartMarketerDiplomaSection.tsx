import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Award,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Clock,
  FileCheck2,
  Filter,
  HelpCircle,
  Layers,
  Lock,
  Play,
  Search,
  Sparkles,
  Target,
  Wrench,
  X,
} from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';
import {
  PLATFORM_MODULE_IDS,
  computeDiplomaStats,
  filterDiplomaModulesAndLessons,
  type Lesson,
  type Module,
} from '../data/smartMarketerDiploma';
import type { CheckoutPlan, CurrencyCode } from '../lib/pricing';
import { CourseRoiForecastChart } from './CourseRoiForecastChart';

export interface SmartMarketerDiplomaSectionProps {
  currency?: CurrencyCode;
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

export const SmartMarketerDiplomaSection: React.FC<
  SmartMarketerDiplomaSectionProps
> = ({ currency = 'USD', onOpenCheckout }) => {
  const { content } = useSiteContent();
  const diploma = content.diploma;

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedModuleId, setSelectedModuleId] = useState<number | 'all'>('all');
  const [platformsOnly, setPlatformsOnly] = useState(false);
  const [expandedModuleIds, setExpandedModuleIds] = useState<number[]>([1, 4]);
  const [previewLesson, setPreviewLesson] = useState<{
    lesson: Lesson;
    module: Module;
  } | null>(null);

  const stats = useMemo(() => computeDiplomaStats(diploma), [diploma]);

  const publishedModules = useMemo(
    () => diploma.modules.filter((m) => m.isPublished),
    [diploma.modules]
  );

  const filteredModules = useMemo(
    () =>
      filterDiplomaModulesAndLessons(diploma.modules, {
        search: searchQuery,
        moduleId: selectedModuleId,
        platformsOnly,
        publishedOnly: true,
      }),
    [diploma.modules, searchQuery, selectedModuleId, platformsOnly]
  );

  const maxModuleDuration = useMemo(() => {
    const maxVal = publishedModules.reduce(
      (max, m) => Math.max(max, m.durationMin),
      1
    );
    return maxVal;
  }, [publishedModules]);

  const toggleModuleExpand = (id: number) => {
    setExpandedModuleIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const jumpToModule = (id: number) => {
    setSelectedModuleId(id);
    setPlatformsOnly(false);
    setExpandedModuleIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
    const el = document.getElementById('curriculum');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const renderLessonRow = (lesson: Lesson, mod: Module) => {
    const canPreview = lesson.isFreePreview;
    return (
      <div
        key={lesson.id}
        data-testid={`diploma-lesson-row-${lesson.id}`}
        onClick={
          canPreview ? () => setPreviewLesson({ lesson, module: mod }) : undefined
        }
        role={canPreview ? 'button' : undefined}
        tabIndex={canPreview ? 0 : undefined}
        onKeyDown={
          canPreview
            ? (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setPreviewLesson({ lesson, module: mod });
                }
              }
            : undefined
        }
        className={`group flex flex-col justify-between gap-2.5 border-b border-slate-200/80 px-4 py-3.5 last:border-b-0 sm:flex-row sm:items-center dark:border-slate-800 ${
          canPreview
            ? 'cursor-pointer bg-emerald-50/40 transition hover:bg-emerald-50/80 dark:bg-emerald-950/20 dark:hover:bg-emerald-950/35'
            : 'transition hover:bg-slate-50/80 dark:hover:bg-slate-800/40'
        }`}
      >
        <div className="flex min-w-0 items-start gap-3">
          <div className="mt-0.5 flex shrink-0 items-center gap-2">
            {canPreview ? (
              <span
                className="flex h-7 w-7 items-center justify-center rounded-full text-white shadow-sm"
                style={{ backgroundColor: '#10B981' }}
                aria-hidden="true"
              >
                <Play className="h-3.5 w-3.5 fill-current" />
              </span>
            ) : (
              <span
                className="flex h-7 w-7 items-center justify-center rounded-full border border-slate-200 bg-slate-100 text-slate-400 dark:border-slate-700 dark:bg-slate-800"
                aria-hidden="true"
              >
                <Lock className="h-3 w-3" />
              </span>
            )}
            <span
              className="font-mono-num text-xs font-bold text-slate-500 dark:text-slate-400"
              dir="ltr"
            >
              #{lesson.id}
            </span>
          </div>

          <div className="min-w-0">
            <p className="text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC]">
              {lesson.titleAr}
            </p>
            <p
              className="font-mono-num mt-0.5 text-[11px] text-slate-500 dark:text-slate-400"
              dir="ltr"
            >
              {lesson.titleEn}
            </p>
            {/* Clean unboxed inline metadata — Zero-Pill discipline */}
            {(canPreview ||
              lesson.hasAssignment ||
              lesson.attachedTool ||
              lesson.hasQuiz) && (
              <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-semibold">
                {canPreview && (
                  <span style={{ color: '#059669' }}>
                    ▶ معاينة مجانية — اضغط للمشاهدة
                  </span>
                )}
                {lesson.hasAssignment && (
                  <span className="inline-flex items-center gap-1" style={{ color: '#0284C7' }}>
                    <FileCheck2 className="h-3 w-3" />
                    تطبيق عملي{lesson.assignmentTitle ? `: ${lesson.assignmentTitle}` : ''}
                  </span>
                )}
                {lesson.attachedTool && (
                  <span className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-300">
                    <Wrench className="h-3 w-3" style={{ color: '#0EA5E9' }} />
                    أداة مرفقة: {lesson.attachedTool}
                  </span>
                )}
                {lesson.hasQuiz && (
                  <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
                    <HelpCircle className="h-3 w-3" />
                    تقييم قصير
                  </span>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="flex shrink-0 items-center justify-end gap-3 pr-10 sm:pr-0">
          {canPreview && (
            <span
              className="text-xs font-bold underline-offset-4 group-hover:underline"
              style={{ color: '#10B981' }}
            >
              شاهد الدرس
            </span>
          )}
          <span
            className="font-mono-num inline-flex items-center gap-1 text-xs font-semibold text-slate-500 dark:text-slate-400"
            dir="ltr"
          >
            <Clock className="h-3.5 w-3.5" />
            {lesson.durationMin} min
          </span>
        </div>
      </div>
    );
  };

  const rubricColors = ['#10B981', '#0EA5E9', '#0F172A', '#334155'];
  const previewEmbed = previewLesson
    ? getSafeVideoEmbed(previewLesson.lesson.videoUrl)
    : { type: 'none' as const, src: '' };

  return (
    <section
      aria-labelledby="smart-marketer-diploma-heading"
      className="ql-hero-scope relative border-t border-slate-200/80 bg-[#F8FAFC] py-20 text-[#0F172A] dark:border-slate-800 dark:bg-[#090F1D] dark:text-[#F8FAFC]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* ── BAND 1: PROGRAM MAP & STATS BAR ──────────────────────────────── */}
        <div className="rounded-3xl border border-slate-200/90 bg-white/95 p-6 shadow-sm sm:p-10 dark:border-slate-800 dark:bg-[#111C31]/92">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-3xl">
              <p
                className="font-mono-num text-xs font-bold uppercase tracking-[0.2em]"
                dir="ltr"
                style={{ color: '#10B981' }}
              >
                {diploma.overview.titleEn} · {diploma.version}
              </p>
              <h2
                id="smart-marketer-diploma-heading"
                className="mt-2 text-3xl font-extrabold leading-tight text-[#0F172A] sm:text-4xl dark:text-[#F8FAFC]"
              >
                {diploma.overview.titleAr}
              </h2>
              <p className="mt-3 text-base leading-relaxed text-[#475569] dark:text-slate-300">
                {diploma.overview.taglineAr}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onOpenCheckout('advanced-cohort')}
              className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-bold text-white shadow-sm transition hover:brightness-105"
              style={{ backgroundColor: '#10B981' }}
            >
              <span>سجّل في الدبلومة الآن</span>
              <ArrowLeft className="h-4 w-4" />
            </button>
          </div>

          {/* Key Numbers KPI Strip */}
          <div className="mt-8 grid grid-cols-2 gap-4 border-y border-slate-200/80 py-6 sm:grid-cols-4 dark:border-slate-800">
            {[
              {
                val: `${stats.totalHours}h`,
                label: 'محتوى مصوّر مكثف',
                sub: `${stats.totalDurationMin} دقيقة`,
                accent: '#10B981',
              },
              {
                val: `${stats.platformsHours}h`,
                label: 'تطبيق المنصات الأربع',
                sub: 'Meta · TikTok · Google · Snap',
                accent: '#0EA5E9',
              },
              {
                val: `${stats.publishedLessons}`,
                label: 'درساً عملياً قصيراً',
                sub: diploma.overview.lessonDurationRule.slice(0, 26),
                accent: '#10B981',
              },
              {
                val: `${stats.publishedModules}`,
                label: 'أجزاء تعليمية متدرجة',
                sub: 'من التشخيص حتى التخرج',
                accent: '#0EA5E9',
              },
            ].map((kpi) => (
              <div key={kpi.label} className="space-y-1">
                <p
                  className="font-mono-num text-3xl font-extrabold sm:text-4xl"
                  dir="ltr"
                  style={{ color: kpi.accent }}
                >
                  {kpi.val}
                </p>
                <p className="text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                  {kpi.label}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {kpi.sub}
                </p>
              </div>
            ))}
          </div>

          {/* Visual Module Duration Bar Chart */}
          <div className="mt-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                  خريطة توزيع ساعات الدبلومة حسب كل جزء
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  اضغط على أي جزء للانتقال المباشر لدروسه في المنهج أدناه
                </p>
              </div>
              <div className="flex items-center gap-4 text-xs">
                <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                  <span
                    className="h-2.5 w-2.5 rounded-sm"
                    style={{ backgroundColor: '#10B981' }}
                  />
                  المنصات الإعلانية الأربع (9.5h)
                </span>
                <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                  <span
                    className="h-2.5 w-2.5 rounded-sm"
                    style={{ backgroundColor: '#0EA5E9' }}
                  />
                  التأسيس والتحليل والـ AI والتخرج
                </span>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-5 lg:grid-cols-10">
              {publishedModules.map((mod) => {
                const isPlatform = (
                  PLATFORM_MODULE_IDS as readonly number[]
                ).includes(mod.id);
                const heightPct = Math.max(
                  18,
                  Math.round((mod.durationMin / maxModuleDuration) * 100)
                );
                const barColor = isPlatform ? '#10B981' : '#0EA5E9';
                return (
                  <button
                    key={mod.id}
                    type="button"
                    onClick={() => jumpToModule(mod.id)}
                    className="group flex cursor-pointer flex-col justify-end rounded-xl border border-slate-200/80 bg-[#F8FAFC] p-2.5 text-right transition hover:border-slate-400 dark:border-slate-800 dark:bg-slate-900/70"
                  >
                    <div className="flex h-24 w-full items-end justify-center pb-2">
                      <div
                        className="w-full rounded-t-md transition-all duration-300 group-hover:brightness-110"
                        style={{
                          height: `${heightPct}%`,
                          backgroundColor: barColor,
                        }}
                      />
                    </div>
                    <span
                      className="font-mono-num text-[11px] font-bold"
                      dir="ltr"
                      style={{ color: barColor }}
                    >
                      {mod.durationMin}m
                    </span>
                    <span className="mt-0.5 line-clamp-1 text-[11px] font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                      {mod.code} · {mod.titleAr}
                    </span>
                    <span className="font-mono-num text-[10px] text-slate-500" dir="ltr">
                      {mod.lessons.filter((l) => l.isPublished).length} lessons
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Target Content Mix + 8-min Episode Blueprint */}
          <div className="mt-8 grid grid-cols-1 gap-4 border-t border-slate-200/80 pt-6 lg:grid-cols-2 dark:border-slate-800">
            <div className="rounded-2xl border border-slate-200/80 bg-[#F8FAFC] p-4 dark:border-slate-800 dark:bg-slate-900/70">
              <div className="flex items-center justify-between text-xs font-bold">
                <span>توزيع المحتوى المستهدف</span>
                <span className="font-mono-num" dir="ltr" style={{ color: '#10B981' }}>
                  {diploma.overview.targetMix.practicalPct}% /{' '}
                  {diploma.overview.targetMix.fundamentalsPct}% /{' '}
                  {diploma.overview.targetMix.casesAndEvalPct}%
                </span>
              </div>
              <div className="mt-2.5 flex h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                <div
                  style={{
                    width: `${diploma.overview.targetMix.practicalPct}%`,
                    backgroundColor: '#10B981',
                  }}
                />
                <div
                  style={{
                    width: `${diploma.overview.targetMix.fundamentalsPct}%`,
                    backgroundColor: '#0EA5E9',
                  }}
                />
                <div
                  style={{
                    width: `${diploma.overview.targetMix.casesAndEvalPct}%`,
                    backgroundColor: '#0F172A',
                  }}
                />
              </div>
              <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">
                {diploma.overview.targetMix.summaryAr}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200/80 bg-[#F8FAFC] p-4 dark:border-slate-800 dark:bg-slate-900/70">
              <p className="text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                هيكل الحلقة الواحدة (قالب 8 دقائق مكثّف)
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {diploma.overview.episodeFormat}
              </p>
              <p className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                {diploma.overview.lessonDurationRule}
              </p>
            </div>
          </div>
        </div>

        {/* ── BAND 2: ONE HERO, THREE BUSINESS CASES + QESH DARK BAND ─────── */}
        <div
          className="mt-10 rounded-3xl border border-slate-800 p-6 text-[#F8FAFC] shadow-lg sm:p-10"
          style={{ backgroundColor: '#0F172A' }}
        >
          <div className="flex flex-col justify-between gap-4 border-b border-slate-800 pb-6 lg:flex-row lg:items-end">
            <div className="max-w-3xl">
              <p
                className="font-mono-num text-xs font-bold uppercase tracking-[0.22em]"
                dir="ltr"
                style={{ color: '#10B981' }}
              >
                ONE HERO. THREE BUSINESS CASES.
              </p>
              <h3 className="mt-2 text-2xl font-extrabold sm:text-3xl">
                قصة عملية واحدة… وثلاث حالات بيزنس حقيقية
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-300 sm:text-base">
                {diploma.heroStoryAr}
              </p>
            </div>
          </div>

          {/* 3 Business Cases */}
          <div className="mt-7 grid grid-cols-1 gap-4 md:grid-cols-3">
            {diploma.businessCases.map((bc, idx) => (
              <article
                key={bc.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-[#162238] p-5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="font-mono-num text-[11px] font-bold uppercase tracking-wider"
                      dir="ltr"
                      style={{ color: idx === 0 ? '#10B981' : '#0EA5E9' }}
                    >
                      {bc.label}
                    </span>
                    <span
                      className="font-mono-num text-sm font-extrabold text-slate-400"
                      dir="ltr"
                    >
                      {bc.code}
                    </span>
                  </div>
                  <h4 className="mt-3 text-lg font-bold text-[#F8FAFC]">
                    {bc.titleAr}
                  </h4>
                  <p className="mt-2 text-sm leading-relaxed text-slate-300">
                    {bc.descriptionAr}
                  </p>
                </div>
              </article>
            ))}
          </div>

          {/* QESH Method Grid */}
          <div className="mt-8 border-t border-slate-800 pt-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-bold text-[#F8FAFC]">
                منهجية القيشاوي في اتخاذ القرار (QESH Method)
              </p>
              <span
                className="font-mono-num text-xs tracking-[0.2em]"
                dir="ltr"
                style={{ color: '#0EA5E9' }}
              >
                QUESTION · EVALUATE · STRATEGIZE · HONE
              </span>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3.5 lg:grid-cols-4">
              {diploma.qeshSteps.map((step, idx) => (
                <div
                  key={step.letter}
                  className="rounded-2xl border border-slate-800 bg-[#131E33] p-4"
                >
                  <div className="flex items-center justify-between">
                    <span
                      className="font-mono-num text-2xl font-extrabold"
                      dir="ltr"
                      style={{ color: idx % 2 === 0 ? '#10B981' : '#0EA5E9' }}
                    >
                      {step.letter}
                    </span>
                    <span
                      className="font-mono-num text-xs font-semibold text-slate-400"
                      dir="ltr"
                    >
                      {step.titleEn}
                    </span>
                  </div>
                  <p className="mt-2.5 text-base font-bold text-[#F8FAFC]">
                    {step.titleAr}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── BAND 3: INTERACTIVE CURRICULUM EXPLORER (#curriculum) ────────── */}
        <div id="curriculum" className="mt-12 scroll-mt-24">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p
                className="font-mono-num text-xs font-bold uppercase tracking-[0.2em]"
                dir="ltr"
                style={{ color: '#0EA5E9' }}
              >
                INTERACTIVE CURRICULUM EXPLORER
              </p>
              <h3 className="mt-1.5 text-2xl font-extrabold text-[#0F172A] sm:text-3xl dark:text-[#F8FAFC]">
                المنهج الكامل للدبلومة ({stats.publishedModules} أجزاء ·{' '}
                <span className="font-mono-num" dir="ltr">
                  {stats.publishedLessons}
                </span>{' '}
                درس)
              </h3>
            </div>

            {/* Platforms Only Toggle */}
            <button
              type="button"
              data-testid="curriculum-platforms-toggle"
              onClick={() => {
                setPlatformsOnly((prev) => !prev);
                setSelectedModuleId('all');
              }}
              className={`inline-flex cursor-pointer items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-bold transition ${
                platformsOnly
                  ? 'border-emerald-500 text-white'
                  : 'border-slate-300 bg-white text-[#0F172A] hover:border-slate-400 dark:border-slate-700 dark:bg-slate-900 dark:text-[#F8FAFC]'
              }`}
              style={platformsOnly ? { backgroundColor: '#10B981' } : undefined}
            >
              <Filter className="h-3.5 w-3.5" />
              <span>عرض المنصات فقط (Meta / TikTok / Google / Snapchat)</span>
            </button>
          </div>

          {/* Search & Module Filter Bar */}
          <div className="mt-5 flex flex-col gap-3 rounded-2xl border border-slate-200/90 bg-white/95 p-4 shadow-sm dark:border-slate-800 dark:bg-[#111C31]/92">
            <div className="relative">
              <Search className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                data-testid="curriculum-search-input"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ابحث برقم الدرس (مثل #023)، بالعربي أو الإنجليزي (مثل Conversions API أو TikTok أو ROAS)..."
                className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] py-2.5 pl-10 pr-10 text-sm text-[#0F172A] outline-none transition focus:border-[#10B981] dark:border-slate-700 dark:bg-slate-900 dark:text-[#F8FAFC]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="مسح البحث"
                  className="absolute left-3 top-1/2 -translate-y-1/2 cursor-pointer text-slate-400 hover:text-slate-600"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setSelectedModuleId('all');
                  setPlatformsOnly(false);
                }}
                className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  selectedModuleId === 'all' && !platformsOnly
                    ? 'bg-[#0F172A] text-white dark:bg-[#10B981] dark:text-[#0F172A]'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                كل الأجزاء ({publishedModules.length})
              </button>
              {publishedModules.map((mod) => {
                const isSelected = selectedModuleId === mod.id && !platformsOnly;
                return (
                  <button
                    key={mod.id}
                    type="button"
                    onClick={() => {
                      setPlatformsOnly(false);
                      setSelectedModuleId(mod.id);
                      setExpandedModuleIds((prev) =>
                        prev.includes(mod.id) ? prev : [...prev, mod.id]
                      );
                    }}
                    className={`cursor-pointer rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                      isSelected
                        ? 'text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                    style={isSelected ? { backgroundColor: '#10B981' } : undefined}
                  >
                    <span className="font-mono-num ml-1" dir="ltr">
                      {mod.code}
                    </span>
                    {mod.titleAr}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Sticky Sidebar + Expandable Module Accordions */}
          <div className="mt-6 grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
            {/* Desktop Sticky Module Sidebar */}
            <aside className="hidden lg:sticky lg:top-24 lg:col-span-4 lg:block">
              <div className="rounded-2xl border border-slate-200/90 bg-white/95 p-4 shadow-sm dark:border-slate-800 dark:bg-[#111C31]/92">
                <p className="mb-3 text-xs font-bold text-slate-500 dark:text-slate-400">
                  فهرس الأجزاء التعليمية
                </p>
                <nav className="space-y-1">
                  {publishedModules.map((mod) => {
                    const isPlatform = (
                      PLATFORM_MODULE_IDS as readonly number[]
                    ).includes(mod.id);
                    const active = selectedModuleId === mod.id;
                    return (
                      <button
                        key={mod.id}
                        type="button"
                        onClick={() => {
                          setPlatformsOnly(false);
                          setSelectedModuleId(active ? 'all' : mod.id);
                          setExpandedModuleIds((prev) =>
                            prev.includes(mod.id) ? prev : [...prev, mod.id]
                          );
                        }}
                        className={`flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2.5 text-right text-xs transition ${
                          active
                            ? 'bg-[#0F172A] text-white dark:bg-slate-800'
                            : 'text-[#0F172A] hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800/60'
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span
                            className="font-mono-num shrink-0 font-bold"
                            dir="ltr"
                            style={{ color: isPlatform ? '#10B981' : '#0EA5E9' }}
                          >
                            {mod.code}
                          </span>
                          <span className="truncate font-bold">{mod.titleAr}</span>
                        </div>
                        <span
                          className="font-mono-num shrink-0 text-[11px] opacity-75"
                          dir="ltr"
                        >
                          {mod.durationMin}m
                        </span>
                      </button>
                    );
                  })}
                </nav>
              </div>
            </aside>

            {/* Module Accordions List */}
            <div className="space-y-4 lg:col-span-8">
              {filteredModules.length === 0 ? (
                <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-[#111C31]">
                  <BookOpen className="mx-auto h-8 w-8 text-slate-400" />
                  <p className="mt-3 text-base font-bold">
                    لا توجد دروس مطابقة لبحثك «{searchQuery}»
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedModuleId('all');
                      setPlatformsOnly(false);
                    }}
                    className="mt-4 cursor-pointer rounded-full px-5 py-2 text-xs font-bold text-white"
                    style={{ backgroundColor: '#10B981' }}
                  >
                    عرض المنهج بالكامل
                  </button>
                </div>
              ) : (
                filteredModules.map((mod) => {
                  const isSearching = Boolean(searchQuery.trim());
                  const isOpen =
                    isSearching ||
                    platformsOnly ||
                    selectedModuleId !== 'all' ||
                    expandedModuleIds.includes(mod.id);
                  const isPlatform = (
                    PLATFORM_MODULE_IDS as readonly number[]
                  ).includes(mod.id);
                  const part1Lessons = mod.lessons.filter((l) => l.part === 1);
                  const part2Lessons = mod.lessons.filter((l) => l.part === 2);
                  const hasParts =
                    part1Lessons.length > 0 || part2Lessons.length > 0;

                  return (
                    <article
                      key={mod.id}
                      data-testid={`diploma-module-${mod.code}`}
                      className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white/95 shadow-sm dark:border-slate-800 dark:bg-[#111C31]/92"
                    >
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => toggleModuleExpand(mod.id)}
                        className="flex w-full cursor-pointer items-center justify-between gap-4 p-5 text-right transition hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                      >
                        <div className="flex min-w-0 items-start gap-3.5">
                          <span
                            className="font-mono-num flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-sm font-extrabold text-white"
                            dir="ltr"
                            style={{
                              backgroundColor: isPlatform ? '#10B981' : '#0F172A',
                            }}
                          >
                            {mod.code}
                          </span>
                          <div className="min-w-0">
                            <p
                              className="font-mono-num text-[11px] font-semibold"
                              dir="ltr"
                              style={{ color: isPlatform ? '#10B981' : '#0EA5E9' }}
                            >
                              {mod.titleEn}
                            </p>
                            <h4 className="mt-0.5 text-lg font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                              {mod.titleAr}
                            </h4>
                            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                              <span className="font-mono-num font-bold" dir="ltr">
                                {mod.lessons.length}
                              </span>{' '}
                              درس ·{' '}
                              <span className="font-mono-num font-bold" dir="ltr">
                                {mod.durationMin} min
                              </span>
                            </p>
                          </div>
                        </div>

                        <ChevronDown
                          className={`h-5 w-5 shrink-0 text-slate-400 transition-transform duration-200 ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </button>

                      {isOpen && (
                        <div className="border-t border-slate-200/80 dark:border-slate-800">
                          {/* Story Progression & Deliverable Strip */}
                          <div className="grid grid-cols-1 gap-3 bg-[#F8FAFC] p-4 sm:grid-cols-2 dark:bg-slate-900/60">
                            <div className="rounded-xl border border-slate-200/70 bg-white p-3.5 dark:border-slate-800 dark:bg-[#111C31]">
                              <p
                                className="text-[11px] font-bold"
                                style={{ color: '#0EA5E9' }}
                              >
                                تطور القصة العملية
                              </p>
                              <p className="mt-1 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                                {mod.storyProgressionAr}
                              </p>
                            </div>
                            <div className="rounded-xl border border-slate-200/70 bg-white p-3.5 dark:border-slate-800 dark:bg-[#111C31]">
                              <p
                                className="text-[11px] font-bold"
                                style={{ color: '#10B981' }}
                              >
                                المخرج العملي للجزء (Deliverable)
                              </p>
                              <p className="mt-1 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                                {mod.deliverableAr}
                              </p>
                            </div>
                            {mod.productionNoteAr && (
                              <div className="rounded-xl border border-slate-200/70 bg-white px-3.5 py-2.5 text-xs text-slate-600 sm:col-span-2 dark:border-slate-800 dark:bg-[#111C31] dark:text-slate-300">
                                <strong className="text-[#0F172A] dark:text-[#F8FAFC]">
                                  ملاحظة تطبيقية:
                                </strong>{' '}
                                {mod.productionNoteAr}
                              </div>
                            )}
                          </div>

                          {/* Lessons List (with Part 1 / Part 2 grouping on Module 04) */}
                          {hasParts ? (
                            <div>
                              {part1Lessons.length > 0 && (
                                <div>
                                  <div className="border-y border-slate-200/80 bg-slate-100/80 px-4 py-3 dark:border-slate-800 dark:bg-slate-900/90">
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                      <span className="text-xs font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                                        Part 1 — التأسيس والإعداد والإطلاق الأولي (14 درس · 120 min)
                                      </span>
                                      <span
                                        className="font-mono-num text-[11px] font-bold"
                                        dir="ltr"
                                        style={{ color: '#10B981' }}
                                      >
                                        #026 — #039
                                      </span>
                                    </div>
                                    {mod.part1DeliverableAr && (
                                      <p className="mt-1 text-[11px] text-slate-600 dark:text-slate-300">
                                        مخرج Part 1: {mod.part1DeliverableAr}
                                      </p>
                                    )}
                                  </div>
                                  <div>
                                    {part1Lessons.map((lesson) =>
                                      renderLessonRow(lesson, mod)
                                    )}
                                  </div>
                                </div>
                              )}

                              {part2Lessons.length > 0 && (
                                <div>
                                  <div className="border-y border-slate-200/80 bg-slate-100/80 px-4 py-3 dark:border-slate-800 dark:bg-slate-900/90">
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                      <span className="text-xs font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                                        Part 2 — بناء الحملات العملية والتحسين المتقدم (14 درس · 120 min)
                                      </span>
                                      <span
                                        className="font-mono-num text-[11px] font-bold"
                                        dir="ltr"
                                        style={{ color: '#0EA5E9' }}
                                      >
                                        #040 — #053
                                      </span>
                                    </div>
                                    {mod.part2DeliverableAr && (
                                      <p className="mt-1 text-[11px] text-slate-600 dark:text-slate-300">
                                        مخرج Part 2: {mod.part2DeliverableAr}
                                      </p>
                                    )}
                                  </div>
                                  <div>
                                    {part2Lessons.map((lesson) =>
                                      renderLessonRow(lesson, mod)
                                    )}
                                  </div>
                                </div>
                              )}
                            </div>
                          ) : (
                            <div>
                              {mod.lessons.map((lesson) =>
                                renderLessonRow(lesson, mod)
                              )}
                            </div>
                          )}
                        </div>
                      )}
                    </article>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* ── BAND 4: GRADUATION EVALUATION RUBRIC BAR ─────────────────────── */}
        <div
          data-testid="graduation-rubric-bar"
          className="mt-12 rounded-3xl border border-slate-200/90 bg-white/95 p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-[#111C31]/92"
        >
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p
                className="font-mono-num text-xs font-bold uppercase tracking-[0.2em]"
                dir="ltr"
                style={{ color: '#10B981' }}
              >
                GRADUATION EVALUATION RUBRIC · 100%
              </p>
              <h3 className="mt-1.5 text-xl font-extrabold text-[#0F172A] sm:text-2xl dark:text-[#F8FAFC]">
                معايير تقييم مشروع التخرج والشهادة الموثّقة
              </h3>
            </div>
            <button
              type="button"
              onClick={() => onOpenCheckout('advanced-cohort')}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#0F172A] px-5 py-2.5 text-xs font-bold text-white transition hover:brightness-110 dark:bg-[#10B981] dark:text-[#0F172A]"
            >
              <Award className="h-4 w-4" />
              <span>ابدأ رحلة التخرج الآن</span>
            </button>
          </div>

          <div className="mt-6 flex h-4 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
            {diploma.graduationCriteria.map((criterion, idx) => (
              <div
                key={criterion.id}
                title={`${criterion.labelAr}: ${criterion.weightPercent}%`}
                style={{
                  width: `${criterion.weightPercent}%`,
                  backgroundColor: rubricColors[idx % rubricColors.length],
                }}
              />
            ))}
          </div>

          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {diploma.graduationCriteria.map((criterion, idx) => (
              <div
                key={criterion.id}
                className="flex items-start justify-between gap-2 rounded-xl border border-slate-200/80 bg-[#F8FAFC] p-3.5 dark:border-slate-800 dark:bg-slate-900/70"
              >
                <div className="flex items-start gap-2">
                  <span
                    className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{
                      backgroundColor: rubricColors[idx % rubricColors.length],
                    }}
                  />
                  <span className="text-xs font-semibold leading-snug text-[#0F172A] dark:text-slate-200">
                    {criterion.labelAr}
                  </span>
                </div>
                <span
                  className="font-mono-num shrink-0 text-sm font-extrabold"
                  dir="ltr"
                  style={{
                    color: idx % 2 === 0 ? '#10B981' : '#0EA5E9',
                  }}
                >
                  {criterion.weightPercent}%
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* ── BAND 5: INTERACTIVE 12-MONTH ROI FORECAST CHART (RECHARTS) ─── */}
        <CourseRoiForecastChart
          initialCurrency={currency}
          onOpenCheckout={onOpenCheckout}
        />
      </div>

      {/* ── FREE LESSON PREVIEW MODAL ──────────────────────────────────────── */}
      {previewLesson && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="lesson-preview-title"
          data-testid="lesson-preview-modal"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"
          onClick={() => setPreviewLesson(null)}
        >
          <div
            className="w-full max-w-2xl overflow-hidden rounded-3xl border border-slate-700 bg-[#0F172A] text-[#F8FAFC] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-slate-800 p-5">
              <div>
                <p
                  className="font-mono-num text-xs font-bold"
                  dir="ltr"
                  style={{ color: '#10B981' }}
                >
                  FREE PREVIEW · MODULE {previewLesson.module.code} · LESSON #
                  {previewLesson.lesson.id}
                </p>
                <h3
                  id="lesson-preview-title"
                  className="mt-1 text-xl font-extrabold"
                >
                  {previewLesson.lesson.titleAr}
                </h3>
                <p className="font-mono-num mt-0.5 text-xs text-slate-400" dir="ltr">
                  {previewLesson.lesson.titleEn} · {previewLesson.lesson.durationMin}{' '}
                  min
                </p>
              </div>
              <button
                type="button"
                aria-label="إغلاق المعاينة"
                onClick={() => setPreviewLesson(null)}
                className="cursor-pointer rounded-full border border-slate-700 p-2 text-slate-300 transition hover:bg-slate-800 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-5">
              {previewEmbed.type === 'iframe' ? (
                <div className="aspect-video overflow-hidden rounded-2xl border border-slate-800 bg-black">
                  <iframe
                    src={previewEmbed.src}
                    title={previewLesson.lesson.titleAr}
                    className="h-full w-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              ) : previewEmbed.type === 'video' ? (
                <video
                  src={previewEmbed.src}
                  controls
                  className="aspect-video w-full rounded-2xl border border-slate-800 bg-black"
                />
              ) : (
                <div className="rounded-2xl border border-slate-800 bg-[#162238] p-6">
                  <div className="flex items-center gap-2 text-xs font-bold" style={{ color: '#0EA5E9' }}>
                    <Sparkles className="h-4 w-4" />
                    <span>مخطط الحلقة العملية ({previewLesson.lesson.durationMin} دقائق)</span>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-slate-200">
                    {previewLesson.module.storyProgressionAr}
                  </p>
                  <div className="mt-4 grid grid-cols-2 gap-2.5 text-xs sm:grid-cols-5">
                    {[
                      { t: '30ث', label: 'Hook تشخيصي' },
                      { t: '1د', label: 'تطور القصة' },
                      { t: '2د', label: 'الشرح المركز' },
                      { t: '4د', label: 'التطبيق العملي' },
                      { t: '30ث', label: 'خلاصة وتمهيد' },
                    ].map((seg) => (
                      <div
                        key={seg.label}
                        className="rounded-xl border border-slate-700/80 bg-[#0F172A] p-2.5 text-center"
                      >
                        <span
                          className="font-mono-num block text-xs font-bold"
                          dir="ltr"
                          style={{ color: '#10B981' }}
                        >
                          {seg.t}
                        </span>
                        <span className="mt-1 block text-[11px] text-slate-300">
                          {seg.label}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-4 flex items-center gap-2 text-xs text-slate-300">
                    <CheckCircle2 className="h-4 w-4 shrink-0" style={{ color: '#10B981' }} />
                    <span>مخرج الجزء: {previewLesson.module.deliverableAr}</span>
                  </div>
                </div>
              )}

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs text-slate-400">
                  افتح جميع الـ {stats.publishedLessons} درس والأدوات والمهام المقيّمة عند التسجيل
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setPreviewLesson(null);
                    onOpenCheckout('advanced-cohort');
                  }}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold text-[#0F172A] transition hover:brightness-110"
                  style={{ backgroundColor: '#10B981' }}
                >
                  <span>سجّل في دبلومة المسوق الذكي</span>
                  <ArrowLeft className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
