import React, { useEffect, useState } from 'react';
import {
  ChevronDown,
  ArrowLeft,
  ArrowUpLeft,
  MessageCircle,
  Mail,
  Phone,
  Clock,
  Search,
  X,
} from 'lucide-react';
import {
  AdvancedTierId,
  CheckoutPlan,
  CurrencyCode,
  isValidEmail,
} from '../lib/pricing';
import { filterFaqItems } from '../lib/data';
import { useSiteContent } from '../context/SiteContentContext';
import { sanitizeUrl } from '../lib/siteContent';
import {
  buildPlanSelectionAction,
  type QeshawyPaymentMode,
  type QeshawyPlan,
} from '../types/pricing';
import { BlurFadeIn } from './MotionPrimitives';
import { QeshawyPricing } from './QeshawyPricing';
import RidgelineDitherFooter, {
  RidgelineColumn,
  RidgelineSocial,
  RidgelineSocialIcon,
} from './RidgelineDitherFooter';
import { buildWhatsAppUrl, getStoredUtmParams, trackEvent } from '../lib/tracking';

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
  const faqItems = content.proof.faqs;
  const socialLinks = content.social.links;
  const glassPricing = content.pricing.glassPricing;

  const [openFaqQuestion, setOpenFaqQuestion] = useState<string>(
    faqItems[0]?.question ?? ''
  );
  const [faqQuery, setFaqQuery] = useState<string>('');
  const [clocks, setClocks] = useState(getCityTimes);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterError, setNewsletterError] = useState('');
  const [newsletterSuccess, setNewsletterSuccess] = useState(false);

  const filteredFaqItems = filterFaqItems(faqItems, faqQuery);

  const handleFaqSearchChange = (value: string) => {
    setFaqQuery(value);
    const matches = filterFaqItems(faqItems, value);
    if (value.trim() && matches.length > 0) {
      setOpenFaqQuestion(matches[0].question);
    } else if (!value.trim() && !openFaqQuestion && faqItems[0]) {
      setOpenFaqQuestion(faqItems[0].question);
    }
  };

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


      {/* P. INTERACTIVE FAQ ACCORDION + DARK FINAL CTA BAND WITH ROTATING BADGE */}
      <section id="faq" className="scroll-mt-24 border-t border-slate-200/80 bg-[#F8FAFC] py-20 lg:py-24">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <BlurFadeIn>
            <div className="text-center">
              <p className="text-xs font-semibold text-[#0284C7]">إجابات واضحة ومباشرة</p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
                الأسئلة الشائعة حول مختبر القيشاوي
              </h2>
            </div>
          </BlurFadeIn>

          {/* Real-Time FAQ Search Input */}
          <div className="mt-8">
            <label htmlFor="faq-search-input" className="sr-only">
              ابحث في الأسئلة الشائعة
            </label>
            <div className="relative">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#475569]"
              />
              <input
                id="faq-search-input"
                type="text"
                role="searchbox"
                value={faqQuery}
                onChange={(e) => handleFaqSearchChange(e.target.value)}
                placeholder="ابحث في الأسئلة الشائعة (مثال: الدفع، InstaPay، الشهادة، المبتدئين، PMO)..."
                className="w-full rounded-2xl border border-slate-200 bg-white py-3.5 pr-11 pl-11 text-sm text-[#0F172A] placeholder:text-slate-400 transition-colors focus:border-[#10B981] focus:outline-none focus:ring-2 focus:ring-[#10B981]/25"
              />
              {faqQuery && (
                <button
                  type="button"
                  onClick={() => handleFaqSearchChange('')}
                  aria-label="مسح البحث في الأسئلة الشائعة"
                  className="absolute left-3 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-[#475569] transition-colors hover:bg-slate-100 hover:text-[#0F172A] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10B981]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>

            {faqQuery.trim() !== '' && (
              <p
                aria-live="polite"
                className="mt-2.5 px-1 text-xs font-medium text-[#475569]"
              >
                عرض{' '}
                <span dir="ltr" className="font-mono-num font-semibold text-[#0F172A]">
                  {filteredFaqItems.length}
                </span>{' '}
                من أصل{' '}
                <span dir="ltr" className="font-mono-num font-semibold text-[#0F172A]">
                  {faqItems.length}
                </span>{' '}
                أسئلة
              </p>
            )}
          </div>

          <div className="mt-4 divide-y divide-slate-200 rounded-[24px] border border-slate-200 bg-white">
            {filteredFaqItems.length > 0 ? (
              filteredFaqItems.map((item) => {
                const isOpen = openFaqQuestion === item.question;
                return (
                  <div key={item.question}>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() =>
                        setOpenFaqQuestion(isOpen ? '' : item.question)
                      }
                      className="flex w-full items-center justify-between gap-4 px-6 py-5 text-right transition-colors hover:bg-slate-50/80 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#10B981]"
                    >
                      <span className="text-sm font-bold text-[#0F172A] sm:text-base">
                        {item.question}
                      </span>
                      <ChevronDown
                        className={`h-5 w-5 shrink-0 text-[#475569] transition-transform duration-200 ${
                          isOpen ? 'rotate-180 text-[#059669]' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                    {isOpen && (
                      <div className="px-6 pb-5 text-sm leading-relaxed text-[#475569]">
                        {item.answer}
                      </div>
                    )}
                  </div>
                );
              })
            ) : (
              <div className="px-6 py-10 text-center">
                <p className="text-sm font-semibold text-[#0F172A]">
                  لم نجد سؤالاً مطابقاً لـ «{faqQuery.trim()}»
                </p>
                <p className="mt-1.5 text-xs text-[#475569]">
                  جرّب كلمة بحث أخرى مثل: الدفع، الشهادة، الأدوات، المبتدئين، أو PMO.
                </p>
                <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleFaqSearchChange('')}
                    className="rounded-full border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-[#0F172A] transition-colors hover:bg-slate-50 cursor-pointer"
                  >
                    عرض جميع الأسئلة
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenConsult('تدقيق تسويقي')}
                    className="rounded-full bg-[#0F172A] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800 cursor-pointer"
                  >
                    اسأل فريق القيشاوي مباشرة
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Rounded Dark #0F172A Final CTA Band with Rotating Circular Badge */}
        <div className="mx-auto mt-16 max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="dark-grid-surface relative overflow-hidden rounded-[32px] border border-slate-800 px-6 py-12 sm:px-12 sm:py-16">
            <div className="flex flex-col items-start justify-between gap-10 lg:flex-row lg:items-center">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold text-[#10B981]">
                  مع القيشاوي… التسويق أسهل لما تمشيه صح
                </p>
                <h2 className="mt-3 text-3xl font-bold leading-tight text-white sm:text-4xl">
                  جاهز تبدأ تنفيذ صح بأرقام حقيقية؟
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-slate-300 sm:text-base">
                  انضم إلى أكثر من 500 متدرب ورائد أعمال في القاهرة والرياض ودبي، واحصل
                  على المنهج التطبيقي والأدوات الجاهزة والمهام المقيّمة الآن.
                </p>

                <div className="mt-7 flex flex-wrap items-center gap-3.5">
                  <button
                    type="button"
                    onClick={() => onOpenCheckout('advanced-cohort')}
                    className="inline-flex items-center gap-2 rounded-full bg-[#10B981] px-6 py-3.5 text-sm font-bold text-[#0F172A] transition-colors hover:bg-[#34D399] cursor-pointer"
                  >
                    <span>احجز مقعدك في الدفعة التطبيقية</span>
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenConsult('تأسيس PMO')}
                    className="inline-flex items-center gap-2 rounded-full border border-slate-600 bg-slate-900/60 px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:border-slate-400 hover:bg-slate-800 cursor-pointer"
                  >
                    <span>احجز استشارة للشركات (PMO)</span>
                  </button>
                </div>
              </div>

              {/* Rotating Circular Emerald Badge */}
              <button
                type="button"
                onClick={() => onOpenCheckout('advanced-cohort')}
                aria-label="احجز مقعدك وابدأ الآن"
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
                      احجز مقعدك • ابدأ الآن • احجز مقعدك • ابدأ الآن •
                    </textPath>
                  </text>
                </svg>
                <span className="absolute flex h-14 w-14 items-center justify-center rounded-full bg-[#10B981] text-[#0F172A] shadow-md transition-transform group-hover:scale-110">
                  <ArrowUpLeft className="h-6 w-6" aria-hidden="true" />
                </span>
              </button>
            </div>
          </div>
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
