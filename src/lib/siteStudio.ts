import type { ProgramCategory, ProgramItem } from './data';
import type { PaidCourseItem } from './mediaLibrary';

export type SiteFontArId = 'cairo' | 'tajawal' | 'ibm-plex-arabic' | 'almarai';
export type SiteFontEnId = 'plus-jakarta' | 'inter' | 'space-grotesk' | 'outfit';

export interface SiteFontOption<T extends string> {
  id: T;
  label: string;
  labelAr: string;
  cssFamily: string;
  googleSpec: string;
  previewSample: string;
}

export const SITE_FONTS_AR: SiteFontOption<SiteFontArId>[] = [
  {
    id: 'cairo',
    label: 'Cairo (Default)',
    labelAr: 'القاهرة — Cairo (الافتراضي)',
    cssFamily: '"Cairo", "Tajawal", sans-serif',
    googleSpec: 'Cairo:wght@400;600;700;800',
    previewSample: 'مع القيشاوي… التسويق أسهل لما تمشيه صح',
  },
  {
    id: 'tajawal',
    label: 'Tajawal (Editorial)',
    labelAr: 'تجوال — Tajawal (تحريري أنيق)',
    cssFamily: '"Tajawal", "Cairo", sans-serif',
    googleSpec: 'Tajawal:wght@400;500;700;800',
    previewSample: 'تعلّم شراء الإعلانات والنمو بالتطبيق الفعلي',
  },
  {
    id: 'ibm-plex-arabic',
    label: 'IBM Plex Sans Arabic',
    labelAr: 'IBM Plex Arabic (هندسي تقني)',
    cssFamily: '"IBM Plex Sans Arabic", "Cairo", sans-serif',
    googleSpec: 'IBM+Plex+Sans+Arabic:wght@400;500;600;700',
    previewSample: 'مختبر النمو الحديث · أرقام ومؤشرات دقيقة',
  },
  {
    id: 'almarai',
    label: 'Almarai (Bold Modern)',
    labelAr: 'المراعي — Almarai (عصري جريء)',
    cssFamily: '"Almarai", "Cairo", sans-serif',
    googleSpec: 'Almarai:wght@400;700;800',
    previewSample: 'دبلومة المسوق الذكي — 10 أجزاء و107 درس',
  },
];

export const SITE_FONTS_EN: SiteFontOption<SiteFontEnId>[] = [
  {
    id: 'plus-jakarta',
    label: 'Plus Jakarta Sans (Default)',
    labelAr: 'Plus Jakarta Sans (الافتراضي)',
    cssFamily: '"Plus Jakarta Sans", "Inter", sans-serif',
    googleSpec: 'Plus+Jakarta+Sans:wght@400;600;700;800',
    previewSample: 'Master Media Buying & Growth by Real Execution',
  },
  {
    id: 'inter',
    label: 'Inter (Clean SaaS)',
    labelAr: 'Inter (نظيف وواضح)',
    cssFamily: '"Inter", "Plus Jakarta Sans", sans-serif',
    googleSpec: 'Inter:wght@400;500;600;700;800',
    previewSample: 'Modern Growth Lab · Special Course Academy',
  },
  {
    id: 'space-grotesk',
    label: 'Space Grotesk (Lab Tech)',
    labelAr: 'Space Grotesk (هندسي عصري)',
    cssFamily: '"Space Grotesk", "Plus Jakarta Sans", sans-serif',
    googleSpec: 'Space+Grotesk:wght@400;500;600;700',
    previewSample: 'ROAS & CAC Profitability Engineering',
  },
  {
    id: 'outfit',
    label: 'Outfit (Geometric)',
    labelAr: 'Outfit (هندسي ناعم)',
    cssFamily: '"Outfit", "Plus Jakarta Sans", sans-serif',
    googleSpec: 'Outfit:wght@400;500;600;700;800',
    previewSample: 'Executive PMO Governance & Scaling',
  },
];

export interface SiteTypographyConfig {
  fontAr: SiteFontArId;
  fontEn: SiteFontEnId;
  /** Percentage scale [90..115], default 100 */
  fontScalePct: number;
  headingWeight: '700' | '800' | '900';
}

export const DEFAULT_SITE_TYPOGRAPHY: SiteTypographyConfig = {
  fontAr: 'cairo',
  fontEn: 'plus-jakarta',
  fontScalePct: 100,
  headingWeight: '800',
};

export type BuiltInSectionId =
  | 'flagship'
  | 'course-library'
  | 'method-lab'
  | 'pricing'
  | 'faq'
  | 'about-bridge';

export const BUILT_IN_SITE_SECTIONS: ReadonlyArray<{
  id: BuiltInSectionId;
  labelAr: string;
  labelEn: string;
  pageLabel: string;
}> = [
  {
    id: 'flagship',
    labelAr: 'دبلومة المسوّق الذكي والمنهج (١٠ وحدات)',
    labelEn: 'Flagship Smart Marketer Diploma & Curriculum',
    pageLabel: '/',
  },
  {
    id: 'course-library',
    labelAr: 'مكتبة الكورسات التفاعلية والتصفية',
    labelEn: 'Interactive Course Library & Filters',
    pageLabel: '/',
  },
  {
    id: 'method-lab',
    labelAr: 'مختبر التطبيق العملي والحاسبات التفاعلية',
    labelEn: 'Applied Execution Method & Interactive Calculators',
    pageLabel: '/',
  },
  {
    id: 'pricing',
    labelAr: 'قسم الباقات والأسعار (متعدد العملات)',
    labelEn: 'Multi-Currency Pricing & Plans Section',
    pageLabel: '/',
  },
  {
    id: 'faq',
    labelAr: 'قسم الأسئلة الشائعة والبحث الفوري',
    labelEn: 'FAQ Accordion & Instant Search',
    pageLabel: '/',
  },
  {
    id: 'about-bridge',
    labelAr: 'بطاقة التعريف بم. أحمد القيشاوي',
    labelEn: 'Eng. Ahmed Qeshawy Profile Bridge',
    pageLabel: '/',
  },
];

export interface SiteCopyOverrides {
  brandName?: string;
  brandSubtitleAr?: string;
  brandSubtitleEn?: string;
  coursesHeroEyebrowAr?: string;
  coursesHeroEyebrowEn?: string;
  coursesHeroHeadlineAr?: string;
  coursesHeroHeadlineEn?: string;
  coursesHeroSubheadlineAr?: string;
  coursesHeroSubheadlineEn?: string;
  coursesHeroPrimaryCtaAr?: string;
  coursesHeroPrimaryCtaEn?: string;
  aboutHeroTaglineAr?: string;
  aboutHeroTaglineEn?: string;
  aboutHeroBioAr?: string;
  aboutHeroBioEn?: string;
  faqTitleAr?: string;
  faqTitleEn?: string;
  footerTaglineAr?: string;
  footerTaglineEn?: string;
  footerCopyrightAr?: string;
  footerCopyrightEn?: string;
  hiddenBuiltInSections?: BuiltInSectionId[];
}

export const DEFAULT_SITE_COPY_OVERRIDES: SiteCopyOverrides = {};

export function isBuiltInSectionVisible(
  overrides: SiteCopyOverrides | undefined,
  id: BuiltInSectionId
): boolean {
  if (!overrides?.hiddenBuiltInSections) return true;
  return !overrides.hiddenBuiltInSections.includes(id);
}

export type CustomSectionTargetPage = 'courses' | 'about';
export type CustomSectionPlacement =
  | 'after-hero'
  | 'after-courses'
  | 'before-pricing'
  | 'before-footer';
export type CustomSectionLayout =
  | 'course-spotlight'
  | 'feature-grid'
  | 'announcement-banner'
  | 'portfolio-highlight';
export type CustomSectionAccent = 'emerald' | 'sky' | 'amber' | 'slate';

export interface CustomSectionMetric {
  labelAr: string;
  labelEn: string;
  value: string;
}

export interface CustomSiteSection {
  id: string;
  targetPage: CustomSectionTargetPage;
  placement: CustomSectionPlacement;
  layout: CustomSectionLayout;
  accent: CustomSectionAccent;
  visible: boolean;
  eyebrowAr: string;
  eyebrowEn: string;
  titleAr: string;
  titleEn: string;
  descriptionAr: string;
  descriptionEn: string;
  badgeAr: string;
  badgeEn: string;
  ctaLabelAr: string;
  ctaLabelEn: string;
  ctaUrl: string;
  imageUrl?: string;
  highlightsAr: string[];
  highlightsEn: string[];
  metrics: CustomSectionMetric[];
}

export function sanitizeSiteTypography(raw: unknown): SiteTypographyConfig {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_SITE_TYPOGRAPHY };
  }
  const obj = raw as Partial<SiteTypographyConfig>;
  const validAr = SITE_FONTS_AR.some((f) => f.id === obj.fontAr)
    ? (obj.fontAr as SiteFontArId)
    : DEFAULT_SITE_TYPOGRAPHY.fontAr;
  const validEn = SITE_FONTS_EN.some((f) => f.id === obj.fontEn)
    ? (obj.fontEn as SiteFontEnId)
    : DEFAULT_SITE_TYPOGRAPHY.fontEn;
  const rawScale = Number(obj.fontScalePct);
  const fontScalePct = Number.isFinite(rawScale)
    ? Math.max(90, Math.min(115, Math.round(rawScale)))
    : DEFAULT_SITE_TYPOGRAPHY.fontScalePct;
  const headingWeight: '700' | '800' | '900' =
    obj.headingWeight === '700' || obj.headingWeight === '800' || obj.headingWeight === '900'
      ? obj.headingWeight
      : DEFAULT_SITE_TYPOGRAPHY.headingWeight;

  return {
    fontAr: validAr,
    fontEn: validEn,
    fontScalePct,
    headingWeight,
  };
}

export function buildTypographyCssVars(config: SiteTypographyConfig): Record<string, string> {
  const safe = sanitizeSiteTypography(config);
  const arFont = SITE_FONTS_AR.find((f) => f.id === safe.fontAr) ?? SITE_FONTS_AR[0];
  const enFont = SITE_FONTS_EN.find((f) => f.id === safe.fontEn) ?? SITE_FONTS_EN[0];
  return {
    '--qsh-font-ar': arFont.cssFamily,
    '--qsh-font-en': enFont.cssFamily,
    '--qsh-font-scale': `${(safe.fontScalePct / 100).toFixed(3)}`,
    '--qsh-heading-weight': safe.headingWeight,
  };
}

const DYNAMIC_FONTS_LINK_ID = 'qeshawy-studio-fonts';

export function applySiteTypographyToDocument(config?: SiteTypographyConfig): void {
  if (typeof document === 'undefined') return;
  const safe = sanitizeSiteTypography(config ?? DEFAULT_SITE_TYPOGRAPHY);
  const vars = buildTypographyCssVars(safe);
  const root = document.documentElement;
  for (const [k, v] of Object.entries(vars)) {
    root.style.setProperty(k, v);
  }
  root.dataset.fontAr = safe.fontAr;
  root.dataset.fontEn = safe.fontEn;
  root.style.fontSize = `${safe.fontScalePct}%`;

  // Dynamically load any non-default Google Font selected from Admin Site Studio
  const arOpt = SITE_FONTS_AR.find((f) => f.id === safe.fontAr);
  const enOpt = SITE_FONTS_EN.find((f) => f.id === safe.fontEn);
  const specs = [arOpt?.googleSpec, enOpt?.googleSpec].filter(Boolean) as string[];
  if (specs.length > 0) {
    const href = `https://fonts.googleapis.com/css2?${specs.map((s) => `family=${s}`).join('&')}&display=swap`;
    let link = document.getElementById(DYNAMIC_FONTS_LINK_ID) as HTMLLinkElement | null;
    if (!link) {
      link = document.createElement('link');
      link.id = DYNAMIC_FONTS_LINK_ID;
      link.rel = 'stylesheet';
      document.head.appendChild(link);
    }
    if (link.href !== href) {
      link.href = href;
    }
  }
}

function cleanText(val: unknown, maxLen: number, fallback = ''): string {
  if (typeof val !== 'string') return fallback;
  return val.trim().slice(0, maxLen);
}

export function sanitizeSiteCopyOverrides(raw: unknown): SiteCopyOverrides {
  if (!raw || typeof raw !== 'object') return {};
  const obj = raw as Record<string, unknown>;
  const keys: Array<Exclude<keyof SiteCopyOverrides, 'hiddenBuiltInSections'>> = [
    'brandName',
    'brandSubtitleAr',
    'brandSubtitleEn',
    'coursesHeroEyebrowAr',
    'coursesHeroEyebrowEn',
    'coursesHeroHeadlineAr',
    'coursesHeroHeadlineEn',
    'coursesHeroSubheadlineAr',
    'coursesHeroSubheadlineEn',
    'coursesHeroPrimaryCtaAr',
    'coursesHeroPrimaryCtaEn',
    'aboutHeroTaglineAr',
    'aboutHeroTaglineEn',
    'aboutHeroBioAr',
    'aboutHeroBioEn',
    'faqTitleAr',
    'faqTitleEn',
    'footerTaglineAr',
    'footerTaglineEn',
    'footerCopyrightAr',
    'footerCopyrightEn',
  ];
  const out: SiteCopyOverrides = {};
  for (const k of keys) {
    const cleaned = cleanText(obj[k], 320);
    if (cleaned) {
      out[k] = cleaned;
    }
  }
  if (Array.isArray(obj.hiddenBuiltInSections)) {
    const validIds = new Set<string>(BUILT_IN_SITE_SECTIONS.map((s) => s.id));
    const filtered = obj.hiddenBuiltInSections.filter(
      (id): id is BuiltInSectionId => typeof id === 'string' && validIds.has(id)
    );
    if (filtered.length > 0) {
      out.hiddenBuiltInSections = Array.from(new Set(filtered));
    }
  }
  return out;
}

function isSafeSectionUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return true;
  if (trimmed.startsWith('#') || (trimmed.startsWith('/') && !trimmed.startsWith('//'))) {
    return true;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function sanitizeCustomSections(raw: unknown): CustomSiteSection[] {
  if (!Array.isArray(raw)) return [];
  const validTargets: CustomSectionTargetPage[] = ['courses', 'about'];
  const validPlacements: CustomSectionPlacement[] = [
    'after-hero',
    'after-courses',
    'before-pricing',
    'before-footer',
  ];
  const validLayouts: CustomSectionLayout[] = [
    'course-spotlight',
    'feature-grid',
    'announcement-banner',
    'portfolio-highlight',
  ];
  const validAccents: CustomSectionAccent[] = ['emerald', 'sky', 'amber', 'slate'];

  return raw
    .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
    .slice(0, 24)
    .map((item, idx) => {
      const id = cleanText(item.id, 64, `custom-sec-${idx + 1}`).replace(/[^a-zA-Z0-9_-]/g, '-');
      const targetPage = validTargets.includes(item.targetPage as CustomSectionTargetPage)
        ? (item.targetPage as CustomSectionTargetPage)
        : 'courses';
      const placement = validPlacements.includes(item.placement as CustomSectionPlacement)
        ? (item.placement as CustomSectionPlacement)
        : 'after-courses';
      const layout = validLayouts.includes(item.layout as CustomSectionLayout)
        ? (item.layout as CustomSectionLayout)
        : 'course-spotlight';
      const accent = validAccents.includes(item.accent as CustomSectionAccent)
        ? (item.accent as CustomSectionAccent)
        : 'emerald';

      const rawCtaUrl = cleanText(item.ctaUrl, 240, '#pricing');
      const rawImageUrl = cleanText(item.imageUrl, 300, '');

      const highlightsAr = Array.isArray(item.highlightsAr)
        ? item.highlightsAr
            .map((h) => cleanText(h, 160))
            .filter(Boolean)
            .slice(0, 8)
        : [];
      const highlightsEn = Array.isArray(item.highlightsEn)
        ? item.highlightsEn
            .map((h) => cleanText(h, 160))
            .filter(Boolean)
            .slice(0, 8)
        : [];

      const metrics: CustomSectionMetric[] = Array.isArray(item.metrics)
        ? item.metrics
            .filter((m): m is Record<string, unknown> => Boolean(m && typeof m === 'object'))
            .slice(0, 4)
            .map((m) => ({
              labelAr: cleanText(m.labelAr, 60, 'مؤشر'),
              labelEn: cleanText(m.labelEn, 60, 'Metric'),
              value: cleanText(m.value, 24, '100%'),
            }))
        : [];

      return {
        id,
        targetPage,
        placement,
        layout,
        accent,
        visible: typeof item.visible === 'boolean' ? item.visible : true,
        eyebrowAr: cleanText(item.eyebrowAr, 80, 'قسم مضاف من لوحة الإدارة'),
        eyebrowEn: cleanText(item.eyebrowEn, 80, 'Custom Studio Section'),
        titleAr: cleanText(item.titleAr, 140, 'قسم جديد مخصص'),
        titleEn: cleanText(item.titleEn, 140, 'New Custom Section'),
        descriptionAr: cleanText(item.descriptionAr, 500, ''),
        descriptionEn: cleanText(item.descriptionEn, 500, ''),
        badgeAr: cleanText(item.badgeAr, 48, 'جديد 2026'),
        badgeEn: cleanText(item.badgeEn, 48, 'NEW 2026'),
        ctaLabelAr: cleanText(item.ctaLabelAr, 64, 'استكشف التفاصيل'),
        ctaLabelEn: cleanText(item.ctaLabelEn, 64, 'Explore Details'),
        ctaUrl: isSafeSectionUrl(rawCtaUrl) ? rawCtaUrl : '#pricing',
        imageUrl: rawImageUrl && isSafeSectionUrl(rawImageUrl) ? rawImageUrl : undefined,
        highlightsAr,
        highlightsEn,
        metrics,
      };
    });
}

export function createCustomSectionDraft(params?: {
  targetPage?: CustomSectionTargetPage;
  layout?: CustomSectionLayout;
  placement?: CustomSectionPlacement;
}): CustomSiteSection {
  const targetPage = params?.targetPage ?? 'courses';
  const layout =
    params?.layout ?? (targetPage === 'about' ? 'portfolio-highlight' : 'course-spotlight');
  const placement =
    params?.placement ?? (targetPage === 'about' ? 'before-footer' : 'after-courses');

  return {
    id: `studio-sec-${Date.now()}`,
    targetPage,
    placement,
    layout,
    accent: targetPage === 'about' ? 'sky' : 'emerald',
    visible: true,
    eyebrowAr: targetPage === 'about' ? 'إضافة جديدة في البورتفوليو' : 'إطلاق مسار جديد',
    eyebrowEn: targetPage === 'about' ? 'PORTFOLIO SPOTLIGHT' : 'NEW TRACK SPOTLIGHT',
    titleAr:
      targetPage === 'about'
        ? 'محطة تنفيذية ومشروع استشاري جديد'
        : 'كورس تطبيقي جديد متاح للتسجيل المبكر',
    titleEn:
      targetPage === 'about'
        ? 'New Executive Advisory Milestone'
        : 'New Applied Course Open for Early Enrollment',
    descriptionAr:
      targetPage === 'about'
        ? 'قسم مخصص مُدار بالكامل من لوحة التحكم لعرض مشاريع استشارية أو اعتمادات أو خدمات إضافية بدون تعديل كود.'
        : 'أضف تفاصيل الكورس الجديد، المنهج التطبيقي، الشيتات الجاهزة، ورابط التسجيل الفوري مباشرة من لوحة الإدارة.',
    descriptionEn:
      targetPage === 'about'
        ? 'A custom no-code portfolio section managed directly from the Admin Dashboard to highlight new advisory milestones.'
        : 'Showcase new course launches, applied playbooks, templates, and direct enrollment CTAs directly from the Admin Dashboard.',
    badgeAr: 'إطلاق 2026',
    badgeEn: '2026 LAUNCH',
    ctaLabelAr: targetPage === 'about' ? 'احجز استشارة الآن' : 'احجز مقعدك الآن',
    ctaLabelEn: targetPage === 'about' ? 'Book Advisory Call' : 'Reserve Your Seat',
    ctaUrl: targetPage === 'about' ? '/#pricing' : '#pricing',
    highlightsAr: [
      'تطبيق عملي مباشر على حسابات حقيقية',
      'شيتات وقوالب تشغيل جاهزة للتحميل',
      'شهادة معتمدة ومراجعة تطبيقية',
    ],
    highlightsEn: [
      'Hands-on execution on real live accounts',
      'Downloadable sheets & operational templates',
      'Verified certificate with rubric feedback',
    ],
    metrics: [
      { labelAr: 'ساعات تطبيقية', labelEn: 'Applied Hours', value: '12h' },
      { labelAr: 'دروس مركّزة', labelEn: 'Focused Lessons', value: '24' },
      { labelAr: 'حالات عمل', labelEn: 'Case Studies', value: '3' },
    ],
  };
}

export function moveCustomSection(
  sections: CustomSiteSection[],
  id: string,
  direction: 'up' | 'down'
): CustomSiteSection[] {
  const idx = sections.findIndex((s) => s.id === id);
  if (idx === -1) return sections;
  const swapWith = direction === 'up' ? idx - 1 : idx + 1;
  if (swapWith < 0 || swapWith >= sections.length) return sections;
  const copy = [...sections];
  const temp = copy[idx];
  copy[idx] = copy[swapWith];
  copy[swapWith] = temp;
  return copy;
}

export function getCustomSectionsForSlot(
  sections: CustomSiteSection[] | undefined,
  targetPage: CustomSectionTargetPage,
  placement: CustomSectionPlacement
): CustomSiteSection[] {
  if (!Array.isArray(sections)) return [];
  return sections.filter(
    (s) => s.visible && s.targetPage === targetPage && s.placement === placement
  );
}

export interface QuickCourseInput {
  titleAr: string;
  titleEn: string;
  category: ProgramCategory;
  durationHours: number;
  lessonsCount: number;
  modulesCount: number;
  priceUsd: number;
  summaryAr: string;
  outcomesAr: string[];
  toolsIncludedAr: string[];
  ctaLabelAr?: string;
  thumbnailUrl?: string;
  alsoCreatePaidCard?: boolean;
}

const CATEGORY_LABELS_AR: Record<ProgramItem['category'], string> = {
  growth: 'التسويق الرقمي ونمو المبيعات',
  pmo: 'إدارة المشاريع ومكاتب PMO',
  branding: 'صناعة المحتوى والبراند الشخصي',
  mentorship: 'التوجيه التنفيذي والاستشارات 1:1',
};

/**
 * Factory creating a production-valid ProgramItem (+ optional PaidCourseItem)
 * that automatically syncs with CoursesPage, Course Library, and Live Course Counter.
 */
export function createQuickCourseBundle(input: QuickCourseInput): {
  program: ProgramItem;
  paidCourse: PaidCourseItem | null;
} {
  const safeHours = Math.max(1, Math.min(200, Number(input.durationHours) || 6));
  const safeLessons = Math.max(2, Math.min(300, Math.round(Number(input.lessonsCount) || 12)));
  const safeModules = Math.max(1, Math.min(20, Math.round(Number(input.modulesCount) || 3)));
  const safePrice = Math.max(0, Math.min(25000, Math.round(Number(input.priceUsd) || 99)));
  const safeCategory: ProgramItem['category'] =
    input.category === 'all' ? 'growth' : input.category;
  const slug = `studio-course-${Date.now()}`;

  const titleAr = cleanText(input.titleAr, 140, 'كورس تطبيقي جديد');
  const titleEn = cleanText(input.titleEn, 140, 'New Applied Growth Course');
  const summaryAr = cleanText(
    input.summaryAr,
    360,
    'مسار عملي متكامل بالأدوات والتكليفات المقيّمة.'
  );
  const outcomes =
    input.outcomesAr.map((o) => cleanText(o, 140)).filter(Boolean).length > 0
      ? input.outcomesAr.map((o) => cleanText(o, 140)).filter(Boolean)
      : ['تطبيق عملي مباشر على حملات حقيقية', 'بناء لوحة أرقام وربحية كاملة'];
  const toolsIncluded =
    input.toolsIncludedAr.map((t) => cleanText(t, 140)).filter(Boolean).length > 0
      ? input.toolsIncludedAr.map((t) => cleanText(t, 140)).filter(Boolean)
      : ['شيت تخطيط الميزانية و ROAS', 'قالب تقييم الأداء Rubric'];

  const lessonsPerMod = Math.max(1, Math.round(safeLessons / safeModules));
  const curriculum = Array.from({ length: safeModules }, (_, idx) => ({
    code: `M${String(idx + 1).padStart(2, '0')}`,
    title:
      idx === 0
        ? 'التأسيس وبناء خطة التنفيذ'
        : idx === safeModules - 1
          ? 'مشروع التخرج والتقييم العملي'
          : `الوحدة التطبيقية ${idx + 1}`,
    duration: `${lessonsPerMod} دروس`,
    topics: outcomes.slice(0, 2),
    deliverable: `تسليم تطبيقي للوحدة ${idx + 1}`,
  }));

  const program: ProgramItem = {
    id: slug,
    category: safeCategory,
    categoryLabel: CATEGORY_LABELS_AR[safeCategory],
    title: titleAr,
    englishTitle: titleEn,
    formatLabel: `${safeHours}h صافي · ${safeLessons} درس تطبيقي`,
    durationLabel: `${safeHours} ساعة · ${safeLessons} درساً`,
    summary: summaryAr,
    outcomes,
    toolsIncluded,
    curriculum,
    ctaLabel: cleanText(input.ctaLabelAr, 48, 'سجّل في الكورس الآن'),
    ctaAction: 'checkout-cohort',
  };

  const paidCourse: PaidCourseItem | null =
    input.alsoCreatePaidCard !== false
      ? {
          id: `paid-${slug}`,
          title: titleAr,
          subtitle: titleEn,
          badge: 'جديد 2026',
          level: 'تطبيقي متقدم',
          duration: `${safeHours} ساعة · ${safeLessons} درساً`,
          lessonsCount: safeLessons,
          priceUsd: safePrice,
          compareAtUsd: safePrice > 0 ? Math.round(safePrice * 1.35) : undefined,
          thumbnail:
            input.thumbnailUrl && isSafeSectionUrl(input.thumbnailUrl)
              ? input.thumbnailUrl.trim()
              : '/assets/aistudio/Gemini_Generated_Image_1f8e3a0b3c45ba3e_b64f8413.png',
          highlights: outcomes.slice(0, 4),
          paymentGatewayProvider: 'paymob',
          paymentGatewayUrl: '',
          gatewayLabel: 'Paymob · Visa / Mastercard / Apple Pay',
          linkedCheckoutPlanId: 'advanced-cohort',
          featured: true,
          active: true,
        }
      : null;

  return { program, paidCourse };
}
