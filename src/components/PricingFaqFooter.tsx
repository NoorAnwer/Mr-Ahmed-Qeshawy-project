import React, { useEffect, useState } from 'react';
import {
  Check,
  ChevronDown,
  ArrowLeft,
  ArrowUpLeft,
  MessageCircle,
  Mail,
  Phone,
  Clock,
  ShieldCheck,
} from 'lucide-react';
import {
  AdvancedTierId,
  CHECKOUT_PLANS,
  CheckoutPlan,
  CurrencyCode,
  PAYMENT_METHODS,
  formatPriceParts,
  isValidEmail,
} from '../lib/pricing';
import { FAQ_ITEMS, SOCIAL_LINKS } from '../lib/data';
import { BlurFadeIn } from './MotionPrimitives';
import { buildWhatsAppUrl, getStoredUtmParams, trackEvent } from '../lib/tracking';

interface PricingFaqFooterProps {
  currency: CurrencyCode;
  onCurrencyChange: (c: CurrencyCode) => void;
  advancedTier: AdvancedTierId;
  onAdvancedTierChange: (tier: AdvancedTierId) => void;
  onOpenCheckout: (planId: CheckoutPlan['id']) => void;
  onOpenConsult: (serviceName: string) => void;
}

const CONSULT_SERVICES = [
  'تأسيس PMO',
  'تخطيط استراتيجي',
  'تدقيق تسويقي',
  'إرشاد تنفيذي',
];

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
  currency,
  onCurrencyChange,
  advancedTier,
  onAdvancedTierChange,
  onOpenCheckout,
  onOpenConsult,
}: PricingFaqFooterProps) {
  const [openFaqIdx, setOpenFaqIdx] = useState<number>(0);
  const [selectedConsultService, setSelectedConsultService] =
    useState<string>('تأسيس PMO');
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

  const starterPlan = CHECKOUT_PLANS['starter-toolkit'];
  const activeAdvancedPlan =
    advancedTier === 'cohort'
      ? CHECKOUT_PLANS['advanced-cohort']
      : CHECKOUT_PLANS['advanced-self'];

  const handleCurrencyToggle = (next: CurrencyCode) => {
    onCurrencyChange(next);
    trackEvent('CurrencySwitch', { currency: next });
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

  const waConsultUrl = buildWhatsAppUrl(
    `مرحباً م. أحمد القيشاوي، أرغب في الاستفسار عن خدمة: ${selectedConsultService}`,
    getStoredUtmParams()
  );

  return (
    <>
      {/* O. SELF-SERVE PRICING & DUAL-TRACK CHECKOUT */}
      <section
        id="pricing"
        className="border-t border-slate-200/80 bg-white py-20 lg:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <BlurFadeIn>
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold text-[#059669]">
                  تسجيل فوري وشفاف · بدون تعقيد
                </p>
                <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl lg:text-4xl">
                  اختر مسار الاستثمار المناسب لك
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#475569] sm:text-base">
                  وصول فوري للكورسات والأدوات بالدولار أو الجنيه المصري، أو تواصل مباشر
                  للاستشارات المؤسسية ومكاتب PMO في القاهرة والرياض ودبي.
                </p>
              </div>

              {/* Currency Switcher */}
              <div
                role="group"
                aria-label="اختيار العملة"
                className="inline-flex w-fit items-center rounded-full border border-slate-200 bg-[#F8FAFC] p-1"
              >
                <button
                  type="button"
                  onClick={() => handleCurrencyToggle('USD')}
                  aria-pressed={currency === 'USD'}
                  className={`whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                    currency === 'USD'
                      ? 'bg-[#0F172A] text-white'
                      : 'text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  <span dir="ltr" className="font-mono-num">
                    USD $
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => handleCurrencyToggle('EGP')}
                  aria-pressed={currency === 'EGP'}
                  className={`whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                    currency === 'EGP'
                      ? 'bg-[#0F172A] text-white'
                      : 'text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  <span dir="ltr" className="font-mono-num">
                    EGP
                  </span>{' '}
                  ج.م
                </button>
              </div>
            </div>
          </BlurFadeIn>

          {/* 3-Column Pricing Grid */}
          <div className="mt-12 grid grid-cols-1 items-stretch gap-6 lg:grid-cols-3">
            {/* 1. Starter Toolkit ($29) */}
            <BlurFadeIn delay={0.05}>
              <div className="flex h-full flex-col justify-between rounded-[24px] border border-slate-200 bg-[#F8FAFC] p-7">
                <div>
                  <p className="text-xs font-semibold text-[#0284C7]">
                    للمبتدئين والطلاب الجامعيين
                  </p>
                  <h3 className="mt-2 text-xl font-bold text-[#0F172A]">
                    حزمة الأدوات والتأسيس
                  </h3>
                  <p className="mt-1 text-xs text-[#475569]">Starter Toolkit</p>

                  <div className="mt-5 flex items-baseline gap-2">
                    <span
                      data-testid="price-starter"
                      className="inline-flex items-baseline gap-1.5 text-[#0F172A]"
                    >
                      <span dir="ltr" className="font-mono-num text-4xl font-bold">
                        {formatPriceParts(starterPlan.priceUsd, currency).numberText}
                      </span>
                      {formatPriceParts(starterPlan.priceUsd, currency).suffixText && (
                        <span className="text-lg font-bold">
                          {formatPriceParts(starterPlan.priceUsd, currency).suffixText}
                        </span>
                      )}
                    </span>
                    <span className="text-xs text-[#475569]">دفع لمرة واحدة</span>
                  </div>

                  <p className="mt-3 text-sm leading-relaxed text-[#475569]">
                    ابدأ بأدوات التنفيذ الأساسية: حاسبة ROAS و CAC، قوالب Media Plan،
                    ودليل قراءة الأرقام لتضع قدمك على الطريق الصحيح.
                  </p>

                  <ul className="mt-6 space-y-3 border-t border-slate-200 pt-5 text-sm text-[#0F172A]">
                    {starterPlan.includes.map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <Check
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#059669]"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenCheckout('starter-toolkit')}
                  className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-full border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-[#0F172A] transition-colors hover:border-[#0F172A] hover:bg-[#0F172A] hover:text-white cursor-pointer"
                >
                  <span>احصل على حزمة الأدوات فوراً</span>
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </BlurFadeIn>

            {/* 2. Featured Dark Card: Advanced Course ($149 / $249 Toggle) */}
            <BlurFadeIn delay={0.12}>
              <div className="flex h-full flex-col justify-between rounded-[24px] border border-slate-800 bg-[#0F172A] p-7 text-white shadow-lg">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-[#10B981]">
                      الأكثر طلباً · التنفيذ المقيّم
                    </p>
                    <span className="text-xs text-slate-300">شهادة Special Course</span>
                  </div>
                  <h3 className="mt-2 text-xl font-bold text-white">
                    الكورس المتقدم — التنفيذ المقيّم
                  </h3>

                  {/* Tier Switcher */}
                  <div
                    role="group"
                    aria-label="اختيار نظام دراسة الكورس المتقدم"
                    className="mt-4 grid grid-cols-2 gap-1 rounded-xl bg-slate-800/90 p-1"
                  >
                    <button
                      type="button"
                      onClick={() => onAdvancedTierChange('self-paced')}
                      aria-pressed={advancedTier === 'self-paced'}
                      className={`rounded-lg px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                        advancedTier === 'self-paced'
                          ? 'bg-white text-[#0F172A]'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      ذاتي + الأدوات والمهام
                    </button>
                    <button
                      type="button"
                      onClick={() => onAdvancedTierChange('cohort')}
                      aria-pressed={advancedTier === 'cohort'}
                      className={`rounded-lg px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                        advancedTier === 'cohort'
                          ? 'bg-[#10B981] text-[#0F172A]'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      الدفعة التطبيقية + تقييم شخصي
                    </button>
                  </div>

                  <div className="mt-5 flex items-baseline gap-2">
                    <span
                      data-testid="price-advanced"
                      className="inline-flex items-baseline gap-1.5 text-white"
                    >
                      <span dir="ltr" className="font-mono-num text-4xl font-bold">
                        {formatPriceParts(activeAdvancedPlan.priceUsd, currency).numberText}
                      </span>
                      {formatPriceParts(activeAdvancedPlan.priceUsd, currency).suffixText && (
                        <span className="text-lg font-bold text-slate-200">
                          {formatPriceParts(activeAdvancedPlan.priceUsd, currency).suffixText}
                        </span>
                      )}
                    </span>
                    <span className="text-xs text-slate-300">
                      {advancedTier === 'cohort' ? 'دفعة 8 أسابيع + Q&A' : 'وصول مدى الحياة'}
                    </span>
                  </div>

                  <p className="mt-3 text-sm leading-relaxed text-slate-300">
                    {activeAdvancedPlan.subtitle}
                  </p>

                  <ul className="mt-6 space-y-3 border-t border-slate-800 pt-5 text-sm text-slate-100">
                    {activeAdvancedPlan.includes.map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <Check
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#10B981]"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenCheckout(activeAdvancedPlan.id)}
                  className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#10B981] px-5 py-3.5 text-sm font-bold text-[#0F172A] transition-colors hover:bg-[#34D399] cursor-pointer"
                >
                  <span>اشترك الآن وابدأ التطبيق</span>
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </BlurFadeIn>

            {/* 3. Corporate PMO Consulting & 1:1 Mentorship */}
            <BlurFadeIn delay={0.19}>
              <div className="flex h-full flex-col justify-between rounded-[24px] border border-slate-200 bg-[#F8FAFC] p-7">
                <div>
                  <p className="text-xs font-semibold text-[#0284C7]">
                    القاهرة · الرياض · دبي (حضوري وعن بُعد)
                  </p>
                  <h3 className="mt-2 text-xl font-bold text-[#0F172A]">
                    الاستشارات المؤسسية (PMO) والتوجيه الفردي
                  </h3>
                  <div className="mt-5">
                    <span className="text-2xl font-bold text-[#0F172A]">
                      حسب نطاق المشروع
                    </span>
                    <p className="mt-1 text-xs text-[#475569]">
                      عرض فني ومالي مخصص بعد مكالمة التشخيص
                    </p>
                  </div>

                  {/* Pre-filled Service Selector */}
                  <div className="mt-5">
                    <p className="text-xs font-semibold text-[#0F172A]">
                      اختر نوع الاستشارة المطلوبة:
                    </p>
                    <div className="mt-2.5 grid grid-cols-2 gap-2">
                      {CONSULT_SERVICES.map((srv) => {
                        const active = selectedConsultService === srv;
                        return (
                          <button
                            key={srv}
                            type="button"
                            onClick={() => setSelectedConsultService(srv)}
                            className={`rounded-xl border px-3 py-2 text-xs font-medium transition-colors cursor-pointer ${
                              active
                                ? 'border-[#0F172A] bg-[#0F172A] text-white'
                                : 'border-slate-200 bg-white text-[#475569] hover:border-slate-300'
                            }`}
                          >
                            {srv}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <ul className="mt-6 space-y-2.5 border-t border-slate-200 pt-5 text-sm text-[#0F172A]">
                    <li className="flex items-start gap-2.5">
                      <Check
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#059669]"
                        aria-hidden="true"
                      />
                      <span>تأسيس وهيكلة مكاتب PMO وتدقيق الفرق التسويقية</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <Check
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#059669]"
                        aria-hidden="true"
                      />
                      <span>توجيه فردي 1:1 للمؤسسين والتنفيذيين والمهندسين</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <Check
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#059669]"
                        aria-hidden="true"
                      />
                      <span>متابعة مباشرة عبر واتساب ومؤشرات KPIs واضحة</span>
                    </li>
                  </ul>
                </div>

                <div className="mt-8 flex flex-col gap-2.5">
                  <button
                    type="button"
                    onClick={() => onOpenConsult(selectedConsultService)}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#0F172A] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-slate-800 cursor-pointer"
                  >
                    <span>اطلب عرض استشارة ({selectedConsultService})</span>
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <a
                    href={waConsultUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() =>
                      trackEvent('ContactWhatsApp', {
                        source: 'pricing_card',
                        service: selectedConsultService,
                      })
                    }
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-emerald-300 bg-emerald-50 px-5 py-2.5 text-xs font-semibold text-[#059669] transition-colors hover:bg-emerald-100"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    <span>
                      تواصل مباشر عبر واتساب (<span dir="ltr" className="font-mono-num">+201060623482</span>)
                    </span>
                  </a>
                </div>
              </div>
            </BlurFadeIn>
          </div>

          {/* Payment Methods Strip */}
          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-[#F8FAFC] px-6 py-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#0F172A]">
              <ShieldCheck className="h-4 w-4 text-[#059669]" aria-hidden="true" />
              <span>بوابات دفع آمنة وتفعيل فوري داخل مصر والخليج والعالم:</span>
            </div>
            <div
              dir="ltr"
              className="flex flex-wrap items-center gap-3 font-mono-num text-xs font-medium text-[#475569]"
            >
              {PAYMENT_METHODS.map((pm, idx) => (
                <React.Fragment key={pm.id}>
                  <span>{pm.badge}</span>
                  {idx < PAYMENT_METHODS.length - 1 && (
                    <span className="text-slate-300" aria-hidden="true">
                      /
                    </span>
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* P. INTERACTIVE FAQ ACCORDION + DARK FINAL CTA BAND WITH ROTATING BADGE */}
      <section className="border-t border-slate-200/80 bg-[#F8FAFC] py-20 lg:py-24">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <BlurFadeIn>
            <div className="text-center">
              <p className="text-xs font-semibold text-[#0284C7]">إجابات واضحة ومباشرة</p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
                الأسئلة الشائعة حول مختبر القيشاوي
              </h2>
            </div>
          </BlurFadeIn>

          <div className="mt-10 divide-y divide-slate-200 rounded-[24px] border border-slate-200 bg-white">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div key={item.question}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqIdx(isOpen ? -1 : idx)}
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
            })}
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

      {/* Q. FOOTER (Live Regional Clocks + All 6 Verified Social Links + Newsletter + Giant Wordmark) */}
      <footer className="border-t border-slate-200 bg-white pt-16 pb-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Live Regional Clocks Bar */}
          <div className="grid grid-cols-1 gap-4 rounded-2xl border border-slate-200 bg-[#F8FAFC] p-5 sm:grid-cols-3">
            <div className="flex items-center justify-between sm:border-l sm:border-slate-200 sm:pl-5">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#0F172A]">
                <Clock className="h-4 w-4 text-[#059669]" aria-hidden="true" />
                <span>القاهرة (EET)</span>
              </div>
              <span dir="ltr" className="font-mono-num text-sm font-semibold text-[#0F172A]">
                {clocks.cairo}
              </span>
            </div>
            <div className="flex items-center justify-between sm:border-l sm:border-slate-200 sm:pl-5">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#0F172A]">
                <Clock className="h-4 w-4 text-[#0284C7]" aria-hidden="true" />
                <span>الرياض (AST)</span>
              </div>
              <span dir="ltr" className="font-mono-num text-sm font-semibold text-[#0F172A]">
                {clocks.riyadh}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#0F172A]">
                <Clock className="h-4 w-4 text-[#059669]" aria-hidden="true" />
                <span>دبي (GST)</span>
              </div>
              <span dir="ltr" className="font-mono-num text-sm font-semibold text-[#0F172A]">
                {clocks.dubai}
              </span>
            </div>
          </div>

          {/* Main Footer Grid */}
          <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-12">
            {/* Brand & Contact */}
            <div className="lg:col-span-4">
              <p className="text-base font-bold text-[#0F172A]">
                م. أحمد عمر القيشاوي · Special Course Academy
              </p>
              <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                مختبر النمو الحديث لتعليم تسويق النمو والميديا باينج بالتنفيذ والأدوات
                والمهام المقيّمة، واستشارات مكاتب PMO في القاهرة والرياض ودبي.
              </p>
              <div className="mt-5 space-y-2.5 text-sm">
                <a
                  href="mailto:info@qeshawy.com"
                  className="flex items-center gap-2 text-[#0F172A] hover:text-[#059669]"
                >
                  <Mail className="h-4 w-4 text-[#0284C7]" aria-hidden="true" />
                  <span dir="ltr" className="font-mono-num">
                    info@qeshawy.com
                  </span>
                </a>
                <a
                  href="https://wa.me/201060623482"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackEvent('ContactWhatsApp', { source: 'footer_phone' })}
                  className="flex items-center gap-2 text-[#0F172A] hover:text-[#059669]"
                >
                  <Phone className="h-4 w-4 text-[#059669]" aria-hidden="true" />
                  <span dir="ltr" className="font-mono-num">
                    +201060623482
                  </span>
                </a>
              </div>
            </div>

            {/* 6 Verified Social Channels */}
            <div className="lg:col-span-4">
              <h3 className="text-sm font-bold text-[#0F172A]">
                القنوات الرسمية الموثقة
              </h3>
              <ul className="mt-4 grid grid-cols-2 gap-2.5 text-sm">
                {SOCIAL_LINKS.map((soc) => (
                  <li key={soc.id}>
                    <a
                      href={soc.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex flex-col rounded-xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5 transition-colors hover:border-[#10B981] hover:bg-white"
                    >
                      <span className="text-xs font-semibold text-[#0F172A]">
                        {soc.name}
                      </span>
                      <span
                        dir="ltr"
                        className="font-mono-num truncate text-[11px] text-[#475569] text-right"
                      >
                        {soc.handle}
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Newsletter Signup */}
            <div className="lg:col-span-4">
              <h3 className="text-sm font-bold text-[#0F172A]">
                انضمام للنشرة المتخصصة
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[#475569]">
                رسالة أسبوعية واحدة تحتوي على دراسة حالة حقيقية، أداة مجانية، أو تحليل
                حملة من أسواق القاهرة والرياض ودبي.
              </p>

              {newsletterSuccess ? (
                <div
                  role="status"
                  className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs font-semibold text-[#059669]"
                >
                  تم تسجيل بريدك بنجاح في نشرة مختبر القيشاوي الأسبوعية.
                </div>
              ) : (
                <form onSubmit={handleNewsletterSubmit} noValidate className="mt-4">
                  <label htmlFor="newsletter-email" className="sr-only">
                    البريد الإلكتروني للنشرة
                  </label>
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <input
                      id="newsletter-email"
                      type="email"
                      dir="ltr"
                      value={newsletterEmail}
                      onChange={(e) => setNewsletterEmail(e.target.value)}
                      placeholder="you@company.com"
                      className="flex-1 rounded-full border border-slate-300 bg-[#F8FAFC] px-4 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#10B981] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#10B981]/30"
                    />
                    <button
                      type="submit"
                      className="whitespace-nowrap rounded-full bg-[#0F172A] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-slate-800 cursor-pointer"
                    >
                      انضمام للنشرة
                    </button>
                  </div>
                  {newsletterError && (
                    <p role="alert" className="mt-2 text-xs font-medium text-red-600">
                      {newsletterError}
                    </p>
                  )}
                </form>
              )}
            </div>
          </div>

          {/* Copyright Row */}
          <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-6 text-xs text-[#475569]">
            <p>
              © <span dir="ltr" className="font-mono-num">2026</span> Qeshawy — مختبر
              النمو الحديث • Special Course Academy. جميع الحقوق محفوظة.
            </p>
            <div className="flex items-center gap-4">
              <a href="#courses" className="hover:text-[#0F172A]">
                الكورسات
              </a>
              <a href="#pricing" className="hover:text-[#0F172A]">
                الأسعار
              </a>
              <a href="#about" className="hover:text-[#0F172A]">
                الاعتمادات
              </a>
            </div>
          </div>

          {/* Giant Subtle Edge-to-Edge QESHAWY Wordmark */}
          <div
            aria-hidden="true"
            dir="ltr"
            className="mt-8 select-none overflow-hidden text-center font-mono-num text-[clamp(3.2rem,14vw,11.5rem)] font-bold leading-[0.88] tracking-[0.06em] text-slate-900/[0.06]"
          >
            QESHAWY
          </div>
        </div>
      </footer>

      {/* Floating WhatsApp Button (strictly for consulting/PMO inquiries, bottom-6 left-6) */}
      <a
        href={buildWhatsAppUrl(
          'مرحباً م. أحمد القيشاوي، أرغب في الاستفسار عن استشارات الشركات (PMO) أو التوجيه الفردي.',
          getStoredUtmParams()
        )}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => trackEvent('ContactWhatsApp', { source: 'floating_pmo_button' })}
        aria-label="استشارات PMO عبر واتساب"
        className="fixed bottom-6 left-6 z-40 inline-flex items-center gap-2 rounded-full bg-[#10B981] px-4 py-3 text-xs font-bold text-[#0F172A] shadow-lg transition-transform hover:scale-105 hover:bg-[#059669] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#059669]"
      >
        <MessageCircle className="h-4 w-4" aria-hidden="true" />
        <span className="hidden sm:inline whitespace-nowrap">استشارات PMO (واتساب)</span>
      </a>
    </>
  );
}
