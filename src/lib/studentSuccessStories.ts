export type SuccessStoryTrack = 'all' | 'diploma' | 'performance' | 'pmo';

export interface StudentSuccessStory {
  id: string;
  name: string;
  initials: string;
  role: string;
  companyOrMarket: string;
  city: 'القاهرة' | 'الرياض' | 'دبي';
  track: Exclude<SuccessStoryTrack, 'all'>;
  trackLabelAr: string;
  cohort: string;
  verifiedCode: string;
  rating: number;
  beforeMetric: string;
  afterMetric: string;
  headlineAr: string;
  quoteAr: string;
  timeframeAr: string;
  gradientTone: 'cyan-emerald' | 'sky-indigo' | 'emerald-cyan';
}

export const SUCCESS_STORY_FILTERS: ReadonlyArray<{
  id: SuccessStoryTrack;
  labelAr: string;
}> = [
  { id: 'all', labelAr: 'كل قصص النجاح' },
  { id: 'diploma', labelAr: 'دبلومة المسوق الذكي' },
  { id: 'performance', labelAr: 'التسويق بالأداء' },
  { id: 'pmo', labelAr: 'القيادة والـ PMO' },
];

export const STUDENT_SUCCESS_STORIES: StudentSuccessStory[] = [
  {
    id: 'story-youssef-cairo',
    name: 'يوسف عبد الله',
    initials: 'ي ع',
    role: 'قائد شراء إعلانات · تجارة إلكترونية',
    companyOrMarket: 'براند أزياء مصري (COD & Online)',
    city: 'القاهرة',
    track: 'diploma',
    trackLabelAr: 'دبلومة المسوق الذكي',
    cohort: 'الدفعة التطبيقية 08',
    verifiedCode: 'QSH-2026-GMM-9412',
    rating: 5,
    beforeMetric: '1.7x ROAS',
    afterMetric: '4.4x ROAS',
    headlineAr: 'ضاعفنا صافي العائد وخفضنا المرتجعات خلال 6 أسابيع',
    quoteAr:
      'كنت أصرف الميزانية بناءً على سعر الرسالة والـ CPM فقط. بعد تطبيق مصفوفة Unit Economics وقواعد إيقاف الإعلانات من دبلومة م. أحمد، تحولت الحملات إلى ربح صافي ثابت.',
    timeframeAr: 'خلال 6 أسابيع',
    gradientTone: 'cyan-emerald',
  },
  {
    id: 'story-reem-riyadh',
    name: 'ريم الدوسري',
    initials: 'ر د',
    role: 'مديرة نمو وتسويق أداء',
    companyOrMarket: 'متجر عطور ومستحضرات تجميل',
    city: 'الرياض',
    track: 'performance',
    trackLabelAr: 'التسويق بالأداء',
    cohort: 'الدفعة التفاعلية 07',
    verifiedCode: 'QSH-2026-MAT-7310',
    rating: 5,
    beforeMetric: '98 ر.س CPA',
    afterMetric: '59 ر.س CPA',
    headlineAr: 'خفضنا تكلفة الطلب بنسبة 40% على Snapchat وTikTok',
    quoteAr:
      'الفرق الحقيقي في مختبر القيشاوي هو المهام المقيّمة؛ كل أسبوع كنت أطبق على حساباتنا الفعلية وأستلم ملاحظات دقيقة على الهوك والـ Attribution حتى استقر الـ CPA.',
    timeframeAr: 'خلال 45 يوماً',
    gradientTone: 'emerald-cyan',
  },
  {
    id: 'story-omar-dubai',
    name: 'عمر المنصوري',
    initials: 'ع م',
    role: 'مؤسس وكالة تسويق رقمي',
    companyOrMarket: 'إدارة 11 حساباً في الخليج',
    city: 'دبي',
    track: 'pmo',
    trackLabelAr: 'القيادة والـ PMO',
    cohort: 'مسار حوكمة PMO التنفيذي',
    verifiedCode: 'QSH-2026-PMO-5120',
    rating: 5,
    beforeMetric: 'تأخير 38%',
    afterMetric: 'التزام 94%',
    headlineAr: 'حولنا فوضى تشغيل الوكالة إلى نظام حوكمة ومؤشرات KPIs',
    quoteAr:
      'استخدمنا قوالب الـ PMO ولوحات المتابعة الأسبوعية لتوحيد تسليمات الفريق وتقارير العملاء. ارتفع تجديد العقود الشهرية وزاد هامش ربح الوكالة بوضوح.',
    timeframeAr: 'خلال ربع سنوي',
    gradientTone: 'sky-indigo',
  },
  {
    id: 'story-salma-cairo',
    name: 'د. سلمى الشرقاوي',
    initials: 'س ش',
    role: 'مؤسِسة عيادة ومشروع رعاية صحية',
    companyOrMarket: 'حملات Lead Gen + CRM',
    city: 'القاهرة',
    track: 'diploma',
    trackLabelAr: 'دبلومة المسوق الذكي',
    cohort: 'الدفعة التطبيقية 08',
    verifiedCode: 'QSH-2026-SMD-4821',
    rating: 5,
    beforeMetric: '12% حضور',
    afterMetric: '41% حضور',
    headlineAr: 'بنينا مسار حجز مؤهل بدل إعلانات الاستفسارات العشوائية',
    quoteAr:
      'قبل الدبلومة كنا نعتمد بالكامل على وكالات دون فهم الأرقام. اليوم أراجع بنفسي تقارير CAPI وتكلفة المريض الفعلي وأوجه الميزانية بثقة كاملة.',
    timeframeAr: 'خلال شهرين',
    gradientTone: 'cyan-emerald',
  },
  {
    id: 'story-faisal-riyadh',
    name: 'فيصل الحربي',
    initials: 'ف ح',
    role: 'ميديا باير مستقل · فريلانسر',
    companyOrMarket: 'عملاء في الرياض وجدة ودبي',
    city: 'الرياض',
    track: 'performance',
    trackLabelAr: 'التسويق بالأداء',
    cohort: 'الدفعة التفاعلية 08',
    verifiedCode: 'QSH-2026-MAT-8840',
    rating: 5,
    beforeMetric: 'عميل واحد',
    afterMetric: '5 عقود شهرية',
    headlineAr: 'مشروع التخرج أصبح أقوى بورتفوليو قدّمته لأصحاب الشركات',
    quoteAr:
      'قدّمت دراسة حالة التخرج وحاسبة الربحية في اجتماعات المبيعات، وخلال شهرين أغلقت 5 عقود إدارة ميزانيات شهرية بقيمة مضاعفة عن السابق.',
    timeframeAr: 'خلال 60 يوماً',
    gradientTone: 'emerald-cyan',
  },
];

export function filterSuccessStories(
  stories: StudentSuccessStory[],
  track: SuccessStoryTrack
): StudentSuccessStory[] {
  if (track === 'all') return stories;
  return stories.filter((s) => s.track === track);
}

export function stepSuccessStoryIndex(
  currentIndex: number,
  delta: 1 | -1,
  total: number
): number {
  if (total <= 0) return 0;
  return (((currentIndex + delta) % total) + total) % total;
}

export function getSuccessStoryWindow(
  stories: StudentSuccessStory[],
  startIndex: number,
  visibleCount: number
): StudentSuccessStory[] {
  if (stories.length === 0) return [];
  const count = Math.min(Math.max(1, visibleCount), stories.length);
  const out: StudentSuccessStory[] = [];
  for (let i = 0; i < count; i++) {
    out.push(stories[(startIndex + i) % stories.length]);
  }
  return out;
}
