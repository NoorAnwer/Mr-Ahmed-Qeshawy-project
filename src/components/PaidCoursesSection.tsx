import React from 'react';
import {
  ArrowUpLeft,
  BookOpen,
  CheckCircle2,
  Clock,
  CreditCard,
  ExternalLink,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';
import {
  type CheckoutPlan,
  type CurrencyCode,
} from '../lib/pricing';
import { MEDIA_ASSETS } from '../lib/data';
import {
  PAYMENT_GATEWAY_META,
  buildSafePaymentGatewayUrl,
  normalizeLegacyMediaThumb,
  type PaidCourseItem,
} from '../lib/mediaLibrary';
import {
  formatDynamicPriceParts,
  sanitizeUrl,
} from '../lib/siteContent';
import { calculateRegionalInstallment } from '../lib/currencyConverter';
import { trackEvent } from '../lib/tracking';
import { BlurFadeIn, SafeImage } from './MotionPrimitives';
import { RegionalCurrencyBar } from './RegionalCurrencyBar';

interface PaidCoursesSectionProps {
  currency: CurrencyCode;
  onCurrencyChange: (c: CurrencyCode) => void;
  onOpenCheckout: (planId: CheckoutPlan['id']) => void;
}

export function PaidCoursesSection({
  currency,
  onCurrencyChange,
  onOpenCheckout,
}: PaidCoursesSectionProps) {
  const { content } = useSiteContent();
  const activeCourses = content.courses.paidCourses.filter((c) => c.active);

  if (activeCourses.length === 0) return null;

  const handleCheckoutClick = (course: PaidCourseItem) => {
    trackEvent('InitiateCheckout', {
      source: 'paid_courses_section',
      course_id: course.id,
      gateway_provider: course.paymentGatewayProvider,
      price_usd: course.priceUsd,
    });
    onOpenCheckout(course.linkedCheckoutPlanId);
  };

  return (
    <section
      id="paid-courses"
      data-testid="paid-courses-section"
      className="border-t border-slate-200/80 bg-white py-20 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <BlurFadeIn>
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#059669]">
                <CreditCard className="h-3.5 w-3.5" aria-hidden="true" />
                <span>الكورسات المدفوعة وبوابات الدفع المباشر · Paid Courses</span>
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
                برامج تدريبية مدفوعة مرتبطة ببوابات الدفع الإلكتروني الآمن
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[#475569] sm:text-base">
                احجز مقعدك أو افتح الوصول الفوري للدروس المدفوعة وأدوات التنفيذ عبر Paymob
                و Stripe و Tap و ميسّر أو الحجز المباشر داخل الموقع بعملتك المحلية.
              </p>
            </div>

            {/* Instant Regional Currency Switcher */}
            <RegionalCurrencyBar
              currency={currency}
              rates={content.pricing.rates}
              onChange={(next) => {
                onCurrencyChange(next);
                trackEvent('CurrencySwitch', {
                  currency: next,
                  source: 'paid_courses',
                });
              }}
              ariaLabel="تغيير عملة الكورسات المدفوعة"
            />
          </div>

          {/* Supported Payment Gateways Trust Strip */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-[#F8FAFC] px-4 py-3 text-xs text-[#475569]">
            <div className="flex items-center gap-2 font-semibold text-[#0F172A]">
              <ShieldCheck className="h-4 w-4 text-[#059669]" aria-hidden="true" />
              <span>دفع مشفّر وآمن عبر البوابات المعتمدة:</span>
            </div>
            <div className="flex flex-wrap items-center gap-3 font-mono-num text-[11px] font-bold text-[#0F172A]" dir="ltr">
              <span>Paymob</span>
              <span className="text-slate-300">·</span>
              <span>Stripe</span>
              <span className="text-slate-300">·</span>
              <span>Tap / Mada</span>
              <span className="text-slate-300">·</span>
              <span>Moyasar</span>
              <span className="text-slate-300">·</span>
              <span>Fawry</span>
            </div>
          </div>
        </BlurFadeIn>

        {/* Paid Courses Grid */}
        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {activeCourses.map((course, idx) => {
            const gatewayMeta = PAYMENT_GATEWAY_META[course.paymentGatewayProvider];
            const safeGatewayUrl = buildSafePaymentGatewayUrl(course);
            const priceParts = formatDynamicPriceParts(
              course.priceUsd,
              currency,
              content.pricing.rates
            );
            const compareParts =
              course.compareAtUsd && course.compareAtUsd > course.priceUsd
                ? formatDynamicPriceParts(
                    course.compareAtUsd,
                    currency,
                    content.pricing.rates
                  )
                : null;
            const courseInstallment = calculateRegionalInstallment(
              course.priceUsd,
              currency,
              content.pricing.rates
            );

            return (
              <BlurFadeIn key={course.id} delay={idx * 0.08}>
                <article
                  data-testid={`paid-course-card-${course.id}`}
                  className={`group flex h-full flex-col overflow-hidden rounded-[24px] border bg-white transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_24px_48px_-24px_rgba(15,23,42,0.2)] ${
                    course.featured
                      ? 'border-[#10B981] ring-1 ring-[#10B981]/25'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  {/* Thumbnail Header */}
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100">
                    <SafeImage
                      src={sanitizeUrl(
                        normalizeLegacyMediaThumb(course.thumbnail, MEDIA_ASSETS.ytAttribution),
                        MEDIA_ASSETS.ytAttribution
                      )}
                      alt={course.title}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/20 to-transparent"
                    />
                    <div className="absolute top-3.5 right-3.5 flex items-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#10B981] px-3 py-1 text-[11px] font-bold text-[#0F172A] shadow-sm">
                        {course.featured && <Sparkles className="h-3 w-3" aria-hidden="true" />}
                        <span>{course.badge}</span>
                      </span>
                    </div>
                    <div className="absolute bottom-3 right-3.5 left-3.5 flex items-center justify-between text-[11px] font-semibold text-white/95">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-emerald-300" aria-hidden="true" />
                        <span>{course.duration}</span>
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <BookOpen className="h-3.5 w-3.5 text-sky-300" aria-hidden="true" />
                        <span>{course.level}</span>
                      </span>
                    </div>
                  </div>

                  {/* Body */}
                  <div className="flex flex-1 flex-col justify-between p-6">
                    <div>
                      <h3 className="text-lg font-bold leading-snug text-[#0F172A]">
                        {course.title}
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#475569]">
                        {course.subtitle}
                      </p>

                      {/* Price Row */}
                      <div className="mt-4 rounded-2xl border border-slate-200 bg-[#F8FAFC] px-4 py-3">
                        <div className="flex items-baseline justify-between gap-2">
                          <div>
                            <span className="block text-[10px] font-semibold text-[#475569]">
                              قيمة الاشتراك ({currency})
                            </span>
                            <div className="mt-0.5 flex items-baseline gap-1.5">
                              <span
                                dir="ltr"
                                className="font-mono-num tabular-nums text-2xl font-extrabold text-[#0F172A]"
                              >
                                {priceParts.numberText}
                              </span>
                              {priceParts.suffixText && (
                                <span className="text-xs font-bold text-[#475569]">
                                  {priceParts.suffixText}
                                </span>
                              )}
                              {compareParts && (
                                <span
                                  dir="ltr"
                                  className="font-mono-num text-xs text-slate-400 line-through mr-1"
                                >
                                  {compareParts.numberText} {compareParts.suffixText}
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="text-left">
                            <span
                              dir="ltr"
                              className="font-mono-num block text-[11px] font-bold text-[#059669]"
                            >
                              {gatewayMeta.label}
                            </span>
                            <span className="block text-[10px] text-[#64748B]">
                              {safeGatewayUrl ? 'بوابة دفع مربوطة' : 'دفع وحجز فوري'}
                            </span>
                          </div>
                        </div>

                        {(currency !== 'USD' || courseInstallment) && (
                          <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-0.5 border-t border-slate-200/80 pt-2 text-[10.5px] text-[#475569]">
                            {currency !== 'USD' && (
                              <span>
                                المرجع:{' '}
                                <span dir="ltr" className="font-mono-num font-semibold text-[#0F172A]">
                                  ${course.priceUsd} USD
                                </span>
                              </span>
                            )}
                            {courseInstallment && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span>{courseInstallment.summaryArabic}</span>
                              </>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Highlights */}
                      <ul className="mt-4 space-y-2 text-xs text-[#334155]">
                        {course.highlights.map((item, hIdx) => (
                          <li key={hIdx} className="flex items-start gap-2 leading-relaxed">
                            <CheckCircle2
                              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#059669]"
                              aria-hidden="true"
                            />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Payment Gateway CTA */}
                    <div className="mt-6 space-y-2 border-t border-slate-100 pt-4">
                      {safeGatewayUrl ? (
                        <>
                          <a
                            href={safeGatewayUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            data-testid={`paid-course-gateway-link-${course.id}`}
                            onClick={() =>
                              trackEvent('InitiateCheckout', {
                                source: 'paid_course_external_gateway',
                                course_id: course.id,
                                gateway_provider: course.paymentGatewayProvider,
                              })
                            }
                            className="flex w-full items-center justify-center gap-2 rounded-full bg-[#10B981] px-5 py-3 text-xs font-bold text-[#0F172A] transition-colors hover:bg-[#059669] hover:text-white"
                          >
                            <CreditCard className="h-4 w-4" aria-hidden="true" />
                            <span>الدفع المباشر عبر {gatewayMeta.label}</span>
                            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                          </a>
                          <button
                            type="button"
                            onClick={() => handleCheckoutClick(course)}
                            className="flex w-full items-center justify-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2 text-[11px] font-semibold text-[#475569] hover:border-slate-300 hover:text-[#0F172A] cursor-pointer"
                          >
                            <span>أو حجز عبر نموذج الموقع / واتساب</span>
                            <ArrowUpLeft className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          data-testid={`paid-course-checkout-btn-${course.id}`}
                          onClick={() => handleCheckoutClick(course)}
                          className={`flex w-full items-center justify-center gap-2 rounded-full px-5 py-3 text-xs font-bold transition-colors cursor-pointer ${
                            course.featured
                              ? 'bg-[#10B981] text-[#0F172A] hover:bg-[#059669] hover:text-white'
                              : 'bg-[#0F172A] text-white hover:bg-[#10B981] hover:text-[#0F172A]'
                          }`}
                        >
                          <CreditCard className="h-4 w-4" aria-hidden="true" />
                          <span>اشترك وادفع الآن ({gatewayMeta.label})</span>
                        </button>
                      )}
                      <p className="text-center text-[10px] text-[#64748B]">
                        {course.gatewayLabel || gatewayMeta.methods}
                      </p>
                    </div>
                  </div>
                </article>
              </BlurFadeIn>
            );
          })}
        </div>
      </div>
    </section>
  );
}
