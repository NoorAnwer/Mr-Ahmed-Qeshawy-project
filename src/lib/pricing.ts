export type CurrencyCode = 'USD' | 'EGP';
export type AdvancedTierId = 'self-paced' | 'cohort';

export interface CheckoutPlan {
  id: 'starter-toolkit' | 'advanced-self' | 'advanced-cohort';
  name: string;
  subtitle: string;
  priceUsd: number;
  billingNote: string;
  includes: string[];
}

export const EGP_EXCHANGE_RATE = 50;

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
  { id: 'card', label: 'Visa / Mastercard', badge: 'Visa • Mastercard', region: 'دولي ومحلي' },
  { id: 'applepay', label: 'Apple Pay', badge: 'Apple Pay', region: 'دفع فوري' },
  { id: 'instapay', label: 'InstaPay', badge: 'InstaPay', region: 'مصر' },
  { id: 'vodafone', label: 'Vodafone Cash', badge: 'Vodafone Cash', region: 'مصر' },
  { id: 'fawry', label: 'Fawry', badge: 'Fawry', region: 'مصر' },
] as const;

export type PaymentMethodId = (typeof PAYMENT_METHODS)[number]['id'];

export function convertPrice(priceUsd: number, currency: CurrencyCode): number {
  if (currency === 'EGP') {
    return Math.round(priceUsd * EGP_EXCHANGE_RATE);
  }
  return priceUsd;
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
  return { numberText: formatted, suffixText: 'ج.م' };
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

export function validateCheckoutForm(input: CheckoutFormInput): FormValidationResult {
  const errors: Record<string, string> = {};

  if (input.fullName.trim().length < 3) {
    errors.fullName = 'يرجى إدخال الاسم الكامل (3 أحرف على الأقل).';
  }
  if (!isValidEmail(input.email)) {
    errors.email = 'يرجى إدخال بريد إلكتروني صحيح لاستلام بيانات الوصول.';
  }
  if (!PHONE_REGEX.test(input.phone.trim())) {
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
  if (!PHONE_REGEX.test(input.phone.trim())) {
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
