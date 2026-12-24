import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Compass,
  MapPin,
  ShieldCheck,
  Sparkles,
  Target,
} from 'lucide-react';
import { HeroAndKpi } from '../components/HeroAndKpi';
import { ProofAndTimeline } from '../components/ProofAndTimeline';
import { StudentReviewsSection } from '../components/StudentReviewsCarousel';
import { CertificateVerificationModal } from '../components/CertificateVerificationModal';
import { SiteFooter } from '../components/SiteFooter';
import AnimatedGradient from '../components/ui/AnimatedGradient';
import { BlurFadeIn } from '../components/MotionPrimitives';
import { useLanguage } from '../context/LanguageContext';
import { useSiteContent } from '../context/SiteContentContext';
import { getCustomSectionsForSlot } from '../lib/siteStudio';
import { CustomStudioSectionRenderer } from '../components/CustomStudioSectionRenderer';
import { trackEvent } from '../lib/tracking';
import type { AudienceSegment, AudienceSegmentId } from '../lib/data';
import type { CheckoutPlan, CurrencyCode } from '../lib/pricing';
import type { SiteTheme } from '../lib/themeMode';

export interface ProfilePageProps {
  currency: CurrencyCode;
  selectedSegment: AudienceSegmentId;
  siteTheme: SiteTheme;
  onToggleTheme: () => void;
  onSelectSegment: (segment: AudienceSegment) => void;
  onOpenCheckout: (planId: CheckoutPlan['id']) => void;
  onOpenConsult: (serviceName: string) => void;
  onOpenVslModal: () => void;
  onOpenLogin: () => void;
  onNavigate: (href: string) => void;
}

const ADVISORY_PILLARS = [
  {
    titleAr: 'تأسيس مكاتب إدارة المشاريع التسويقية (PMO)',
    titleEn: 'Marketing Project Management Office (PMO) Setup',
    serviceName: 'تأسيس PMO',
    descriptionAr:
      'بناء حوكمة تنفيذية ومؤشرات أداء واضحة تربط فرق التسويق والمبيعات بأهداف الإيرادات الفعلية بدون هدر للميزانيات.',
    descriptionEn:
      'Establish executive governance and measurable KPI dashboards aligning marketing and sales teams directly with revenue without wasted budget.',
    icon: Building2,
    accent: 'text-[#10B981]',
    bg: 'bg-[#10B981]/10 border-[#10B981]/25',
  },
  {
    titleAr: 'تدقيق الحملات وهيكلة النمو للشركات',
    titleEn: 'Corporate Campaign Audit & Growth Architecture',
    serviceName: 'تدقيق تسويقي',
    descriptionAr:
      'مراجعة شاملة لقنوات الاستحواذ والإسناد (Attribution) وتكاليف CAC لاكتشاف نقاط النزيف ورفع العائد خلال 30 يوماً.',
    descriptionEn:
      'End-to-end audit of acquisition channels, Attribution signals, and CAC leaks to recover profitability within 30 days.',
    icon: Target,
    accent: 'text-[#0EA5E9]',
    bg: 'bg-[#0EA5E9]/10 border-[#0EA5E9]/25',
  },
  {
    titleAr: 'الإرشاد التنفيذي لقادة التسويق والمؤسسين',
    titleEn: 'Executive Mentorship for Founders & Marketing Leads',
    serviceName: 'إرشاد تنفيذي',
    descriptionAr:
      'جلسات توجيه فردية أسبوعية لمديري التسويق ورواد الأعمال في القاهرة والرياض ودبي لبناء قرارات توسع مبنية على البيانات.',
    descriptionEn:
      'Weekly 1:1 advisory sessions for founders and marketing leaders in Cairo, Riyadh & Dubai focused on data-backed scaling.',
    icon: Compass,
    accent: 'text-[#029CE2]',
    bg: 'bg-[#029CE2]/10 border-[#029CE2]/25',
  },
];

/**
 * Page 2 (/about) — Profile & Authority for Eng. Ahmed Omar El-Qeshawy.
 */
export function ProfilePage({
  currency,
  selectedSegment,
  siteTheme,
  onToggleTheme,
  onSelectSegment,
  onOpenCheckout,
  onOpenConsult,
  onOpenVslModal,
  onOpenLogin,
  onNavigate,
}: ProfilePageProps) {
  const { isEn } = useLanguage();
  const { content } = useSiteContent();
  const DirectionalArrow = isEn ? ArrowRight : ArrowLeft;
  const [verifyCertModalOpen, setVerifyCertModalOpen] = useState(false);

  return (
    <main id="top" data-testid="profile-page" className="pt-20 sm:pt-24">
      {/* Section 1: Eng. Ahmed Qeshawy Editorial Hero, Authority Positioning & Credibility KPIs */}
      <div id="qeshawy-main-content">
        <HeroAndKpi
          currency={currency}
          selectedSegment={selectedSegment}
          siteTheme={siteTheme}
          onToggleTheme={onToggleTheme}
          onSelectSegment={onSelectSegment}
          onOpenAdvancedCheckout={() => onOpenCheckout('advanced-cohort')}
          onOpenStarterCheckout={() => onOpenCheckout('starter-toolkit')}
          onOpenConsult={onOpenConsult}
          onOpenVslModal={onOpenVslModal}
          onOpenLogin={onOpenLogin}
          onNavigate={onNavigate}
          hideNavbar
        />
      </div>

      {/* Post-Hero Surface backed by WebGL2 AnimatedGradient */}
      <div className="qeshawy-post-hero-surface relative z-20 isolate">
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

        {/* Custom Studio Sections — After Hero */}
        <CustomStudioSectionRenderer
          sections={getCustomSectionsForSlot(
            content.general.customSections,
            'about',
            'after-hero'
          )}
          onNavigate={onNavigate}
        />

        {/* Section 3 & 4: Case Studies, Executive Voices, Credentials, 2010–2026 Timeline & Media */}
        <ProofAndTimeline
          onOpenCheckout={onOpenCheckout}
          onOpenVerifyCertificate={() => setVerifyCertModalOpen(true)}
        />

        {/* Custom Studio Sections — Middle Slots */}
        <CustomStudioSectionRenderer
          sections={[
            ...getCustomSectionsForSlot(
              content.general.customSections,
              'about',
              'after-courses'
            ),
            ...getCustomSectionsForSlot(
              content.general.customSections,
              'about',
              'before-pricing'
            ),
          ]}
          onNavigate={onNavigate}
        />

        {/* Verified Student Reviews Carousel */}
        <StudentReviewsSection />

        {/* Advisory & Consulting Overview (Cairo • Riyadh • Dubai) */}
        <section
          id="advisory"
          className="relative z-10 border-t border-slate-200/80 bg-[#F8FAFC]/90 py-20 lg:py-24 dark:border-slate-800/80 dark:bg-[#0B1222]/90"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <BlurFadeIn>
              <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
                <div className="max-w-2xl">
                  <p className="inline-flex items-center gap-2 text-xs font-semibold text-[#0284C7] dark:text-[#38BDF8]">
                    <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      {isEn
                        ? 'Executive Consulting & Mentorship · Cairo • Riyadh • Dubai'
                        : 'الاستشارات والتوجيه التنفيذي · القاهرة • الرياض • دبي'}
                    </span>
                  </p>
                  <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC] sm:text-3xl">
                    {isEn
                      ? 'Execution Partnership for Ambitious Companies & Growth Teams'
                      : 'شراكة تنفيذية للشركات وفرق النمو الطموحة'}
                  </h2>
                </div>
                <p className="max-w-md text-sm leading-relaxed text-[#475569] dark:text-slate-300">
                  {isEn
                    ? 'Working directly with founders and marketing directors to architect repeatable, measurable growth systems without guesswork.'
                    : 'أعمل بشكل مباشر مع المؤسسين ومديري التسويق لبناء أنظمة نمو قابلة للقياس والتكرار بدون الاعتماد على التخمين أو التقارير الشكلية.'}
                </p>
              </div>
            </BlurFadeIn>

            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
              {ADVISORY_PILLARS.map((pillar, idx) => {
                const Icon = pillar.icon;
                return (
                  <BlurFadeIn key={pillar.serviceName} delay={idx * 0.08}>
                    <article className="qeshawy-glass-panel hero-card-lift flex h-full flex-col justify-between rounded-2xl p-7">
                      <div>
                        <div
                          className={`inline-flex h-11 w-11 items-center justify-center rounded-xl border ${pillar.bg} ${pillar.accent}`}
                        >
                          <Icon className="h-5 w-5" aria-hidden="true" />
                        </div>
                        <h3 className="mt-5 text-lg font-bold leading-snug text-[#0F172A] dark:text-[#F8FAFC]">
                          {isEn ? pillar.titleEn : pillar.titleAr}
                        </h3>
                        <p className="mt-3 text-sm leading-relaxed text-[#475569] dark:text-slate-300">
                          {isEn ? pillar.descriptionEn : pillar.descriptionAr}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onOpenConsult(pillar.serviceName)}
                        className="mt-6 inline-flex items-center gap-2 self-start rounded-full border border-slate-300/80 bg-white px-4 py-2 text-xs font-bold text-[#0F172A] transition-colors hover:border-[#10B981] hover:bg-[#10B981] hover:text-[#0F172A] dark:border-slate-700 dark:bg-slate-900 dark:text-[#F8FAFC] cursor-pointer"
                      >
                        <span>
                          {isEn ? 'Book Diagnostic Session' : 'احجز جلسة تشخيصية'}
                        </span>
                        <DirectionalArrow className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </article>
                  </BlurFadeIn>
                );
              })}
            </div>
          </div>
        </section>

        {/* Section 5: Bridge CTA to Courses Hub (/) */}
        <section
          data-testid="profile-to-courses-bridge"
          className="relative z-10 bg-[#F8FAFC] py-16 lg:py-24 dark:bg-[#090F1D]"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="relative overflow-hidden rounded-[32px] border border-[#F8FAFC]/12 bg-[#0F172A] px-6 py-12 text-[#F8FAFC] shadow-[0_24px_70px_-24px_rgba(2,6,23,0.65)] sm:px-12 sm:py-16">
              {/* Subtle Ambient Emerald & Sky Orbs (no grid lines) */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-[#10B981]/20 blur-[90px]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-[#0EA5E9]/20 blur-[90px]"
              />

              <div className="relative z-10 flex flex-col items-start justify-between gap-10 lg:flex-row lg:items-center">
                <div className="max-w-2xl">
                  <p className="inline-flex items-center gap-2 text-xs font-semibold text-[#10B981]">
                    <Sparkles className="h-4 w-4" aria-hidden="true" />
                    <span>
                      {isEn
                        ? 'Modern Growth Lab · Applied Tracks & Smart Marketer Diploma'
                        : 'مختبر النمو الحديث · البرامج التطبيقية ودبلومة المسوق الذكي'}
                    </span>
                  </p>
                  <h2 className="mt-3 text-3xl font-bold leading-tight text-[#F8FAFC] sm:text-4xl">
                    {isEn
                      ? 'Ready to apply the methodology with real tools & graded tasks?'
                      : 'جاهز تطبق المنهج عملياً بالأدوات والتكليفات؟'}
                  </h2>
                  <p className="mt-4 text-sm leading-relaxed text-slate-300 sm:text-base">
                    {isEn
                      ? 'Jump to the Courses Hub to explore the complete syllabus, interactive ROAS/CAC calculators, rubric-graded tasks, real business cases, and flexible pricing plans.'
                      : 'انتقل إلى مركز الكورسات والدبلومة لاستعراض المنهج الكامل، الأدوات التفاعلية (حاسبة ROAS وCAC)، التكليفات المقيّمة، وحالات العمل الحقيقية مع مقارنة باقات الاشتراك.'}
                  </p>

                  <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-slate-300">
                    <span className="inline-flex items-center gap-1.5">
                      <ShieldCheck className="h-4 w-4 text-[#10B981]" aria-hidden="true" />
                      <span dir="ltr" className="font-mono-num">
                        10
                      </span>{' '}
                      {isEn ? 'modules &' : 'أجزاء و'}{' '}
                      <span dir="ltr" className="font-mono-num">
                        107
                      </span>{' '}
                      {isEn ? 'applied lessons' : 'دروس تطبيقية'}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <ShieldCheck className="h-4 w-4 text-[#0EA5E9]" aria-hidden="true" />
                      {isEn
                        ? 'Ready calculators & execution sheets'
                        : 'حاسبات وشيتات تنفيذ جاهزة'}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <ShieldCheck className="h-4 w-4 text-[#10B981]" aria-hidden="true" />
                      {isEn
                        ? 'One-time or 3 monthly installments'
                        : 'دفع مرة واحدة أو تقسيط 3 دفعات'}
                    </span>
                  </div>
                </div>

                <div className="flex shrink-0 flex-col gap-3 sm:flex-row lg:flex-col">
                  <button
                    type="button"
                    data-testid="bridge-to-courses-btn"
                    onClick={() => {
                      trackEvent('ViewContent', {
                        source: 'profile_bridge_cta',
                        target: '/',
                      });
                      onNavigate('/');
                    }}
                    className="inline-flex items-center justify-center gap-2.5 whitespace-nowrap rounded-full bg-gradient-to-l from-[#10B981] to-[#0EA5E9] px-7 py-3.5 text-sm font-bold text-[#0F172A] shadow-[0_12px_28px_-10px_rgba(16,185,129,0.55)] transition-all hover:brightness-110 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10B981]"
                  >
                    <span>
                      {isEn
                        ? 'Explore Courses & Smart Marketer Diploma'
                        : 'استكشف الكورسات ودبلومة المسوق الذكي'}
                    </span>
                    <DirectionalArrow className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      trackEvent('ViewContent', {
                        source: 'profile_bridge_pricing_cta',
                        target: '/#pricing',
                      });
                      onNavigate('/#pricing');
                    }}
                    className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full border border-[#F8FAFC]/20 bg-[#F8FAFC]/[0.06] px-6 py-3 text-sm font-semibold text-[#F8FAFC] transition-colors hover:border-[#10B981]/60 hover:bg-[#10B981]/10 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10B981]"
                  >
                    <span>{isEn ? 'View Plans & Pricing' : 'عرض الباقات والأسعار'}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Custom Studio Sections — Before Footer */}
        <CustomStudioSectionRenderer
          sections={getCustomSectionsForSlot(
            content.general.customSections,
            'about',
            'before-footer'
          )}
          onNavigate={onNavigate}
        />

        {/* Shared Public Footer (NO Admin links) */}
        <SiteFooter
          activePath="/about"
          siteTheme={siteTheme}
          onNavigate={onNavigate}
          onOpenConsult={onOpenConsult}
        />
      </div>

      {/* Certificate Verification Modal */}
      <CertificateVerificationModal
        open={verifyCertModalOpen}
        onClose={() => setVerifyCertModalOpen(false)}
      />
    </main>
  );
}
