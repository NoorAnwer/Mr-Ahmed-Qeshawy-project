import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpLeft,
  ArrowUpRight,
  MessageCircle,
  Mail,
  Phone,
  Clock,
} from 'lucide-react';
import {
  AdvancedTierId,
  CheckoutPlan,
  CurrencyCode,
  isValidEmail,
} from '../lib/pricing';
import { useSiteContent } from '../context/SiteContentContext';
import { useLanguage } from '../context/LanguageContext';
import { translateGlassPricingConfig } from '../lib/i18n';
import { sanitizeUrl } from '../lib/siteContent';
import {
  buildPlanSelectionAction,
  type QeshawyPaymentMode,
  type QeshawyPlan,
} from '../types/pricing';
import { DynamicFaqAccordion } from './DynamicFaqAccordion';
import { QeshawyPricing } from './QeshawyPricing';
import RidgelineDitherFooter, {
  RidgelineColumn,
  RidgelineSocial,
  RidgelineSocialIcon,
} from './RidgelineDitherFooter';
import { buildWhatsAppUrl, getStoredUtmParams, trackEvent } from '../lib/tracking';
import { CoursesRiseUp } from './CoursesMotionPrimitives';

interface PricingFaqFooterProps {
  currency: CurrencyCode;
  onCurrencyChange: (c: CurrencyCode) => void;
  advancedTier: AdvancedTierId;
  onAdvancedTierChange: (tier: AdvancedTierId) => void;
  onOpenCheckout: (planId: CheckoutPlan['id']) => void;
  onOpenConsult: (serviceName: string) => void;
  onOpenAdmin?: () => void;
  hideFooter?: boolean;
}

function getCityTimes() {
  const now = new Date();
  const fmt = (timeZone: string) =>
    new Intl.DateTimeFormat('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
      timeZone,
    }).format(now);

  return {
    cairo: fmt('Africa/Cairo'),
    riyadh: fmt('Asia/Riyadh'),
    dubai: fmt('Asia/Dubai'),
  };
}

export function PricingFaqFooter({
  onOpenCheckout,
  onOpenConsult,
  hideFooter = false,
}: PricingFaqFooterProps) {
  const { content } = useSiteContent();
  const { lang, isEn } = useLanguage();
  const DirectionalArrow = isEn ? ArrowRight : ArrowLeft;
  const DirectionalUpArrow = isEn ? ArrowUpRight : ArrowUpLeft;
  const socialLinks = content.social.links;
  const glassPricing = useMemo(
    () => translateGlassPricingConfig(content.pricing.glassPricing, lang),
    [content.pricing.glassPricing, lang]
  );

  const [clocks, setClocks] = useState(getCityTimes);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterError, setNewsletterError] = useState('');
  const [newsletterSuccess, setNewsletterSuccess] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setClocks(getCityTimes());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const waDigits =
    content.general.contactWhatsApp.replace(/[^\d]/g, '') || '201060623482';

  const handlePlanSelect = (plan: QeshawyPlan, mode: QeshawyPaymentMode) => {
    const resolved = buildPlanSelectionAction(plan, mode, glassPricing);
    trackEvent('PricingPlanSelect', {
      plan_id: plan.id,
      plan_name: plan.name,
      payment_mode: mode,
      target_type: resolved.targetType,
    });

    if (plan.checkoutUrl?.trim().startsWith('#checkout')) {
      const mappedId: CheckoutPlan['id'] =
        plan.id === 'starter'
          ? 'starter-toolkit'
          : plan.id === 'live'
            ? 'advanced-cohort'
            : 'advanced-self';
      onOpenCheckout(mappedId);
      return;
    }

    if (typeof document !== 'undefined') {
      const link = document.createElement('a');
      link.href = resolved.url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.style.display = 'none';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const handlePaymentModeChange = (mode: QeshawyPaymentMode) => {
    trackEvent('PricingPaymentModeSwitch', { mode });
  };

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidEmail(newsletterEmail)) {
      setNewsletterError('يرجى إدخال بريد إلكتروني صحيح للاشتراك في النشرة.');
      return;
    }
    setNewsletterError('');
    setNewsletterSuccess(true);
    trackEvent('NewsletterSignup', { email_domain: newsletterEmail.split('@')[1] });
    setNewsletterEmail('');
  };

  return (
    <>
      {/* O. WATER-GLASS PRICING SECTION (Modern Growth Lab RTL) */}
      <QeshawyPricing
        eyebrow={glassPricing.eyebrow}
        title={glassPricing.title}
        description={glassPricing.description}
        currency={glassPricing.currency}
        defaultOneTime={glassPricing.defaultOneTime}
        tilt={glassPricing.tilt}
        water={glassPricing.water}
        image={glassPricing.backdropImage}
        enterpriseUrl={glassPricing.enterpriseUrl}
        plans={glassPricing.plans}
        onSelect={handlePlanSelect}
        onPaymentModeChange={handlePaymentModeChange}
      />


      {/* P. DYNAMIC FAQ ACCORDION WITH SCHEMA.ORG MARKUP */}
      <DynamicFaqAccordion onOpenConsult={onOpenConsult} />

      {/* DARK FINAL CTA BAND WITH ROTATING BADGE */}
      <section className="relative z-10 bg-[#F8FAFC] pb-20 pt-2 lg:pb-24 dark:bg-[#090F1D]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <CoursesRiseUp>
            <div className="dark-grid-surface qeshawy-liquid-glass-dark hero-card-lift relative overflow-hidden rounded-[32px] border border-slate-800 px-6 py-12 sm:px-12 sm:py-16">
              <div className="flex flex-col items-start justify-between gap-10 lg:flex-row lg:items-center">
                <div className="max-w-2xl">
                  <p className="text-xs font-semibold text-[#10B981]">
                    {isEn
                      ? 'With Qeshawy… Marketing gets simpler when done right'
                      : 'مع القيشاوي… التسويق أسهل لما تمشيه صح'}
                  </p>
                  <h2 className="mt-3 text-3xl font-bold leading-tight text-white sm:text-4xl">
                    {isEn
                      ? 'Ready to execute with real numbers & proven frameworks?'
                      : 'جاهز تبدأ تنفيذ صح بأرقام حقيقية؟'}
                  </h2>
                  <p className="mt-4 text-sm leading-relaxed text-slate-300 sm:text-base">
                    {isEn
                      ? 'Join 500+ marketers and founders across Cairo, Riyadh & Dubai with the applied curriculum, ready operating sheets, and rubric-graded deliverables.'
                      : 'انضم إلى أكثر من 500 متدرب ورائد أعمال في القاهرة والرياض ودبي، واحصل على المنهج التطبيقي والأدوات الجاهزة والمهام المقيّمة الآن.'}
                  </p>

                  <div className="mt-7 flex flex-wrap items-center gap-3.5">
                    <button
                      type="button"
                      onClick={() => onOpenCheckout('advanced-cohort')}
                      className="inline-flex items-center gap-2 rounded-full bg-[#10B981] px-6 py-3.5 text-sm font-bold text-[#0F172A] transition-colors hover:bg-[#34D399] cursor-pointer"
                    >
                      <span>
                        {isEn
                          ? 'Reserve Your Applied Cohort Seat'
                          : 'احجز مقعدك في الدفعة التطبيقية'}
                      </span>
                      <DirectionalArrow className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onOpenConsult(isEn ? 'Corporate PMO Setup' : 'تأسيس PMO')
                      }
                      className="inline-flex items-center gap-2 rounded-full border border-slate-600 bg-slate-900/60 px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:border-slate-400 hover:bg-slate-800 cursor-pointer"
                    >
                      <span>
                        {isEn
                          ? 'Book Corporate PMO Consultation'
                          : 'احجز استشارة للشركات (PMO)'}
                      </span>
                    </button>
                  </div>
                </div>

                {/* Rotating Circular Emerald Badge */}
                <button
                  type="button"
                  onClick={() => onOpenCheckout('advanced-cohort')}
                  aria-label={isEn ? 'Reserve your seat and start now' : 'احجز مقعدك وابدأ الآن'}
                  className="group relative flex h-36 w-36 shrink-0 items-center justify-center rounded-full bg-[#10B981]/10 transition-transform hover:scale-105 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10B981]"
                >
                  <svg
                    viewBox="0 0 140 140"
                    className="animate-spin-slow h-full w-full"
                    aria-hidden="true"
                  >
                    <defs>
                      <path
                        id="qeshawyBadgeCircle"
                        d="M 70, 70 m -52, 0 a 52,52 0 1,1 104,0 a 52,52 0 1,1 -104,0"
                      />
                    </defs>
                    <text
                      fill="#10B981"
                      fontSize="11.5"
                      fontWeight="600"
                      letterSpacing="2"
                    >
                      <textPath href="#qeshawyBadgeCircle" startOffset="0%">
                        {isEn
                          ? 'RESERVE SEAT • START NOW • RESERVE SEAT • START NOW •'
                          : 'احجز مقعدك • ابدأ الآن • احجز مقعدك • ابدأ الآن •'}
                      </textPath>
                    </text>
                  </svg>
                  <span className="absolute flex h-14 w-14 items-center justify-center rounded-full bg-[#10B981] text-[#0F172A] shadow-md transition-transform group-hover:scale-110">
                    <DirectionalUpArrow className="h-6 w-6" aria-hidden="true" />
                  </span>
                </button>
              </div>
            </div>
          </CoursesRiseUp>
        </div>
      </section>

      {!hideFooter && (
        <>
          {/* Q. RIDGELINE DITHER FOOTER (Qeshawy Brand Identity + Live Clocks + 6 Socials + Newsletter) */}
      <RidgelineDitherFooter
        preset="qeshawy"
        seed={19}
        ridges={6}
        pixel={2}
        mist={0.76}
        drift={1}
        interactive
        altimeter
        height="680px"
        sceneMinHeight="250px"
        name="Qeshawy · م. أحمد القيشاوي"
        brandHref="#top"
        tagline="مختبر النمو الحديث • Special Course Academy — مع القيشاوي… التسويق أسهل لما تمشيه صح. كورسات تطبيقية بالأدوات والمهام المقيّمة واستشارات مكاتب PMO في القاهرة والرياض ودبي."
        topStrip={
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 text-xs">
            <div className="flex items-center justify-between sm:border-l sm:border-[#DCE8E2] sm:pl-5">
              <span className="inline-flex items-center gap-2 font-semibold text-[#0F172A]">
                <Clock className="h-3.5 w-3.5 text-[#059669]" aria-hidden="true" />
                <span>القاهرة (EET)</span>
              </span>
              <span dir="ltr" className="font-mono-num font-semibold text-[#0F172A]">
                {clocks.cairo}
              </span>
            </div>
            <div className="flex items-center justify-between sm:border-l sm:border-[#DCE8E2] sm:pl-5">
              <span className="inline-flex items-center gap-2 font-semibold text-[#0F172A]">
                <Clock className="h-3.5 w-3.5 text-[#0284C7]" aria-hidden="true" />
                <span>الرياض (AST)</span>
              </span>
              <span dir="ltr" className="font-mono-num font-semibold text-[#0F172A]">
                {clocks.riyadh}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 font-semibold text-[#0F172A]">
                <Clock className="h-3.5 w-3.5 text-[#059669]" aria-hidden="true" />
                <span>دبي (GST)</span>
              </span>
              <span dir="ltr" className="font-mono-num font-semibold text-[#0F172A]">
                {clocks.dubai}
              </span>
            </div>
          </div>
        }
        brandExtra={
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
            <a
              href={`mailto:${content.general.contactEmail}`}
              className="inline-flex items-center gap-1.5 font-medium text-[#0F172A] hover:text-[#059669] transition-colors"
            >
              <Mail className="h-3.5 w-3.5 text-[#0284C7]" aria-hidden="true" />
              <span dir="ltr" className="font-mono-num">
                {content.general.contactEmail}
              </span>
            </a>
            <a
              href={`https://wa.me/${waDigits}`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackEvent('ContactWhatsApp', { source: 'footer_phone' })}
              className="inline-flex items-center gap-1.5 font-medium text-[#0F172A] hover:text-[#059669] transition-colors"
            >
              <Phone className="h-3.5 w-3.5 text-[#059669]" aria-hidden="true" />
              <span dir="ltr" className="font-mono-num">
                {content.general.contactWhatsApp}
              </span>
            </a>
          </div>
        }
        socials={socialLinks.map(
          (soc): RidgelineSocial => ({
            icon: (['linkedin', 'youtube', 'instagram', 'tiktok', 'facebook', 'snapchat'].includes(
              soc.id
            )
              ? soc.id
              : 'x') as RidgelineSocialIcon,
            href: sanitizeUrl(soc.url, '#'),
            label: `${soc.name} (${soc.handle})`,
          })
        )}
        columns={
          [
            {
              title: 'الأكاديمية والمختبر',
              links: [
                { label: 'حاسبة ROAS و CAC', href: '#tools-lab', badge: 'تفاعلي' },
                { label: 'البرامج والدبلومات', href: '#courses' },
                { label: 'رحلة التطبيق المنهجي', href: '#process-journey' },
                { label: 'الأسعار والاشتراك', href: '#pricing' },
              ],
            },
            {
              title: 'الاستشارات والقصة',
              links: [
                {
                  label: 'تأسيس مكاتب PMO',
                  onClick: () => onOpenConsult('تأسيس PMO'),
                },
                {
                  label: 'تدقيق تسويقي للشركات',
                  onClick: () => onOpenConsult('تدقيق تسويقي'),
                },
                { label: 'قصة م. أحمد القيشاوي', href: '#qeshawy-story' },
                { label: 'آراء المتدربين الموثّقة', href: '#student-reviews' },
                { label: 'نتائج المتدربين', href: '#results' },
              ],
            },
            {
              title: 'التواصل والإدارة',
              links: [
                { label: 'الأسئلة الشائعة', href: '#faq' },
                { label: 'الاعتمادات والشهادات', href: '#about' },
                {
                  label: 'قناة يوتيوب (@qeshawy)',
                  href: sanitizeUrl(
                    content.videos.youtubeChannelUrl,
                    'https://youtube.com/@qeshawy'
                  ),
                  external: true,
                },
              ],
            },
          ] as RidgelineColumn[]
        }
        middleSlot={
          <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#DCE8E2] bg-white/75 p-4 sm:flex-row sm:items-center">
            <div>
              <p className="text-xs font-bold text-[#0F172A]">
                النشرة الأسبوعية لمختبر النمو الحديث
              </p>
              <p className="mt-0.5 text-xs text-[#475569]">
                دراسة حالة حقيقية أو أداة تنفيذ مجانية كل أسبوع من أسواق القاهرة والرياض ودبي.
              </p>
            </div>
            {newsletterSuccess ? (
              <p
                role="status"
                className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-[#059669]"
              >
                تم تسجيل بريدك بنجاح في النشرة الأسبوعية.
              </p>
            ) : (
              <form
                onSubmit={handleNewsletterSubmit}
                noValidate
                className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center"
              >
                <label htmlFor="newsletter-email" className="sr-only">
                  البريد الإلكتروني للنشرة
                </label>
                <div className="flex flex-col">
                  <input
                    id="newsletter-email"
                    type="email"
                    dir="ltr"
                    value={newsletterEmail}
                    onChange={(e) => setNewsletterEmail(e.target.value)}
                    placeholder="you@company.com"
                    className="w-full sm:w-56 rounded-full border border-slate-300 bg-white px-4 py-2 text-xs text-[#0F172A] placeholder:text-slate-400 focus:border-[#10B981] focus:outline-none focus:ring-2 focus:ring-[#10B981]/30"
                  />
                  {newsletterError && (
                    <p role="alert" className="mt-1 text-[11px] font-medium text-red-600">
                      {newsletterError}
                    </p>
                  )}
                </div>
                <button
                  type="submit"
                  className="whitespace-nowrap rounded-full bg-[#0F172A] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#059669] cursor-pointer"
                >
                  انضمام للنشرة
                </button>
              </form>
            )}
          </div>
        }
        copyright="© 2026 Qeshawy — مختبر النمو الحديث • Special Course Academy. جميع الحقوق محفوظة."
        credit={{
          prefix: 'القيادة. والأثر —',
          label: 'القاهرة · الرياض · دبي',
          href: '#top',
        }}
      />

      {/* Floating WhatsApp Button (strictly for consulting/PMO inquiries, sits cleanly beside the 52px Back-to-Top button on sm+) */}
      <a
        href={buildWhatsAppUrl(
          'مرحباً م. أحمد القيشاوي، أرغب في الاستفسار عن استشارات الشركات (PMO) أو التوجيه الفردي.',
          getStoredUtmParams()
        )}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => trackEvent('ContactWhatsApp', { source: 'floating_pmo_button' })}
        aria-label="استشارات PMO عبر واتساب"
        className="fixed bottom-[max(1.5rem,env(safe-area-inset-bottom))] left-[calc(max(1.5rem,env(safe-area-inset-left))+64px)] z-40 hidden sm:inline-flex items-center gap-2 rounded-full bg-[#029CE2] px-4 py-3 text-xs font-bold text-white shadow-lg transition-transform hover:scale-105 hover:bg-[#0284C7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#029CE2]"
      >
        <MessageCircle className="h-4 w-4" aria-hidden="true" />
        <span className="whitespace-nowrap">استشارات PMO (واتساب)</span>
      </a>
        </>
      )}
    </>
  );
}
