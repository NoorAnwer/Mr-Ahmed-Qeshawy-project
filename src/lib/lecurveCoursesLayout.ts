import type { ProgramCategory, ProgramItem } from './data';
import { MEDIA_ASSETS, normalizeSearchText } from './data';
import type { CurrencyCode } from './pricing';
import { formatDynamicPriceParts, type PricingSectionData } from './siteContent';
import type { PaidCourseItem } from './mediaLibrary';
import {
  PLATFORM_MODULE_IDS,
  type SmartMarketerDiplomaData,
} from '../data/smartMarketerDiploma';
import { filterCourseCatalog, type CourseTagId } from './courseCatalogFilter';

export interface UnifiedChartBar {
  id: number;
  code: string;
  titleAr: string;
  titleEn: string;
  durationMin: number;
  lessonCount: number;
  heightPct: number;
  isPlatform: boolean;
  isFreePreviewModule: boolean;
}

export interface UnifiedDiplomaChartModel {
  bars: UnifiedChartBar[];
  totalModules: number;
  totalLessons: number;
  totalDurationMin: number;
  totalHours: number;
  platformsHours: number;
  contentMix: {
    practicalPct: number;
    fundamentalsPct: number;
    casesAndEvalPct: number;
    summaryAr: string;
  };
}

/**
 * Consolidates all 10 Smart Marketer Diploma modules, durations, lesson counts,
 * and content mix percentages into a single normalized chart dataset.
 */
export function buildUnifiedDiplomaChartData(
  diploma: SmartMarketerDiplomaData
): UnifiedDiplomaChartModel {
  const published = diploma.modules.filter((m) => m.isPublished);
  const maxMin = Math.max(1, ...published.map((m) => m.durationMin));

  const bars: UnifiedChartBar[] = published.map((mod) => ({
    id: mod.id,
    code: mod.code,
    titleAr: mod.titleAr,
    titleEn: mod.titleEn,
    durationMin: mod.durationMin,
    lessonCount: mod.lessons.filter((l) => l.isPublished).length || mod.lessonCount,
    heightPct: Math.max(18, Math.round((mod.durationMin / maxMin) * 100)),
    isPlatform: (PLATFORM_MODULE_IDS as readonly number[]).includes(mod.id),
    isFreePreviewModule: mod.lessons.some((l) => l.isPublished && l.isFreePreview),
  }));

  const totalDurationMin = published.reduce((s, m) => s + m.durationMin, 0);
  const totalLessons = published.reduce(
    (s, m) => s + (m.lessons.filter((l) => l.isPublished).length || m.lessonCount),
    0
  );
  const platformsMin = published
    .filter((m) => (PLATFORM_MODULE_IDS as readonly number[]).includes(m.id))
    .reduce((s, m) => s + m.durationMin, 0);

  return {
    bars,
    totalModules: published.length,
    totalLessons,
    totalDurationMin,
    totalHours: Number((totalDurationMin / 60).toFixed(1)),
    platformsHours: Number((platformsMin / 60).toFixed(1)),
    contentMix: diploma.overview.targetMix,
  };
}

export type UnifiedCourseFilterId = ProgramCategory | 'paid';

export interface UnifiedCourseFilterTab {
  id: UnifiedCourseFilterId;
  label: string;
  count: number;
}

export interface UnifiedCourseCardItem {
  id: string;
  source: 'program' | 'paid';
  code: string;
  category: Exclude<ProgramCategory, 'all'> | 'paid';
  categoryLabel: string;
  title: string;
  englishTitle: string;
  subtitle: string;
  durationLabel: string;
  metaPrimary: string;
  metaSecondary: string;
  thumbnail: string;
  highlights: string[];
  priceDisplay: string;
  priceCurrencySuffix: string;
  compareAtDisplay?: string;
  ctaLabel: string;
  featured: boolean;
  programRef?: ProgramItem;
  paidCourseRef?: PaidCourseItem;
}

const PROGRAM_CODE_MAP: Record<string, string> = {
  'growth-masterclass': 'QSH-201',
  'pmo-governance': 'QSH-202',
  'personal-branding': 'QSH-203',
  'mentorship-exec': 'QSH-204',
};

const PROGRAM_THUMB_MAP: Record<string, string> = {
  'growth-masterclass': MEDIA_ASSETS.ytAttribution,
  'pmo-governance': MEDIA_ASSETS.ytMarketingPlan,
  'personal-branding': MEDIA_ASSETS.editorialBanner,
  'mentorship-exec': MEDIA_ASSETS.heroStudio,
};

const PROGRAM_PRICE_MAP: Record<string, number> = {
  'growth-masterclass': 249,
  'pmo-governance': 390,
  'personal-branding': 169,
  'mentorship-exec': 299,
};

/**
 * Merges applied curriculum programs and paid direct-checkout courses into
 * a unified filterable 3-column library with consistent monospace codes, durations, and pricing.
 */
export function buildUnifiedCourseLibrary(params: {
  programs: ProgramItem[];
  paidCourses: PaidCourseItem[];
  currency: CurrencyCode;
  rates: PricingSectionData['rates'];
  category: UnifiedCourseFilterId;
  selectedTags: CourseTagId[];
  query: string;
}): {
  items: UnifiedCourseCardItem[];
  tabs: UnifiedCourseFilterTab[];
  totalCount: number;
} {
  const {
    programs,
    paidCourses,
    currency,
    rates,
    category,
    selectedTags,
    query,
  } = params;

  const activePaid = paidCourses.filter((c) => c.active);

  const filteredPrograms = filterCourseCatalog(programs, {
    category: category === 'paid' ? 'all' : category,
    selectedTags,
    query,
  });

  const normQuery = normalizeSearchText(query);

  const mapProgramCard = (program: ProgramItem): UnifiedCourseCardItem => {
    const lessonTotal = program.curriculum.reduce(
      (sum, m) => sum + Math.max(1, m.topics.length),
      0
    );
    const usd = PROGRAM_PRICE_MAP[program.id] ?? 199;
    const priceParts = formatDynamicPriceParts(usd, currency, rates);

    return {
      id: program.id,
      source: 'program',
      code: PROGRAM_CODE_MAP[program.id] ?? 'QSH-PRO',
      category: program.category,
      categoryLabel: program.categoryLabel,
      title: program.title,
      englishTitle: program.englishTitle,
      subtitle: program.summary,
      durationLabel: program.durationLabel,
      metaPrimary: `${program.curriculum.length} وحدات · ${lessonTotal} محاور`,
      metaSecondary: program.toolsIncluded[0] ?? program.formatLabel,
      thumbnail: PROGRAM_THUMB_MAP[program.id] ?? MEDIA_ASSETS.ytCpmCpa,
      highlights: program.outcomes,
      priceDisplay: priceParts.numberText,
      priceCurrencySuffix: priceParts.suffixText || currency,
      ctaLabel: program.ctaLabel,
      featured: program.id === 'growth-masterclass',
      programRef: program,
    };
  };

  const mapPaidCard = (course: PaidCourseItem, idx: number): UnifiedCourseCardItem => {
    const priceParts = formatDynamicPriceParts(course.priceUsd, currency, rates);
    const compareParts = course.compareAtUsd
      ? formatDynamicPriceParts(course.compareAtUsd, currency, rates)
      : null;

    return {
      id: course.id,
      source: 'paid',
      code: `QSH-30${idx + 1}`,
      category: 'paid',
      categoryLabel: course.badge || 'برامج الدفع المباشر',
      title: course.title,
      englishTitle: course.level || 'DIRECT CHECKOUT',
      subtitle: course.subtitle,
      durationLabel: course.duration,
      metaPrimary: `${course.lessonsCount} درس تطبيقي`,
      metaSecondary: course.gatewayLabel || 'دفع مباشر · بوابة إلكترونية',
      thumbnail: course.thumbnail || MEDIA_ASSETS.ytCpmCpa,
      highlights: course.highlights,
      priceDisplay: priceParts.numberText,
      priceCurrencySuffix: priceParts.suffixText || currency,
      compareAtDisplay: compareParts
        ? `${compareParts.numberText} ${compareParts.suffixText || currency}`
        : undefined,
      ctaLabel: 'اشترك وادفع الآن',
      featured: Boolean(course.featured),
      paidCourseRef: course,
    };
  };

  const matchesPaidQuery = (c: PaidCourseItem): boolean => {
    if (!normQuery) return true;
    const hay = normalizeSearchText(
      `${c.title} ${c.subtitle} ${c.badge} ${c.duration} ${c.level} ${c.highlights.join(' ')}`
    );
    return normQuery.split(' ').every((t) => hay.includes(t));
  };

  const filteredPaid =
    selectedTags.length > 0
      ? activePaid.filter((c) => {
          if (!matchesPaidQuery(c)) return false;
          const hay = normalizeSearchText(
            `${c.title} ${c.subtitle} ${c.highlights.join(' ')}`
          );
          return selectedTags.every((tag) => {
            if (tag === 'pmo') return hay.includes('pmo');
            if (tag === 'meta-ads') return hay.includes('meta') || hay.includes('paid');
            if (tag === 'attribution') {
              return hay.includes('roas') || hay.includes('cac') || hay.includes('attribution');
            }
            if (tag === 'media-plan') return hay.includes('plan') || hay.includes('خطة');
            if (tag === 'templates') return hay.includes('شيت') || hay.includes('قالب');
            if (tag === 'linkedin') return hay.includes('linkedin');
            if (tag === 'mentorship') return hay.includes('توجيه') || hay.includes('جلسات');
            if (tag === 'certificate') return hay.includes('شهاد');
            return true;
          });
        })
      : activePaid.filter(matchesPaidQuery);

  let items: UnifiedCourseCardItem[] = [];
  if (category === 'paid') {
    items = filteredPaid.map((c, idx) => mapPaidCard(c, idx));
  } else if (category === 'all') {
    items = [
      ...filteredPrograms.map(mapProgramCard),
      ...filteredPaid.map((c, idx) => mapPaidCard(c, idx)),
    ];
  } else {
    items = filteredPrograms.map(mapProgramCard);
  }

  const tabs: UnifiedCourseFilterTab[] = [
    { id: 'all', label: 'الكل', count: programs.length + activePaid.length },
    {
      id: 'growth',
      label: 'التسويق والنمو',
      count: programs.filter((p) => p.category === 'growth').length,
    },
    {
      id: 'pmo',
      label: 'مكاتب PMO',
      count: programs.filter((p) => p.category === 'pmo').length,
    },
    {
      id: 'branding',
      label: 'البراند وLinkedIn',
      count: programs.filter((p) => p.category === 'branding').length,
    },
    {
      id: 'mentorship',
      label: 'التوجيه الفردي 1:1',
      count: programs.filter((p) => p.category === 'mentorship').length,
    },
    {
      id: 'paid',
      label: 'برامج الدفع المباشر',
      count: activePaid.length,
    },
  ];

  return {
    items,
    tabs,
    totalCount: programs.length + activePaid.length,
  };
}

export interface JourneyNodeItem {
  code: string;
  eyebrowEn: string;
  titleAr: string;
  descriptionAr: string;
}

/**
 * 4-milestone student transformation path for Section (05) dark luminous journey.
 */
export function buildOutcomesJourneySteps(): JourneyNodeItem[] {
  return [
    {
      code: '01',
      eyebrowEn: 'LEARN',
      titleAr: 'تعلّم بعمق',
      descriptionAr:
        'فهم المنظومة الكاملة من التسعير والقمع التسويقي إلى قراءة Attribution والأرقام بدون حشو نظري.',
    },
    {
      code: '02',
      eyebrowEn: 'APPLY',
      titleAr: 'طبّق بالأدوات',
      descriptionAr:
        'استخدم شيتات حاسبة CAC/ROAS وقالب Media Plan على حسابات وأرقام من سوق القاهرة والخليج.',
    },
    {
      code: '03',
      eyebrowEn: 'EVALUATE',
      titleAr: 'تقييم ومراجعة',
      descriptionAr:
        'سلّم تكليفاتك لتُراجع وفق Rubric من 100 درجة قبل استلام شهادة Special Course الموثقة.',
    },
    {
      code: '04',
      eyebrowEn: 'SCALE',
      titleAr: 'قيادة الحملات',
      descriptionAr:
        'انتقل إلى التوسع الآمن بالميزانيات الكبرى أو تأسيس مكتب PMO بثقة وبورتفوليو نتائج حقيقي.',
    },
  ];
}

/**
 * Given scroll progress [0..1] across a journey section, returns how many
 * milestone nodes (from 0 to count) should be illuminated along the curve.
 */
export function computeActiveJourneyNodes(
  progress: number,
  count: number = 4
): number {
  const safeCount = Math.max(1, Math.floor(count));
  const clamped = Math.max(0, Math.min(1, Number.isFinite(progress) ? progress : 0));
  if (clamped <= 0.04) return 1;
  return Math.min(safeCount, Math.max(1, Math.ceil(clamped * safeCount)));
}
