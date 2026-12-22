import React, { useState } from 'react';
import {
  Play,
  FileSpreadsheet,
  CheckCircle2,
  ChevronDown,
  ArrowLeft,
  Award,
  Layers,
  Download,
} from 'lucide-react';
import {
  ProgramCategory,
  ProgramItem,
  filterPrograms,
} from '../lib/data';
import { useSiteContent } from '../context/SiteContentContext';
import { BlurFadeIn } from './MotionPrimitives';
import { RegionalTrustBadges } from './RegionalTrustBadges';
import { trackEvent } from '../lib/tracking';

interface UspAndProgramsProps {
  activeCategory: ProgramCategory;
  recommendedProgramId: string;
  onCategoryChange: (cat: ProgramCategory) => void;
  onProgramAction: (program: ProgramItem) => void;
  onLaunchTool: (tab: 'calculator' | 'grader') => void;
}

const CATEGORY_TABS: Array<{ id: ProgramCategory; label: string }> = [
  { id: 'all', label: 'الكل' },
  { id: 'growth', label: 'التسويق الرقمي ونمو المبيعات' },
  { id: 'pmo', label: 'استشارات الشركات PMO' },
  { id: 'branding', label: 'القيادة وبناء البراند' },
  { id: 'mentorship', label: 'التوجيه الفردي' },
];

const PROPRIETARY_TOOLS = [
  { name: 'حاسبة CAC & ROAS ونقطة التعادل', format: 'Google Sheets · Excel' },
  { name: 'قالب Media Plan متعدد القنوات', format: 'Meta · Google · TikTok' },
  { name: 'قالب ميزانية وحوكمة PMO', format: 'PMI Hybrid Template' },
  { name: 'نموذج خطة تسويق ومؤشرات KPIs', format: 'Notion · Sheets' },
];

export function UspAndPrograms({
  activeCategory,
  recommendedProgramId,
  onCategoryChange,
  onProgramAction,
  onLaunchTool,
}: UspAndProgramsProps) {
  const { content } = useSiteContent();
  const programs = content.courses.programs;
  const [expandedModuleKey, setExpandedModuleKey] = useState<string>('growth-masterclass-M01');

  const visiblePrograms = filterPrograms(programs, activeCategory);

  const toggleModule = (key: string) => {
    setExpandedModuleKey((prev) => (prev === key ? '' : key));
  };

  return (
    <>
      {/* F. CORE USP BENTO — 3-COLUMN UI MOCKUP SHOWCASE */}
      <section
        id="usp"
        className="border-y border-slate-200/80 bg-white py-20 lg:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <BlurFadeIn>
            <div className="max-w-3xl">
              <p className="text-xs font-semibold text-[#059669]">
                الميزة التنافسية الجوهرية لمختبر القيشاوي
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl lg:text-4xl">
                ماذا يوجد داخل مختبر القيشاوي؟
              </h2>
              <p className="mt-3 text-base leading-relaxed text-[#475569]">
                ثلاث ركائز متكاملة تحوّل المعرفة إلى قدرة تنفيذية فورية: شرح عملي على
                حسابات حقيقية، أدوات عمل جاهزة، ومهام مقيّمة بشهادة موثقة.
              </p>
            </div>
          </BlurFadeIn>

          <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-3">
            {/* Column 1: Advanced Course (Live Ad Accounts & Attribution Mini Player UI) */}
            <BlurFadeIn delay={0.05}>
              <div className="flex h-full flex-col justify-between rounded-[24px] border border-slate-200 bg-[#F8FAFC] p-6">
                <div>
                  <span className="text-xs font-semibold text-[#0284C7]">
                    01 · الكورس المتقدم
                  </span>
                  <h3 className="mt-2 text-xl font-bold text-[#0F172A]">
                    حسابات إعلانية حقيقية وتتبع Attribution
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                    تطبيق مباشر على لوحات Meta و Google و TikTok و Snapchat لتشخيص
                    الحملات وتوسيع الميزانيات بثقة.
                  </p>
                </div>

                {/* Realistic Mini Video Player & Ad Metrics UI Mockup */}
                <div className="mt-6 rounded-2xl border border-slate-200 bg-[#0F172A] p-4 text-white">
                  <div className="flex items-center justify-between text-[11px] text-slate-300">
                    <span>الدرس 08 · تشخيص Attribution</span>
                    <span dir="ltr" className="font-mono-num text-emerald-400">
                      14:22 / 24:10
                    </span>
                  </div>

                  {/* Mini Campaign Telemetry Table */}
                  <div className="mt-3 rounded-xl bg-slate-900/90 p-3 border border-slate-800">
                    <div className="flex items-center justify-between text-[11px] text-slate-400 pb-2 border-b border-slate-800">
                      <span>القناة الإعلانية</span>
                      <span dir="ltr" className="font-mono-num">
                        ROAS · CPA
                      </span>
                    </div>
                    <div className="mt-2 space-y-2 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-slate-100">Meta · Scaling</span>
                        <span dir="ltr" className="font-mono-num text-emerald-400">
                          4.6x · $6.40
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-slate-100">Google · Search</span>
                        <span dir="ltr" className="font-mono-num text-sky-400">
                          5.1x · $5.80
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-slate-100">TikTok · Creative B</span>
                        <span dir="ltr" className="font-mono-num text-emerald-400">
                          3.9x · $7.10
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Progress Scrubber */}
                  <div className="mt-3.5 flex items-center gap-3">
                    <span
                      aria-hidden="true"
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#10B981] text-[#0F172A]"
                    >
                      <Play className="h-3.5 w-3.5 fill-current" />
                    </span>
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-700">
                      <div className="h-full w-3/5 rounded-full bg-[#10B981]" />
                    </div>
                  </div>
                </div>
              </div>
            </BlurFadeIn>

            {/* Column 2: Proprietary Tools (Spreadsheet / Notion Preview) */}
            <BlurFadeIn delay={0.12}>
              <div className="flex h-full flex-col justify-between rounded-[24px] border border-slate-200 bg-[#F8FAFC] p-6">
                <div>
                  <span className="text-xs font-semibold text-[#0284C7]">
                    02 · الأدوات والأنظمة الجاهزة
                  </span>
                  <h3 className="mt-2 text-xl font-bold text-[#0F172A]">
                    قوالب عمل حصرية قابلة للتحميل
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                    لا تبدأ من صفحة بيضاء — احصل على نفس الشيتات والقوالب المستخدمة مع
                    شركات القاهرة والرياض ودبي.
                  </p>
                </div>

                {/* Realistic Notion/Sheets Asset Drawer UI */}
                <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-4">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F172A]">
                      <FileSpreadsheet className="h-4 w-4 text-[#059669]" aria-hidden="true" />
                      <span>مكتبة الأدوات التنفيذية</span>
                    </span>
                    <span dir="ltr" className="font-mono-num text-[11px] text-[#475569]">
                      4 Core Files
                    </span>
                  </div>

                  <ul className="mt-3 space-y-2.5">
                    {PROPRIETARY_TOOLS.map((tool) => (
                      <li
                        key={tool.name}
                        className="flex items-center justify-between gap-2 rounded-xl bg-slate-50 px-3 py-2 text-xs"
                      >
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-[#0F172A]">{tool.name}</p>
                          <p dir="ltr" className="font-mono-num text-[10px] text-[#475569] text-right">
                            {tool.format}
                          </p>
                        </div>
                        <Download className="h-3.5 w-3.5 shrink-0 text-[#0284C7]" aria-hidden="true" />
                      </li>
                    ))}
                  </ul>

                  <button
                    type="button"
                    onClick={() => onLaunchTool('calculator')}
                    className="mt-3.5 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#0F172A] px-3.5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-slate-800 cursor-pointer"
                  >
                    <span>جرّب حاسبة ROAS / CAC المباشرة</span>
                    <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </BlurFadeIn>

            {/* Column 3: Graded Assignments Rubric Card */}
            <BlurFadeIn delay={0.19}>
              <div className="flex h-full flex-col justify-between rounded-[24px] border border-slate-200 bg-[#F8FAFC] p-6">
                <div>
                  <span className="text-xs font-semibold text-[#0284C7]">
                    03 · المهام العملية المقيّمة
                  </span>
                  <h3 className="mt-2 text-xl font-bold text-[#0F172A]">
                    تقييم Rubric حقيقي وشهادة موثقة
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                    تُقيّم مهامك العملية وفق معايير احترافية واضحة لتخرج ببورتفوليو
                    موثق يثبت قدرتك أمام أي عميل أو شركة.
                  </p>
                </div>

                {/* Realistic Graded Assignment Rubric UI */}
                <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-4">
                  <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-3">
                    <div>
                      <p className="text-[11px] font-medium text-[#0284C7]">
                        نموذج تقييم المهمة العملية
                      </p>
                      <p className="mt-0.5 text-xs font-bold text-[#0F172A]">
                        تحليل تكلفة إعلان Meta (CPM vs. CPA)
                      </p>
                    </div>
                    <span dir="ltr" className="font-mono-num text-sm font-bold text-[#059669]">
                      96/100
                    </span>
                  </div>

                  <div className="mt-3 space-y-2 text-xs">
                    <div className="flex items-center justify-between text-[#475569]">
                      <span>دقة قراءة Attribution Window</span>
                      <span dir="ltr" className="font-mono-num font-semibold text-[#0F172A]">
                        30/30
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[#475569]">
                      <span>تشخيص فجوة CPM مقابل CPA</span>
                      <span dir="ltr" className="font-mono-num font-semibold text-[#0F172A]">
                        34/35
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[#475569]">
                      <span>خطة القرار وتعديل الميزانية</span>
                      <span dir="ltr" className="font-mono-num font-semibold text-[#0F172A]">
                        32/35
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between rounded-xl bg-emerald-50 px-3 py-2 text-[11px] font-semibold text-[#059669] border border-emerald-200/70">
                    <span className="inline-flex items-center gap-1.5">
                      <Award className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>معتمد • شهادة Special Course موثقة</span>
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onLaunchTool('grader')}
                    className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs font-semibold text-[#0F172A] transition-colors hover:border-[#0F172A] hover:bg-[#0F172A] hover:text-white cursor-pointer"
                  >
                    <span>جرّب نموذج تقييم المهمة الآن</span>
                    <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </BlurFadeIn>
          </div>

          {/* Interactive Regional Trust Badges (Cairo · Riyadh · Dubai) */}
          <BlurFadeIn delay={0.14}>
            <RegionalTrustBadges />
          </BlurFadeIn>
        </div>
      </section>

      {/* G. PROGRAMS & STICKY-RIGHT CURRICULUM */}
      <section id="courses" className="bg-[#F8FAFC] py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Sticky Right Column (RTL right = first column) */}
            <div className="lg:col-span-4">
              <div className="lg:sticky lg:top-24">
                <p className="text-xs font-semibold text-[#0284C7]">
                  مسارات أكاديمية واستشارية معتمدة
                </p>
                <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
                  الكورسات والبرامج التطبيقية
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#475569]">
                  اختر التخصص الذي يخدم مرحلتك الحالية — من إتقان الميديا باينج ونمو
                  المبيعات، إلى تأسيس مكاتب PMO أو التوجيه الفردي 1:1.
                </p>

                {/* Category Filter Tabs */}
                <div
                  role="tablist"
                  aria-label="تصفية البرامج حسب المسار"
                  className="mt-6 flex flex-wrap gap-2 lg:flex-col"
                >
                  {CATEGORY_TABS.map((tab) => {
                    const isActive = activeCategory === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => {
                          onCategoryChange(tab.id);
                          trackEvent('ViewContent', { program_filter: tab.id });
                        }}
                        className={`flex items-center justify-between rounded-xl px-4 py-2.5 text-right text-sm font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10B981] ${
                          isActive
                            ? 'bg-[#0F172A] text-white'
                            : 'border border-slate-200 bg-white text-[#475569] hover:border-slate-300 hover:text-[#0F172A]'
                        }`}
                      >
                        <span>{tab.label}</span>
                        <span
                          dir="ltr"
                          className={`font-mono-num text-xs ${
                            isActive ? 'text-emerald-400' : 'text-slate-400'
                          }`}
                        >
                          {tab.id === 'all'
                            ? programs.length
                            : programs.filter((p) => p.category === tab.id).length}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Sticky Summary Note */}
                <div className="mt-6 hidden rounded-2xl border border-slate-200 bg-white p-5 lg:block">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#059669]">
                    <Layers className="h-4 w-4" aria-hidden="true" />
                    <span>منهجية التنفيذ المقيّم</span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-[#475569]">
                    اضغط على أي وحدة دراسية داخل البطاقات لمراجعة المحاور التفصيلية
                    والمهمة التطبيقية المطلوبة لكل أسبوع.
                  </p>
                </div>
              </div>
            </div>

            {/* Scrolling Left Column (Program Cards + Interactive Curriculum Accordions) */}
            <div className="space-y-6 lg:col-span-8">
              {visiblePrograms.map((program) => {
                const isRecommended = program.id === recommendedProgramId;
                return (
                  <article
                    key={program.id}
                    data-program-id={program.id}
                    className={`rounded-[24px] border bg-white p-6 sm:p-8 transition-colors ${
                      isRecommended
                        ? 'border-[#10B981] ring-1 ring-[#10B981]/30'
                        : 'border-slate-200'
                    }`}
                  >
                    {/* Quiet Metadata Line */}
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#475569]">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-[#0284C7]">
                          {program.categoryLabel}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{program.durationLabel}</span>
                      </div>
                      {isRecommended && (
                        <span className="font-semibold text-[#059669]">
                          مقترح لمسارك المختار
                        </span>
                      )}
                    </div>

                    <div className="mt-3 flex flex-col justify-between gap-2 sm:flex-row sm:items-baseline">
                      <h3 className="text-xl font-bold text-[#0F172A] sm:text-2xl">
                        {program.title}
                      </h3>
                      <span
                        dir="ltr"
                        className="font-mono-num text-xs font-medium text-[#475569]"
                      >
                        {program.englishTitle}
                      </span>
                    </div>

                    <p className="mt-2 text-xs font-medium text-[#059669]">
                      {program.formatLabel}
                    </p>

                    <p className="mt-3 text-sm leading-relaxed text-[#475569]">
                      {program.summary}
                    </p>

                    {/* Outcomes & Tools */}
                    <div className="mt-6 grid grid-cols-1 gap-5 border-t border-slate-100 pt-5 md:grid-cols-2">
                      <div>
                        <h4 className="text-xs font-semibold text-[#0F172A]">
                          أبرز المخرجات العملية
                        </h4>
                        <ul className="mt-2.5 space-y-2">
                          {program.outcomes.map((outcome) => (
                            <li
                              key={outcome}
                              className="flex items-start gap-2 text-xs leading-relaxed text-[#475569]"
                            >
                              <CheckCircle2
                                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#10B981]"
                                aria-hidden="true"
                              />
                              <span>{outcome}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <h4 className="text-xs font-semibold text-[#0F172A]">
                          الأدوات والقوالب المشمولة
                        </h4>
                        <ul className="mt-2.5 space-y-2">
                          {program.toolsIncluded.map((tool) => (
                            <li
                              key={tool}
                              className="flex items-start gap-2 text-xs leading-relaxed text-[#475569]"
                            >
                              <FileSpreadsheet
                                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0EA5E9]"
                                aria-hidden="true"
                              />
                              <span>{tool}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    {/* Interactive Curriculum Accordion */}
                    <div className="mt-6 border-t border-slate-100 pt-5">
                      <h4 className="text-xs font-semibold text-[#0F172A]">
                        المنهج التفصيلي والمهام التطبيقية
                      </h4>
                      <div className="mt-3 divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-[#F8FAFC]">
                        {program.curriculum.map((mod) => {
                          const key = `${program.id}-${mod.code}`;
                          const isOpen = expandedModuleKey === key;
                          return (
                            <div key={key}>
                              <button
                                type="button"
                                aria-expanded={isOpen}
                                onClick={() => toggleModule(key)}
                                className="flex w-full items-center justify-between gap-4 px-4 py-3.5 text-right transition-colors hover:bg-slate-100/70 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#10B981]"
                              >
                                <div className="flex items-center gap-3 min-w-0">
                                  <span
                                    dir="ltr"
                                    className="font-mono-num shrink-0 text-xs font-semibold text-[#0284C7]"
                                  >
                                    {mod.code}
                                  </span>
                                  <span className="text-sm font-semibold text-[#0F172A]">
                                    {mod.title}
                                  </span>
                                </div>
                                <div className="flex shrink-0 items-center gap-2.5">
                                  <span className="hidden text-xs text-[#475569] sm:inline">
                                    {mod.duration}
                                  </span>
                                  <ChevronDown
                                    className={`h-4 w-4 text-[#475569] transition-transform duration-200 ${
                                      isOpen ? 'rotate-180' : ''
                                    }`}
                                    aria-hidden="true"
                                  />
                                </div>
                              </button>

                              {isOpen && (
                                <div className="border-t border-slate-200/80 bg-white px-4 py-4">
                                  <ul className="space-y-1.5 text-xs leading-relaxed text-[#475569]">
                                    {mod.topics.map((topic) => (
                                      <li key={topic} className="flex items-start gap-2">
                                        <span className="text-[#10B981]" aria-hidden="true">
                                          •
                                        </span>
                                        <span>{topic}</span>
                                      </li>
                                    ))}
                                  </ul>
                                  <p className="mt-3 rounded-xl bg-sky-50 px-3 py-2 text-xs font-medium text-sky-900">
                                    {mod.deliverable}
                                  </p>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Program Action Row */}
                    <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => onProgramAction(program)}
                        className="inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-[#10B981] px-5 py-2.5 text-sm font-semibold text-[#0F172A] transition-colors hover:bg-[#059669] hover:text-white cursor-pointer"
                      >
                        <span>{program.ctaLabel}</span>
                        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <span className="text-xs text-[#475569]">
                        دعم وتطبيق لأسواق القاهرة · الرياض · دبي
                      </span>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
