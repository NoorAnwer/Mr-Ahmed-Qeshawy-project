import { MEDIA_ASSETS } from './data';

export type VideoAccessTier = 'free' | 'paid';
export type VideoSourceType = 'link' | 'upload';
export type ReelPlatformId = 'instagram' | 'tiktok' | 'youtube_shorts' | 'facebook' | 'other';
export type PaymentGatewayProvider =
  | 'paymob'
  | 'stripe'
  | 'tap'
  | 'moyasar'
  | 'fawry'
  | 'custom';

export interface ReelItem {
  id: string;
  title: string;
  url: string;
  platform: ReelPlatformId;
  duration: string;
  viewsLabel: string;
  thumbnail: string;
  caption: string;
  addedAt: string;
}

export interface PaidCourseItem {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  level: string;
  duration: string;
  lessonsCount: number;
  priceUsd: number;
  compareAtUsd?: number;
  thumbnail: string;
  highlights: string[];
  paymentGatewayProvider: PaymentGatewayProvider;
  paymentGatewayUrl: string;
  gatewayLabel: string;
  linkedCheckoutPlanId: 'starter-toolkit' | 'advanced-self' | 'advanced-cohort';
  featured: boolean;
  active: boolean;
}

export const PAYMENT_GATEWAY_META: Record<
  PaymentGatewayProvider,
  { label: string; arabicLabel: string; methods: string }
> = {
  paymob: {
    label: 'Paymob',
    arabicLabel: 'بوابة Paymob (مصر والخليج)',
    methods: 'Visa · Mastercard · Meeza · Apple Pay',
  },
  stripe: {
    label: 'Stripe Checkout',
    arabicLabel: 'بوابة Stripe الدولية',
    methods: 'Cards · Apple Pay · Google Pay',
  },
  tap: {
    label: 'Tap Payments',
    arabicLabel: 'بوابة Tap (السعودية والإمارات)',
    methods: 'Mada · Apple Pay · Visa · Tabby',
  },
  moyasar: {
    label: 'Moyasar',
    arabicLabel: 'بوابة ميسّر السعودية',
    methods: 'مدى · STC Pay · Apple Pay',
  },
  fawry: {
    label: 'Fawry Pay',
    arabicLabel: 'بوابة فوري مصر',
    methods: 'فوري · بطاقات بنكية · محافظ إلكترونية',
  },
  custom: {
    label: 'Payment Link',
    arabicLabel: 'رابط بوابة دفع مخصص',
    methods: 'دفع إلكتروني آمن ومباشر',
  },
};

export const REEL_PLATFORM_META: Record<
  ReelPlatformId,
  { label: string; arabicLabel: string; accent: string }
> = {
  instagram: { label: 'Instagram Reels', arabicLabel: 'إنستغرام ريلز', accent: '#E1306C' },
  tiktok: { label: 'TikTok', arabicLabel: 'تيك توك', accent: '#0F172A' },
  youtube_shorts: { label: 'YouTube Shorts', arabicLabel: 'يوتيوب شورتس', accent: '#EF4444' },
  facebook: { label: 'Facebook Reels', arabicLabel: 'فيسبوك ريلز', accent: '#2563EB' },
  other: { label: 'Short Video', arabicLabel: 'فيديو قصير', accent: '#059669' },
};

export const DEFAULT_PAID_COURSES: PaidCourseItem[] = [
  {
    id: 'paid-growth-cohort',
    title: 'دبلوم تسويق النمو والميديا باينج — الدفعة التطبيقية',
    subtitle: 'تدريب عملي مباشر + حاسبات ROAS/CAC + مهام مقيّمة بـ Rubric',
    badge: 'الأكثر مبيعاً',
    level: 'متوسط — متقدم',
    duration: '8 أسابيع · 36 درساً',
    lessonsCount: 36,
    priceUsd: 249,
    compareAtUsd: 340,
    thumbnail: MEDIA_ASSETS.ytAttribution,
    highlights: [
      'بناء منظومة Meta و Google و TikTok كاملة بحسابات حقيقية',
      'مراجعة فردية أسبوعية لخططك وحملاتك مع م. أحمد القيشاوي',
      'شهادة Special Course موثّقة بعد اجتياز التقييم العملي 75+',
    ],
    paymentGatewayProvider: 'paymob',
    paymentGatewayUrl: '',
    gatewayLabel: 'Paymob / Visa / Mada / Apple Pay',
    linkedCheckoutPlanId: 'advanced-cohort',
    featured: true,
    active: true,
  },
  {
    id: 'paid-pmo-scale',
    title: 'حوكمة مكاتب PMO وخطط التسويق للشركات (PMI Hybrid)',
    subtitle: 'نظام جاهز لرواد الأعمال والمديرين في القاهرة والرياض ودبي',
    badge: 'للشركات والقيادات',
    level: 'تنفيذي',
    duration: '6 أسابيع · 24 درساً',
    lessonsCount: 24,
    priceUsd: 169,
    compareAtUsd: 230,
    thumbnail: MEDIA_ASSETS.ytMarketingPlan,
    highlights: [
      'قوالب PMO وحوكمة الميزانيات ومؤشرات الأداء الأسبوعية',
      'خفض الهدر التشغيلي والإعلاني حتى 30% عبر أطر PMI',
      'وصول مدى الحياة للفيديوهات المدفوعة وتحديثات 2026',
    ],
    paymentGatewayProvider: 'tap',
    paymentGatewayUrl: '',
    gatewayLabel: 'Tap / Mada / Tabby / Apple Pay',
    linkedCheckoutPlanId: 'advanced-self',
    featured: false,
    active: true,
  },
  {
    id: 'paid-starter-toolkit',
    title: 'حزمة أدوات الميديا باير وحاسبات الربحية الجاهزة',
    subtitle: 'شيتات ROAS و CAC و Media Plan + شروحات فيديو تطبيقية مركزة',
    badge: 'بداية سريعة',
    level: 'مبتدئ — متوسط',
    duration: '12 درساً تطبيقياً + 8 قوالب',
    lessonsCount: 12,
    priceUsd: 49,
    compareAtUsd: 79,
    thumbnail: MEDIA_ASSETS.ytCpmCpa,
    highlights: [
      'حاسبة نقطة التعادل و POAS و Cost Cap جاهزة للتشغيل فوراً',
      'دليل تشخيص CPM مقابل CPA ومراجعة نوافذ الإحالة',
      'تفعيل فوري عبر بوابة الدفع أو الدفع داخل الموقع',
    ],
    paymentGatewayProvider: 'stripe',
    paymentGatewayUrl: '',
    gatewayLabel: 'Stripe / Apple Pay / InstaPay',
    linkedCheckoutPlanId: 'starter-toolkit',
    featured: false,
    active: true,
  },
];

export const DEFAULT_REELS: ReelItem[] = [
  {
    id: 'reel-cpm-trap',
    title: 'ليه أرخص CPM ممكن يخسّرك ميزانية الإعلانات بالكامل؟',
    url: 'https://www.instagram.com/reel/qeshawy-cpm-trap/',
    platform: 'instagram',
    duration: '0:54',
    viewsLabel: '42.8K',
    thumbnail: MEDIA_ASSETS.ytCpmCpa,
    caption: 'قاعدة سريعة لفصل تكلفة الظهور عن ربحية الاستحواذ الحقيقية.',
    addedAt: '2026-12-10',
  },
  {
    id: 'reel-roas-break-even',
    title: 'احسب Break-Even ROAS لمتجرك في 40 ثانية قبل أول إعلان',
    url: 'https://www.tiktok.com/@qeshawy/video/74200011223344',
    platform: 'tiktok',
    duration: '0:42',
    viewsLabel: '68.4K',
    thumbnail: MEDIA_ASSETS.ytAttribution,
    caption: 'معادلة هامش الربح البسيطة التي يغفل عنها أغلب المعلنين.',
    addedAt: '2026-12-14',
  },
  {
    id: 'reel-pmo-scale',
    title: '3 أخطاء تدمّر التوسع في حملات الرياض ودبي عند مضاعفة الميزانية',
    url: 'https://www.youtube.com/shorts/qeshawyScale01',
    platform: 'youtube_shorts',
    duration: '0:58',
    viewsLabel: '31.2K',
    thumbnail: MEDIA_ASSETS.ytMarketingPlan,
    caption: 'كيف تحمي الـ CPA من التشبع الإعلاني أثناء رفع الصرف.',
    addedAt: '2026-12-18',
  },
];

const LEGACY_MEDIA_THUMB_MAP: Record<string, string> = {
  '/src/assets/yt-attribution.png': MEDIA_ASSETS.ytAttribution,
  '/src/assets/yt-cpm-cpa.png': MEDIA_ASSETS.ytCpmCpa,
  '/src/assets/yt-marketing-plan.png': MEDIA_ASSETS.ytMarketingPlan,
};

/** Maps legacy non-existent /src/assets/yt-*.png paths to the real bundled MEDIA_ASSETS paths. */
export function normalizeLegacyMediaThumb(
  rawUrl: string | undefined,
  fallback: string = MEDIA_ASSETS.ytAttribution
): string {
  const trimmed = (rawUrl ?? '').trim();
  if (!trimmed) return fallback;
  return LEGACY_MEDIA_THUMB_MAP[trimmed] ?? trimmed;
}

/** Strictly validates external HTTPS/HTTP URLs (blocks javascript:, data:, vbscript:). */
export function isValidExternalHttpsUrl(rawUrl: string): boolean {
  const trimmed = rawUrl.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function detectReelPlatform(rawUrl: string): ReelPlatformId {
  if (!isValidExternalHttpsUrl(rawUrl)) return 'other';
  try {
    const host = new URL(rawUrl.trim()).hostname.toLowerCase();
    if (host.includes('instagram.com') || host.includes('instagr.am')) return 'instagram';
    if (host.includes('tiktok.com')) return 'tiktok';
    if (host.includes('youtube.com') || host.includes('youtu.be')) return 'youtube_shorts';
    if (host.includes('facebook.com') || host.includes('fb.watch')) return 'facebook';
    return 'other';
  } catch {
    return 'other';
  }
}

/** Extracts an embeddable YouTube URL when a YouTube Shorts or Watch link is provided. */
export function extractSafeVideoEmbedUrl(rawUrl: string): string | null {
  if (!isValidExternalHttpsUrl(rawUrl)) return null;
  try {
    const parsed = new URL(rawUrl.trim());
    const host = parsed.hostname.toLowerCase();
    if (host.includes('youtube.com')) {
      const shortsMatch = parsed.pathname.match(/^\/shorts\/([a-zA-Z0-9_-]{6,20})/);
      if (shortsMatch) {
        return `https://www.youtube.com/embed/${shortsMatch[1]}`;
      }
      const watchId = parsed.searchParams.get('v');
      if (watchId && /^[a-zA-Z0-9_-]{6,20}$/.test(watchId)) {
        return `https://www.youtube.com/embed/${watchId}`;
      }
    }
    if (host === 'youtu.be') {
      const id = parsed.pathname.replace(/^\//, '').split('/')[0];
      if (id && /^[a-zA-Z0-9_-]{6,20}$/.test(id)) {
        return `https://www.youtube.com/embed/${id}`;
      }
    }
    return null;
  } catch {
    return null;
  }
}

export function isDirectPlayableVideoUrl(rawUrl: string): boolean {
  const trimmed = rawUrl.trim().toLowerCase();
  if (!trimmed) return false;
  if (trimmed.startsWith('/uploads/') && !trimmed.includes('..')) {
    return /\.(mp4|webm|mov|m4v)(\?.*)?$/.test(trimmed);
  }
  if (!isValidExternalHttpsUrl(rawUrl)) return false;
  return /\.(mp4|webm|mov|m4v)(\?.*)?$/.test(trimmed);
}

export function partitionVideosByTier<
  T extends { accessTier?: VideoAccessTier }
>(videos: T[]): { free: T[]; paid: T[] } {
  const free: T[] = [];
  const paid: T[] = [];
  for (const item of videos) {
    if (item.accessTier === 'paid') {
      paid.push(item);
    } else {
      free.push(item);
    }
  }
  return { free, paid };
}

export function buildSafePaymentGatewayUrl(course: PaidCourseItem): string | null {
  const candidate = course.paymentGatewayUrl.trim();
  if (!candidate) return null;
  try {
    const parsed = new URL(candidate);
    // Payment links must strictly use HTTPS
    if (parsed.protocol !== 'https:') return null;
    return parsed.toString();
  } catch {
    return null;
  }
}
