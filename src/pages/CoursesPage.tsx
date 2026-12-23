import React from 'react';
import {
  ArrowDown,
  ArrowLeft,
  Award,
  BookOpen,
  Briefcase,
  CheckCircle2,
  ClipboardCheck,
  FileSpreadsheet,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { UspAndPrograms } from '../components/UspAndPrograms';
import {
  InteractiveToolsWorkbench,
  LabToolTab,
} from '../components/InteractiveToolsWorkbench';
import { PaidCoursesSection } from '../components/PaidCoursesSection';
import { SmartMarketerDiplomaSection } from '../components/SmartMarketerDiplomaSection';
import { AnalyticsAndProcess } from '../components/AnalyticsAndProcess';
import { StudentSuccessStoriesCarousel } from '../components/StudentSuccessStoriesCarousel';
import { GraduateTestimonialsSection } from '../components/GraduateTestimonialsSection';
import { PricingFaqFooter } from '../components/PricingFaqFooter';
import { SiteFooter } from '../components/SiteFooter';
import AnimatedGradient from '../components/ui/AnimatedGradient';
import { useSiteContent } from '../context/SiteContentContext';
import { computeDiplomaStats } from '../data/smartMarketerDiploma';
import { trackEvent } from '../lib/tracking';
import type { ProgramCategory, ProgramItem } from '../lib/data';
import type { AdvancedTierId, CheckoutPlan, CurrencyCode } from '../lib/pricing';
import type { SiteTheme } from '../lib/themeMode';

export interface CoursesPageProps {
  currency: CurrencyCode;
  onCurrencyChange: (c: CurrencyCode) => void;
  activeCategory: ProgramCategory;
  recommendedProgramId: string;
  onCategoryChange: (cat: ProgramCategory) => void;
  onProgramAction: (program: ProgramItem) => void;
  activeToolTab: LabToolTab;
  onToolTabChange: (tab: LabToolTab) => void;
  onLaunchTool: (tab: LabToolTab) => void;
  advancedTier: AdvancedTierId;
  onAdvancedTierChange: (tier: AdvancedTierId) => void;
  siteTheme: SiteTheme;
  onOpenCheckout: (planId: CheckoutPlan['id']) => void;
  onOpenConsult: (serviceName: string) => void;
  onOpenLogin: () => void;
  onNavigate: (href: string) => void;
}

const SELLING_PILLARS = [
  { label: 'أدوات وحاسبات تفاعلية (ROAS & CAC)', icon: FileSpreadsheet },
  { label: 'شيتات وتكليفات عملية مقيّمة', icon: ClipboardCheck },
  { label: '3 حالات عمل حقيقية من السوق', icon: Briefcase },
  { label: 'شهادة تخرج ومعايير تقييم واضحة', icon: Award },
];

/**
 * Page 2 (/courses) — Courses & Selling Hub.
 * Dedicated to selling practical Media Buying & Growth Marketing courses,
 * the live CMS-backed Smart Marketer Diploma (10 modules / 107 lessons),
 * hands-on Growth Lab tools, glass pricing section, graduate proof, FAQ, and shared Footer.
 * Contains ZERO Admin links.
 */
export function CoursesPage({
  currency,
  onCurrencyChange,
  activeCategory,
  recommendedProgramId,
  onCategoryChange,
  onProgramAction,
  activeToolTab,
  onToolTabChange,
  onLaunchTool,
  advancedTier,
  onAdvancedTierChange,
  siteTheme,
  onOpenCheckout,
  onOpenConsult,
  onOpenLogin,
  onNavigate,
}: CoursesPageProps) {
  const { content } = useSiteContent();
  const diplomaStats = computeDiplomaStats(content.diploma);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <main id="top" data-testid="courses-page" className="pt-16">
      <div className="qeshawy-post-hero-surface relative isolate">
        <div
          aria-hidden="true"
          className="pointer-events-none sticky top-0 z-0 h-screen -mb-[100vh] w-full overflow-hidden"
        >
          <AnimatedGradient
            config={
              siteTheme === 'dark'
                ? { preset: 'Prism', speed: 24 }
                : {
                    preset: 'custom',
                    color1: '#F8FAFC',
                    color2: '#66B3FF',
                    color3: '#FFFFFF',
                    rotation: -50,
                    proportion: 12,
                    scale: 0.01,
                    speed: 24,
                    distortion: 0,
                    swirl: 50,
                    swirlIterations: 16,
                    softness: 65,
                    offset: -299,
                    shape: 'Checks',
                    shapeSize: 45,
                  }
            }
            noise={{ opacity: siteTheme === 'dark' ? 0.14 : 0.08, scale: 1 }}
            style={{ zIndex: 0 }}
          />
          <div className="absolute inset-0 bg-[#F8FAFC]/45 dark:bg-[#090F1D]/55" />
        </div>

        {/* 1. Selling-Point Hero */}
        <section
          data-testid="courses-hero"
          className="relative z-10 overflow-hidden border-b border-[#F8FAFC]/10 bg-[#0F172A] py-16 text-[#F8FAFC] sm:py-20 lg:py-24"
        >
          {/* Ambient Emerald & Sky Orbs (no grid lines) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-28 -right-20 h-96 w-96 rounded-full bg-[#10B981]/18 blur-[110px]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-28 -left-20 h-96 w-96 rounded-full bg-[#0EA5E9]/20 blur-[110px]"
          />

          <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-wide text-[#38BDF8]">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>مختبر النمو الحديث · مركز الكورسات ودبلومة المسوق الذكي</span>
                </p>

                <h1 className="mt-5 text-3xl font-extrabold leading-[1.2] tracking-tight text-[#F8FAFC] sm:text-4xl lg:text-5xl">
                  تعلّم شراء الإعلانات والنمو{' '}
                  <span className="text-[#10B981]">بالتطبيق الفعلي</span> لا بالمشاهدة فقط
                </h1>

                <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
                  برامج عملية مع{' '}
                  <span className="font-bold" style={{ color: '#029CE2' }}>
                    م. أحمد القيشاوي
                  </span>{' '}
                  مدعومة بأدوات وحاسبات تفاعلية، شيتات تنفيذ جاهزة، تكليفات مقيّمة، و3 حالات
                  عمل حقيقية من أسواق القاهرة والرياض ودبي.
                </p>

                {/* Selling Pillars */}
                <div className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {SELLING_PILLARS.map((pillar) => {
                    const Icon = pillar.icon;
                    return (
                      <div
                        key={pillar.label}
                        className="flex items-center gap-2.5 rounded-xl border border-[#F8FAFC]/10 bg-[#F8FAFC]/[0.04] px-3.5 py-2.5 text-xs font-semibold text-slate-200"
                      >
                        <Icon className="h-4 w-4 shrink-0 text-[#10B981]" aria-hidden="true" />
                        <span>{pillar.label}</span>
                      </div>
                    );
                  })}
                </div>

                {/* Primary & Secondary CTAs */}
                <div className="mt-9 flex flex-wrap items-center gap-3.5">
                  <button
                    type="button"
                    data-testid="courses-hero-pricing-cta"
                    onClick={() => {
                      trackEvent('ViewContent', {
                        source: 'courses_hero_pricing_cta',
                      });
                      scrollToSection('pricing');
                    }}
                    className="inline-flex items-center gap-2.5 whitespace-nowrap rounded-full bg-gradient-to-l from-[#10B981] to-[#0EA5E9] px-7 py-3.5 text-sm font-bold text-[#0F172A] shadow-[0_12px_28px_-10px_rgba(16,185,129,0.55)] transition-all hover:brightness-110 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10B981]"
                  >
                    <span>عرض الباقات والأسعار</span>
                    <ArrowDown className="h-4 w-4" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={() => scrollToSection('curriculum')}
                    className="inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-[#F8FAFC]/20 bg-[#F8FAFC]/[0.06] px-6 py-3.5 text-sm font-semibold text-[#F8FAFC] transition-colors hover:border-[#0EA5E9]/60 hover:bg-[#0EA5E9]/10 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0EA5E9]"
                  >
                    <BookOpen className="h-4 w-4 text-[#0EA5E9]" aria-hidden="true" />
                    <span>تصفح منهج الدبلومة</span>
                  </button>

                  <button
                    type="button"
                    data-testid="courses-hero-student-profile-btn"
                    onClick={() => {
                      trackEvent('ViewContent', { source: 'courses_hero_student_dashboard' });
                      onNavigate('/student');
                    }}
                    className="inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-[#029CE2]/40 bg-[#029CE2]/15 px-5 py-3 text-xs font-bold text-[#38BDF8] transition-colors hover:bg-[#029CE2] hover:text-white cursor-pointer"
                  >
                    <UserCheck className="h-4 w-4" aria-hidden="true" />
                    <span>بروفايل ولوحة الطالب</span>
                  </button>

                  <button
                    type="button"
                    onClick={onOpenLogin}
                    className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-transparent px-3 py-3 text-xs font-semibold text-slate-300 transition-colors hover:text-[#10B981] cursor-pointer"
                  >
                    <span>تسجيل الدخول</span>
                  </button>
                </div>
              </div>

              {/* Right Column: Live Diploma Metrics Snapshot Card */}
              <div className="lg:col-span-5">
                <div className="rounded-[28px] border border-[#F8FAFC]/14 bg-[#0F172A]/65 p-6 shadow-2xl backdrop-blur-xl sm:p-7">
                  <div className="flex items-center justify-between border-b border-[#F8FAFC]/10 pb-4">
                    <div>
                      <p className="text-xs font-semibold text-[#0EA5E9]">
                        البرنامج الرئيسي · Flagship
                      </p>
                      <h2 className="mt-1 text-lg font-bold text-[#F8FAFC]">
                        دبلومة المسوق الذكي
                      </h2>
                    </div>
                    <span className="rounded-full border border-[#10B981]/35 bg-[#10B981]/15 px-3 py-1 text-[11px] font-bold text-[#10B981]">
                      محدّث 2026
                    </span>
                  </div>

                  <div className="mt-5 grid grid-cols-2 gap-3">
                    <div className="rounded-2xl border border-[#F8FAFC]/10 bg-[#F8FAFC]/[0.04] p-4">
                      <p
                        dir="ltr"
                        className="font-mono-num text-2xl font-extrabold text-[#10B981]"
                      >
                        {diplomaStats.totalModules}
                      </p>
                      <p className="mt-1 text-xs font-medium text-slate-300">
                        أجزاء تدريبية متكاملة
                      </p>
                    </div>
                    <div className="rounded-2xl border border-[#F8FAFC]/10 bg-[#F8FAFC]/[0.04] p-4">
                      <p
                        dir="ltr"
                        className="font-mono-num text-2xl font-extrabold text-[#F8FAFC]"
                      >
                        {diplomaStats.totalLessons}
                      </p>
                      <p className="mt-1 text-xs font-medium text-slate-300">
                        درس فيديو وتطبيق
                      </p>
                    </div>
                    <div className="rounded-2xl border border-[#F8FAFC]/10 bg-[#F8FAFC]/[0.04] p-4">
                      <p
                        dir="ltr"
                        className="font-mono-num text-2xl font-extrabold text-[#F8FAFC]"
                      >
                        {diplomaStats.totalHours || 15}h
                      </p>
                      <p className="mt-1 text-xs font-medium text-slate-300">
                        محتوى عملي مكثّف
                      </p>
                    </div>
                    <div className="rounded-2xl border border-[#F8FAFC]/10 bg-[#F8FAFC]/[0.04] p-4">
                      <p
                        dir="ltr"
                        className="font-mono-num text-2xl font-extrabold text-[#F8FAFC]"
                      >
                        3
                      </p>
                      <p className="mt-1 text-xs font-medium text-slate-300">
                        حالات عمل حقيقية
                      </p>
                    </div>
                  </div>

                  <ul className="mt-5 space-y-2.5 text-xs text-slate-300">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-[#10B981]" />
                      <span>منهج QESH للتشخيص والتخطيط والتنفيذ والتوسع</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-[#10B981]" />
                      <span>نظام تخرج مقيّم: 25% اختبارات · 30% مهام · 30% مشروع · 15% تفاعل</span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Flagship Course — Smart Marketer Diploma (10 Modules / 107 Lessons + Recharts 12-Month ROI Forecast) */}
        <SmartMarketerDiplomaSection
          currency={currency}
          onOpenCheckout={onOpenCheckout}
        />

        {/* 3. Hands-On Growth Lab Interactive Tools */}
        <InteractiveToolsWorkbench
          currency={currency}
          siteTheme={siteTheme}
          onCurrencyChange={onCurrencyChange}
          activeTab={activeToolTab}
          onTabChange={onToolTabChange}
          onOpenCheckout={onOpenCheckout}
        />

        {/* 4. Other Courses & Specialized Tracks */}
        <UspAndPrograms
          activeCategory={activeCategory}
          recommendedProgramId={recommendedProgramId}
          onCategoryChange={onCategoryChange}
          onProgramAction={onProgramAction}
          onLaunchTool={onLaunchTool}
        />

        <PaidCoursesSection
          currency={currency}
          onCurrencyChange={onCurrencyChange}
          onOpenCheckout={onOpenCheckout}
        />

        {/* Process & Methodology Journey */}
        <AnalyticsAndProcess />

        {/* 5. Glass Pricing (#pricing) + Searchable FAQ + Final Enrollment CTA */}
        <PricingFaqFooter
          currency={currency}
          onCurrencyChange={onCurrencyChange}
          advancedTier={advancedTier}
          onAdvancedTierChange={onAdvancedTierChange}
          onOpenCheckout={onOpenCheckout}
          onOpenConsult={onOpenConsult}
          hideFooter
        />

        {/* Dedicated Student Success Stories Carousel with Verified Quotes & Gradient Border Highlights */}
        <StudentSuccessStoriesCarousel />

        {/* Student Proof & Verified Graduate Results */}
        <GraduateTestimonialsSection />

        {/* Clean Bridge Strip to Page 2 (/about — About Eng. Ahmed Qeshawy) */}
        <section
          data-testid="courses-to-about-bridge"
          className="relative z-10 border-t border-slate-200/80 bg-[#F8FAFC] py-12 lg:py-16 dark:border-slate-800/80 dark:bg-[#090F1D]"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col items-start justify-between gap-6 rounded-[28px] border border-slate-200/90 bg-white/90 px-6 py-8 shadow-sm backdrop-blur-md dark:border-[#F8FAFC]/12 dark:bg-[#0F172A]/85 sm:px-10 md:flex-row md:items-center">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold text-[#029CE2]">
                  عن المحاضر ومؤسس مختبر النمو الحديث
                </p>
                <h2 className="mt-1.5 text-xl font-bold text-[#0F172A] dark:text-[#F8FAFC] sm:text-2xl">
                  حابب تتعرّف أكتر على م. أحمد عمر القيشاوي، خبرته واعتماداته؟
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#475569] dark:text-slate-300">
                  استعرض القصة المهنية الكاملة (2010–2026)، الاعتمادات الدولية، دراسات
                  الحالة للشركات، وآراء المتدربين الموثّقة في الصفحة المخصصة.
                </p>
              </div>
              <button
                type="button"
                data-testid="courses-to-about-btn"
                onClick={() => {
                  trackEvent('ViewContent', {
                    source: 'courses_to_about_bridge',
                    target: '/about',
                  });
                  onNavigate('/about');
                }}
                className="inline-flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-full bg-[#0F172A] px-6 py-3.5 text-sm font-bold text-[#F8FAFC] transition-colors hover:bg-[#10B981] hover:text-[#0F172A] dark:bg-[#10B981] dark:text-[#0F172A] dark:hover:brightness-110 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10B981]"
              >
                <span>عن م. أحمد القيشاوي</span>
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </section>

        {/* 6. Shared Public Footer (NO Admin links) */}
        <SiteFooter
          activePath="/"
          siteTheme={siteTheme}
          onNavigate={onNavigate}
          onOpenConsult={onOpenConsult}
        />
      </div>
    </main>
  );
}
