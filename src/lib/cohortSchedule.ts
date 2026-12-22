import type { CheckoutPlan } from './pricing';

export type CohortTimezoneId = 'cairo' | 'riyadh' | 'dubai';

export interface CohortTimezoneSpec {
  id: CohortTimezoneId;
  cityAr: string;
  zoneLabel: string;
  utcOffsetHours: number;
}

export interface CohortSession {
  week: number;
  title: string;
  dayArabic: string;
  baseHourUtc: number;
  durationMin: number;
  deliverable: string;
  format: 'live' | 'lab' | 'review';
}

export interface CohortTrack {
  id: string;
  cohortCode: string;
  title: string;
  subtitle: string;
  durationLabel: string;
  startOffsetDays: number;
  startOffsetHours: number;
  enrolledSeats: number;
  totalSeats: number;
  checkoutPlanId: CheckoutPlan['id'];
  priceUsd: number;
  cadenceSummary: string;
  sessions: CohortSession[];
}

export interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  totalMs: number;
  expired: boolean;
  urgencyLevel: 'high' | 'medium' | 'normal';
}

export interface SeatAvailability {
  enrolled: number;
  total: number;
  remaining: number;
  fillPct: number;
  isAlmostFull: boolean;
  statusLabel: string;
}

export const COHORT_TIMEZONES: CohortTimezoneSpec[] = [
  { id: 'cairo', cityAr: 'القاهرة', zoneLabel: 'EET (UTC+2)', utcOffsetHours: 2 },
  { id: 'riyadh', cityAr: 'الرياض', zoneLabel: 'AST (UTC+3)', utcOffsetHours: 3 },
  { id: 'dubai', cityAr: 'دبي', zoneLabel: 'GST (UTC+4)', utcOffsetHours: 4 },
];

export const COHORT_TRACKS: CohortTrack[] = [
  {
    id: 'growth-cohort-09',
    cohortCode: 'الدفعة التطبيقية 09',
    title: 'دبلوم التسويق الرقمي المتكامل — مسار الدفعة المباشرة',
    subtitle: '8 أسابيع عملية · حسابات إعلانية حقيقية + مراجعة Rubric أسبوعية',
    durationLabel: '8 أسابيع · جلستان أسبوعياً',
    startOffsetDays: 5,
    startOffsetHours: 14,
    enrolledSeats: 19,
    totalSeats: 24,
    checkoutPlanId: 'advanced-cohort',
    priceUsd: 249,
    cadenceSummary: 'الأحد والأربعاء أسبوعياً + تسجيلات فورية بدقة 4K',
    sessions: [
      {
        week: 1,
        title: 'هندسة السوق، STP، وحساب نقطة التعادل الحقيقية',
        dayArabic: 'الأحد',
        baseHourUtc: 17,
        durationMin: 90,
        deliverable: 'خريطة تموضع + حاسبة Break-even ROAS لمشروعك',
        format: 'live',
      },
      {
        week: 2,
        title: 'بناء Media Plan متعدد القنوات وهيكلة الحملات',
        dayArabic: 'الأربعاء',
        baseHourUtc: 17,
        durationMin: 90,
        deliverable: 'خطة ميزانية 90 يوماً (Meta · Google · TikTok · Snap)',
        format: 'lab',
      },
      {
        week: 3,
        title: 'التتبع، Attribution 7-day click، وتشخيص CPM vs. CPA',
        dayArabic: 'الأحد',
        baseHourUtc: 17,
        durationMin: 90,
        deliverable: 'تدقيق Conversion API وربط تكلفة الاستحواذ الفعلية',
        format: 'live',
      },
      {
        week: 4,
        title: 'قواعد Scaling 20–30% ومصفوفة اختبار الكرييتف',
        dayArabic: 'الأربعاء',
        baseHourUtc: 17,
        durationMin: 105,
        deliverable: 'مصفوفة 3 زوايا بيعية + ضوابط Cost Cap و POAS',
        format: 'lab',
      },
      {
        week: 6,
        title: 'مراجعة حسابات حقيقية وجلسة Q&A تشخيصية مباشرة',
        dayArabic: 'الأحد',
        baseHourUtc: 17,
        durationMin: 90,
        deliverable: 'تقرير تحسين أسبوعي مقيّم على معايير Rubric',
        format: 'review',
      },
      {
        week: 8,
        title: 'مناقشة مشروع التخرج وإصدار الشهادة المعتمدة برقم تسلسلي',
        dayArabic: 'الأربعاء',
        baseHourUtc: 17,
        durationMin: 120,
        deliverable: 'بورتفوليو موثق + شهادة Special Course قابلة للتحقق',
        format: 'review',
      },
    ],
  },
  {
    id: 'attribution-sprint-04',
    cohortCode: 'معسكر التأسيس 04',
    title: 'معسكر أدوات الميديا باير ونقطة التعادل (مكثف)',
    subtitle: '4 أسابيع · تطبيق فوري على حاسبات ROAS و CAC وقوالب التخطيط',
    durationLabel: '4 أسابيع · جلسة تطبيقية أسبوعياً',
    startOffsetDays: 9,
    startOffsetHours: 11,
    enrolledSeats: 15,
    totalSeats: 20,
    checkoutPlanId: 'starter-toolkit',
    priceUsd: 29,
    cadenceSummary: 'الثلاثاء أسبوعياً + ملفات Excel وGoogle Sheets جاهزة',
    sessions: [
      {
        week: 1,
        title: 'فك شفرة هامش الربح ونقطة التعادل للـ E-commerce والخدمات',
        dayArabic: 'الثلاثاء',
        baseHourUtc: 18,
        durationMin: 75,
        deliverable: 'ملف تسعير الوحدة وصافي الربح بعد الشحن والمرتجع',
        format: 'live',
      },
      {
        week: 2,
        title: 'بناء لوحة متابعة يومية لمؤشرات POAS وMax CPC',
        dayArabic: 'الثلاثاء',
        baseHourUtc: 18,
        durationMin: 75,
        deliverable: 'لوحة متابعة قابلة للتصدير لعملاء مصر والخليج',
        format: 'lab',
      },
      {
        week: 3,
        title: 'مقارنة سيناريوهات التوسع وتجنب التشبع الإعلاني',
        dayArabic: 'الثلاثاء',
        baseHourUtc: 18,
        durationMin: 75,
        deliverable: 'تقرير محاكاة لثلاث ميزانيات شهرية مختلفة',
        format: 'lab',
      },
      {
        week: 4,
        title: 'مراجعة نهائية للخطط وتقييم جاهزية الإطلاق',
        dayArabic: 'الثلاثاء',
        baseHourUtc: 18,
        durationMin: 90,
        deliverable: 'اعتماد خطة إطلاق جاهزة للتنفيذ الفوري',
        format: 'review',
      },
    ],
  },
  {
    id: 'pmo-growth-exec-06',
    cohortCode: 'المسار التنفيذي 06',
    title: 'مسار التأسيس الذاتي + حوكمة فرق النمو ومكاتب PMO',
    subtitle: '6 أسابيع مرنة · وصول كامل مدى الحياة + مراجعة تنفيذية مزدوجة',
    durationLabel: '6 أسابيع · دراسة مرنة + ورشتا مراجعة',
    startOffsetDays: 14,
    startOffsetHours: 16,
    enrolledSeats: 11,
    totalSeats: 16,
    checkoutPlanId: 'advanced-self',
    priceUsd: 149,
    cadenceSummary: 'محتوى مسجل فوري + ورشتا حوكمة ومراجعة KPIs الخميس',
    sessions: [
      {
        week: 1,
        title: 'تشخيص نضج الفريق ومصفوفة الصلاحيات RACI',
        dayArabic: 'الخميس',
        baseHourUtc: 16,
        durationMin: 90,
        deliverable: 'ميثاق الحوكمة وخريطة أدوار فرق النمو والتسويق',
        format: 'live',
      },
      {
        week: 3,
        title: 'توحيد لوحة KPIs التنفيذية وربط الميزانية بالمخرجات',
        dayArabic: 'الخميس',
        baseHourUtc: 16,
        durationMin: 90,
        deliverable: 'لوحة إدارة ربع سنوية للإدارة العليا',
        format: 'lab',
      },
      {
        week: 6,
        title: 'تدقيق خطة الربع القادم واعتماد خارطة خفض الهدر 30%',
        dayArabic: 'الخميس',
        baseHourUtc: 16,
        durationMin: 90,
        deliverable: 'خارطة تنفيذ 90 يوماً معتمدة للفريق',
        format: 'review',
      },
    ],
  },
];

export function resolveCohortTargetMs(
  cohort: Pick<CohortTrack, 'startOffsetDays' | 'startOffsetHours'>,
  anchorNowMs: number
): number {
  const safeAnchor = Number.isFinite(anchorNowMs) ? anchorNowMs : Date.now();
  const days = Math.max(0, Number.isFinite(cohort.startOffsetDays) ? cohort.startOffsetDays : 0);
  const hours = Math.max(0, Number.isFinite(cohort.startOffsetHours) ? cohort.startOffsetHours : 0);
  // Snap baseline to the top of the current hour + 47m 30s so seconds visibly tick naturally
  const hourMs = 3_600_000;
  const snappedBase = Math.floor(safeAnchor / hourMs) * hourMs + 47 * 60_000 + 30_000;
  return snappedBase + days * 24 * hourMs + hours * hourMs;
}

export function computeCountdownParts(
  targetMs: number,
  nowMs: number
): CountdownParts {
  const diff = Math.max(0, Math.floor((targetMs - nowMs) / 1000));
  if (diff <= 0) {
    return {
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      totalMs: 0,
      expired: true,
      urgencyLevel: 'high',
    };
  }

  const days = Math.floor(diff / 86400);
  const hours = Math.floor((diff % 86400) / 3600);
  const minutes = Math.floor((diff % 3600) / 60);
  const seconds = diff % 60;

  const urgencyLevel: CountdownParts['urgencyLevel'] =
    days <= 3 ? 'high' : days <= 7 ? 'medium' : 'normal';

  return {
    days,
    hours,
    minutes,
    seconds,
    totalMs: diff * 1000,
    expired: false,
    urgencyLevel,
  };
}

export function formatSessionLocalTime(
  baseHourUtc: number,
  timezoneId: CohortTimezoneId
): string {
  const spec =
    COHORT_TIMEZONES.find((tz) => tz.id === timezoneId) ?? COHORT_TIMEZONES[0];
  const local24 = ((Math.trunc(baseHourUtc) + spec.utcOffsetHours) % 24 + 24) % 24;
  const period = local24 >= 12 ? 'م' : 'ص';
  const hour12 = local24 % 12 === 0 ? 12 : local24 % 12;
  return `${String(hour12).padStart(2, '0')}:00 ${period} بتوقيت ${spec.cityAr}`;
}

export function computeSeatAvailability(
  enrolled: number,
  total: number
): SeatAvailability {
  const safeTotal = Math.max(1, Math.trunc(Number.isFinite(total) ? total : 1));
  const safeEnrolled = Math.max(
    0,
    Math.min(safeTotal, Math.trunc(Number.isFinite(enrolled) ? enrolled : 0))
  );
  const remaining = safeTotal - safeEnrolled;
  const fillPct = Math.round((safeEnrolled / safeTotal) * 100);
  const isAlmostFull = remaining <= 5 || fillPct >= 78;

  const statusLabel =
    remaining === 0
      ? 'الدفعة مكتملة'
      : remaining <= 5
        ? `تبقّى ${remaining} مقاعد فقط قبل الإغلاق`
        : `متاح ${remaining} مقعداً من أصل ${safeTotal}`;

  return {
    enrolled: safeEnrolled,
    total: safeTotal,
    remaining,
    fillPct,
    isAlmostFull,
    statusLabel,
  };
}

export function formatCohortStartDateArabic(
  targetMs: number,
  timezoneId: CohortTimezoneId
): string {
  const tzMap: Record<CohortTimezoneId, string> = {
    cairo: 'Africa/Cairo',
    riyadh: 'Asia/Riyadh',
    dubai: 'Asia/Dubai',
  };
  try {
    return new Intl.DateTimeFormat('ar-EG', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      timeZone: tzMap[timezoneId],
    }).format(new Date(targetMs));
  } catch {
    return new Date(targetMs).toISOString().slice(0, 10);
  }
}
