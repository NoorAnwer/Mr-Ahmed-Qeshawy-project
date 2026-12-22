export type CurrencyCode = 'USD' | 'EGP' | 'SAR' | 'AED';
export type AdvancedTierId = 'self-paced' | 'cohort';

export interface CurrencyConfig {
  code: CurrencyCode;
  rateFromUsd: number;
  arabicLabel: string;
  shortLabel: string;
  regionHint: string;
}

export const CURRENCIES: Record<CurrencyCode, CurrencyConfig> = {
  USD: {
    code: 'USD',
    rateFromUsd: 1,
    arabicLabel: 'دولار أمريكي',
    shortLabel: '$',
    regionHint: 'دولي',
  },
  EGP: {
    code: 'EGP',
    rateFromUsd: 50,
    arabicLabel: 'جنيه مصري',
    shortLabel: 'ج.م',
    regionHint: 'القاهرة',
  },
  SAR: {
    code: 'SAR',
    rateFromUsd: 3.75,
    arabicLabel: 'ريال سعودي',
    shortLabel: 'ر.س',
    regionHint: 'الرياض',
  },
  AED: {
    code: 'AED',
    rateFromUsd: 3.67,
    arabicLabel: 'درهم إماراتي',
    shortLabel: 'د.إ',
    regionHint: 'دبي',
  },
};

export const CURRENCY_LIST: CurrencyConfig[] = [
  CURRENCIES.USD,
  CURRENCIES.EGP,
  CURRENCIES.SAR,
  CURRENCIES.AED,
];

export const EGP_EXCHANGE_RATE = CURRENCIES.EGP.rateFromUsd;
export const SAR_EXCHANGE_RATE = CURRENCIES.SAR.rateFromUsd;
export const AED_EXCHANGE_RATE = CURRENCIES.AED.rateFromUsd;

export interface CheckoutPlan {
  id: 'starter-toolkit' | 'advanced-self' | 'advanced-cohort';
  name: string;
  subtitle: string;
  priceUsd: number;
  billingNote: string;
  includes: string[];
}

export const CHECKOUT_PLANS: Record<CheckoutPlan['id'], CheckoutPlan> = {
  'starter-toolkit': {
    id: 'starter-toolkit',
    name: 'حزمة الأدوات والتأسيس (Starter Toolkit)',
    subtitle: 'مثالية للمبتدئين والطلاب لبناء أساس عملي سليم',
    priceUsd: 29,
    billingNote: 'دفع لمرة واحدة • وصول مدى الحياة',
    includes: [
      'حاسبة ROAS وCAC والربحية (Google Sheets / Excel)',
      'قالب Media Plan جاهز للتنفيذ الفوري',
      'دليل قراءة الأرقام وتشخيص الحملات الإعلانية',
      'تحديثات مجانية لجميع القوالب طوال عام 2026',
    ],
  },
  'advanced-self': {
    id: 'advanced-self',
    name: 'الكورس المتقدم — المسار الذاتي + الأدوات والمهام',
    subtitle: 'التطبيق الكامل على حسابات حقيقية ومهام عملية بالسرعة التي تناسبك',
    priceUsd: 149,
    billingNote: 'دفع لمرة واحدة • وصول مدى الحياة',
    includes: [
      'دبلوم التسويق الرقمي والميديا باينج الكامل (Meta, Google, TikTok, Snapchat)',
      'حزمة الأدوات والقوالب الحصرية كاملة (ROAS/CAC + Media Plan + PMO Sheet)',
      'مهام عملية تطبيقية بنموذج Rubric للتقييم الذاتي والاحترافي',
      'شهادة Special Course بعد إتمام المهام المطلوبة',
    ],
  },
  'advanced-cohort': {
    id: 'advanced-cohort',
    name: 'الكورس المتقدم — الدفعة التطبيقية (تقييم شخصي ومشروع تخرج)',
    subtitle: 'مراجعة مباشرة من م. أحمد القيشاوي + جلسات Q&A أسبوعية وبورتفوليو معتمد',
    priceUsd: 249,
    billingNote: 'دفعة 8 أسابيع • مقاعد محدودة • وصول مدى الحياة للتسجيلات',
    includes: [
      'كل مميزات المسار الذاتي + حزمة الأدوات الاحترافية الكاملة',
      'تقييم شخصي تفصيلي للمهام العملية ومشروع التخرج (Capstone Portfolio)',
      '8 جلسات Q&A أسبوعية مباشرة لمراجعة حساباتك الإعلانية',
      'شهادة Special Course موثقة مرتبطة بإنجاز مشروع التخرج',
    ],
  },
};

export const PAYMENT_METHODS = [
  { id: 'card', label: 'Visa / Mastercard', badge: 'Visa • Mastercard', region: 'دولي والخليج' },
  { id: 'applepay', label: 'Apple Pay', badge: 'Apple Pay', region: 'دفع فوري' },
  { id: 'mada', label: 'Mada (مدى)', badge: 'Mada', region: 'السعودية' },
  { id: 'tabby', label: 'Tabby (تقسيط)', badge: 'Tabby', region: 'السعودية والإمارات' },
  { id: 'instapay', label: 'InstaPay', badge: 'InstaPay', region: 'مصر' },
  { id: 'vodafone', label: 'Vodafone Cash', badge: 'Vodafone Cash', region: 'مصر' },
  { id: 'fawry', label: 'Fawry', badge: 'Fawry', region: 'مصر' },
] as const;

export type PaymentMethodId = (typeof PAYMENT_METHODS)[number]['id'];

export function convertPrice(priceUsd: number, currency: CurrencyCode): number {
  const rate = CURRENCIES[currency].rateFromUsd;
  if (currency === 'USD') {
    return priceUsd;
  }
  return Math.round(priceUsd * rate);
}

export function formatPriceParts(
  priceUsd: number,
  currency: CurrencyCode
): { numberText: string; suffixText: string } {
  const amount = convertPrice(priceUsd, currency);
  const formatted = amount.toLocaleString('en-US');
  if (currency === 'USD') {
    return { numberText: `$${formatted}`, suffixText: '' };
  }
  return { numberText: formatted, suffixText: CURRENCIES[currency].shortLabel };
}

export function formatCurrencyAmount(amount: number, currency: CurrencyCode): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  const formatted = Math.round(safe).toLocaleString('en-US');
  if (currency === 'USD') {
    return `$${formatted}`;
  }
  return `${formatted} ${CURRENCIES[currency].shortLabel}`;
}

export function formatPrice(priceUsd: number, currency: CurrencyCode): string {
  const { numberText, suffixText } = formatPriceParts(priceUsd, currency);
  return suffixText ? `${numberText} ${suffixText}` : numberText;
}

export interface CheckoutFormInput {
  fullName: string;
  email: string;
  phone: string;
  paymentMethod: PaymentMethodId;
}

export interface FormValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_REGEX = /^[+\d][\d\s-]{7,18}$/;

export function isValidEmail(email: string): boolean {
  return EMAIL_REGEX.test(email.trim());
}

export function isValidPhone(phone: string): boolean {
  return PHONE_REGEX.test(phone.trim());
}

export function validateCheckoutForm(input: CheckoutFormInput): FormValidationResult {
  const errors: Record<string, string> = {};

  if (input.fullName.trim().length < 3) {
    errors.fullName = 'يرجى إدخال الاسم الكامل (3 أحرف على الأقل).';
  }
  if (!isValidEmail(input.email)) {
    errors.email = 'يرجى إدخال بريد إلكتروني صحيح لاستلام بيانات الوصول.';
  }
  if (!isValidPhone(input.phone)) {
    errors.phone = 'يرجى إدخال رقم هاتف أو واتساب صحيح مع رمز الدولة.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export interface ConsultFormInput {
  fullName: string;
  company: string;
  city: 'القاهرة' | 'الرياض' | 'دبي' | 'أخرى';
  service: string;
  phone: string;
  notes: string;
}

export function validateConsultForm(input: ConsultFormInput): FormValidationResult {
  const errors: Record<string, string> = {};

  if (input.fullName.trim().length < 3) {
    errors.fullName = 'يرجى إدخال الاسم الكامل.';
  }
  if (!isValidPhone(input.phone)) {
    errors.phone = 'يرجى إدخال رقم واتساب أو هاتف صحيح للتواصل.';
  }
  if (!input.service.trim()) {
    errors.service = 'يرجى اختيار نوع الاستشارة المطلوبة.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export interface OrderInvoiceRecord {
  orderId: string;
  issuedAt: string;
  fullName: string;
  email: string;
  phone: string;
  planId: CheckoutPlan['id'];
  planName: string;
  billingNote: string;
  includes: string[];
  priceUsd: number;
  currency: CurrencyCode;
  paymentMethodLabel: string;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function buildOrderWhatsAppMessage(order: OrderInvoiceRecord): string {
  const formattedAmount = formatPrice(order.priceUsd, order.currency);
  return [
    'مرحباً فريق م. أحمد القيشاوي (Special Course Academy)،',
    'تم تسجيل طلبي وأرغب في تأكيد وتفعيل الوصول الفوري:',
    `• رقم الطلب: ${order.orderId}`,
    `• الاسم: ${order.fullName}`,
    `• البريد: ${order.email}`,
    `• البرنامج: ${order.planName}`,
    `• المبلغ: ${formattedAmount} (${order.currency})`,
    `• وسيلة الدفع: ${order.paymentMethodLabel}`,
  ].join('\n');
}

export function buildOrderInvoiceHtml(order: OrderInvoiceRecord): string {
  const formattedAmount = formatPrice(order.priceUsd, order.currency);
  const formattedUsd = formatPrice(order.priceUsd, 'USD');
  const includesList = order.includes
    .map((item) => `<li>${escapeHtml(item)}</li>`)
    .join('');

  return `<!doctype html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>فاتورة تسجيل — ${escapeHtml(order.orderId)} | Qeshawy Special Course</title>
  <style>
    body { font-family: system-ui, -apple-system, 'Segoe UI', Tahoma, sans-serif; background: #F8FAFC; color: #0F172A; margin: 0; padding: 32px 16px; line-height: 1.6; }
    .sheet { max-width: 720px; margin: 0 auto; background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 20px; overflow: hidden; }
    .header { background: #0F172A; color: #FFFFFF; padding: 28px 32px; display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; flex-wrap: wrap; }
    .brand { font-size: 20px; font-weight: 700; margin: 0; }
    .sub { color: #94A3B8; font-size: 13px; margin: 4px 0 0; }
    .meta { text-align: left; font-size: 13px; color: #CBD5E1; direction: ltr; }
    .meta strong { color: #10B981; font-size: 15px; display: block; }
    .body { padding: 28px 32px; }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px; background: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 14px; padding: 16px; margin-bottom: 24px; }
    .label { font-size: 12px; color: #475569; margin: 0; }
    .val { font-size: 14px; font-weight: 700; color: #0F172A; margin: 2px 0 0; }
    table { width: 100%; border-collapse: collapse; margin-top: 8px; }
    th, td { text-align: right; padding: 12px 10px; border-bottom: 1px solid #E2E8F0; font-size: 14px; }
    th { color: #475569; font-weight: 600; font-size: 12px; background: #F8FAFC; }
    .total-row td { font-weight: 700; font-size: 16px; border-bottom: none; color: #059669; }
    ul { margin: 12px 0 0; padding-right: 18px; color: #334155; font-size: 13px; }
    li { margin-bottom: 6px; }
    .footer { border-top: 1px solid #E2E8F0; padding: 18px 32px; background: #F8FAFC; font-size: 12px; color: #475569; display: flex; justify-content: space-between; flex-wrap: wrap; gap: 8px; }
    .actions { text-align: center; margin-top: 18px; }
    .print-btn { background: #0F172A; color: #FFFFFF; border: none; border-radius: 999px; padding: 10px 24px; font-size: 13px; font-weight: 600; cursor: pointer; }
    @media print { body { background: #FFFFFF; padding: 0; } .actions { display: none; } .sheet { border: none; } }
  </style>
</head>
<body>
  <div class="sheet">
    <div class="header">
      <div>
        <p class="brand">QESHAWY — مختبر النمو الحديث</p>
        <p class="sub">Special Course Academy · م. أحمد عمر القيشاوي · القاهرة • الرياض • دبي</p>
      </div>
      <div class="meta">
        <strong>${escapeHtml(order.orderId)}</strong>
        <span>${escapeHtml(order.issuedAt)}</span>
      </div>
    </div>
    <div class="body">
      <div class="grid">
        <div>
          <p class="label">بيانات المتدرب</p>
          <p class="val">${escapeHtml(order.fullName)}</p>
          <p class="label" dir="ltr" style="text-align:right">${escapeHtml(order.email)} · ${escapeHtml(order.phone)}</p>
        </div>
        <div>
          <p class="label">وسيلة الدفع والعملة</p>
          <p class="val">${escapeHtml(order.paymentMethodLabel)}</p>
          <p class="label">العملة المختارة: ${escapeHtml(order.currency)} (${escapeHtml(CURRENCIES[order.currency].arabicLabel)})</p>
        </div>
      </div>

      <table>
        <thead>
          <tr>
            <th>البرنامج / الباقة</th>
            <th>نظام الاشتراك</th>
            <th style="text-align:left">المبلغ</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>${escapeHtml(order.planName)}</strong></td>
            <td>${escapeHtml(order.billingNote)}</td>
            <td style="text-align:left;direction:ltr">${escapeHtml(formattedAmount)}</td>
          </tr>
          <tr class="total-row">
            <td colspan="2">الإجمالي المستحق (${escapeHtml(order.currency)})</td>
            <td style="text-align:left;direction:ltr">${escapeHtml(formattedAmount)}</td>
          </tr>
        </tbody>
      </table>

      <p style="font-size:12px;color:#475569;margin-top:8px;">القيمة المرجعية بالدولار: <span dir="ltr">${escapeHtml(formattedUsd)}</span></p>

      <h3 style="font-size:14px;margin:22px 0 6px;">ما يشمله اشتراكك:</h3>
      <ul>${includesList}</ul>

      <div class="actions">
        <button class="print-btn" onclick="window.print()">طباعة / حفظ كـ PDF</button>
      </div>
    </div>
    <div class="footer">
      <span>واتساب الدعم والتفعيل: <strong dir="ltr">+201060623482</strong></span>
      <span>البريد الرسمي: <strong dir="ltr">info@qeshawy.com</strong></span>
    </div>
  </div>
</body>
</html>`;
}

export interface ConsultBriefRecord {
  refId: string;
  issuedAt: string;
  fullName: string;
  company: string;
  city: 'القاهرة' | 'الرياض' | 'دبي' | 'أخرى';
  service: string;
  phone: string;
  notes: string;
}

export function buildConsultBriefHtml(brief: ConsultBriefRecord): string {
  return `<!doctype html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>ملخص طلب استشارة — ${escapeHtml(brief.refId)} | Qeshawy PMO & Growth</title>
  <style>
    body { font-family: system-ui, -apple-system, 'Segoe UI', Tahoma, sans-serif; background: #F8FAFC; color: #0F172A; margin: 0; padding: 32px 16px; line-height: 1.65; }
    .card { max-width: 680px; margin: 0 auto; background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 20px; overflow: hidden; }
    .head { background: #0F172A; color: #FFFFFF; padding: 24px 28px; display: flex; justify-content: space-between; gap: 16px; flex-wrap: wrap; }
    .head h1 { font-size: 18px; margin: 0; }
    .head p { font-size: 12px; color: #94A3B8; margin: 4px 0 0; }
    .body { padding: 24px 28px; }
    .row { display: flex; justify-content: space-between; border-bottom: 1px solid #E2E8F0; padding: 10px 0; font-size: 14px; gap: 16px; }
    .row span:first-child { color: #475569; }
    .row strong { color: #0F172A; }
    .notes { margin-top: 16px; background: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 12px; padding: 14px; font-size: 13px; color: #334155; }
    .foot { background: #F8FAFC; border-top: 1px solid #E2E8F0; padding: 16px 28px; font-size: 12px; color: #475569; display: flex; justify-content: space-between; flex-wrap: wrap; }
  </style>
</head>
<body>
  <div class="card">
    <div class="head">
      <div>
        <h1>ملخص طلب استشارة — م. أحمد عمر القيشاوي</h1>
        <p>استشارات PMO والتخطيط الاستراتيجي · القاهرة • الرياض • دبي</p>
      </div>
      <div dir="ltr" style="font-size:13px;color:#10B981;font-weight:700;">${escapeHtml(brief.refId)}<br/><span style="color:#CBD5E1;font-weight:400;">${escapeHtml(brief.issuedAt)}</span></div>
    </div>
    <div class="body">
      <div class="row"><span>الاسم الكامل</span><strong>${escapeHtml(brief.fullName)}</strong></div>
      <div class="row"><span>الشركة / المسمى</span><strong>${escapeHtml(brief.company || 'غير محدد')}</strong></div>
      <div class="row"><span>نوع الاستشارة</span><strong>${escapeHtml(brief.service)}</strong></div>
      <div class="row"><span>المدينة</span><strong>${escapeHtml(brief.city)}</strong></div>
      <div class="row"><span>رقم التواصل</span><strong dir="ltr">${escapeHtml(brief.phone)}</strong></div>
      <div class="notes"><strong>تفاصيل التحدي أو الهدف:</strong><br/>${escapeHtml(brief.notes || 'لم تُضف ملاحظات إضافية.')}</div>
    </div>
    <div class="foot">
      <span>واتساب المكتب التنفيذي: <strong dir="ltr">+201060623482</strong></span>
      <span><strong dir="ltr">info@qeshawy.com</strong></span>
    </div>
  </div>
</body>
</html>`;
}
