import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Check,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Layers,
  Sparkles,
  Wrench,
  X,
} from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';
import { useLanguage } from '../context/LanguageContext';
import { translateDiplomaSection } from '../lib/i18n';
import { COMPARISON_ROWS } from '../lib/data';
import { buildOutcomesJourneySteps, type JourneyNodeItem } from '../lib/lecurveCoursesLayout';
import type { CheckoutPlan, CurrencyCode } from '../lib/pricing';
import type { SiteTheme } from '../lib/themeMode';
import { CourseRoiForecastChart } from './CourseRoiForecastChart';
import { CoursesCertificateModal } from './CoursesCertificateModal';
import {
  InteractiveToolsWorkbench,
  type LabToolTab,
} from './InteractiveToolsWorkbench';
import { JourneyPathSection } from './JourneyPathSection';
import { CountUpKPI } from './MotionPrimitives';
import {
  CoursesHoverScrollStage,
  CoursesRiseUp,
} from './CoursesMotionPrimitives';
import { RegionalTrustBadges } from './RegionalTrustBadges';
import { StudentSuccessStoriesCarousel } from './StudentSuccessStoriesCarousel';
import { GraduateTestimonialsSection } from './GraduateTestimonialsSection';

export interface LeCurveMethodLabAndOutcomesProps {
  currency: CurrencyCode;
  siteTheme: SiteTheme;
  onCurrencyChange: (c: CurrencyCode) => void;
  activeToolTab: LabToolTab;
  onToolTabChange: (tab: LabToolTab) => void;
  onLaunchTool: (tab: LabToolTab) => void;
  onOpenCheckout: (planId: CheckoutPlan['id']) => void;
}

const LAB_TOOLS_LIST = [
  {
    nameAr: 'حاسبة CAC & ROAS ونقطة التعادل',
    nameEn: 'CAC, ROAS & Break-Even Calculator',
    format: 'Google Sheets · Excel',
  },
  {
    nameAr: 'قالب Media Plan متعدد القنوات',
    nameEn: 'Multi-Channel Media Plan Template',
    format: 'Meta · Google · TikTok',
  },
  {
    nameAr: 'قالب ميزانية وحوكمة PMO',
    nameEn: 'PMO Budget & Governance Sheet',
    format: 'PMI Hybrid Template',
  },
  {
    nameAr: 'نموذج خطة تسويق ومؤشرات KPIs',
    nameEn: 'Marketing Plan & KPIs Architecture',
    format: 'Notion · Sheets',
  },
];

const COMPARISON_ROWS_EN = [
  {
    criterion: 'Learning Format',
    traditional: 'Passive long-form videos with outdated slides and zero live feedback',
    qeshawy: 'Short 6–10m execution sprints on live ad accounts with direct walkthroughs',
  },
  {
    criterion: 'Tools & Templates',
    traditional: 'Theory-heavy slides leaving you to build calculators from scratch',
    qeshawy: 'Ready-to-use CAC, ROAS, Media Plan & PMO Google Sheets templates',
  },
  {
    criterion: 'Assessment & Proof',
    traditional: 'Auto-issued attendance certificate without verifying real skill',
    qeshawy: '4-Pillar Rubric-graded assignments & Capstone unlocking a QR certificate',
  },
  {
    criterion: 'Post-Course Readiness',
    traditional: 'Confused when scaling budgets or diagnosing Attribution drops',
    qeshawy: 'Repeatable QESH framework ready for Cairo, Riyadh & Dubai teams',
  },
];

/**
 * Sections (03), (04), (05) in LeCurve Editorial Cadence:
 * - Section (03) Soft #F1F5F9: QESH Scroll-Drawn S-Curve + Asymmetric Bento Grid for 3 Business Cases + Regional Trust Badges
 * - Section (04) Light #F8FAFC: Editorial Split Header (Rubric + Templates) + Full-Width Elevated White UI Mockup Frame + 2 Floating Mini Bento Chips
 * - Section (05) Dark #0F172A: Luminous #10B981 Outcomes S-Curve + Before/After Comparison Split + Graduate Proof
 */
export function LeCurveMethodLabAndOutcomes({
  currency,
  siteTheme,
  onCurrencyChange,
  activeToolTab,
  onToolTabChange,
  onLaunchTool,
  onOpenCheckout,
}: LeCurveMethodLabAndOutcomesProps) {
  const { content } = useSiteContent();
  const { lang, isEn } = useLanguage();
  const DirectionalArrow = isEn ? ArrowRight : ArrowLeft;
  const diploma = useMemo(
    () => translateDiplomaSection(content.diploma, lang),
    [content.diploma, lang]
  );
  const [certPreviewOpen, setCertPreviewOpen] = useState(false);

  const qeshJourneySteps: JourneyNodeItem[] = useMemo(
    () =>
      diploma.qeshSteps.map((step, idx) => ({
        code: `0${idx + 1}`,
        eyebrowEn: `${step.letter} · ${step.titleEn}`,
        titleAr: isEn ? step.titleEn : step.titleAr,
        descriptionAr: isEn
          ? idx === 0
            ? 'Diagnose the real market gap and customer intent before spending your first ad dollar.'
            : idx === 1
              ? 'Read the metrics tree, Attribution windows, and CPM vs. CPA unit economics cleanly.'
              : idx === 2
                ? 'Architect a multi-channel Media Plan tied directly to KPIs and break-even margin.'
                : 'Audit wasted spend, iterate winning creatives, and scale budgets safely.'
          : idx === 0
            ? 'تشخيص الفجوة التسويقية وسلوك السوق قبل صرف أول دولار إعلاني.'
            : idx === 1
              ? 'قراءة شجرة الأرقام، نوافذ Attribution، وتشخيص CPM مقابل CPA.'
              : idx === 2
                ? 'تصميم Media Plan وربط القمع التسويقي بمؤشرات KPIs ونقطة التعادل.'
                : 'مراجعة التكاليف، تحسين الزوايا الإبداعية، وتوسيع الميزانية بأمان.',
      })),
    [diploma.qeshSteps, isEn]
  );

  const outcomeJourneySteps = useMemo(() => {
    const raw = buildOutcomesJourneySteps();
    if (!isEn) return raw;
    const enTitles = [
      'Structured Foundations & Unit Economics',
      'Live Multi-Platform Campaign Launch',
      'Attribution Diagnostics & Scaling Rules',
      'Rubric-Graded Capstone & Verified Credential',
    ];
    const enDescs = [
      'Master STP, Break-Even ROAS, and KPI trees so every campaign starts with clean math.',
      'Configure Meta, TikTok, Google, and Snapchat accounts with server-side CAPI tracking.',
      'Kill wasted ad sets fast and double down on profitable creative angles using QESH.',
      'Graduate with a reviewed portfolio project and QR-verified Special Course certificate.',
    ];
    return raw.map((step, i) => ({
      ...step,
      titleAr: enTitles[i] ?? step.titleAr,
      descriptionAr: enDescs[i] ?? step.descriptionAr,
    }));
  }, [isEn]);

  const featuredCase = diploma.businessCases[0];
  const secondaryCases = diploma.businessCases.slice(1);
  const rubricColors = ['#10B981', '#0EA5E9', '#0F172A', '#64748B'];
  const comparisonRows = isEn ? COMPARISON_ROWS_EN : COMPARISON_ROWS;

  const jumpToCurriculum = () => {
    const el = document.getElementById('curriculum');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <>
      {/* ── SECTION (03): QESH METHOD JOURNEY & 3 BUSINESS CASES BENTO ──── */}
      <section
        id="qesh-method"
        data-testid="section-03-qesh-cases"
        className="lecurve-theme-scope scroll-mt-24 border-t border-slate-200/80 bg-[#F1F5F9] py-24 lg:py-32 dark:border-slate-800 dark:bg-[#0D1526]"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <JourneyPathSection
            steps={qeshJourneySteps}
            variant="soft"
            sectionCode="03"
            sectionEyebrowEn="THE QESH METHODOLOGY"
            titleAr={
              isEn
                ? 'The Qeshawy Execution Framework (QESH Method)'
                : 'منهجية القيشاوي في التنفيذ (QESH Method)'
            }
            subtitleAr={
              isEn
                ? 'A 4-stage engineering framework taking you from market diagnosis to scalable systems across 3 real-world diploma business cases.'
                : 'إطار هندسي من 4 مراحل ينقلك من السؤال والتشخيص إلى بناء النظام وتقليل التكلفة عبر 3 مشاريع حقيقية داخل الدبلومة.'
            }
            testId="qesh-scurve-journey"
          />

          {/* 3 Business Cases Asymmetric Bento Grid */}
          <CoursesRiseUp delay={0.05}>
            <CoursesHoverScrollStage parallaxRange={[14, -10]}>
              <div className="mt-16 grid grid-cols-1 gap-6 lg:grid-cols-12">
                {/* Featured Case (6 cols — Dark Liquid Glass Card) */}
                {featuredCase && (
                  <div
                    data-testid={`business-case-featured-${featuredCase.id}`}
                    className="qeshawy-liquid-glass-dark hero-card-lift flex flex-col justify-between rounded-3xl p-7 text-[#F8FAFC] shadow-[0_24px_56px_-24px_rgba(15,23,42,0.55)] sm:p-9 lg:col-span-6"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span
                          dir="ltr"
                          className="font-mono-num rounded-full border border-[#10B981]/35 bg-[#10B981]/15 px-3 py-1 text-[11px] font-bold text-[#10B981]"
                        >
                          {featuredCase.label} · {featuredCase.code}
                        </span>
                        <span
                          dir="ltr"
                          className="font-mono-num text-[11px] font-semibold text-[#0EA5E9]"
                        >
                          FEATURED CASE
                        </span>
                      </div>

                      <h3 className="mt-6 text-2xl font-extrabold text-[#F8FAFC] sm:text-3xl">
                        {featuredCase.titleAr}
                      </h3>
                      <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
                        {featuredCase.descriptionAr}
                      </p>
                    </div>

                    <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-slate-800 pt-5">
                      <button
                        type="button"
                        onClick={jumpToCurriculum}
                        className="inline-flex cursor-pointer items-center gap-2 text-xs font-bold text-[#10B981] hover:underline"
                      >
                        <span>
                          {isEn ? 'Explore this case in curriculum' : 'ابدأ التطبيق على الحالة'}
                        </span>
                        <DirectionalArrow className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
                        <CheckCircle2 className="h-3.5 w-3.5 text-[#10B981]" />
                        <span>
                          {isEn
                            ? 'Live execution on Meta · TikTok · Google · GA4'
                            : 'تطبيق مباشر على Meta · TikTok · Google · GA4'}
                        </span>
                      </span>
                    </div>
                  </div>
                )}

                {/* Secondary Cases (3 + 3 cols — Liquid Glass Hairline Cards) */}
                {secondaryCases.map((bc) => (
                  <div
                    key={bc.id}
                    data-testid={`business-case-card-${bc.id}`}
                    className="qeshawy-liquid-glass hero-card-lift flex flex-col justify-between rounded-3xl p-7 lg:col-span-3"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span
                          dir="ltr"
                          className="font-mono-num text-[11px] font-bold text-[#0EA5E9]"
                        >
                          {bc.label}
                        </span>
                        <span
                          dir="ltr"
                          className="font-mono-num inline-flex h-7 w-7 items-center justify-center rounded-full bg-slate-100 text-[11px] font-extrabold text-[#0F172A] dark:bg-slate-800 dark:text-[#F8FAFC]"
                        >
                          {bc.code}
                        </span>
                      </div>
                      <h3 className="mt-5 text-lg font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                        {bc.titleAr}
                      </h3>
                      <p className="mt-2.5 text-xs leading-relaxed text-[#475569] sm:text-sm dark:text-slate-300">
                        {bc.descriptionAr}
                      </p>
                    </div>

                    <div className="mt-6 border-t border-slate-200/70 pt-4 dark:border-slate-800">
                      <span className="text-[11px] font-semibold text-[#059669] dark:text-[#10B981]">
                        {bc.code === '02'
                          ? isEn
                            ? 'EdTech & Lead Qualification Case'
                            : 'حالة قطاع التعليم وتأهيل الليدز'
                          : isEn
                            ? 'B2B Pipeline & Sales Alignment Case'
                            : 'حالة قطاع B2B وتكامل المبيعات'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </CoursesHoverScrollStage>
          </CoursesRiseUp>

          {/* Regional Trust Badges & Credentials Strip */}
          <div className="mt-16">
            <RegionalTrustBadges />
          </div>
        </div>
      </section>

      {/* ── SECTION (04): GROWTH LAB EXPERIENCE, RUBRIC & TOOLS WORKBENCH ── */}
      <section
        id="usp"
        data-testid="section-04-growth-lab"
        className="lecurve-theme-scope scroll-mt-24 border-t border-slate-200/80 bg-[#F8FAFC] py-24 lg:py-32 dark:border-slate-800 dark:bg-[#090F1D]"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Top Editorial 2-Column Split: Title & Graduation Rubric vs Core Templates */}
          <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12">
            {/* Right Column: Lab Title + Graduation Rubric 25/30/30/15 + Actions */}
            <div className="space-y-8 lg:col-span-7">
              <div>
                <div className="flex items-center gap-3">
                  <span
                    dir="ltr"
                    className="font-mono-num text-xs font-bold tracking-[0.2em] text-[#10B981]"
                  >
                    (04)
                  </span>
                  <span
                    aria-hidden="true"
                    className="h-px w-8 bg-slate-300 dark:bg-slate-700"
                  />
                  <span
                    dir="ltr"
                    className="font-mono-num text-xs font-semibold uppercase tracking-[0.2em] text-[#0EA5E9]"
                  >
                    THE GROWTH LAB EXPERIENCE
                  </span>
                </div>

                <h2 className="mt-3 text-3xl font-extrabold leading-tight tracking-tight text-[#0F172A] sm:text-4xl dark:text-[#F8FAFC]">
                  {isEn
                    ? 'Execution Tools, Graduation Rubric & ROI Forecast'
                    : 'أدوات التنفيذ، معايير التخرج، وحاسبة العائد'}
                  <span className="text-[#10B981]">.</span>
                </h2>

                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#475569] sm:text-base dark:text-slate-300">
                  {isEn
                    ? 'Three integrated pillars turning theory into immediate execution: live ad accounts, plug-and-play spreadsheets, and strict Rubric-graded tasks before earning your verified credential.'
                    : 'ثلاث ركائز متكاملة تحوّل المعرفة إلى قدرة تنفيذية فورية: حسابات إعلانية حقيقية، قوالب عمل جاهزة، ومهام مقيّمة وفق معايير Rubric واضحة قبل منح الشهادة الموثقة.'}
                </p>
              </div>

              {/* Graduation Evaluation Rubric Breakdown (25% / 30% / 30% / 15%) */}
              <div
                data-testid="graduation-rubric-bar"
                className="border-y border-slate-200 py-6 dark:border-slate-800"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                    {isEn
                      ? 'Graduation & Certificate Evaluation Rubric'
                      : 'معايير تقييم التخرج والشهادة'}
                  </span>
                  <span
                    dir="ltr"
                    className="font-mono-num text-xs font-bold text-[#10B981]"
                  >
                    RUBRIC · 100%
                  </span>
                </div>

                <div className="mt-4 flex h-3 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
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

                <div className="mt-4 grid grid-cols-1 gap-x-8 sm:grid-cols-2">
                  {diploma.graduationCriteria.map((criterion, idx) => (
                    <div
                      key={criterion.id}
                      className="flex items-center justify-between gap-3 border-b border-slate-200/70 py-2.5 text-xs dark:border-slate-800"
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className="h-2.5 w-2.5 shrink-0 rounded-full"
                          style={{
                            backgroundColor:
                              rubricColors[idx % rubricColors.length],
                          }}
                        />
                        <span className="font-semibold text-[#0F172A] dark:text-slate-200">
                          {criterion.labelAr}
                        </span>
                      </div>
                      <span
                        dir="ltr"
                        className="font-mono-num font-extrabold text-[#0EA5E9]"
                      >
                        {criterion.weightPercent}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Quick Lab & Certificate Actions */}
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  data-testid="usp-certificate-preview-btn"
                  onClick={() => setCertPreviewOpen(true)}
                  className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full bg-[#10B981] px-5 text-xs font-bold text-[#041310] transition hover:brightness-105"
                >
                  <Award className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {isEn ? 'Preview Your Verified Certificate' : 'معاينة شهادتك المعتمدة'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => onLaunchTool('grader')}
                  className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full border border-slate-300 bg-white px-5 text-xs font-bold text-[#0F172A] transition hover:border-[#10B981] dark:border-slate-700 dark:bg-slate-900 dark:text-[#F8FAFC]"
                >
                  <Wrench className="h-3.5 w-3.5 text-[#0EA5E9]" />
                  <span>{isEn ? 'Try Assignment Grader' : 'جرّب تقييم المهمة'}</span>
                </button>
              </div>
            </div>

            {/* End Column: Proprietary Tools Asset List */}
            <CoursesRiseUp delay={0.08} className="lg:col-span-5">
              <div className="qeshawy-liquid-glass hero-card-lift rounded-3xl p-6 sm:p-7">
                <div className="flex items-center justify-between text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                  <span className="inline-flex items-center gap-1.5">
                    <FileSpreadsheet className="h-4 w-4 text-[#10B981]" />
                    <span>
                      {isEn
                        ? 'Included Templates & Operating Sheets'
                        : 'مكتبة القوالب والأدوات المشمولة'}
                    </span>
                  </span>
                  <span dir="ltr" className="font-mono-num text-[#0EA5E9]">
                    4 CORE TEMPLATES
                  </span>
                </div>
                <ul className="mt-4 divide-y divide-slate-200/80 border-t border-slate-200/80 dark:divide-slate-800 dark:border-slate-800">
                  {LAB_TOOLS_LIST.map((tool) => (
                    <li
                      key={tool.nameEn}
                      className="flex items-center justify-between gap-2 py-3.5 text-xs"
                    >
                      <div>
                        <p className="font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                          {isEn ? tool.nameEn : tool.nameAr}
                        </p>
                        <p
                          dir="ltr"
                          className="font-mono-num mt-0.5 text-[10.5px] text-slate-500 text-start"
                        >
                          {tool.format}
                        </p>
                      </div>
                      <Download className="h-4 w-4 shrink-0 text-[#0EA5E9]" />
                    </li>
                  ))}
                </ul>
              </div>
            </CoursesRiseUp>
          </div>

          {/* Full-Width Elevated Liquid Glass UI Mockup Frame + 2 Floating Mini Bento Chips */}
          <CoursesRiseUp delay={0.06}>
            <CoursesHoverScrollStage parallaxRange={[12, -10]}>
              <div className="relative mt-16">
                {/* Floating Mini Bento Chip #1 (Top Emerald Accent) */}
                <div
                  data-testid="lab-floating-chip-emerald"
                  className="mb-4 inline-flex items-center gap-2.5 rounded-full bg-[#10B981] px-4 py-2 text-xs font-bold text-[#041310] shadow-lg shadow-[#10B981]/25 sm:absolute sm:-top-5 sm:start-8 sm:z-20 sm:mb-0"
                >
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {isEn
                      ? '4 Instant Applied Tools · No Sign-up Required'
                      : '4 أدوات تطبيقية فورية · بدون تسجيل مسبق'}
                  </span>
                </div>

                {/* Elevated Liquid Glass UI Mockup Frame */}
                <div className="qeshawy-liquid-glass hero-card-lift rounded-3xl p-5 sm:p-9">
                  <InteractiveToolsWorkbench
                    embedded
                    currency={currency}
                    siteTheme={siteTheme}
                    onCurrencyChange={onCurrencyChange}
                    activeTab={activeToolTab}
                    onTabChange={onToolTabChange}
                    onOpenCheckout={onOpenCheckout}
                  />

                  <div className="mt-10 border-t border-slate-200 pt-4 dark:border-slate-800">
                    <CourseRoiForecastChart
                      initialCurrency={currency}
                      onOpenCheckout={onOpenCheckout}
                    />
                  </div>
                </div>

            {/* Floating Mini Bento Chip #2 (Bottom Dark Count-Up KPI Chip) */}
            <div
              data-testid="lab-floating-chip-kpi"
              className="mt-4 flex items-center justify-between gap-4 rounded-2xl border border-slate-700/70 bg-[#0F172A] px-5 py-3.5 text-[#F8FAFC] shadow-2xl sm:mt-0 sm:inline-flex sm:absolute sm:-bottom-6 sm:end-8 sm:z-20"
            >
              <div>
                <span className="block text-[10px] font-semibold text-slate-400">
                  {isEn
                    ? 'Average efficiency gain after execution'
                    : 'متوسط تحسن الكفاءة بعد التطبيق'}
                </span>
                <div className="flex items-baseline gap-2">
                  <CountUpKPI
                    target={4.6}
                    decimals={1}
                    suffix="x ROAS"
                    durationMs={1200}
                    className="text-lg font-extrabold text-[#10B981]"
                  />
                  <span className="text-slate-600">·</span>
                  <span
                    dir="ltr"
                    className="font-mono-num text-sm font-bold text-[#0EA5E9]"
                  >
                    -35% CAC
                  </span>
                </div>
              </div>
              <Layers className="h-5 w-5 text-[#10B981]" aria-hidden="true" />
              </div>
              </div>
            </CoursesHoverScrollStage>
          </CoursesRiseUp>
        </div>
      </section>

      {/* ── SECTION (05): LUMINOUS OUTCOMES JOURNEY + BEFORE/AFTER COMPARISON ─ */}
      <section
        id="process-journey"
        data-testid="section-05-outcomes-dark"
        className="lecurve-theme-scope scroll-mt-24 bg-[#0F172A] py-24 text-[#F8FAFC] lg:py-32"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <JourneyPathSection
            steps={outcomeJourneySteps}
            variant="dark"
            sectionCode="05"
            sectionEyebrowEn="THE TRANSFORMATION JOURNEY"
            titleAr={
              isEn
                ? 'Your Transformation from Foundations to Campaign Leadership'
                : 'رحلة التحوّل من التأسيس إلى قيادة الحملات'
            }
            subtitleAr={
              isEn
                ? 'A clear 4-stage progression taking you from random tutorials to verified execution with real tools and graded deliverables.'
                : 'نظام واضح من 4 مراحل ينقلك من التعلم العشوائي إلى تنفيذ احترافي موثق بأدوات وتقييم حقيقي.'
            }
            testId="outcomes-scurve-journey"
          />

          {/* Before / After Comparison Split Cards with Centered Circular Arrow Bridge */}
          <CoursesRiseUp delay={0.05}>
            <div className="mt-20">
              <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <span
                    dir="ltr"
                    className="font-mono-num text-xs font-bold tracking-[0.2em] text-[#10B981]"
                  >
                    BEFORE VS. AFTER · COMPARISON
                  </span>
                  <h3 className="mt-2 text-2xl font-extrabold text-[#F8FAFC] sm:text-3xl">
                    {isEn
                      ? 'Traditional Video Courses vs. Qeshawy Growth Lab'
                      : 'كورسات فيديو تقليدية أم مختبر القيشاوي؟'}
                  </h3>
                </div>
              </div>

              <div className="relative grid grid-cols-1 items-stretch gap-6 lg:grid-cols-2 lg:gap-8">
                {/* Centered Circular Arrow Badge (Desktop Bridge) */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none hidden lg:flex lg:absolute lg:top-1/2 lg:left-1/2 lg:z-20 lg:-translate-x-1/2 lg:-translate-y-1/2"
                >
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-full border-4 border-[#0F172A] bg-[#F8FAFC] text-[#0F172A] shadow-xl">
                    <DirectionalArrow className="h-5 w-5" />
                  </span>
                </div>

                {/* Matte Liquid Glass Slate Card ("قبل · كورسات تقليدية") */}
                <div
                  data-testid="comparison-before-card"
                  className="qeshawy-liquid-glass-dark hero-card-lift rounded-3xl p-7 sm:p-9"
                >
                  <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                    <div>
                      <span
                        dir="ltr"
                        className="font-mono-num text-[11px] font-bold tracking-widest text-slate-500 uppercase"
                      >
                        BEFORE · PASSIVE WATCHING
                      </span>
                      <h4 className="mt-1 text-xl font-extrabold text-slate-200">
                        {isEn
                          ? 'Before · Traditional Video Courses'
                          : 'قبل · كورسات فيديو تقليدية'}
                      </h4>
                    </div>
                    <span className="rounded-full border border-slate-700 bg-slate-800 px-3 py-1 text-[11px] font-semibold text-slate-400">
                      {isEn ? 'Passive Watching' : 'مشاهدة بلا تطبيق'}
                    </span>
                  </div>

                  <ul className="mt-5 divide-y divide-slate-800/80">
                    {comparisonRows.map((row) => (
                      <li key={row.criterion} className="py-3.5">
                        <p className="text-[11px] font-bold text-slate-400">
                          {row.criterion}
                        </p>
                        <div className="mt-1 flex items-start gap-2.5 text-sm text-slate-300">
                          <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-800 text-slate-400">
                            <X className="h-3 w-3" />
                          </span>
                          <span>{row.traditional}</span>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Vibrant Emerald Highlight Card ("بعد · مختبر القيشاوي") */}
                <div
                  data-testid="comparison-after-card"
                  className="hero-card-lift relative overflow-hidden rounded-3xl bg-[#10B981] p-7 text-[#041310] shadow-[0_24px_60px_-20px_rgba(16,185,129,0.45)] sm:p-9"
                >
                  <div className="flex items-center justify-between border-b border-[#041310]/15 pb-4">
                    <div>
                      <span
                        dir="ltr"
                        className="font-mono-num text-[11px] font-bold tracking-widest text-[#041310]/75 uppercase"
                      >
                        AFTER · MODERN GROWTH LAB
                      </span>
                      <h4 className="mt-1 text-xl font-extrabold text-[#041310]">
                        {isEn
                          ? 'After · Qeshawy Lab (Special Course)'
                          : 'بعد · مختبر القيشاوي (Special Course)'}
                      </h4>
                    </div>
                    <span className="rounded-full bg-[#0F172A] px-3 py-1 text-[11px] font-bold text-[#10B981]">
                      {isEn ? 'Graded & Certified' : 'تنفيذ مقيّم وشهادة'}
                    </span>
                  </div>

                  <ul className="mt-5 divide-y divide-[#041310]/12">
                    {comparisonRows.map((row) => (
                      <li key={row.criterion} className="py-3.5">
                        <p className="text-[11px] font-extrabold text-[#041310]/75">
                          {row.criterion}
                        </p>
                        <div className="mt-1 flex items-start gap-2.5 text-sm font-bold text-[#041310]">
                          <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#0F172A] text-[#10B981]">
                            <Check className="h-3 w-3" />
                          </span>
                          <span>{row.qeshawy}</span>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </CoursesRiseUp>
        </div>
      </section>

      {/* Graduate Proof & Verified Results */}
      <StudentSuccessStoriesCarousel />
      <GraduateTestimonialsSection />

      {certPreviewOpen && (
        <CoursesCertificateModal onClose={() => setCertPreviewOpen(false)} />
      )}
    </>
  );
}
