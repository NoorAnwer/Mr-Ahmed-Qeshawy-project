import React, { useEffect, useState } from 'react';
import {
  X,
  CheckCircle2,
  ShieldCheck,
  ExternalLink,
  MessageCircle,
  Play,
  Lock,
  Download,
  FileText,
  Loader2,
  Tag,
  MapPin,
  ArrowLeft,
  Unlock,
} from 'lucide-react';
import {
  CheckoutPlan,
  ConsultBriefRecord,
  CurrencyCode,
  OrderInvoiceRecord,
  PAYMENT_METHODS,
  PaymentMethodId,
  buildConsultBriefHtml,
  buildOrderInvoiceHtml,
  buildOrderWhatsAppMessage,
  convertPrice,
  isValidEmail,
  validateCheckoutForm,
  validateConsultForm,
} from '../lib/pricing';
import { triggerBrowserDownload } from '../lib/growthLabTools';
import {
  buildWhatsAppUrl,
  getStoredReferralAttribution,
  getStoredUtmParams,
  trackEvent,
} from '../lib/tracking';
import {
  createConsultLeadInFirestore,
  createOrderLeadInFirestore,
} from '../lib/crmLeads';
import {
  inferBuyerLocationFromCurrency,
  normalizePromoCode,
  validateAndApplyDiscountCode,
  type AppliedDiscountResult,
} from '../lib/marketingAffiliate';
import { useSiteContent } from '../context/SiteContentContext';
import { formatDynamicPrice, sanitizeUrl } from '../lib/siteContent';
import {
  REGIONAL_CURRENCY_META,
  calculateRegionalInstallment,
  getRankedPaymentMethodsForCurrency,
} from '../lib/currencyConverter';
import { SafeImage } from './MotionPrimitives';
import { RegionalCurrencyBar } from './RegionalCurrencyBar';
import {
  loadStudentPortalState,
  unlockCoursesAfterPayment,
} from '../lib/studentPortal';

/* ============================================================================
   1. INSTANT SELF-SERVE CHECKOUT MODAL
   ============================================================================ */
interface CheckoutModalProps {
  planId: CheckoutPlan['id'] | null;
  currency: CurrencyCode;
  onCurrencyChange: (c: CurrencyCode) => void;
  onClose: () => void;
  paidCourseContext?: { paidCourseId: string; title: string } | null;
  onEnterUnlockedCourses?: (primaryCourseId?: string) => void;
}

export function CheckoutModal({
  planId,
  currency,
  onCurrencyChange,
  onClose,
  paidCourseContext = null,
  onEnterUnlockedCourses,
}: CheckoutModalProps) {
  const { content } = useSiteContent();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodId>(
    () => REGIONAL_CURRENCY_META[currency].defaultPaymentMethod
  );
  const [userPickedPayment, setUserPickedPayment] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [confirmedOrder, setConfirmedOrder] = useState<OrderInvoiceRecord | null>(
    null
  );
  const [submittingOrder, setSubmittingOrder] = useState(false);
  const [orderSyncStatus, setOrderSyncStatus] = useState<'synced' | 'local' | null>(null);
  const [invoiceDownloaded, setInvoiceDownloaded] = useState(false);
  const [unlockedPrimaryCourseId, setUnlockedPrimaryCourseId] = useState<string>('growth-masterclass');
  const [buyerLocation, setBuyerLocation] = useState<string>(() =>
    inferBuyerLocationFromCurrency(currency)
  );
  const [discountInput, setDiscountInput] = useState('');
  const [appliedDiscount, setAppliedDiscount] = useState<AppliedDiscountResult | null>(null);
  const [discountError, setDiscountError] = useState('');

  const plan = planId ? content.pricing.plans[planId] : null;
  const rates = content.pricing.rates;

  useEffect(() => {
    if (planId && plan) {
      setErrors({});
      setConfirmedOrder(null);
      setOrderSyncStatus(null);
      setSubmittingOrder(false);
      setInvoiceDownloaded(false);
      setUserPickedPayment(false);
      setPaymentMethod(REGIONAL_CURRENCY_META[currency].defaultPaymentMethod);
      setBuyerLocation(inferBuyerLocationFromCurrency(currency));
      setDiscountError('');

      // Auto-apply affiliate referral discount code when visitor arrived via a marketer link
      const storedRef = getStoredReferralAttribution();
      if (storedRef?.discountCode) {
        setDiscountInput(storedRef.discountCode);
        const result = validateAndApplyDiscountCode(
          storedRef.discountCode,
          plan.id,
          plan.priceUsd,
          content.marketing
        );
        if (result.valid) {
          setAppliedDiscount(result);
        } else {
          setAppliedDiscount(null);
        }
      } else {
        setDiscountInput('');
        setAppliedDiscount(null);
      }

      trackEvent('InitiateCheckout', {
        plan_id: plan.id,
        plan_name: plan.name,
        price_usd: plan.priceUsd,
        currency,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [planId]);

  useEffect(() => {
    if (!planId || userPickedPayment) return;
    setPaymentMethod(REGIONAL_CURRENCY_META[currency].defaultPaymentMethod);
    setBuyerLocation(inferBuyerLocationFromCurrency(currency));
  }, [currency, planId, userPickedPayment]);

  if (!planId || !plan) return null;

  const finalPriceUsd = appliedDiscount?.valid
    ? appliedDiscount.finalPriceUsd
    : plan.priceUsd;
  const discountAmountUsd = appliedDiscount?.valid
    ? appliedDiscount.discountAmountUsd
    : 0;

  const handleApplyDiscount = () => {
    const code = normalizePromoCode(discountInput);
    const result = validateAndApplyDiscountCode(
      code,
      plan.id,
      plan.priceUsd,
      content.marketing
    );
    if (result.valid) {
      setAppliedDiscount(result);
      setDiscountError('');
      setDiscountInput(result.code);
    } else {
      setAppliedDiscount(null);
      setDiscountError(result.error || 'كود الخصم غير صالح.');
    }
  };

  const handleRemoveDiscount = () => {
    setAppliedDiscount(null);
    setDiscountInput('');
    setDiscountError('');
  };

  const rankedMethods = getRankedPaymentMethodsForCurrency(currency);
  const installmentPreview = calculateRegionalInstallment(
    finalPriceUsd,
    currency,
    rates
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submittingOrder) return;
    const validation = validateCheckoutForm({
      fullName,
      email,
      phone,
      paymentMethod,
    });
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    setSubmittingOrder(true);
    const orderId = `QSH-${Math.floor(100000 + Math.random() * 900000)}`;
    const nowIso = new Date().toISOString();
    const issuedAt = nowIso.slice(0, 10);
    const pmObj =
      PAYMENT_METHODS.find((m) => m.id === paymentMethod) ?? PAYMENT_METHODS[0];
    const storedRef = getStoredReferralAttribution();
    const linkedAffiliateId = appliedDiscount?.affiliateId || storedRef?.marketerId || '';
    const linkedAffiliateName = appliedDiscount?.affiliateName || storedRef?.marketerName || '';
    const linkedAffiliateSlug = appliedDiscount?.affiliateSlug || storedRef?.marketerSlug || '';
    const trafficSource =
      linkedAffiliateId || linkedAffiliateSlug || appliedDiscount?.code
        ? 'affiliate'
        : storedRef?.channel || 'direct';
    const safeLocation = buyerLocation.trim() || inferBuyerLocationFromCurrency(currency);

    const orderRecord: OrderInvoiceRecord = {
      orderId,
      issuedAt,
      fullName: fullName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      planId: plan.id,
      planName: plan.name,
      billingNote: plan.billingNote,
      includes: plan.includes,
      priceUsd: finalPriceUsd,
      currency,
      paymentMethodLabel: pmObj.label,
    };

    const rate = currency === 'USD' ? 1 : rates[currency];
    const amountLocal =
      currency === 'USD'
        ? Math.round(finalPriceUsd)
        : Math.round(finalPriceUsd * (Number.isFinite(rate) && rate > 0 ? rate : 1)) ||
          convertPrice(finalPriceUsd, currency);

    const syncResult = await createOrderLeadInFirestore({
      orderId,
      fullName: orderRecord.fullName,
      email: orderRecord.email,
      phone: orderRecord.phone,
      planId: plan.id,
      planName: plan.name,
      priceUsd: finalPriceUsd,
      currency,
      amountLocal,
      paymentMethod,
      paymentMethodLabel: pmObj.label,
      issuedAt,
      utm: getStoredUtmParams(),
      originalPriceUsd: plan.priceUsd,
      discountCode: appliedDiscount?.valid ? appliedDiscount.code : '',
      discountPercent: appliedDiscount?.valid ? appliedDiscount.discountPercent : 0,
      discountAmountUsd,
      affiliateId: linkedAffiliateId,
      affiliateName: linkedAffiliateName,
      affiliateSlug: linkedAffiliateSlug,
      buyerLocation: safeLocation,
      purchasedAtIso: nowIso,
      trafficSource,
    });

    const unlockResult = unlockCoursesAfterPayment(loadStudentPortalState(), {
      planId: plan.id,
      paidCourseId: paidCourseContext?.paidCourseId,
      paidCourseTitle: paidCourseContext?.title || plan.name,
      linkedCheckoutPlanId: plan.id,
      studentName: orderRecord.fullName,
      studentEmail: orderRecord.email,
      orderId,
    });
    setUnlockedPrimaryCourseId(unlockResult.primaryCourseId);

    setOrderSyncStatus(syncResult.saved ? 'synced' : 'local');
    setConfirmedOrder(orderRecord);
    setSubmittingOrder(false);

    try {
      const existingRaw = window.localStorage.getItem('qeshawy_orders_v1');
      const existing = existingRaw ? JSON.parse(existingRaw) : [];
      existing.unshift({
        ...orderRecord,
        originalPriceUsd: plan.priceUsd,
        discountCode: appliedDiscount?.valid ? appliedDiscount.code : '',
        discountPercent: appliedDiscount?.valid ? appliedDiscount.discountPercent : 0,
        discountAmountUsd,
        affiliateId: linkedAffiliateId,
        affiliateName: linkedAffiliateName,
        affiliateSlug: linkedAffiliateSlug,
        buyerLocation: safeLocation,
        purchasedAtIso: nowIso,
        trafficSource,
      });
      window.localStorage.setItem(
        'qeshawy_orders_v1',
        JSON.stringify(existing.slice(0, 30))
      );
    } catch {
      // Ignore storage quota errors
    }

    trackEvent('Purchase', {
      order_id: orderId,
      plan_id: plan.id,
      value_usd: finalPriceUsd,
      original_value_usd: plan.priceUsd,
      discount_code: appliedDiscount?.code || '',
      affiliate_slug: linkedAffiliateSlug,
      buyer_location: safeLocation,
      currency,
      payment_method: paymentMethod,
      crm_synced: syncResult.saved,
    });
  };

  const handleDownloadInvoice = () => {
    if (!confirmedOrder) return;
    const html = buildOrderInvoiceHtml(confirmedOrder);
    triggerBrowserDownload(
      `Qeshawy-Invoice-${confirmedOrder.orderId}.html`,
      html,
      'text/html;charset=utf-8'
    );
    setInvoiceDownloaded(true);
    trackEvent('DownloadInvoice', {
      order_id: confirmedOrder.orderId,
      currency: confirmedOrder.currency,
    });
  };

  const checkoutWhatsAppUrl = confirmedOrder
    ? buildWhatsAppUrl(
        buildOrderWhatsAppMessage(confirmedOrder),
        getStoredUtmParams()
      )
    : '#';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkout-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs overflow-y-auto"
    >
      <div className="relative my-auto w-full max-w-xl rounded-[24px] border border-slate-200 bg-white p-6 shadow-2xl sm:p-8">
        <button
          type="button"
          onClick={onClose}
          aria-label="إغلاق نافذة الدفع"
          className="absolute top-5 left-5 inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-[#475569] hover:bg-slate-100 hover:text-[#0F172A] cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        {confirmedOrder ? (
          <div className="py-3 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-[#059669]">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <h3
              id="checkout-modal-title"
              className="mt-4 text-2xl font-bold text-[#0F172A]"
            >
              تم تأكيد تسجيلك بنجاح!
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#475569]">
              أهلاً بك يا <strong className="text-[#0F172A]">{confirmedOrder.fullName}</strong>{' '}
              في مختبر النمو الحديث. يمكنك تحميل فاتورتك الرسمية الآن أو إرسال رقم الطلب
              عبر واتساب لتفعيل الوصول الفوري لحزمة الأدوات والمنصة.
            </p>

            <div className="mt-5 rounded-2xl border border-slate-200 bg-[#F8FAFC] p-4 text-right text-xs space-y-2">
              <div className="flex justify-between gap-2">
                <span className="text-[#475569]">رقم الطلب:</span>
                <span
                  dir="ltr"
                  data-testid="confirmed-order-id"
                  className="font-mono-num font-bold text-[#0F172A]"
                >
                  {confirmedOrder.orderId}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#475569]">البرنامج:</span>
                <span className="font-semibold text-[#0F172A] text-left">
                  {confirmedOrder.planName}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#475569]">وسيلة الدفع:</span>
                <span dir="ltr" className="font-mono-num font-semibold text-[#0F172A]">
                  {confirmedOrder.paymentMethodLabel}
                </span>
              </div>
              <div className="flex justify-between gap-2 border-t border-slate-200 pt-2">
                <span className="text-[#475569]">المبلغ المستحق ({confirmedOrder.currency}):</span>
                <span
                  dir="ltr"
                  data-testid="confirmed-order-amount"
                  className="font-mono-num font-bold text-[#059669]"
                >
                  {formatDynamicPrice(
                    confirmedOrder.priceUsd,
                    confirmedOrder.currency,
                    rates
                  )}
                </span>
              </div>
            </div>

            {orderSyncStatus === 'synced' && (
              <p
                role="status"
                data-testid="order-crm-sync-badge"
                className="mt-3 text-xs font-semibold text-[#059669]"
              >
                تم تسجيل طلبك مباشرة في نظام المتابعة لدى فريق الأكاديمية.
              </p>
            )}
            {orderSyncStatus === 'local' && (
              <p
                role="status"
                data-testid="order-crm-sync-badge"
                className="mt-3 text-xs font-medium text-amber-700"
              >
                تم حفظ الطلب على جهازك — يمكنك إرساله عبر واتساب لتأكيد التفعيل فوراً.
              </p>
            )}

            {invoiceDownloaded && (
              <p
                role="status"
                className="mt-2 text-xs font-semibold text-[#059669]"
              >
                تم تحميل الفاتورة ({confirmedOrder.orderId}) — يمكنك فتحها وطباعتها كـ PDF في أي وقت.
              </p>
            )}

            <div className="mt-4 flex items-center justify-center gap-2 rounded-2xl border border-[#10B981]/35 bg-[#10B981]/10 px-4 py-2.5 text-xs font-bold text-[#059669]">
              <Unlock className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>تم فتح الكورس وتفعيله مباشرة في بروفايلك التدريبي!</span>
            </div>

            <div className="mt-5 flex flex-col gap-2.5">
              {onEnterUnlockedCourses && (
                <button
                  type="button"
                  data-testid="checkout-enter-unlocked-course-btn"
                  onClick={() => {
                    onClose();
                    onEnterUnlockedCourses(unlockedPrimaryCourseId);
                  }}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#10B981] px-5 py-3.5 text-sm font-extrabold text-[#041310] shadow-md transition-all hover:brightness-105 cursor-pointer"
                >
                  <Unlock className="h-4 w-4" aria-hidden="true" />
                  <span>الدخول إلى الكورس المفتوح الآن</span>
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                </button>
              )}

              <button
                type="button"
                onClick={handleDownloadInvoice}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#0F172A] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-slate-800 cursor-pointer"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>تحميل الفاتورة الرسمية (Invoice / PDF)</span>
              </button>

              <a
                href={checkoutWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackEvent('ContactWhatsApp', {
                    source: 'checkout_confirmed_handoff',
                    order_id: confirmedOrder.orderId,
                    currency: confirmedOrder.currency,
                  })
                }
                className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#10B981]/45 bg-emerald-50 px-5 py-2.5 text-xs font-bold text-[#059669] transition-colors hover:bg-[#10B981] hover:text-[#041310]"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>تأكيد الطلب وتفعيل الوصول عبر واتساب</span>
              </a>

              <button
                type="button"
                onClick={onClose}
                className="w-full rounded-full border border-slate-300 px-6 py-2.5 text-xs font-semibold text-[#475569] hover:bg-slate-50 hover:text-[#0F172A] cursor-pointer"
              >
                العودة إلى المنصة
              </button>
            </div>
          </div>
        ) : (
          <div>
            <p className="text-xs font-semibold text-[#059669]">
              تسجيل فوري · Special Course Academy
            </p>
            <h3
              id="checkout-modal-title"
              className="mt-1 text-xl font-bold text-[#0F172A] pl-10"
            >
              {plan.name}
            </h3>

            {/* Order Summary Bar with Instant 4-Currency Regional Conversion */}
            <div className="mt-4 space-y-3 rounded-2xl border border-slate-200 bg-[#F8FAFC] p-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <p className="text-xs text-[#475569]">{plan.billingNote}</p>
                  <p
                    dir="ltr"
                    data-testid="checkout-modal-price"
                    className="font-mono-num tabular-nums mt-0.5 text-2xl font-bold text-[#0F172A] text-right flex items-baseline gap-2"
                  >
                    <span>{formatDynamicPrice(finalPriceUsd, currency, rates)}</span>
                    {appliedDiscount?.valid && (
                      <span className="text-sm font-medium text-[#64748B] line-through">
                        {formatDynamicPrice(plan.priceUsd, currency, rates)}
                      </span>
                    )}
                  </p>
                  {appliedDiscount?.valid && (
                    <p
                      data-testid="checkout-discount-applied-badge"
                      className="mt-1 text-[11px] font-bold text-[#059669]"
                    >
                      تم تطبيق كود {appliedDiscount.code} (خصم {appliedDiscount.discountPercent}% · وفرت{' '}
                      {formatDynamicPrice(discountAmountUsd, currency, rates)})
                    </p>
                  )}
                </div>
                {currency !== 'USD' && (
                  <span className="text-xs text-[#475569]">
                    السعر المرجعي:{' '}
                    <strong dir="ltr" className="font-mono-num text-[#0F172A]">
                      ${finalPriceUsd} USD
                    </strong>
                  </span>
                )}
              </div>

              {installmentPreview && (
                <p
                  data-testid="checkout-installment-preview"
                  className="text-xs font-medium text-[#334155]"
                >
                  {installmentPreview.summaryArabic}
                </p>
              )}

              <RegionalCurrencyBar
                variant="modal"
                currency={currency}
                rates={rates}
                referenceUsd={finalPriceUsd}
                onChange={(next) => {
                  onCurrencyChange(next);
                  trackEvent('CurrencySwitch', {
                    currency: next,
                    source: 'checkout_modal',
                  });
                }}
                ariaLabel="تبديل عملة الفاتورة"
              />
            </div>

            <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="checkout-name"
                  className="block text-xs font-semibold text-[#0F172A]"
                >
                  الاسم الكامل
                </label>
                <input
                  id="checkout-name"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="مثال: محمود عبدالرحمن"
                  className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-[#10B981] focus:outline-none focus:ring-2 focus:ring-[#10B981]/30"
                />
                {errors.fullName && (
                  <p role="alert" className="mt-1 text-xs text-red-600">
                    {errors.fullName}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="checkout-email"
                    className="block text-xs font-semibold text-[#0F172A]"
                  >
                    البريد الإلكتروني
                  </label>
                  <input
                    id="checkout-email"
                    type="email"
                    dir="ltr"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-[#10B981] focus:outline-none focus:ring-2 focus:ring-[#10B981]/30"
                  />
                  {errors.email && (
                    <p role="alert" className="mt-1 text-xs text-red-600">
                      {errors.email}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="checkout-phone"
                    className="block text-xs font-semibold text-[#0F172A]"
                  >
                    رقم الواتساب (مع رمز الدولة)
                  </label>
                  <input
                    id="checkout-phone"
                    type="tel"
                    dir="ltr"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+2010xxxxxxxx"
                    className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-[#10B981] focus:outline-none focus:ring-2 focus:ring-[#10B981]/30"
                  />
                  {errors.phone && (
                    <p role="alert" className="mt-1 text-xs text-red-600">
                      {errors.phone}
                    </p>
                  )}
                </div>
              </div>

              {/* Payment Method Selection (Ranked by Active Regional Currency) */}
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="block text-xs font-semibold text-[#0F172A]">
                    وسيلة الدفع المفضلة ({REGIONAL_CURRENCY_META[currency].hubCity})
                  </span>
                  <span className="text-[10.5px] text-[#64748B]">
                    مرتبة تلقائياً حسب عملتك المختارة
                  </span>
                </div>
                <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {rankedMethods.map((pm) => {
                    const selected = paymentMethod === pm.id;
                    return (
                      <button
                        key={pm.id}
                        type="button"
                        data-testid={`checkout-pm-${pm.id}`}
                        aria-pressed={selected}
                        onClick={() => {
                          setPaymentMethod(pm.id);
                          setUserPickedPayment(true);
                        }}
                        className={`rounded-xl border px-3 py-2 text-right transition-colors cursor-pointer ${
                          selected
                            ? 'border-[#0F172A] bg-slate-100 text-[#0F172A]'
                            : 'border-slate-200 bg-white text-[#475569] hover:border-slate-300'
                        }`}
                      >
                        <span dir="ltr" className="font-mono-num block text-xs font-semibold text-right">
                          {pm.label}
                        </span>
                        <span className="block text-[10px] text-[#475569]">
                          {pm.recommended ? `${pm.region} · مقترح` : pm.region}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Discount Code & Buyer Location */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="checkout-discount-code"
                    className="flex items-center gap-1 text-xs font-semibold text-[#0F172A]"
                  >
                    <Tag className="h-3.5 w-3.5 text-[#029CE2]" aria-hidden="true" />
                    <span>كود الخصم أو كود المسوّق</span>
                  </label>
                  <div className="mt-1.5 flex gap-1.5">
                    <input
                      id="checkout-discount-code"
                      type="text"
                      dir="ltr"
                      value={discountInput}
                      onChange={(e) => {
                        setDiscountInput(e.target.value.toUpperCase());
                        if (discountError) setDiscountError('');
                      }}
                      placeholder="مثال: AHMED15"
                      data-testid="checkout-discount-input"
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-mono uppercase text-[#0F172A] focus:border-[#029CE2] focus:outline-none focus:ring-2 focus:ring-[#029CE2]/25"
                    />
                    {appliedDiscount?.valid ? (
                      <button
                        type="button"
                        onClick={handleRemoveDiscount}
                        data-testid="checkout-remove-discount-btn"
                        className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-100 cursor-pointer"
                      >
                        إزالة
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={handleApplyDiscount}
                        data-testid="checkout-apply-discount-btn"
                        className="rounded-xl bg-[#0F172A] px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
                      >
                        تطبيق
                      </button>
                    )}
                  </div>
                  {discountError && (
                    <p role="alert" className="mt-1 text-[11px] font-medium text-red-600">
                      {discountError}
                    </p>
                  )}
                  {appliedDiscount?.valid && appliedDiscount.affiliateName && (
                    <p className="mt-1 text-[11px] text-[#059669]">
                      مرتبط بالشريك: <strong>{appliedDiscount.affiliateName}</strong>
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="checkout-location"
                    className="flex items-center gap-1 text-xs font-semibold text-[#0F172A]"
                  >
                    <MapPin className="h-3.5 w-3.5 text-[#029CE2]" aria-hidden="true" />
                    <span>المدينة / الدولة</span>
                  </label>
                  <input
                    id="checkout-location"
                    type="text"
                    value={buyerLocation}
                    onChange={(e) => setBuyerLocation(e.target.value)}
                    placeholder="Cairo, Egypt"
                    data-testid="checkout-location-input"
                    className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-[#0F172A] focus:border-[#029CE2] focus:outline-none focus:ring-2 focus:ring-[#029CE2]/25"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submittingOrder}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#10B981] px-6 py-3.5 text-sm font-bold text-[#0F172A] transition-colors hover:bg-[#059669] hover:text-white disabled:opacity-65 cursor-pointer"
              >
                {submittingOrder && (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                )}
                <span>
                  {submittingOrder
                    ? 'جاري تسجيل الطلب...'
                    : `إتمام التسجيل الفوري (${formatDynamicPrice(finalPriceUsd, currency, rates)})`}
                </span>
              </button>

              <p className="flex items-center justify-center gap-1.5 text-[11px] text-[#475569]">
                <ShieldCheck className="h-3.5 w-3.5 text-[#059669]" aria-hidden="true" />
                <span>دفع مشفر وتفعيل فوري لملفات الأدوات ومنصة الكورس</span>
              </p>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}

/* ============================================================================
   2. CORPORATE PMO & 1:1 CONSULTATION MODAL
   ============================================================================ */
interface ConsultModalProps {
  initialService: string | null;
  onClose: () => void;
}

export function ConsultModal({ initialService, onClose }: ConsultModalProps) {
  const [fullName, setFullName] = useState('');
  const [company, setCompany] = useState('');
  const [city, setCity] = useState<'القاهرة' | 'الرياض' | 'دبي' | 'أخرى'>('القاهرة');
  const [service, setService] = useState(initialService || 'تأسيس PMO');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [confirmedBrief, setConfirmedBrief] =
    useState<ConsultBriefRecord | null>(null);
  const [submittingConsult, setSubmittingConsult] = useState(false);
  const [consultSyncStatus, setConsultSyncStatus] = useState<'synced' | 'local' | null>(null);

  useEffect(() => {
    if (initialService) {
      setService(initialService);
      setErrors({});
      setConfirmedBrief(null);
      setConsultSyncStatus(null);
      setSubmittingConsult(false);
    }
  }, [initialService]);

  if (!initialService) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submittingConsult) return;
    const res = validateConsultForm({
      fullName,
      company,
      city,
      service,
      phone,
      notes,
    });
    if (!res.valid) {
      setErrors(res.errors);
      return;
    }
    setErrors({});
    setSubmittingConsult(true);
    const issuedAt = new Date().toISOString().slice(0, 10);
    const brief: ConsultBriefRecord = {
      refId: `QSH-CNS-${Math.floor(1000 + Math.random() * 9000)}`,
      issuedAt,
      fullName: fullName.trim(),
      company: company.trim(),
      city,
      service,
      phone: phone.trim(),
      notes: notes.trim(),
    };

    const syncResult = await createConsultLeadInFirestore({
      refId: brief.refId,
      fullName: brief.fullName,
      company: brief.company,
      city: brief.city,
      serviceType: brief.service,
      phone: brief.phone,
      notes: brief.notes,
      issuedAt,
      utm: getStoredUtmParams(),
    });

    setConsultSyncStatus(syncResult.saved ? 'synced' : 'local');
    setConfirmedBrief(brief);
    setSubmittingConsult(false);
    trackEvent('LeadConsult', {
      service,
      city,
      ref_id: brief.refId,
      crm_synced: syncResult.saved,
    });
  };

  const handleDownloadBrief = () => {
    if (!confirmedBrief) return;
    triggerBrowserDownload(
      `Qeshawy-Consult-${confirmedBrief.refId}.html`,
      buildConsultBriefHtml(confirmedBrief),
      'text/html;charset=utf-8'
    );
    trackEvent('DownloadInvoice', {
      type: 'consult_brief',
      ref_id: confirmedBrief.refId,
    });
  };

  const directWaHref = buildWhatsAppUrl(
    `مرحباً م. أحمد القيشاوي${confirmedBrief ? ` | مرجع الطلب: ${confirmedBrief.refId}` : ''} | الاسم: ${fullName || 'عميل جديد'} | المدينة: ${city} | الخدمة: ${service}${company ? ` | الشركة: ${company}` : ''}${notes ? ` | تفاصيل: ${notes}` : ''}`,
    getStoredUtmParams()
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="consult-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs overflow-y-auto"
    >
      <div className="relative my-auto w-full max-w-lg rounded-[24px] border border-slate-200 bg-white p-6 shadow-2xl sm:p-8">
        <button
          type="button"
          onClick={onClose}
          aria-label="إغلاق نافذة الاستشارة"
          className="absolute top-5 left-5 inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-[#475569] hover:bg-slate-100 cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        {confirmedBrief ? (
          <div className="py-4 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-[#059669]">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <h3
              id="consult-modal-title"
              className="mt-4 text-xl font-bold text-[#0F172A]"
            >
              تم تجهيز طلب الاستشارة بنجاح
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#475569]">
              المرجع{' '}
              <span dir="ltr" className="font-mono-num font-bold text-[#0F172A]">
                {confirmedBrief.refId}
              </span>{' '}
              جاهز للتأكيد الفوري مع مكتب م. أحمد القيشاوي لخدمة{' '}
              <strong className="text-[#0F172A]">{confirmedBrief.service}</strong> (
              {confirmedBrief.city}).
            </p>
            {consultSyncStatus === 'synced' && (
              <p
                role="status"
                data-testid="consult-crm-sync-badge"
                className="mt-3 text-xs font-semibold text-[#059669]"
              >
                تم حفظ طلب الاستشارة مباشرة في لوحة متابعة الفريق التنفيذي.
              </p>
            )}
            {consultSyncStatus === 'local' && (
              <p
                role="status"
                data-testid="consult-crm-sync-badge"
                className="mt-3 text-xs font-medium text-amber-700"
              >
                يرجى إرسال الملخص عبر واتساب لضمان وصول الطلب فوراً.
              </p>
            )}
            <div className="mt-6 flex flex-col gap-2.5">
              <a
                href={directWaHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackEvent('ContactWhatsApp', {
                    source: 'consult_modal_confirmed',
                    service: confirmedBrief.service,
                    ref_id: confirmedBrief.refId,
                  })
                }
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#10B981] px-5 py-3 text-sm font-bold text-[#0F172A] hover:bg-[#059669] hover:text-white"
              >
                <MessageCircle className="h-4 w-4" />
                <span>إرسال الملخص مباشرة عبر واتساب الآن</span>
              </a>
              <button
                type="button"
                onClick={handleDownloadBrief}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#0F172A] px-5 py-2.5 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
              >
                <FileText className="h-4 w-4" aria-hidden="true" />
                <span>تحميل ملخص الطلب (HTML / PDF)</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="w-full rounded-full border border-slate-300 px-5 py-2.5 text-xs font-semibold text-[#475569] hover:bg-slate-50 cursor-pointer"
              >
                إغلاق
              </button>
            </div>
          </div>
        ) : (
          <div>
            <p className="text-xs font-semibold text-[#0284C7]">
              القاهرة · الرياض · دبي · حضوري وعن بُعد
            </p>
            <h3
              id="consult-modal-title"
              className="mt-1 text-xl font-bold text-[#0F172A] pl-10"
            >
              طلب استشارة مؤسسية أو توجيه فردي
            </h3>

            <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="consult-name"
                    className="block text-xs font-semibold text-[#0F172A]"
                  >
                    الاسم الكامل
                  </label>
                  <input
                    id="consult-name"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="مثال: خالد الشريف"
                    className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#10B981] focus:outline-none focus:ring-2 focus:ring-[#10B981]/30"
                  />
                  {errors.fullName && (
                    <p role="alert" className="mt-1 text-xs text-red-600">
                      {errors.fullName}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="consult-company"
                    className="block text-xs font-semibold text-[#0F172A]"
                  >
                    الشركة / المسمى الوظيفي
                  </label>
                  <input
                    id="consult-company"
                    type="text"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="مثال: رئيس تنفيذي"
                    className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#10B981] focus:outline-none focus:ring-2 focus:ring-[#10B981]/30"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="consult-service"
                    className="block text-xs font-semibold text-[#0F172A]"
                  >
                    نوع الخدمة المطلوبة
                  </label>
                  <select
                    id="consult-service"
                    value={service}
                    onChange={(e) => setService(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-[#10B981] focus:outline-none focus:ring-2 focus:ring-[#10B981]/30"
                  >
                    <option value="تأسيس PMO">تأسيس وهيكلة مكتب PMO</option>
                    <option value="تخطيط استراتيجي">تخطيط استراتيجي وميزانيات</option>
                    <option value="تدقيق تسويقي">تدقيق تسويقي وحملات (Audit)</option>
                    <option value="إرشاد تنفيذي">التوجيه الفردي التنفيذي (1:1)</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="consult-city"
                    className="block text-xs font-semibold text-[#0F172A]"
                  >
                    المدينة
                  </label>
                  <select
                    id="consult-city"
                    value={city}
                    onChange={(e) =>
                      setCity(e.target.value as 'القاهرة' | 'الرياض' | 'دبي' | 'أخرى')
                    }
                    className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-[#10B981] focus:outline-none focus:ring-2 focus:ring-[#10B981]/30"
                  >
                    <option value="القاهرة">القاهرة</option>
                    <option value="الرياض">الرياض</option>
                    <option value="دبي">دبي</option>
                    <option value="أخرى">أخرى (عن بُعد)</option>
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="consult-phone"
                  className="block text-xs font-semibold text-[#0F172A]"
                >
                  رقم الواتساب للتواصل
                </label>
                <input
                  id="consult-phone"
                  type="tel"
                  dir="ltr"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+9665xxxxxxxx"
                  className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#10B981] focus:outline-none focus:ring-2 focus:ring-[#10B981]/30"
                />
                {errors.phone && (
                  <p role="alert" className="mt-1 text-xs text-red-600">
                    {errors.phone}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="consult-notes"
                  className="block text-xs font-semibold text-[#0F172A]"
                >
                  نبذة مختصرة عن التحدي أو الهدف (اختياري)
                </label>
                <textarea
                  id="consult-notes"
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="مثال: نحتاج خفض تكلفة الاستحواذ أو تأسيس مكتب PMO لفريق من 15 شخصاً..."
                  className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#10B981] focus:outline-none focus:ring-2 focus:ring-[#10B981]/30"
                />
              </div>

              <button
                type="submit"
                disabled={submittingConsult}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#0F172A] px-6 py-3 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-65 cursor-pointer"
              >
                {submittingConsult && (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                )}
                <span>{submittingConsult ? 'جاري إرسال الطلب...' : 'إرسال طلب الاستشارة'}</span>
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}

/* ============================================================================
   3. VSL VIDEO PREVIEW MODAL («لماذا التدريب مهم — 18:45 د»)
   ============================================================================ */
interface VslModalProps {
  open: boolean;
  onClose: () => void;
  onStartCourse: () => void;
}

export function VslModal({ open, onClose, onStartCourse }: VslModalProps) {
  const { content } = useSiteContent();
  if (!open) return null;

  const { vslTitle, vslDuration, vslYoutubeUrl, vslSummary } = content.videos;
  const safeYoutubeUrl = sanitizeUrl(vslYoutubeUrl, 'https://youtube.com/@qeshawy');
  const safeHeroStudio = sanitizeUrl(
    content.media.heroStudio,
    '/src/assets/hero-studio.png'
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="vsl-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-xs"
    >
      <div className="relative w-full max-w-2xl overflow-hidden rounded-[24px] border border-slate-700 bg-[#0F172A] text-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 px-6 py-4">
          <div>
            <p className="text-xs font-semibold text-[#10B981]">
              محاضرة تأسيسية · Special Course Academy
            </p>
            <h3 id="vsl-modal-title" className="text-base font-bold text-white">
              {vslTitle} (
              <span dir="ltr" className="font-mono-num">
                {vslDuration}
              </span>{' '}
              د)
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق نافذة الفيديو"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-700 text-slate-300 hover:bg-slate-800 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="relative aspect-video w-full bg-slate-900">
          <SafeImage
            src={safeHeroStudio}
            alt="محاضرة م. أحمد عمر القيشاوي — لماذا التدريب مهم"
            className="h-full w-full object-cover object-top opacity-70"
          />
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/55 p-6 text-center">
            <a
              href={safeYoutubeUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackEvent('PlayVideo', { video: 'vsl_modal_youtube_open' })}
              className="inline-flex items-center gap-2.5 rounded-full bg-[#10B981] px-6 py-3.5 text-sm font-bold text-[#0F172A] shadow-lg transition-transform hover:scale-105"
            >
              <Play className="h-4 w-4 fill-current" aria-hidden="true" />
              <span>مشاهدة المحاضرة كاملة على قناة @qeshawy</span>
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </a>
            <p className="mt-4 max-w-md text-xs leading-relaxed text-slate-200">
              {vslSummary}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 bg-slate-900/90">
          <span className="text-xs text-slate-300">
            جاهز لتطبيق المنهج عملياً بالأدوات والمهام المقيّمة؟
          </span>
          <button
            type="button"
            onClick={() => {
              onClose();
              onStartCourse();
            }}
            className="rounded-full bg-white px-5 py-2 text-xs font-bold text-[#0F172A] hover:bg-slate-200 cursor-pointer"
          >
            انتقل للتسجيل الفوري
          </button>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   4. STUDENT PORTAL LOGIN MODAL
   ============================================================================ */
interface LoginModalProps {
  open: boolean;
  onClose: () => void;
  onGoToPricing: () => void;
}

export function LoginModal({ open, onClose, onGoToPricing }: LoginModalProps) {
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [sentMagicLink, setSentMagicLink] = useState(false);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidEmail(email)) {
      setError('يرجى إدخال البريد الإلكتروني المسجل في الأكاديمية.');
      return;
    }
    if (code.trim().length < 4) {
      setError('يرجى إدخال رمز الدخول أو كلمة المرور (4 أحرف على الأقل).');
      return;
    }
    setError('');
    setSentMagicLink(true);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="login-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
    >
      <div className="relative w-full max-w-md rounded-[24px] border border-slate-200 bg-white p-6 shadow-2xl sm:p-8">
        <button
          type="button"
          onClick={onClose}
          aria-label="إغلاق نافذة تسجيل الدخول"
          className="absolute top-5 left-5 inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-[#475569] hover:bg-slate-100 cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-2 text-xs font-semibold text-[#0284C7]">
          <Lock className="h-3.5 w-3.5" aria-hidden="true" />
          <span>بوابة متدربي Special Course</span>
        </div>
        <h3 id="login-modal-title" className="mt-1 text-xl font-bold text-[#0F172A]">
          تسجيل دخول المتدربين
        </h3>

        {sentMagicLink ? (
          <div className="mt-5 space-y-4">
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-[#059669]">
              تم إرسال رابط الدخول الآمن لحساب{' '}
              <span dir="ltr" className="font-mono-num font-semibold">
                {email}
              </span>
              . تفقد بريدك للوصول إلى الدروس ورفع المهام التطبيقية.
            </div>
            <button
              type="button"
              onClick={() => {
                setSentMagicLink(false);
                onClose();
              }}
              className="w-full rounded-full bg-[#0F172A] px-5 py-2.5 text-sm font-semibold text-white cursor-pointer"
            >
              إغلاق
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="login-email"
                className="block text-xs font-semibold text-[#0F172A]"
              >
                البريد الإلكتروني المسجل
              </label>
              <input
                id="login-email"
                type="email"
                dir="ltr"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student@qeshawy.com"
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#10B981] focus:outline-none focus:ring-2 focus:ring-[#10B981]/30"
              />
            </div>

            <div>
              <label
                htmlFor="login-code"
                className="block text-xs font-semibold text-[#0F172A]"
              >
                كلمة المرور أو رمز الدفعة
              </label>
              <input
                id="login-code"
                type="password"
                dir="ltr"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="••••••••"
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#10B981] focus:outline-none focus:ring-2 focus:ring-[#10B981]/30"
              />
            </div>

            {error && (
              <p role="alert" className="text-xs font-medium text-red-600">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="w-full rounded-full bg-[#0F172A] px-5 py-3 text-sm font-semibold text-white hover:bg-slate-800 cursor-pointer"
            >
              دخول إلى لوحة المتدرب
            </button>

            <p className="text-center text-xs text-[#475569]">
              لست مشتركاً بعد؟{' '}
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onGoToPricing();
                }}
                className="font-semibold text-[#059669] underline-offset-4 hover:underline cursor-pointer"
              >
                استعرض باقات الاشتراك الآن
              </button>
            </p>
          </form>
        )}
      </div>
    </div>
  );
}
