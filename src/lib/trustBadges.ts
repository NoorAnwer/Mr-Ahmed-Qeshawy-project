export type TrustCityFilter = 'all' | 'cairo' | 'riyadh' | 'dubai';

export interface RegionalTrustBadge {
  id: string;
  cityTags: Exclude<TrustCityFilter, 'all'>[];
  citiesLabel: string;
  eyebrow: string;
  title: string;
  shortTag: string;
  code: string;
  metricValue: string;
  metricLabel: string;
  guarantee: string;
  summary: string;
  marketNote: string;
  ctaLabel: string;
  ctaHref: string;
  accent: 'emerald' | 'sky' | 'slate';
}

export const TRUST_CITY_FILTERS: Array<{
  id: TrustCityFilter;
  label: string;
  subtitle: string;
}> = [
  { id: 'all', label: 'كل الأسواق', subtitle: 'مصر والخليج' },
  { id: 'cairo', label: 'القاهرة', subtitle: 'EGP · E-commerce' },
  { id: 'riyadh', label: 'الرياض', subtitle: 'SAR · Scaling' },
  { id: 'dubai', label: 'دبي', subtitle: 'AED · PMO & Corp' },
];

export const REGIONAL_TRUST_BADGES: RegionalTrustBadge[] = [
  {
    id: 'khda-dubai',
    cityTags: ['dubai', 'riyadh'],
    citiesLabel: 'دبي · الرياض',
    eyebrow: 'اعتماد تدريبي دولي',
    title: 'هيئة المعرفة والتنمية البشرية بدبي (KHDA TOT)',
    shortTag: 'KHDA Certified',
    code: 'DXB-TOT',
    metricValue: '100%',
    metricLabel: 'معيار جودة تعليمي موثق',
    guarantee: 'مناهج وورش تنفيذية مبنية وفق معايير التدريب المهني المعتمدة في الإمارات والخليج.',
    summary:
      'يعكس اعتماد هيئة المعرفة بدبي التزام أكاديمية Special Course بهيكلة تدريبية عملية قابلة للقياس داخل الشركات وفرق التسويق.',
    marketNote: 'الأكثر طلباً لفرق الشركات والمديرين التنفيذيين في دبي وأبوظبي والرياض.',
    ctaLabel: 'استعرض البرامج المعتمدة',
    ctaHref: '#courses',
    accent: 'emerald',
  },
  {
    id: 'cambridge-tot',
    cityTags: ['dubai', 'cairo', 'riyadh'],
    citiesLabel: 'القاهرة · الرياض · دبي',
    eyebrow: 'منهجية تدريب دولية',
    title: 'جامعة كامبريدج — مدرب معتمد (Cambridge TOT)',
    shortTag: 'Cambridge TOT',
    code: 'UK-CAM',
    metricValue: '4.9/5',
    metricLabel: 'متوسط تقييم المتدربين',
    guarantee: 'تحويل المفاهيم الإعلانية المعقدة إلى خطوات تنفيذية واضحة يفهمها المبتدئ والمحترف.',
    summary:
      'تصميم الدروس والمهام التطبيقية يعتمد على نقل المهارة بالتطبيق المباشر والمراجعة الفردية بدلاً من الإلقاء النظري المطوّل.',
    marketNote: 'معتمد عبر دفعات تطبيقية متتابعة تضم متدربين من مصر والسعودية والإمارات.',
    ctaLabel: 'شاهد تجارب المتدربين',
    ctaHref: '#results',
    accent: 'sky',
  },
  {
    id: 'pmi-pmo',
    cityTags: ['riyadh', 'dubai'],
    citiesLabel: 'الرياض · دبي',
    eyebrow: 'حوكمة مكاتب المشاريع',
    title: 'متخصص مكاتب إدارة المشاريع (PMI PMO Specialist)',
    shortTag: 'PMO Governance',
    code: 'KSA-PMO',
    metricValue: '-28%',
    metricLabel: 'متوسط خفض الهدر التشغيلي',
    guarantee: 'ربط ميزانيات التسويق بمؤشرات KPIs وحوكمة واضحة تمنع تبعثر الإنفاق داخل الشركات.',
    summary:
      'هيكلة خطط النمو والمشاريع للبراندات والشركات الصاعدة في السوق السعودي والإماراتي عبر أطر Hybrid و Agile قابلة للتنفيذ الفوري.',
    marketNote: 'مصمم لرواد الأعمال والوكالات الرقمية التي تدير ميزانيات شهرية متنامية.',
    ctaLabel: 'تعرّف على خطط الاستثمار',
    ctaHref: '#pricing',
    accent: 'slate',
  },
  {
    id: 'al-azhar-eng',
    cityTags: ['cairo'],
    citiesLabel: 'القاهرة',
    eyebrow: 'خلفية هندسية تحليلية',
    title: 'هندسة الأنظمة والتحليل الرقمي — جامعة الأزهر',
    shortTag: 'Engineering Logic',
    code: 'CAI-ENG',
    metricValue: '10+',
    metricLabel: 'سنوات خبرة تنفيذية',
    guarantee: 'قراءة الحملات الإعلانية بعقلية الأرقام والمعادلات (ROAS / CAC / Payback) لا بالتخمين.',
    summary:
      'الجمع بين التأسيس الهندسي والتسويق الرقمي يمنح متاجر وشركات القاهرة نموذج تشخيص دقيق لتكاليف الشحن والـ COD وربحية الطلب.',
    marketNote: 'ملائم لمتاجر التجارة الإلكترونية المحلية في مصر وحملات التحويل المباشر.',
    ctaLabel: 'جرّب حاسبة الأرقام',
    ctaHref: '#tools-lab',
    accent: 'emerald',
  },
  {
    id: 'tedx-speaker',
    cityTags: ['cairo', 'riyadh', 'dubai'],
    citiesLabel: 'القاهرة · الرياض · دبي',
    eyebrow: 'حضور وقيادة فكرية',
    title: 'متحدث دولي على منصة TEDx',
    shortTag: 'TEDx Speaker',
    code: 'MENA-TX',
    metricValue: '35K+',
    metricLabel: 'مشاهدة لحديث التحول الرقمي',
    guarantee: 'وضوح في الرؤية الاستراتيجية وقدرة مثبتة على قيادة فرق النمو والتحول الرقمي.',
    summary:
      'تجربة موثّقة على منصة عالمية في تبسيط قرارات القيادة والأثر المؤسسي ومساعدة رواد الأعمال على بناء حضور رقمي موثوق.',
    marketNote: 'مرجعية موثوقة لقيادات البراندات والمؤسسين في القاهرة والرياض ودبي.',
    ctaLabel: 'اقرأ قصة التأسيس',
    ctaHref: '#qeshawy-story',
    accent: 'sky',
  },
  {
    id: 'rubric-verified',
    cityTags: ['cairo', 'riyadh', 'dubai'],
    citiesLabel: 'القاهرة · الرياض · دبي',
    eyebrow: 'ضمان جودة المخرجات',
    title: 'تقييم Rubric عملي ومشاريع بورتفوليو موثّقة',
    shortTag: 'Verified Rubric',
    code: 'SC-LAB',
    metricValue: '500+',
    metricLabel: 'متدرب ورائد أعمال مخرّج',
    guarantee: 'لا شهادة حضور فارغة — كل خريج يُنهي مهمته التطبيقية بـ Rubric محكّم بدرجة 75+.',
    summary:
      'يضمن نظام التقييم الرباعي أن يخرج الميديا باير أو صاحب المشروع بخطة إعلانية وحاسبة ربحية حقيقية جاهزة للعرض والتشغيل.',
    marketNote: 'يعزز ثقة أصحاب العمل والعملاء في خريجي الدفعة التطبيقية بجميع الأسواق.',
    ctaLabel: 'ابدأ تقييم المهمة التجريبية',
    ctaHref: '#tools-lab',
    accent: 'emerald',
  },
];

export function filterTrustBadgesByCity(
  badges: RegionalTrustBadge[],
  city: TrustCityFilter
): RegionalTrustBadge[] {
  if (city === 'all') return badges;
  return badges.filter((badge) => badge.cityTags.includes(city));
}

export interface HeroRegionalCityBadge {
  id: Exclude<TrustCityFilter, 'all'>;
  cityAr: string;
  cityEn: string;
  countryAr: string;
  currency: 'EGP' | 'SAR' | 'AED';
  timeZone: string;
  code: string;
  credentialTitle: string;
  metricValue: string;
  metricLabel: string;
  marketFocus: string;
  workStartHour: number;
  workEndHour: number;
  workDays: number[]; // 0 = Sun, 1 = Mon, ... 6 = Sat
  accent: 'emerald' | 'sky' | 'slate';
}

export interface HeroRegionalCitySnapshot {
  timeText: string;
  isBusinessHours: boolean;
  statusLabel: string;
}

export const HERO_REGIONAL_TRUST_CITIES: HeroRegionalCityBadge[] = [
  {
    id: 'cairo',
    cityAr: 'القاهرة',
    cityEn: 'Cairo',
    countryAr: 'مصر',
    currency: 'EGP',
    timeZone: 'Africa/Cairo',
    code: 'CAI-ENG',
    credentialTitle: 'هندسة الأنظمة · جامعة الأزهر',
    metricValue: '240+',
    metricLabel: 'خريج ونشاط تجاري نشط',
    marketFocus: 'E-commerce · COD & Unit Economics',
    workStartHour: 9,
    workEndHour: 18,
    workDays: [0, 1, 2, 3, 4],
    accent: 'emerald',
  },
  {
    id: 'riyadh',
    cityAr: 'الرياض',
    cityEn: 'Riyadh',
    countryAr: 'السعودية',
    currency: 'SAR',
    timeZone: 'Asia/Riyadh',
    code: 'KSA-PMO',
    credentialTitle: 'PMI PMO Specialist · حوكمة النمو',
    metricValue: '160+',
    metricLabel: 'فريق ومتجر بميزانيات توسّع',
    marketFocus: 'Scaling · Paid Media & PMO',
    workStartHour: 9,
    workEndHour: 18,
    workDays: [0, 1, 2, 3, 4],
    accent: 'sky',
  },
  {
    id: 'dubai',
    cityAr: 'دبي',
    cityEn: 'Dubai',
    countryAr: 'الإمارات',
    currency: 'AED',
    timeZone: 'Asia/Dubai',
    code: 'DXB-TOT',
    credentialTitle: 'KHDA TOT · Cambridge Certified',
    metricValue: '110+',
    metricLabel: 'قيادة تنفيذية وبراند B2B',
    marketFocus: 'Executive Brand · PMO & Corp',
    workStartHour: 9,
    workEndHour: 18,
    workDays: [1, 2, 3, 4, 5],
    accent: 'emerald',
  },
];

const WEEKDAY_INDEX: Record<string, number> = {
  Sun: 0,
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6,
};

export function computeHeroRegionalCitySnapshot(
  city: HeroRegionalCityBadge,
  now: Date = new Date()
): HeroRegionalCitySnapshot {
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: city.timeZone,
      weekday: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).formatToParts(now);

    const weekdayStr = parts.find((p) => p.type === 'weekday')?.value ?? 'Mon';
    const rawHour = Number(parts.find((p) => p.type === 'hour')?.value ?? '12');
    const hour = rawHour === 24 ? 0 : rawHour;
    const minute = Number(parts.find((p) => p.type === 'minute')?.value ?? '0');
    const dayIndex = WEEKDAY_INDEX[weekdayStr] ?? 1;

    const hour12 = hour % 12 === 0 ? 12 : hour % 12;
    const suffix = hour >= 12 ? 'PM' : 'AM';
    const timeText = `${String(hour12).padStart(2, '0')}:${String(minute).padStart(2, '0')} ${suffix}`;
    const isBusinessHours =
      city.workDays.includes(dayIndex) &&
      hour >= city.workStartHour &&
      hour < city.workEndHour;

    return {
      timeText,
      isBusinessHours,
      statusLabel: isBusinessHours ? 'مكتب الاستشارات نشط الآن' : 'متاح للحجز والرسائل',
    };
  } catch {
    return {
      timeText: '--:--',
      isBusinessHours: false,
      statusLabel: 'متاح للحجز والرسائل',
    };
  }
}

