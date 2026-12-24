import {
  CAREER_TIMELINE,
  CAROUSEL_TESTIMONIALS,
  CREDENTIALS,
  FAQ_ITEMS,
  KPI_METRICS,
  MEDIA_ASSETS,
  PROGRAMS,
  SOCIAL_LINKS,
  SPEAKING_HIGHLIGHTS,
  VERIFIED_CASE_STUDIES,
  YOUTUBE_LESSONS,
  type FaqItem,
  type KpiMetric,
  type ProgramItem,
} from './data';
import {
  AED_EXCHANGE_RATE,
  CHECKOUT_PLANS,
  EGP_EXCHANGE_RATE,
  SAR_EXCHANGE_RATE,
  type CheckoutPlan,
  type CurrencyCode,
} from './pricing';
import {
  DEFAULT_WEBSITE_PALETTE,
  normalizeWebsitePalette,
  type WebsitePaletteConfig,
} from './siteThemePalette';
import type { VideoThumbnailMode, VideoThumbnailPosition } from './videoThumbnail';
import {
  DEFAULT_PAID_COURSES,
  DEFAULT_REELS,
  normalizeLegacyMediaThumb,
  type PaidCourseItem,
  type ReelItem,
  type VideoAccessTier,
  type VideoSourceType,
} from './mediaLibrary';
import {
  DEFAULT_MARKETING_DATA,
  sanitizeMarketingSectionData,
  type MarketingSectionData,
} from './marketingAffiliate';
import {
  DEFAULT_SMART_MARKETER_DIPLOMA,
  sanitizeDiplomaData,
  type SmartMarketerDiplomaData,
} from '../data/smartMarketerDiploma';
import {
  cloneDefaultPricingConfig,
  sanitizePricingConfig,
  type PricingConfig,
} from '../types/pricing';
import {
  DEFAULT_LIVE_COUNTER_CONFIG,
  sanitizeLiveCounterConfig,
  type LiveCounterConfig,
} from './liveCounter';
import {
  DEFAULT_SITE_COPY_OVERRIDES,
  DEFAULT_SITE_TYPOGRAPHY,
  sanitizeCustomSections,
  sanitizeSiteCopyOverrides,
  sanitizeSiteTypography,
  type CustomSiteSection,
  type SiteCopyOverrides,
  type SiteTypographyConfig,
} from './siteStudio';

export type SiteSectionId =
  | 'general'
  | 'media'
  | 'pricing'
  | 'courses'
  | 'videos'
  | 'social'
  | 'proof'
  | 'marketing'
  | 'diploma';

export const SITE_SECTION_IDS: SiteSectionId[] = [
  'general',
  'media',
  'pricing',
  'courses',
  'videos',
  'social',
  'proof',
  'marketing',
  'diploma',
];

export interface SocialLinkItem {
  id: string;
  name: string;
  handle: string;
  url: string;
}

export interface VideoLessonItem {
  id: string;
  title: string;
  category: string;
  duration: string;
  summary: string;
  image: string;
  url: string;
  accessTier?: VideoAccessTier;
  sourceType?: VideoSourceType;
  linkedCourseId?: string;
  paymentUrl?: string;
  thumbnailMode?: VideoThumbnailMode;
  thumbnailPosition?: VideoThumbnailPosition;
}

export interface CaseStudyItem {
  id: string;
  name: string;
  role: string;
  city: string;
  metric: string;
  timeframe: string;
  before: string;
  outcome: string;
}

export interface TestimonialItem {
  id: string;
  name: string;
  role: string;
  quote: string;
  rating: number;
}

export interface CredentialItem {
  institution: string;
  title: string;
  detail: string;
  code: string;
}

export interface SpeakingItem {
  stage: string;
  topic: string;
  metric: string;
}

export interface TimelineItem {
  period: string;
  title: string;
  description: string;
}

export interface HeroPlaybookCard {
  label: string;
  title: string;
  coverLines: string[];
  topics: string[];
  art: 'sunrise' | 'lamp' | 'path' | 'days';
  colors: { cover: string; type: string; spine: string };
  chapter: string;
  chapterTitle: string;
  text: string;
}

export interface GeneralSectionData {
  brandName: string;
  brandSubtitle: string;
  heroFirst: string;
  heroLast: string;
  navStatusLabel: string;
  navStatusDetail: string;
  heroRoles: string[];
  heroHeadlineLines: string[];
  heroDescription: string;
  heroTagline: string;
  heroPrimaryCta: string;
  heroSecondaryCta: string;
  letterEyebrow: string;
  letterGreeting: string;
  letterMessages: string[];
  contactEmail: string;
  contactWhatsApp: string;
  citiesFootprint: string;
  aboutHeadline: string;
  aboutBio: string;
  kpiMetrics: KpiMetric[];
  credentials: CredentialItem[];
  speaking: SpeakingItem[];
  timeline: TimelineItem[];
  sitePalette: WebsitePaletteConfig;
  liveCounterConfig?: LiveCounterConfig;
  typography?: SiteTypographyConfig;
  customSections?: CustomSiteSection[];
  copyOverrides?: SiteCopyOverrides;
}

export interface MediaSectionData {
  heroStudio: string;
  editorialBanner: string;
  ytAttribution: string;
  ytCpmCpa: string;
  ytMarketingPlan: string;
  heroPortraitAlt: string;
  galleryPhotos: Array<{ id: string; title: string; caption: string; url: string }>;
}

export interface PricingSectionData {
  plans: Record<CheckoutPlan['id'], CheckoutPlan>;
  rates: Record<Exclude<CurrencyCode, 'USD'>, number>;
  glassPricing: PricingConfig;
}

export interface CoursesSectionData {
  programs: ProgramItem[];
  playbooks: HeroPlaybookCard[];
  paidCourses: PaidCourseItem[];
}

export interface VideosSectionData {
  vslTitle: string;
  vslDuration: string;
  vslYoutubeUrl: string;
  vslSummary: string;
  youtubeChannelUrl: string;
  youtubeVideoCountLabel: string;
  lessons: VideoLessonItem[];
  reels: ReelItem[];
}

export interface SocialSectionData {
  links: SocialLinkItem[];
}

export interface ProofSectionData {
  caseStudies: CaseStudyItem[];
  testimonials: TestimonialItem[];
  faqs: FaqItem[];
}

export interface SiteContent {
  general: GeneralSectionData;
  media: MediaSectionData;
  pricing: PricingSectionData;
  courses: CoursesSectionData;
  videos: VideosSectionData;
  social: SocialSectionData;
  proof: ProofSectionData;
  marketing: MarketingSectionData;
  diploma: SmartMarketerDiplomaData;
}

export const DEFAULT_HERO_PLAYBOOKS: HeroPlaybookCard[] = [
  {
    label: 'الدبلوم الرائد',
    title: 'Growth Marketing Masterclass',
    coverLines: ['GROWTH', 'MEDIA', 'BUYING', 'LAB'],
    topics: ['Meta Ads', 'Attribution', 'ROAS'],
    art: 'sunrise',
    colors: { cover: '#0F172A', type: '#F8FAFC', spine: '#334155' },
    chapter: 'الوحدة 02',
    chapterTitle: 'فهم Attribution و CPM',
    text: 'انخفاض سعر الألف ظهور (CPM) لا يعني ربحية أعلى؛ القرار التنفيذي يبدأ من نقطة التعادل وتكلفة الاستحواذ الحقيقية.',
  },
  {
    label: 'حوكمة الشركات',
    title: 'PMO Setup & Governance',
    coverLines: ['PMO', 'SETUP', '& PMI', 'SYSTEM'],
    topics: ['PMI', 'Hybrid', 'KPIs'],
    art: 'lamp',
    colors: { cover: '#F1F5F9', type: '#0F172A', spine: '#1E293B' },
    chapter: 'المحور 01',
    chapterTitle: 'خفض الهدر بنسبة 30%',
    text: 'مكتب إدارة المشاريع يربط الجدول الزمني والميزانية بمؤشرات قياس أسبوعية تمنح الإدارة العليا رؤية واضحة.',
  },
  {
    label: 'البراند التنفيذي',
    title: 'LinkedIn Brand Authority',
    coverLines: ['BRAND', 'AUTHORITY', 'ON', 'LINKEDIN'],
    topics: ['B2B', 'Positioning', 'Leads'],
    art: 'path',
    colors: { cover: '#E2E8F0', type: '#0F172A', spine: '#334155' },
    chapter: 'المحور 02',
    chapterTitle: 'مغناطيس الصفقات العضوية',
    text: 'دراسة حالة حقيقية واحدة مكتوبة بلغة الأرقام تجذب صناع القرار أكثر من مائة منشور نظري عام.',
  },
  {
    label: 'أدوات التنفيذ',
    title: 'Starter Growth Toolkit',
    coverLines: ['ROAS', '& CAC', 'SHEET', 'SYSTEM'],
    topics: ['Sheets', 'Break-Even', 'Plans'],
    art: 'days',
    colors: { cover: '#F8FAFC', type: '#0F172A', spine: '#0F172A' },
    chapter: 'الأداة 01',
    chapterTitle: 'نقطة التعادل قبل الإنفاق',
    text: 'لا تطلق حملة واحدة قبل أن تعرف بدقة الحد الأقصى المربح لتكلفة الاستحواذ ونقطة التعادل الخاصة بمتجرك.',
  },
];

export const LEGACY_HERO_CUTOUT_URL =
  '/assets/aistudio/Gemini_Generated_Image_1f8e3a0b3c45ba3e_b64f8413.png';

export const HERO_PORTRAIT_URL =
  '/assets/aistudio/Enhancing_photo_portrait_details_d67d0575_0420e550.jpg';

export const DEFAULT_SITE_CONTENT: SiteContent = {
  general: {
    brandName: 'QESHAWY',
    brandSubtitle: 'مختبر النمو الحديث',
    heroFirst: 'AHMED',
    heroLast: 'QESHAWY',
    navStatusLabel: 'الدفعة التطبيقية 2026',
    navStatusDetail: 'القاهرة · الرياض · دبي',
    heroRoles: ['استشاري PMO', 'تسويق النمو', 'متحدث TEDx'],
    heroHeadlineLines: ['تعلّم التسويق', 'بالتنفيذ والأرقام..', 'مش بالمشاهدة.'],
    heroDescription:
      'مع القيشاوي… التسويق أسهل لما تمشيه صح. كورسات متقدمة، أدوات عمل جاهزة، ومهام تطبيقية مقيّمة من أسواق القاهرة والرياض ودبي.',
    heroTagline: 'مع القيشاوي… التسويق أسهل لما تمشيه صح',
    heroPrimaryCta: 'ابدأ الكورس الآن',
    heroSecondaryCta: 'شاهد لماذا التدريب مهم',
    letterEyebrow: 'مذكرة مختبر القيشاوي',
    letterGreeting: 'رسالة لمسوّق الغد،',
    letterMessages: [
      'الفرق بين إنك تعرف المعلومة.. وإنك تعرف تحوّلها لمبيعات حقيقية بالأرقام.',
      'كل قاعدة في مختبر القيشاوي تقابلها أداة تنفيذ جاهزة ومهمة مقيّمة بـ Rubric واضح.',
      'لا تلاحق أرخص CPM؛ شخّص نافذة الإحالة واحسب نقطة التعادل قبل صرف أول ميزانية.',
      'من القاهرة إلى الرياض ودبي: حوكمة PMO وتسويق النمو يصنعان القيادة والأثر.',
    ],
    contactEmail: 'info@qeshawy.com',
    contactWhatsApp: '+201060623482',
    citiesFootprint: 'القاهرة • الرياض • دبي',
    aboutHeadline: 'خلفية هندسية، اعتمادات دولية، و 10+ سنوات من الخبرة التنفيذية',
    aboutBio:
      'مؤسس والرئيس التنفيذي لأكاديمية Special Course، مهندس مدني (جامعة الأزهر)، استشاري معتمد لمكاتب إدارة المشاريع (PMO) وتسويق النمو، ومتحدث دولي على منصة TEDx.',
    kpiMetrics: KPI_METRICS.map((m) => ({ ...m })),
    credentials: CREDENTIALS.map((c) => ({ ...c })),
    speaking: SPEAKING_HIGHLIGHTS.map((s) => ({ ...s })),
    timeline: CAREER_TIMELINE.map((t) => ({ ...t })),
    sitePalette: { ...DEFAULT_WEBSITE_PALETTE },
    liveCounterConfig: { ...DEFAULT_LIVE_COUNTER_CONFIG },
    typography: { ...DEFAULT_SITE_TYPOGRAPHY },
    customSections: [],
    copyOverrides: { ...DEFAULT_SITE_COPY_OVERRIDES },
  },
  media: {
    heroStudio: HERO_PORTRAIT_URL,
    editorialBanner: MEDIA_ASSETS.editorialBanner,
    ytAttribution: MEDIA_ASSETS.ytAttribution,
    ytCpmCpa: MEDIA_ASSETS.ytCpmCpa,
    ytMarketingPlan: MEDIA_ASSETS.ytMarketingPlan,
    heroPortraitAlt: 'م. أحمد عمر القيشاوي — مؤسس مختبر النمو الحديث Special Course',
    galleryPhotos: [
      {
        id: 'photo-hero',
        title: 'الصورة الرئيسية — استوديو القيشاوي',
        caption: 'تظهر في الهيرو ونافذة المحاضرة التأسيسية',
        url: HERO_PORTRAIT_URL,
      },
      {
        id: 'photo-editorial',
        title: 'البانر التحريري المقسم (7 شرائح)',
        caption: 'خلفية بيان المنهجية أسفل قسم الهيرو',
        url: MEDIA_ASSETS.editorialBanner,
      },
      {
        id: 'photo-yt-1',
        title: 'غلاف درس Meta Attribution',
        caption: 'صورة مصغرة لدرس تتبع الإحالة في يوتيوب',
        url: MEDIA_ASSETS.ytAttribution,
      },
      {
        id: 'photo-yt-2',
        title: 'غلاف درس CPM مقابل CPA',
        caption: 'صورة مصغرة لدرس تشخيص تكاليف الإعلانات',
        url: MEDIA_ASSETS.ytCpmCpa,
      },
      {
        id: 'photo-yt-3',
        title: 'غلاف درس خطة التسويق و KPIs',
        caption: 'صورة مصغرة لدرس بناء خطة التسويق',
        url: MEDIA_ASSETS.ytMarketingPlan,
      },
    ],
  },
  pricing: {
    plans: {
      'starter-toolkit': {
        ...CHECKOUT_PLANS['starter-toolkit'],
        includes: [...CHECKOUT_PLANS['starter-toolkit'].includes],
      },
      'advanced-self': {
        ...CHECKOUT_PLANS['advanced-self'],
        includes: [...CHECKOUT_PLANS['advanced-self'].includes],
      },
      'advanced-cohort': {
        ...CHECKOUT_PLANS['advanced-cohort'],
        includes: [...CHECKOUT_PLANS['advanced-cohort'].includes],
      },
    },
    rates: {
      EGP: EGP_EXCHANGE_RATE,
      SAR: SAR_EXCHANGE_RATE,
      AED: AED_EXCHANGE_RATE,
    },
    glassPricing: cloneDefaultPricingConfig(),
  },
  courses: {
    programs: PROGRAMS.map((p) => ({
      ...p,
      outcomes: [...p.outcomes],
      toolsIncluded: [...p.toolsIncluded],
      curriculum: p.curriculum.map((m) => ({ ...m, topics: [...m.topics] })),
    })),
    playbooks: DEFAULT_HERO_PLAYBOOKS.map((b) => ({
      ...b,
      coverLines: [...b.coverLines],
      topics: [...b.topics],
      colors: { ...b.colors },
    })),
    paidCourses: DEFAULT_PAID_COURSES.map((c) => ({
      ...c,
      highlights: [...c.highlights],
    })),
  },
  videos: {
    vslTitle: 'لماذا التدريب التطبيقي مهم لبناء مسار حقيقي في التسويق؟',
    vslDuration: '18:45',
    vslYoutubeUrl: 'https://youtube.com/@qeshawy',
    vslSummary:
      'تغطي المحاضرة: لماذا تفشل الدورات النظرية، كيف تبني نظام أرقام (ROAS / CAC)، وكيف تحوّل المهام المقيّمة إلى بورتفوليو عملي.',
    youtubeChannelUrl: 'https://youtube.com/@qeshawy',
    youtubeVideoCountLabel: '108+',
    lessons: [
      ...YOUTUBE_LESSONS.map((v) => ({
        ...v,
        accessTier: 'free' as VideoAccessTier,
        sourceType: 'link' as VideoSourceType,
      })),
      {
        id: 'vip-scaling-playbook',
        title: 'ورشة مضاعفة الميزانيات في الرياض ودبي بدون انهيار الـ ROAS',
        category: 'VIP · الميديا باينج المتقدم',
        duration: '34:15',
        summary:
          'تحليل حساب إعلاني حقيقي بميزانية 60,000$ شهرياً، ضبط قواعد Cost Cap، وكيف نعيد تدوير الـ Creatives أسبوعياً.',
        image: MEDIA_ASSETS.ytAttribution,
        url: 'https://youtube.com/@qeshawy',
        accessTier: 'paid' as VideoAccessTier,
        sourceType: 'link' as VideoSourceType,
        linkedCourseId: 'paid-growth-cohort',
        paymentUrl: '',
      },
      {
        id: 'vip-pmo-audit',
        title: 'حوكمة خطة التسويق ومكتب PMO: خفض الهدر الإعلاني 30%',
        category: 'VIP · حوكمة الشركات',
        duration: '28:40',
        summary:
          'قوالب التقارير التنفيذية الأسبوعية لمديري التسويق ورواد الأعمال مع شرح حي لربط الميزانية بالمبيعات الفعلية.',
        image: MEDIA_ASSETS.ytMarketingPlan,
        url: 'https://youtube.com/@qeshawy',
        accessTier: 'paid' as VideoAccessTier,
        sourceType: 'link' as VideoSourceType,
        linkedCourseId: 'paid-pmo-scale',
        paymentUrl: '',
      },
    ],
    reels: DEFAULT_REELS.map((r) => ({ ...r })),
  },
  social: {
    links: SOCIAL_LINKS.map((s) => ({ ...s })),
  },
  proof: {
    caseStudies: VERIFIED_CASE_STUDIES.map((c) => ({ ...c })),
    testimonials: CAROUSEL_TESTIMONIALS.map((t) => ({ ...t })),
    faqs: FAQ_ITEMS.map((f) => ({ ...f })),
  },
  marketing: sanitizeMarketingSectionData(DEFAULT_MARKETING_DATA),
  diploma: sanitizeDiplomaData(DEFAULT_SMART_MARKETER_DIPLOMA),
};

/** Blocks dangerous URL schemes (javascript:, data:, vbscript:) while allowing https://, http://, and local /src/assets paths. */
export function isSafeUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return true;
  if (trimmed.startsWith('#')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function sanitizeUrl(url: string, fallback: string): string {
  return isSafeUrl(url) ? url.trim() : fallback;
}

export function mergeSiteSection<K extends SiteSectionId>(
  base: SiteContent,
  sectionId: K,
  incomingPayload: unknown
): SiteContent {
  if (!incomingPayload || typeof incomingPayload !== 'object') return base;
  const payload = incomingPayload as Partial<SiteContent[K]>;

  if (sectionId === 'pricing') {
    const p = payload as Partial<PricingSectionData>;
    return {
      ...base,
      pricing: {
        plans: {
          'starter-toolkit': {
            ...base.pricing.plans['starter-toolkit'],
            ...(p.plans?.['starter-toolkit'] ?? {}),
          },
          'advanced-self': {
            ...base.pricing.plans['advanced-self'],
            ...(p.plans?.['advanced-self'] ?? {}),
          },
          'advanced-cohort': {
            ...base.pricing.plans['advanced-cohort'],
            ...(p.plans?.['advanced-cohort'] ?? {}),
          },
        },
        rates: {
          ...base.pricing.rates,
          ...(p.rates ?? {}),
        },
        glassPricing: sanitizePricingConfig(
          p.glassPricing ?? base.pricing.glassPricing
        ),
      },
    };
  }

  if (sectionId === 'general') {
    const g = payload as Partial<GeneralSectionData>;
    const rawPalette = g.sitePalette;
    const rawAccent = rawPalette?.accentPrimary?.toUpperCase();
    const isLegacyQeshawyDefault =
      rawPalette &&
      rawPalette.presetId === 'qeshawy' &&
      (rawAccent === '#10B981' || rawAccent === '#0F172A');
    return {
      ...base,
      general: {
        ...base.general,
        ...g,
        sitePalette: isLegacyQeshawyDefault
          ? { ...DEFAULT_WEBSITE_PALETTE }
          : normalizeWebsitePalette(rawPalette ?? base.general.sitePalette),
        liveCounterConfig: sanitizeLiveCounterConfig(
          g.liveCounterConfig ?? base.general.liveCounterConfig
        ),
        typography: sanitizeSiteTypography(g.typography ?? base.general.typography),
        customSections: sanitizeCustomSections(
          g.customSections ?? base.general.customSections ?? []
        ),
        copyOverrides: sanitizeSiteCopyOverrides(
          g.copyOverrides ?? base.general.copyOverrides ?? {}
        ),
      },
    };
  }

  if (sectionId === 'courses') {
    const c = payload as Partial<CoursesSectionData>;
    return {
      ...base,
      courses: {
        ...base.courses,
        ...c,
        paidCourses: Array.isArray(c.paidCourses)
          ? c.paidCourses.map((course) => ({
              ...course,
              thumbnail: normalizeLegacyMediaThumb(
                course.thumbnail,
                MEDIA_ASSETS.ytAttribution
              ),
            }))
          : base.courses.paidCourses,
      },
    };
  }

  if (sectionId === 'videos') {
    const v = payload as Partial<VideosSectionData>;
    return {
      ...base,
      videos: {
        ...base.videos,
        ...v,
        lessons: Array.isArray(v.lessons)
          ? v.lessons.map((lesson) => ({
              ...lesson,
              image: normalizeLegacyMediaThumb(lesson.image, MEDIA_ASSETS.ytAttribution),
              accessTier: lesson.accessTier === 'paid' ? 'paid' : 'free',
              sourceType: lesson.sourceType === 'upload' ? 'upload' : 'link',
            }))
          : base.videos.lessons,
        reels: Array.isArray(v.reels)
          ? v.reels.map((reel) => ({
              ...reel,
              thumbnail: normalizeLegacyMediaThumb(reel.thumbnail, MEDIA_ASSETS.ytCpmCpa),
            }))
          : base.videos.reels,
      },
    };
  }

  if (sectionId === 'media') {
    const m = payload as Partial<MediaSectionData>;
    const normalizedHero =
      !m.heroStudio ||
      m.heroStudio === LEGACY_HERO_CUTOUT_URL ||
      m.heroStudio === MEDIA_ASSETS.heroStudio ||
      m.heroStudio === '/src/assets/hero-studio.png'
        ? HERO_PORTRAIT_URL
        : m.heroStudio;
    return {
      ...base,
      media: {
        ...base.media,
        ...m,
        heroStudio: normalizedHero,
        galleryPhotos: Array.isArray(m.galleryPhotos)
          ? m.galleryPhotos.map((photo) =>
              photo.id === 'photo-hero' &&
              (photo.url === LEGACY_HERO_CUTOUT_URL ||
                photo.url === MEDIA_ASSETS.heroStudio)
                ? { ...photo, url: HERO_PORTRAIT_URL }
                : photo
            )
          : base.media.galleryPhotos,
      },
    };
  }

  if (sectionId === 'marketing') {
    return {
      ...base,
      marketing: sanitizeMarketingSectionData(incomingPayload),
    };
  }

  if (sectionId === 'diploma') {
    return {
      ...base,
      diploma: sanitizeDiplomaData(incomingPayload),
    };
  }

  return {
    ...base,
    [sectionId]: {
      ...base[sectionId],
      ...payload,
    },
  };
}

export function convertDynamicPrice(
  priceUsd: number,
  currency: CurrencyCode,
  rates: PricingSectionData['rates']
): number {
  if (currency === 'USD') return priceUsd;
  const rate = rates[currency] ?? 1;
  return Math.round(priceUsd * rate);
}

export function formatDynamicPriceParts(
  priceUsd: number,
  currency: CurrencyCode,
  rates: PricingSectionData['rates']
): { numberText: string; suffixText: string } {
  const amount = convertDynamicPrice(priceUsd, currency, rates);
  const formatted = amount.toLocaleString('en-US');
  if (currency === 'USD') return { numberText: `$${formatted}`, suffixText: '' };
  const suffixMap: Record<Exclude<CurrencyCode, 'USD'>, string> = {
    EGP: 'ج.م',
    SAR: 'ر.س',
    AED: 'د.إ',
  };
  return { numberText: formatted, suffixText: suffixMap[currency] };
}

export function formatDynamicPrice(
  priceUsd: number,
  currency: CurrencyCode,
  rates: PricingSectionData['rates']
): string {
  const { numberText, suffixText } = formatDynamicPriceParts(
    priceUsd,
    currency,
    rates
  );
  return suffixText ? `${numberText} ${suffixText}` : numberText;
}
