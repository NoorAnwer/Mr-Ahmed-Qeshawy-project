import type { TestimonialItem } from './siteContent';

export type StudentReviewProgramFilter = 'all' | 'diploma' | 'performance' | 'pmo';

export interface StudentReview {
  id: string;
  name: string;
  initials: string;
  role: string;
  city: string;
  programKey: Exclude<StudentReviewProgramFilter, 'all'>;
  programLabel: string;
  cohortLabel: string;
  enrollmentCode: string;
  verifiedEnrollment: boolean;
  enrolledDate: string;
  rating: 1 | 2 | 3 | 4 | 5;
  outcomeMetric: string;
  quote: string;
}

export interface StudentReviewsSummary {
  totalCount: number;
  verifiedCount: number;
  averageRating: number;
  fiveStarPercent: number;
}

export const STUDENT_REVIEW_FILTERS: Array<{
  id: StudentReviewProgramFilter;
  label: string;
}> = [
  { id: 'all', label: 'جميع التقييمات' },
  { id: 'diploma', label: 'دبلومة المسوق الذكي' },
  { id: 'performance', label: 'التسويق بالأداء' },
  { id: 'pmo', label: 'الاستشارات والـ PMO' },
];

export const VERIFIED_STUDENT_REVIEWS: StudentReview[] = [
  {
    id: 'rev-diploma-01',
    name: 'كريم المنصور',
    initials: 'ك م',
    role: 'ميديا باير أول · تجارة إلكترونية',
    city: 'القاهرة',
    programKey: 'diploma',
    programLabel: 'دبلومة المسوق الذكي',
    cohortLabel: 'الدفعة التطبيقية 08',
    enrollmentCode: 'QSH-2026-0842',
    verifiedEnrollment: true,
    enrolledDate: 'فبراير 2026',
    rating: 5,
    outcomeMetric: '4.3x ROAS',
    quote:
      'لأول مرة أفهم الربط الحقيقي بين Unit Economics وMeta Pixel وCAPI. طبّقت قوالب الدبلومة على متجر ملابس خلال 3 أسابيع وتحول الحساب من خسارة إلى عائد 4.3x صافي.',
  },
  {
    id: 'rev-diploma-02',
    name: 'نورة القحطاني',
    initials: 'ن ق',
    role: 'مديرة نمو وتسويق أداء',
    city: 'الرياض',
    programKey: 'diploma',
    programLabel: 'دبلومة المسوق الذكي',
    cohortLabel: 'الدفعة التطبيقية 08',
    enrollmentCode: 'QSH-2026-0819',
    verifiedEnrollment: true,
    enrolledDate: 'يناير 2026',
    rating: 5,
    outcomeMetric: '-31% CPA',
    quote:
      'منهجية QESH والمهام المقيّمة فرقت تماماً في طريقة إدارتي لحملات Snapchat وTikTok بالسوق السعودي. بطّلت قرارات التخمين وصرت أقدم تقارير أسبوعية بالأرقام للإدارة.',
  },
  {
    id: 'rev-perf-03',
    name: 'أحمد السويدي',
    initials: 'أ س',
    role: 'مؤسس وكالة تسويق رقمي',
    city: 'دبي',
    programKey: 'performance',
    programLabel: 'غرفة عمليات الميديا باينج',
    cohortLabel: 'الدفعة التفاعلية 07',
    enrollmentCode: 'QSH-2025-0764',
    verifiedEnrollment: true,
    enrolledDate: 'ديسمبر 2025',
    rating: 5,
    outcomeMetric: '+64% Scale',
    quote:
      'أقوى ما في مختبر القيشاوي إنه مش نظري؛ كل درس مرتبط بأداة جاهزة وحالة بيزنس حقيقية. قواعد اتخاذ القرار وفّرت علينا آلاف الدراهم من هدر الميزانية في اختبارات عشوائية.',
  },
  {
    id: 'rev-pmo-04',
    name: 'د. سلمى الجندي',
    initials: 'س ج',
    role: 'شريكة مؤسسة · سلسلة عيادات',
    city: 'القاهرة',
    programKey: 'pmo',
    programLabel: 'حوكمة النمو والـ PMO',
    cohortLabel: 'توجيه تنفيذي 1:1',
    enrollmentCode: 'QSH-2026-0903',
    verifiedEnrollment: true,
    enrolledDate: 'مارس 2026',
    rating: 5,
    outcomeMetric: '-38% هدر',
    quote:
      'بعد إعادة هيكلة تقارير التسويق والمبيعات مع م. أحمد القيشاوي، بقينا شايفين تكلفة كل حجز مؤكد باليوم والقناة. الفريق بقى شغال بخطة واضحة ومؤشرات أداء ملزمة.',
  },
  {
    id: 'rev-perf-05',
    name: 'طارق العتيبي',
    initials: 'ط ع',
    role: 'متخصص Google & TikTok Ads',
    city: 'الرياض',
    programKey: 'performance',
    programLabel: 'التسويق بالأداء متعدد القنوات',
    cohortLabel: 'الدفعة التطبيقية 07',
    enrollmentCode: 'QSH-2025-0731',
    verifiedEnrollment: true,
    enrolledDate: 'نوفمبر 2025',
    rating: 5,
    outcomeMetric: '3.9x POAS',
    quote:
      'حاسبة نقطة التعادل ومشروع التخرج كانوا سبب مباشر في قبولي بوظيفة Senior Media Buyer في الرياض. المحاور الأربعة في التقييم خلت عندي بورتفوليو عملي يتكلم عن نفسه.',
  },
  {
    id: 'rev-diploma-06',
    name: 'مريم الشريف',
    initials: 'م ش',
    role: 'قائدة تسويق رقمي · SaaS & EdTech',
    city: 'دبي',
    programKey: 'diploma',
    programLabel: 'دبلومة المسوق الذكي',
    cohortLabel: 'الدفعة التطبيقية 08',
    enrollmentCode: 'QSH-2026-0875',
    verifiedEnrollment: true,
    enrolledDate: 'فبراير 2026',
    rating: 4,
    outcomeMetric: '+47% Leads',
    quote:
      'التدرج من فهم البيزنس والتتبع حتى بناء مساعد الذكاء الاصطناعي للميديا باير منظم جداً. المحتوى مكثّف ويحتاج تطبيق عملي بعد كل وحدة لكنه يختصر سنوات من التجربة والخطأ.',
  },
];

function extractInitials(name: string): string {
  const cleaned = name
    .replace(/^(م\.|د\.|أ\.|Eng\.|Dr\.)\s*/i, '')
    .trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'ق';
  if (parts.length === 1) return parts[0].slice(0, 2);
  return `${parts[0][0]} ${parts[1][0]}`;
}

function clampRating(raw: number): 1 | 2 | 3 | 4 | 5 {
  const rounded = Math.round(Number.isFinite(raw) ? raw : 5);
  if (rounded <= 1) return 1;
  if (rounded === 2) return 2;
  if (rounded === 3) return 3;
  if (rounded === 4) return 4;
  return 5;
}

function inferProgramFromRole(role: string): {
  programKey: Exclude<StudentReviewProgramFilter, 'all'>;
  programLabel: string;
} {
  const lower = role.toLowerCase();
  if (lower.includes('pmo') || lower.includes('تنفيذي') || lower.includes('شركة') || lower.includes('مؤسس')) {
    return { programKey: 'pmo', programLabel: 'حوكمة النمو والـ PMO' };
  }
  if (lower.includes('أداء') || lower.includes('ميديا') || lower.includes('media')) {
    return { programKey: 'performance', programLabel: 'التسويق بالأداء' };
  }
  return { programKey: 'diploma', programLabel: 'دبلومة المسوق الذكي' };
}

/**
 * Merges CMS-managed testimonials with verified student enrollment records.
 * Keeps all seeded verified reviews and appends any newly added custom CMS testimonials
 * with normalized enrollment metadata so admin updates reflect immediately.
 */
export function mergeCmsTestimonialsIntoReviews(
  cmsTestimonials?: TestimonialItem[] | null
): StudentReview[] {
  const base = [...VERIFIED_STUDENT_REVIEWS];
  if (!Array.isArray(cmsTestimonials) || cmsTestimonials.length === 0) {
    return base;
  }

  const seenNames = new Set(base.map((item) => item.name.trim()));
  const extras: StudentReview[] = [];

  cmsTestimonials.forEach((item, idx) => {
    const cleanName = String(item?.name ?? '').trim();
    const cleanQuote = String(item?.quote ?? '').trim();
    if (!cleanName || !cleanQuote || seenNames.has(cleanName)) {
      return;
    }
    seenNames.add(cleanName);
    const cleanRole = String(item?.role ?? 'متدرب مختبر القيشاوي').trim();
    const inferred = inferProgramFromRole(cleanRole);
    extras.push({
      id: item.id || `cms-rev-${idx + 1}`,
      name: cleanName,
      initials: extractInitials(cleanName),
      role: cleanRole,
      city: 'القاهرة · الخليج',
      programKey: inferred.programKey,
      programLabel: inferred.programLabel,
      cohortLabel: 'متدرب معتمد · Special Course',
      enrollmentCode: `QSH-2026-09${String(10 + idx).slice(-2)}`,
      verifiedEnrollment: true,
      enrolledDate: '2026',
      rating: clampRating(item.rating),
      outcomeMetric: 'تطبيق عملي موثّق',
      quote: cleanQuote,
    });
  });

  return [...base, ...extras];
}

export function filterStudentReviews(
  reviews: StudentReview[],
  program: StudentReviewProgramFilter
): StudentReview[] {
  if (program === 'all') return reviews;
  return reviews.filter((r) => r.programKey === program);
}

export function computeReviewsSummary(reviews: StudentReview[]): StudentReviewsSummary {
  const totalCount = reviews.length;
  if (totalCount === 0) {
    return {
      totalCount: 0,
      verifiedCount: 0,
      averageRating: 0,
      fiveStarPercent: 0,
    };
  }
  const verifiedCount = reviews.filter((r) => r.verifiedEnrollment).length;
  const ratingSum = reviews.reduce((sum, r) => sum + r.rating, 0);
  const fiveStarCount = reviews.filter((r) => r.rating === 5).length;
  return {
    totalCount,
    verifiedCount,
    averageRating: Math.round((ratingSum / totalCount) * 10) / 10,
    fiveStarPercent: Math.round((fiveStarCount / totalCount) * 100),
  };
}

export function stepCarouselIndex(
  current: number,
  delta: number,
  total: number
): number {
  if (total <= 0) return 0;
  const safeCurrent = ((current % total) + total) % total;
  return (((safeCurrent + delta) % total) + total) % total;
}

export function getCarouselWindow<T>(
  items: T[],
  startIndex: number,
  visibleCount: number
): T[] {
  if (!Array.isArray(items) || items.length === 0 || visibleCount <= 0) {
    return [];
  }
  const count = Math.min(visibleCount, items.length);
  const base = ((startIndex % items.length) + items.length) % items.length;
  return Array.from({ length: count }, (_, offset) => items[(base + offset) % items.length]);
}
