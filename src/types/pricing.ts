export type QeshawyPaymentMode = 'onetime' | 'installment';

export interface QeshawyPlan {
  id: string;
  name: string;
  subtitle: string;
  badge?: string;
  oneTimePrice: number;
  installmentPrice: number;
  installmentsCount: number;
  popular?: boolean;
  ctaLabel: string;
  checkoutUrl?: string;
  features: string[];
}

export interface PricingConfig {
  eyebrow: string;
  title: string;
  description: string;
  currency: string;
  defaultOneTime: boolean;
  water: boolean;
  tilt: number;
  enterpriseUrl: string;
  backdropImage: string;
  plans: QeshawyPlan[];
}

export const DEFAULT_PRICING_PLANS: QeshawyPlan[] = [
  {
    id: 'starter',
    name: 'حزمة البداية',
    subtitle: 'Starter Toolkit · للمبتدئين والطلاب',
    badge: '',
    oneTimePrice: 29,
    installmentPrice: 12,
    installmentsCount: 3,
    popular: false,
    ctaLabel: 'ابدأ بالحزمة',
    checkoutUrl: '',
    features: [
      'قوالب وجداول تشغيل جاهزة (Sheets & Templates)',
      'دليل إعداد Meta Pixel و Events خطوة بخطوة',
      'إطار عمل QESH لتحليل وتشخيص الحملات',
      'قائمة فحص شاملة قبل إطلاق أي حملة إعلانية',
      'وصول مدى الحياة للتحديثات الأساسية',
    ],
  },
  {
    id: 'diploma',
    name: 'دبلومة المسوق الذكي',
    subtitle: 'Smart Marketer Diploma · ذاتي + أدوات',
    badge: 'الأكثر طلباً',
    oneTimePrice: 149,
    installmentPrice: 59,
    installmentsCount: 3,
    popular: true,
    ctaLabel: 'اشترك في الدبلومة',
    checkoutUrl: '',
    features: [
      '107 درس تطبيقي · 15 ساعة · 10 وحدات متكاملة',
      'احتراف Meta و TikTok و Google و Snapchat Ads',
      '3 دراسات حالة حقيقية (متجر ملابس، أكاديمية، B2B)',
      'جميع الأدوات والـ Assignments العملية المرفقة',
      'مشروع تخرج بمعايير تقييم Qeshawy (4 محاور)',
    ],
  },
  {
    id: 'live',
    name: 'الدفعة التفاعلية والمراجعة',
    subtitle: 'Live Cohort · إشراف وتصحيح فردي',
    badge: '',
    oneTimePrice: 249,
    installmentPrice: 99,
    installmentsCount: 3,
    popular: false,
    ctaLabel: 'احجز مقعدك',
    checkoutUrl: '',
    features: [
      'كل مميزات دبلومة المسوق الذكي (107 درس + الأدوات)',
      'تصحيح ومراجعة فردية للتكليفات ومشروع التخرج',
      'جلسات Q&A أسبوعية مباشرة مع م. أحمد القيشاوي',
      'مراجعة وتحليل حساب إعلاني فعلي أثناء الدفعة',
      'شهادة إتمام معتمدة من Special Course',
    ],
  },
];

export const DEFAULT_PRICING_CONFIG: PricingConfig = {
  eyebrow: 'خطط الاشتراك · Smart Marketer Diploma',
  title: 'اختار المسار اللي يناسب مرحلتك',
  description:
    'سواء كنت تبدأ في الميديا باينج أو تدير ميزانيات كبيرة وتريد إطار عمل صارم بالأدوات والتكليفات العملية.',
  currency: '$',
  defaultOneTime: true,
  water: true,
  tilt: 12,
  enterpriseUrl: 'https://wa.me/201060623482',
  backdropImage: '',
  plans: DEFAULT_PRICING_PLANS,
};

export function cloneDefaultPricingConfig(): PricingConfig {
  return {
    ...DEFAULT_PRICING_CONFIG,
    plans: DEFAULT_PRICING_CONFIG.plans.map((plan) => ({
      ...plan,
      features: [...plan.features],
    })),
  };
}

export function computePlanSavePercent(
  plan: Pick<QeshawyPlan, 'oneTimePrice' | 'installmentPrice' | 'installmentsCount'>
): number {
  const count = Math.max(1, Math.round(Number(plan.installmentsCount) || 3));
  const instTotal = Math.max(0, Number(plan.installmentPrice) || 0) * count;
  const oneTime = Math.max(0, Number(plan.oneTimePrice) || 0);
  if (instTotal <= 0 || oneTime >= instTotal) return 0;
  const raw = Math.round(((instTotal - oneTime) / instTotal) * 100);
  return Math.max(0, Math.min(95, raw));
}

export function computeMaxSavePercent(plans: QeshawyPlan[]): number {
  if (!Array.isArray(plans) || plans.length === 0) return 0;
  return plans.reduce((best, plan) => Math.max(best, computePlanSavePercent(plan)), 0);
}

export interface FormattedPriceParts {
  prefix: string;
  digits: string;
  suffix: string;
  full: string;
}

export function formatPlanPriceDisplay(
  amount: number,
  currency: string
): FormattedPriceParts {
  const cleanAmount = Math.max(0, Math.round(Number(amount) || 0));
  const digits = cleanAmount.toLocaleString('en-US');
  const trimmedCurrency = (currency || '$').trim() || '$';
  const isPrefixSymbol =
    trimmedCurrency === '$' || trimmedCurrency === '€' || trimmedCurrency === '£';

  if (isPrefixSymbol) {
    return {
      prefix: trimmedCurrency,
      digits,
      suffix: '',
      full: `${trimmedCurrency}${digits}`,
    };
  }

  return {
    prefix: '',
    digits,
    suffix: trimmedCurrency,
    full: `${digits} ${trimmedCurrency}`,
  };
}

export function setPopularPlan(
  plans: QeshawyPlan[],
  targetPlanId: string
): QeshawyPlan[] {
  return plans.map((plan) => ({
    ...plan,
    popular: plan.id === targetPlanId,
    badge:
      plan.id === targetPlanId
        ? plan.badge?.trim() || 'الأكثر طلباً'
        : plan.badge === 'الأكثر طلباً'
          ? ''
          : plan.badge ?? '',
  }));
}

export function reorderPlanFeatures(
  features: string[],
  fromIndex: number,
  toIndex: number
): string[] {
  if (
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= features.length ||
    toIndex >= features.length ||
    fromIndex === toIndex
  ) {
    return [...features];
  }
  const next = [...features];
  const [moved] = next.splice(fromIndex, 1);
  next.splice(toIndex, 0, moved);
  return next;
}

export function sanitizePricingUrl(raw: unknown, fallback = ''): string {
  if (typeof raw !== 'string') return fallback;
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('/') ||
    trimmed.startsWith('#')
  ) {
    return trimmed;
  }
  return fallback;
}

export function sanitizePricingConfig(raw: unknown): PricingConfig {
  const defaults = cloneDefaultPricingConfig();
  if (!raw || typeof raw !== 'object') return defaults;

  const input = raw as Partial<PricingConfig>;
  const rawTilt = Number(input.tilt);
  const tilt = Number.isFinite(rawTilt)
    ? Math.max(0, Math.min(24, Math.round(rawTilt)))
    : defaults.tilt;

  const rawPlans = Array.isArray(input.plans) ? input.plans : [];
  const cleanedPlans: QeshawyPlan[] = rawPlans
    .filter((p): p is QeshawyPlan => Boolean(p && typeof p === 'object'))
    .map((p, idx) => {
      const id =
        typeof p.id === 'string' && p.id.trim()
          ? p.id.trim()
          : `plan-${idx + 1}`;
      const oneTime = Math.max(1, Math.round(Number(p.oneTimePrice) || 1));
      const installment = Math.max(
        1,
        Math.round(Number(p.installmentPrice) || Math.ceil(oneTime / 3))
      );
      const count = Math.max(
        2,
        Math.min(24, Math.round(Number(p.installmentsCount) || 3))
      );
      const features = Array.isArray(p.features)
        ? p.features
            .map((f) => (typeof f === 'string' ? f.trim() : ''))
            .filter(Boolean)
        : [];
      return {
        id,
        name:
          typeof p.name === 'string' && p.name.trim()
            ? p.name.trim()
            : `باقة ${idx + 1}`,
        subtitle: typeof p.subtitle === 'string' ? p.subtitle.trim() : '',
        badge: typeof p.badge === 'string' ? p.badge.trim() : '',
        oneTimePrice: oneTime,
        installmentPrice: installment,
        installmentsCount: count,
        popular: Boolean(p.popular),
        ctaLabel:
          typeof p.ctaLabel === 'string' && p.ctaLabel.trim()
            ? p.ctaLabel.trim()
            : 'اشترك الآن',
        checkoutUrl: sanitizePricingUrl(p.checkoutUrl, ''),
        features: features.length > 0 ? features : ['وصول كامل لمحتوى الباقة'],
      };
    });

  const plans = cleanedPlans.length > 0 ? cleanedPlans : defaults.plans;

  // Enforce at most one popular plan
  let seenPopular = false;
  const normalizedPlans = plans.map((plan) => {
    if (plan.popular && !seenPopular) {
      seenPopular = true;
      return plan;
    }
    return { ...plan, popular: false };
  });

  return {
    eyebrow:
      typeof input.eyebrow === 'string' && input.eyebrow.trim()
        ? input.eyebrow.trim()
        : defaults.eyebrow,
    title:
      typeof input.title === 'string' && input.title.trim()
        ? input.title.trim()
        : defaults.title,
    description:
      typeof input.description === 'string' && input.description.trim()
        ? input.description.trim()
        : defaults.description,
    currency:
      typeof input.currency === 'string' && input.currency.trim()
        ? input.currency.trim().slice(0, 8)
        : defaults.currency,
    defaultOneTime:
      typeof input.defaultOneTime === 'boolean'
        ? input.defaultOneTime
        : defaults.defaultOneTime,
    water: typeof input.water === 'boolean' ? input.water : defaults.water,
    tilt,
    enterpriseUrl:
      sanitizePricingUrl(input.enterpriseUrl, defaults.enterpriseUrl) ||
      defaults.enterpriseUrl,
    backdropImage: sanitizePricingUrl(input.backdropImage, ''),
    plans: normalizedPlans,
  };
}

export interface PlanSelectionResolution {
  targetType: 'checkout-url' | 'whatsapp';
  url: string;
  message: string;
}

export function appendQueryParams(
  baseUrl: string,
  params: Record<string, string>
): string {
  const qs = Object.entries(params)
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
    .join('&');
  if (!qs) return baseUrl;
  return baseUrl.includes('?') ? `${baseUrl}&${qs}` : `${baseUrl}?${qs}`;
}

export function buildPlanSelectionAction(
  plan: QeshawyPlan,
  mode: QeshawyPaymentMode,
  config: Pick<PricingConfig, 'currency' | 'enterpriseUrl'>
): PlanSelectionResolution {
  const activeAmount =
    mode === 'onetime' ? plan.oneTimePrice : plan.installmentPrice;
  const priceText = formatPlanPriceDisplay(activeAmount, config.currency).full;
  const modeLabel =
    mode === 'onetime'
      ? 'دفع مرة واحدة'
      : `تقسيط ${plan.installmentsCount} دفعات`;

  const message = `مرحباً م. أحمد القيشاوي، أرغب في الاشتراك في باقة "${plan.name}" بنظام (${modeLabel}) بسعر ${priceText}${
    mode === 'installment' ? ' شهرياً' : ''
  }.`;

  const cleanCheckoutUrl = sanitizePricingUrl(plan.checkoutUrl, '');
  if (cleanCheckoutUrl) {
    return {
      targetType: 'checkout-url',
      url: appendQueryParams(cleanCheckoutUrl, {
        plan: plan.id,
        mode,
      }),
      message,
    };
  }

  const enterpriseBase =
    sanitizePricingUrl(config.enterpriseUrl, 'https://wa.me/201060623482') ||
    'https://wa.me/201060623482';

  return {
    targetType: 'whatsapp',
    url: appendQueryParams(enterpriseBase, { text: message }),
    message,
  };
}
