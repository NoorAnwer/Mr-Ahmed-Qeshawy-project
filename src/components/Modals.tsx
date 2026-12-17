import React, { useEffect, useState } from 'react';
import {
  X,
  CheckCircle2,
  ShieldCheck,
  ExternalLink,
  MessageCircle,
  Play,
  Lock,
} from 'lucide-react';
import {
  CHECKOUT_PLANS,
  CheckoutPlan,
  CurrencyCode,
  PAYMENT_METHODS,
  PaymentMethodId,
  formatPrice,
  isValidEmail,
  validateCheckoutForm,
  validateConsultForm,
} from '../lib/pricing';
import {
  buildWhatsAppUrl,
  getStoredUtmParams,
  trackEvent,
} from '../lib/tracking';
import { MEDIA_ASSETS } from '../lib/data';
import { SafeImage } from './MotionPrimitives';

/* ============================================================================
   1. INSTANT SELF-SERVE CHECKOUT MODAL
   ============================================================================ */
interface CheckoutModalProps {
  planId: CheckoutPlan['id'] | null;
  currency: CurrencyCode;
  onCurrencyChange: (c: CurrencyCode) => void;
  onClose: () => void;
}

export function CheckoutModal({
  planId,
  currency,
  onCurrencyChange,
  onClose,
}: CheckoutModalProps) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodId>('card');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [confirmedOrderId, setConfirmedOrderId] = useState<string | null>(null);

  useEffect(() => {
    if (planId) {
      setErrors({});
      setConfirmedOrderId(null);
      const plan = CHECKOUT_PLANS[planId];
      trackEvent('InitiateCheckout', {
        plan_id: plan.id,
        plan_name: plan.name,
        price_usd: plan.priceUsd,
        currency,
      });
    }
  }, [planId, currency]);

  if (!planId) return null;
  const plan = CHECKOUT_PLANS[planId];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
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
    const orderId = `QSH-${Math.floor(100000 + Math.random() * 900000)}`;
    setConfirmedOrderId(orderId);
    trackEvent('Purchase', {
      order_id: orderId,
      plan_id: plan.id,
      value_usd: plan.priceUsd,
      currency,
      payment_method: paymentMethod,
    });
  };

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

        {confirmedOrderId ? (
          <div className="py-4 text-center">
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
              أهلاً بك يا <strong className="text-[#0F172A]">{fullName}</strong> في مختبر
              النمو الحديث. تم إرسال تفاصيل الدخول وحزمة الأدوات إلى بريدك{' '}
              <span dir="ltr" className="font-mono-num font-semibold text-[#0F172A]">
                {email}
              </span>
              .
            </p>
            <div className="mt-6 rounded-2xl border border-slate-200 bg-[#F8FAFC] p-4 text-right text-xs space-y-2">
              <div className="flex justify-between">
                <span className="text-[#475569]">رقم الطلب:</span>
                <span dir="ltr" className="font-mono-num font-bold text-[#0F172A]">
                  {confirmedOrderId}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#475569]">البرنامج:</span>
                <span className="font-semibold text-[#0F172A]">{plan.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#475569]">المبلغ:</span>
                <span dir="ltr" className="font-mono-num font-bold text-[#059669]">
                  {formatPrice(plan.priceUsd, currency)}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="mt-6 w-full rounded-full bg-[#0F172A] px-6 py-3 text-sm font-semibold text-white hover:bg-slate-800 cursor-pointer"
            >
              العودة إلى المنصة
            </button>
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

            {/* Order Summary Bar */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-[#F8FAFC] p-4">
              <div>
                <p className="text-xs text-[#475569]">{plan.billingNote}</p>
                <p
                  dir="ltr"
                  className="font-mono-num mt-0.5 text-2xl font-bold text-[#0F172A] text-right"
                >
                  {formatPrice(plan.priceUsd, currency)}
                </p>
              </div>
              <div className="flex items-center gap-1 rounded-full border border-slate-200 bg-white p-1">
                <button
                  type="button"
                  onClick={() => onCurrencyChange('USD')}
                  className={`rounded-full px-3 py-1 text-xs font-semibold cursor-pointer ${
                    currency === 'USD' ? 'bg-[#0F172A] text-white' : 'text-[#475569]'
                  }`}
                >
                  USD $
                </button>
                <button
                  type="button"
                  onClick={() => onCurrencyChange('EGP')}
                  className={`rounded-full px-3 py-1 text-xs font-semibold cursor-pointer ${
                    currency === 'EGP' ? 'bg-[#0F172A] text-white' : 'text-[#475569]'
                  }`}
                >
                  EGP ج.م
                </button>
              </div>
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

              {/* Payment Method Selection */}
              <div>
                <span className="block text-xs font-semibold text-[#0F172A]">
                  وسيلة الدفع المفضلة
                </span>
                <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {PAYMENT_METHODS.map((pm) => {
                    const selected = paymentMethod === pm.id;
                    return (
                      <button
                        key={pm.id}
                        type="button"
                        onClick={() => setPaymentMethod(pm.id)}
                        className={`rounded-xl border px-3 py-2 text-right transition-colors cursor-pointer ${
                          selected
                            ? 'border-[#10B981] bg-emerald-50 text-[#0F172A]'
                            : 'border-slate-200 bg-white text-[#475569] hover:border-slate-300'
                        }`}
                      >
                        <span dir="ltr" className="font-mono-num block text-xs font-semibold text-right">
                          {pm.label}
                        </span>
                        <span className="block text-[10px] text-[#475569]">
                          {pm.region}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="submit"
                className="w-full rounded-full bg-[#10B981] px-6 py-3.5 text-sm font-bold text-[#0F172A] transition-colors hover:bg-[#059669] hover:text-white cursor-pointer"
              >
                إتمام التسجيل الفوري ({formatPrice(plan.priceUsd, currency)})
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
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (initialService) {
      setService(initialService);
      setErrors({});
      setSubmitted(false);
    }
  }, [initialService]);

  if (!initialService) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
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
    setSubmitted(true);
    trackEvent('LeadConsult', { service, city });
  };

  const directWaHref = buildWhatsAppUrl(
    `مرحباً م. أحمد القيشاوي، الاسم: ${fullName || 'عميل جديد'} | المدينة: ${city} | الخدمة: ${service}${company ? ` | الشركة: ${company}` : ''}${notes ? ` | تفاصيل: ${notes}` : ''}`,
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

        {submitted ? (
          <div className="py-4 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-[#059669]">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <h3
              id="consult-modal-title"
              className="mt-4 text-xl font-bold text-[#0F172A]"
            >
              تم استلام طلب الاستشارة بنجاح
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#475569]">
              سيتواصل معك مكتب م. أحمد القيشاوي خلال 24 ساعة عمل لتنسيق مكالمة
              التشخيص لخدمة <strong className="text-[#0F172A]">{service}</strong> ({city}).
            </p>
            <div className="mt-6 flex flex-col gap-2.5">
              <a
                href={directWaHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackEvent('ContactWhatsApp', { source: 'consult_modal_confirmed', service })
                }
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#10B981] px-5 py-3 text-sm font-bold text-[#0F172A] hover:bg-[#059669] hover:text-white"
              >
                <MessageCircle className="h-4 w-4" />
                <span>إرسال الملخص مباشرة عبر واتساب الآن</span>
              </a>
              <button
                type="button"
                onClick={onClose}
                className="w-full rounded-full border border-slate-300 px-5 py-2.5 text-sm font-semibold text-[#0F172A] hover:bg-slate-50 cursor-pointer"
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
                className="w-full rounded-full bg-[#0F172A] px-6 py-3 text-sm font-semibold text-white hover:bg-slate-800 cursor-pointer"
              >
                إرسال طلب الاستشارة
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
  if (!open) return null;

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
              لماذا التدريب التطبيقي مهم لبناء مسار حقيقي في التسويق؟ (
              <span dir="ltr" className="font-mono-num">
                18:45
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
            src={MEDIA_ASSETS.heroStudio}
            alt="محاضرة م. أحمد عمر القيشاوي — لماذا التدريب مهم"
            className="h-full w-full object-cover object-top opacity-70"
          />
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/55 p-6 text-center">
            <a
              href="https://youtube.com/@qeshawy"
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
              تغطي المحاضرة: لماذا تفشل الدورات النظرية، كيف تبني نظام أرقام (ROAS /
              CAC)، وكيف تحوّل المهام المقيّمة إلى بورتفوليو عملي.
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
