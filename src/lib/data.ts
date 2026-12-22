export const MEDIA_ASSETS = {
  heroStudio: '/src/assets/images/qeshawy_studio_hero_1797531564230.jpg',
  editorialBanner: '/src/assets/images/editorial_sliced_banner_1797531563865.jpg',
  ytAttribution: '/src/assets/images/youtube_thumb_attribution_1797531565959.jpg',
  ytCpmCpa: '/src/assets/images/youtube_thumb_cpm_cpa_1797531566132.jpg',
  ytMarketingPlan: '/src/assets/images/youtube_thumb_marketing_plan_1797531566120.jpg',
} as const;

export const SOCIAL_LINKS = [
  {
    id: 'linkedin',
    name: 'LinkedIn',
    handle: 'ahmed-qeshawy',
    url: 'https://www.linkedin.com/in/ahmed-qeshawy/',
  },
  {
    id: 'youtube',
    name: 'YouTube',
    handle: '@qeshawy',
    url: 'https://youtube.com/@qeshawy',
  },
  {
    id: 'instagram',
    name: 'Instagram',
    handle: '@qeshawy98',
    url: 'https://www.instagram.com/qeshawy98',
  },
  {
    id: 'tiktok',
    name: 'TikTok',
    handle: '@qeshawy_smart_marketing1',
    url: 'https://www.tiktok.com/@qeshawy_smart_marketing1',
  },
  {
    id: 'facebook',
    name: 'Facebook',
    handle: 'Qeshawy Official',
    url: 'https://www.facebook.com/share/1AKnZwcrPV/?mibextid=wwXIfr',
  },
  {
    id: 'snapchat',
    name: 'Snapchat',
    handle: 'Qeshawy Snap',
    url: 'https://snapchat.com/t/2lnjgFc8',
  },
] as const;

export const TRUST_MARQUEE_ITEMS = [
  'معتمد من هيئة المعرفة بدبي (TOT)',
  'جامعة كامبريدج — مدرب معتمد (Cambridge TOT)',
  'متخصص مكاتب إدارة المشاريع (PMI PMO Specialist)',
  'متحدث دولي في منصة TEDx',
  'أكاديمية Special Course — مختبر النمو الحديث',
  'استشارات وتدريب في القاهرة • الرياض • دبي',
];

export interface KpiMetric {
  id: string;
  target: number;
  prefix?: string;
  suffix: string;
  decimals?: number;
  label: string;
  sublabel: string;
}

export const KPI_METRICS: KpiMetric[] = [
  {
    id: 'trainees',
    target: 500,
    suffix: '+',
    label: 'متدرب ورائد أعمال',
    sublabel: 'تقييم 4.9 / 5 عبر دفعات تطبيقية حقيقية',
  },
  {
    id: 'companies',
    target: 50,
    suffix: '+',
    label: 'شركة تم هيكلتها وتطويرها',
    sublabel: 'في القاهرة والرياض ودبي',
  },
  {
    id: 'cost-reduction',
    target: 30,
    suffix: '%',
    label: 'متوسط خفض التكاليف',
    sublabel: 'عبر هيكلة PMO وتحسين كفاءة الإنفاق الإعلاني',
  },
  {
    id: 'tedx-views',
    target: 50,
    suffix: 'K+',
    label: 'مشاهدة لحديث TEDx',
    sublabel: 'حول قيادة التحول الرقمي والأثر المؤسسي',
  },
];

export type ProgramCategory =
  | 'all'
  | 'growth'
  | 'pmo'
  | 'branding'
  | 'mentorship';

export type AudienceSegmentId =
  | 'beginner'
  | 'mediabuyer'
  | 'founder'
  | 'freelancer'
  | 'corporate';

export interface AudienceSegment {
  id: AudienceSegmentId;
  label: string;
  headline: string;
  recommendation: string;
  recommendedProgramId: string;
  recommendedCategory: ProgramCategory;
  recommendedActionLabel: string;
  actionType: 'checkout-starter' | 'checkout-cohort' | 'consult-pmo' | 'consult-mentorship';
}

export const AUDIENCE_SEGMENTS: AudienceSegment[] = [
  {
    id: 'beginner',
    label: 'مبتدئ / طالب جامعي',
    headline: 'ابدأ بخطوات منظمة بدون تشتت نظري',
    recommendation:
      'نرشح لك البدء بـ «حزمة الأدوات والتأسيس» ثم الانتقال إلى «دبلوم التسويق الرقمي المتكامل» لتبني أول بورتفوليو عملي مقيّم.',
    recommendedProgramId: 'growth-masterclass',
    recommendedCategory: 'growth',
    recommendedActionLabel: 'ابدأ بحزمة التأسيس ($29)',
    actionType: 'checkout-starter',
  },
  {
    id: 'mediabuyer',
    label: 'ميديا باير',
    headline: 'انتقل من تشغيل الأزرار إلى هندسة الأرقام والـ Attribution',
    recommendation:
      'مسارك الأمثل هو «دبلوم التسويق الرقمي المتكامل (الدفعة التطبيقية)» لتشخيص CPM مقابل CPA وتقليل CAC وإدارة الميزانيات الكبيرة.',
    recommendedProgramId: 'growth-masterclass',
    recommendedCategory: 'growth',
    recommendedActionLabel: 'احجز الدفعة التطبيقية ($249)',
    actionType: 'checkout-cohort',
  },
  {
    id: 'founder',
    label: 'مسوّق / صاحب Startup',
    headline: 'احمِ ميزانيتك واربط كل ريال وجنيه بالعائد الحقيقي',
    recommendation:
      'اجمع بين خطة التسويق ومؤشرات KPIs في «دبلوم التسويق الرقمي» أو احجز جلسة «التوجيه الفردي التنفيذي» لمراجعة فانل المبيعات.',
    recommendedProgramId: 'mentorship-exec',
    recommendedCategory: 'mentorship',
    recommendedActionLabel: 'اطلب جلسة توجيه تنفيذي',
    actionType: 'consult-mentorship',
  },
  {
    id: 'freelancer',
    label: 'فريلانسر',
    headline: 'امتلك قوالب احترافية ومشروع تخرج يُقنع العملاء الكبار',
    recommendation:
      'مسار «دبلوم التسويق الرقمي» + «صناعة المحتوى وبناء البراند على LinkedIn» يمنحك أدوات جاهزة وبورتفوليو مقيّم للتفاوض بثقة.',
    recommendedProgramId: 'personal-branding',
    recommendedCategory: 'branding',
    recommendedActionLabel: 'انضم للدفعة التطبيقية',
    actionType: 'checkout-cohort',
  },
  {
    id: 'corporate',
    label: 'شركة / فريق تسويق',
    headline: 'ابنِ حوكمة مشاريع (PMO) تقلل الهدر والتأخير بنسبة 30%',
    recommendation:
      'نرشح لك برنامج «تأسيس وهيكلة مكاتب إدارة المشاريع (PMO)» أو خدمة التدقيق التسويقي المخصصة لفريقك في القاهرة والرياض ودبي.',
    recommendedProgramId: 'pmo-governance',
    recommendedCategory: 'pmo',
    recommendedActionLabel: 'اطلب عرض استشارة للشركات',
    actionType: 'consult-pmo',
  },
];

export const PROBLEM_CARDS = [
  {
    index: '01',
    title: 'مشاهدة سلبية بلا تطبيق',
    description:
      'تشاهد عشرات الساعات من الفيديوهات المسجلة، ثم تقف حائراً بمجرد فتح أول حساب إعلاني حقيقي بميزانية عميل.',
  },
  {
    index: '02',
    title: 'غياب الأدوات والأنظمة',
    description:
      'تتعلم أماكن الأزرار في المنصات دون امتلاك Media Plan، حاسبة ربحية دقيقة، أو منهجية اختبار قابلة للتكرار.',
  },
  {
    index: '03',
    title: 'لا تقييم ولا بورتفوليو',
    description:
      'تُنهي الكورس بشهادة حضور فارغة، بدون مشروع تطبيقي مقيّم أو دراسة حالة حقيقية تُقنع بها شركة أو عميلاً.',
  },
];

export interface CurriculumModule {
  code: string;
  title: string;
  duration: string;
  deliverable: string;
  topics: string[];
}

export interface ProgramItem {
  id: string;
  category: Exclude<ProgramCategory, 'all'>;
  categoryLabel: string;
  title: string;
  englishTitle: string;
  durationLabel: string;
  formatLabel: string;
  summary: string;
  outcomes: string[];
  toolsIncluded: string[];
  ctaLabel: string;
  ctaAction: 'checkout-cohort' | 'checkout-self' | 'consult-pmo' | 'consult-mentorship';
  consultServiceName?: string;
  curriculum: CurriculumModule[];
}

export const PROGRAMS: ProgramItem[] = [
  {
    id: 'growth-masterclass',
    category: 'growth',
    categoryLabel: 'التسويق الرقمي ونمو المبيعات',
    title: 'دبلوم التسويق الرقمي المتكامل',
    englishTitle: 'Growth Marketing Masterclass',
    durationLabel: '8 أسابيع · مكثف وتطبيقي',
    formatLabel: 'حسابات حقيقية + Q&A أسبوعية + شهادة Special Course',
    summary:
      'تطبيق عملي مباشر على حسابات إعلانية حقيقية (Meta, Google, TikTok, Snapchat)، تحليل قمع المبيعات (Funnel)، خفض تكلفة الاستحواذ CAC، وإدارة الميزانيات الكبيرة بعقلية الأرقام.',
    outcomes: [
      'بناء خطة تسويق كاملة (STP + Marketing Plan + KPIs) من الصفر',
      'تشخيص مشاكل الإعلانات (CPM vs. CPA) وفهم Attribution الحقيقي',
      'إدارة وتوسيع ميزانيات الإعلانات دون انهيار العائد على الإنفاق ROAS',
      'تسليم مشروع تخرج مقيّم لبناء بورتفوليو احترافي موثق',
    ],
    toolsIncluded: [
      'حاسبة CAC & ROAS ونقطة التعادل',
      'قالب Media Plan متعدد المنصات',
      'لوحة متابعة KPIs أسبوعية',
    ],
    ctaLabel: 'ابدأ التسجيل الفوري في الدبلوم',
    ctaAction: 'checkout-cohort',
    curriculum: [
      {
        code: 'M01',
        title: 'التأسيس الاستراتيجي: STP، الفانل، وبناء خطة التسويق',
        duration: 'الأسبوع 1–2',
        deliverable: 'المهمة #01: تسليم وثيقة Marketing Plan ومؤشرات KPIs لمشروع حقيقي',
        topics: [
          'تحليل السوق والمنافسين وصياغة العرض البيعي (Value Proposition)',
          'هندسة قمع المبيعات (TOFU / MOFU / BOFU) وربط كل مرحلة بمقياس محدد',
          'إعداد نموذج الميزانية وتقدير نقطة التعادل قبل صرف أول دولار',
        ],
      },
      {
        code: 'M02',
        title: 'هندسة حملات Meta Ads وفهم الـ Attribution والـ CPM مقابل CPA',
        duration: 'الأسبوع 3–4',
        deliverable: 'المهمة #02: تشخيص حساب إعلاني حقيقي وخفض تكلفة الاستحواذ',
        topics: [
          'هيكلة الحسابات الإعلانية الحديثة وتجهيز Pixel & Conversions API',
          'لماذا يكون CPM أرخص 44% بينما النتيجة أغلى؟ قراءة شجرة المقاييس',
          'تحليل نوافذ الإحالة (Attribution Windows) وتأثيرها على قرارات الإيقاف',
        ],
      },
      {
        code: 'M03',
        title: 'التوسع متعدد القنوات: Google Ads وTikTok وSnapchat',
        duration: 'الأسبوع 5–6',
        deliverable: 'المهمة #03: إعداد Media Plan متكاملة لسوق القاهرة أو الخليج',
        topics: [
          'حملات البحث والشبكة الإعلانية على Google لاقتناص النية الشرائية العالية',
          'إعلانات TikTok & Snapchat وزوايا الكرييتف المناسبة للأسواق العربية',
          'إدارة الميزانيات الكبيرة (Horizontal & Vertical Scaling) بضوابط مخاطرة',
        ],
      },
      {
        code: 'M04',
        title: 'مشروع التخرج المقيّم (Capstone) وتقارير العملاء الاحترافية',
        duration: 'الأسبوع 7–8',
        deliverable: 'المهمة #04 (Capstone): عرض خطة نمو كاملة وتقييم شخصي بدرجة معتمدة',
        topics: [
          'تقديم تقرير الأداء التنفيذي للعملاء والمؤسسين بلغة الأرباح الصافية',
          'تقييم شخصي وفق Rubric دقيق للحصول على شهادة Special Course الموثقة',
          'تحويل مشروع التخرج إلى دراسة حالة جاهزة في LinkedIn والبورتفوليو',
        ],
      },
    ],
  },
  {
    id: 'pmo-governance',
    category: 'pmo',
    categoryLabel: 'استشارات الشركات PMO',
    title: 'تأسيس وهيكلة مكاتب إدارة المشاريع',
    englishTitle: 'PMO Setup & Governance',
    durationLabel: '6 أسابيع · تنفيذي',
    formatLabel: 'حوكمة مشاريع + قوالب PMI + منهجية هجينة',
    summary:
      'منهجية هندسية وعملية لتأسيس مكاتب إدارة المشاريع داخل الشركات، توحيد القوالب ومؤشرات الأداء KPIs، وضبط التكلفة والجدول الزمني بمنهجية هجينة (Waterfall & Agile) متوافقة مع PMI.',
    outcomes: [
      'بناء ميثاق وحوكمة مكتب PMO متكامل يقلل الهدر والتأخيرات بنسبة 30%',
      'تصميم لوحات متابعة التكلفة والجدول الزمني والمخاطر للإدارة العليا',
      'تطبيق النهج الهجين (Waterfall & Agile) بما يلائم شركات المقاولات والتقنية',
      'توحيد تقارير الفرق وضبط سلاسل الاعتماد والمساءلة',
    ],
    toolsIncluded: [
      'قالب ميزانية PMO وضبط الانحرافات',
      'سجل المخاطر ومصفوفة الصلاحيات RACI',
      'لوحة KPIs تنفيذية للإدارة العليا',
    ],
    ctaLabel: 'اطلب تأسيس PMO لشركتك',
    ctaAction: 'consult-pmo',
    consultServiceName: 'تأسيس PMO',
    curriculum: [
      {
        code: 'P01',
        title: 'تشخيص نضج المشاريع وهيكلة ميثاق مكتب الـ PMO',
        duration: 'الأسبوع 1–2',
        deliverable: 'مخرجات تنفيذية: تقييم الفجوات (Gap Assessment) وخارطة تأسيس PMO',
        topics: [
          'اختيار نموذج PMO المناسب لحجم الشركة (Supportive / Controlling / Directive)',
          'تحديد مصفوفة الصلاحيات RACI وخطوط التقارير التنفيذية',
        ],
      },
      {
        code: 'P02',
        title: 'توحيد القوالب وضبط التكلفة والجدول الزمني (PMI Hybrid)',
        duration: 'الأسبوع 3–4',
        deliverable: 'مخرجات تنفيذية: حزمة قوالب موحدة + لوحة متابعة الميزانية',
        topics: [
          'الدمج العملي بين Waterfall للمشاريع الهندسية وAgile لمشاريع النمو',
          'مؤشرات القيمة المكتسبة (EVM) والإنذار المبكر لتجاوز الميزانية',
        ],
      },
      {
        code: 'P03',
        title: 'التشغيل الفعلي، إدارة التغيير، وحوكمة الأداء المستمر',
        duration: 'الأسبوع 5–6',
        deliverable: 'مخرجات تنفيذية: تشغيل أول دورة مراجعة تنفيذية (Portfolio Review)',
        topics: [
          'إشراك مديري الإدارات وتقليل مقاومة التغيير داخل الفرق',
          'بناء تقارير ربع سنوية واضحة لمجلس الإدارة والمستثمرين',
        ],
      },
    ],
  },
  {
    id: 'personal-branding',
    category: 'branding',
    categoryLabel: 'القيادة وبناء البراند',
    title: 'استراتيجيات صناعة المحتوى وبناء البراند الرقمي',
    englishTitle: 'Executive Content & Brand Authority',
    durationLabel: '4 أسابيع · عملي',
    formatLabel: 'تدقيق مباشر لحسابك + نظام محتوى LinkedIn',
    summary:
      'حوّل حسابات التنفيذيين والمستشارين والشركات — خاصة على LinkedIn — إلى مغناطيس عملاء وصفقات استشارية عضوية دون الحاجة لميزانيات إعلانية ضخمة.',
    outcomes: [
      'إعادة صياغة التموضع المهني (Positioning) وملف LinkedIn بالكامل',
      'بناء محرك محتوى أسبوعي يجذب صناع القرار في مصر والخليج',
      'تدقيق مباشر (Live Audit) لحسابك وخطتك التحريرية',
      'تحويل التفاعل العضوي إلى مكالمات مبيعات وصفقات فعلية',
    ],
    toolsIncluded: [
      'خريطة المحتوى التنفيذي لمدة 90 يوماً',
      'قائمة تدقيق ملف LinkedIn (Audit Checklist)',
      'قوالب رسائل التواصل الاحترافي B2B',
    ],
    ctaLabel: 'احجز مقعدك في برنامج البراند',
    ctaAction: 'checkout-self',
    curriculum: [
      {
        code: 'B01',
        title: 'التموضع الاحترافي وهندسة ملف LinkedIn لجذب صناع القرار',
        duration: 'الأسبوع 1–2',
        deliverable: 'مهمة تطبيقية: إعادة هيكلة البروفايل + تدقيق مباشر',
        topics: [
          'صياغة رسالة التموضع والجمهور المستهدف من التنفيذيين والعملاء',
          'تحويل الخبرات والنتائج السابقة إلى إثبات اجتماعي مقنع',
        ],
      },
      {
        code: 'B02',
        title: 'نظام المحتوى الأسبوعي وتحويل المشاهدات إلى صفقات',
        duration: 'الأسبوع 3–4',
        deliverable: 'مهمة تطبيقية: خطة نشر 30 يوماً + سكريبت تحويل الاستفسارات',
        topics: [
          'كتابة دراسات الحالة والمنشورات التعليمية عالية الثقة',
          'بناء قمع التواصل العضوي دون إلحاح أو تسويق مزعج',
        ],
      },
    ],
  },
  {
    id: 'mentorship-exec',
    category: 'mentorship',
    categoryLabel: 'التوجيه الفردي',
    title: 'برامج التوجيه الفردي والإرشاد المكثف (1:1)',
    englishTitle: 'Executive & Career 1:1 Mentorship',
    durationLabel: '2 إلى 3 أشهر · فردي 1:1',
    formatLabel: 'Executive (12 جلسة) • Career Track (8 جلسات)',
    summary:
      'مساران مخصصان تماماً لأهدافك: Executive Mentorship للمؤسسين والتنفيذيين مع قناة طوارئ عبر واتساب، ومسار Career & Consulting للمهندسين والمديرين لإعادة هيكلة LinkedIn والتسعير والتفاوض.',
    outcomes: [
      'Executive Track: 3 أشهر • 12 جلسة فردية + قناة طوارئ عبر واتساب للمؤسسين',
      'Career & Consulting Track: 2 شهر • 8 جلسات فردية لإعادة هيكلة LinkedIn والتسعير',
      'مراجعة مباشرة للقرارات الاستراتيجية والعقود وميزانيات النمو',
      'خارطة طريق مخصصة 90 يوماً قابلة للقياس الأسبوعي',
    ],
    toolsIncluded: [
      'خارطة طريق فردية 90 يوماً',
      'قوالب التسعير والعروض الفنية والتفاوض',
      'متابعة مباشرة عبر قناة واتساب خاصة',
    ],
    ctaLabel: 'احجز مكالمة تقييم التوجيه الفردي',
    ctaAction: 'consult-mentorship',
    consultServiceName: 'إرشاد تنفيذي',
    curriculum: [
      {
        code: 'E01',
        title: 'مسار التوجيه التنفيذي — Executive Mentorship (3 أشهر • 12 جلسة)',
        duration: '12 جلسة فردية',
        deliverable: 'مخصص للمؤسسين والتنفيذيين + قناة طوارئ عبر واتساب',
        topics: [
          'تدقيق شامل لفريق التسويق والمبيعات وهيكل المشاريع الحالي',
          'اتخاذ قرارات التوسع والتوظيف وضبط الميزانيات بأقل مخاطرة',
        ],
      },
      {
        code: 'E02',
        title: 'مسار النمو المهني والاستشارات — Career & Consulting (2 شهر • 8 جلسات)',
        duration: '8 جلسات فردية',
        deliverable: 'مخصص للمهندسين والمديرين للانتقال للاستشارات أو المناصب القيادية',
        topics: [
          'إعادة هيكلة LinkedIn وبناء هوية مستشار موثوق',
          'استراتيجيات التسعير، إعداد العروض الفنية، والتفاوض على العقود الكبرى',
        ],
      },
    ],
  },
];

export function filterPrograms(
  programs: ProgramItem[],
  category: ProgramCategory
): ProgramItem[] {
  if (category === 'all') return programs;
  return programs.filter((p) => p.category === category);
}

export interface PlatformChartCard {
  id: string;
  platform: string;
  arabicFocus: string;
  metricLabel: string;
  metricValue: string;
  deltaLabel: string;
  strokeColor: string;
  fillColor: string;
  data: Array<{ week: string; value: number }>;
}

export const PLATFORM_CHARTS: PlatformChartCard[] = [
  {
    id: 'meta',
    platform: 'Meta Ads',
    arabicFocus: 'تتبع Attribution وتقليل تكلفة الاستحواذ CAC',
    metricLabel: 'نسبة العائد ROAS',
    metricValue: '4.6x',
    deltaLabel: '-35% CAC خلال 4 أسابيع',
    strokeColor: '#10B981',
    fillColor: '#10B981',
    data: [
      { week: 'أ1', value: 2.1 },
      { week: 'أ2', value: 2.7 },
      { week: 'أ3', value: 3.4 },
      { week: 'أ4', value: 4.1 },
      { week: 'أ5', value: 4.6 },
    ],
  },
  {
    id: 'google',
    platform: 'Google Ads',
    arabicFocus: 'اقتناص نية البحث العالية وجودة العملاء المحتملين',
    metricLabel: 'معدل التحويل CVR',
    metricValue: '8.4%',
    deltaLabel: '+2.9% جودة Leads',
    strokeColor: '#0EA5E9',
    fillColor: '#0EA5E9',
    data: [
      { week: 'أ1', value: 4.2 },
      { week: 'أ2', value: 5.1 },
      { week: 'أ3', value: 6.3 },
      { week: 'أ4', value: 7.5 },
      { week: 'أ5', value: 8.4 },
    ],
  },
  {
    id: 'tiktok',
    platform: 'TikTok Ads',
    arabicFocus: 'اختبار الكرييتف السريع والتوسع في أسواق الخليج ومصر',
    metricLabel: 'تكلفة الألف ظهور الفعّالة',
    metricValue: '3.9x',
    deltaLabel: '+62% معدل إتمام المشاهدة',
    strokeColor: '#10B981',
    fillColor: '#10B981',
    data: [
      { week: 'أ1', value: 1.8 },
      { week: 'أ2', value: 2.4 },
      { week: 'أ3', value: 3.0 },
      { week: 'أ4', value: 3.5 },
      { week: 'أ5', value: 3.9 },
    ],
  },
  {
    id: 'snapchat',
    platform: 'Snapchat Ads',
    arabicFocus: 'تحويلات التجارة الإلكترونية عالية الأداء في الرياض ودبي',
    metricLabel: 'كفاءة الإنفاق الإعلاني',
    metricValue: '4.2x',
    deltaLabel: '-28% CPA في سوق الخليج',
    strokeColor: '#0EA5E9',
    fillColor: '#0EA5E9',
    data: [
      { week: 'أ1', value: 2.0 },
      { week: 'أ2', value: 2.6 },
      { week: 'أ3', value: 3.2 },
      { week: 'أ4', value: 3.8 },
      { week: 'أ5', value: 4.2 },
    ],
  },
];

export const PROCESS_STEPS = [
  {
    number: '01',
    title: 'اختر مسارك',
    description: 'حدّد مستواك وهدفك بين التأسيس، الميديا باينج المتقدم، أو استشارات PMO.',
    tilt: '-1.5deg',
  },
  {
    number: '02',
    title: 'طبّق بالأدوات',
    description: 'استخدم قوالب Media Plan وحاسبات ROAS/CAC وميزانيات PMO الجاهزة فوراً.',
    tilt: '1.2deg',
  },
  {
    number: '03',
    title: 'سلّم مهمتك العملية',
    description: 'ارفع تطبيقك العملي على حساب حقيقي أو دراسة حالة وفق معايير Rubric واضحة.',
    tilt: '-1.2deg',
  },
  {
    number: '04',
    title: 'استلم التقييم والشهادة',
    description: 'احصل على ملاحظات عملية دقيقة وشهادة Special Course الموثقة وبورتفوليو جاهز.',
    tilt: '1.5deg',
  },
];

export const COMPARISON_ROWS = [
  {
    criterion: 'عمق المحتوى',
    traditional: 'شرح نظري عام لقوائم المنصات والأزرار الأساسية فقط.',
    qeshawy: 'تشخيص أرقام عميق (Attribution, CPM vs. CPA) وحوكمة ميزانيات حقيقية.',
  },
  {
    criterion: 'الأدوات الجاهزة',
    traditional: 'ملفات PDF نظرية لا تصلح للاستخدام اليومي مع العملاء.',
    qeshawy: 'قوالب عمل حصرية (حاسبة CAC/ROAS، Media Plan، ميزانية PMO، خطة KPIs).',
  },
  {
    criterion: 'المهام المقيّمة',
    traditional: 'لا توجد واجبات عملية أو مراجعة حقيقية لمستوى التنفيذ.',
    qeshawy: 'مهام تطبيقية إلزامية ومشروع تخرج مقيّم وفق معايير Rubric احترافية.',
  },
  {
    criterion: 'شرط الشهادة',
    traditional: 'شهادة حضور تلقائية بمجرد الضغط على «تمت المشاهدة».',
    qeshawy: 'شهادة Special Course موثقة لا تُمنح إلا بعد اجتياز المهام التطبيقية.',
  },
  {
    criterion: 'الواقعية الإقليمية',
    traditional: 'أمثلة مترجمة من أسواق أجنبية لا تطابق سلوك المستهلك العربي.',
    qeshawy: 'تطبيق عملي مباشر مستمد من أسواق القاهرة والرياض ودبي.',
  },
];

export const VERIFIED_CASE_STUDIES = [
  {
    id: 'mahmoud',
    name: 'م. محمود عبدالرحمن',
    role: 'مؤسس متجر إلكتروني',
    city: 'القاهرة',
    metric: '-35% CAC',
    timeframe: 'خلال شهر واحد',
    before: 'إنفاق إعلاني مرتفع على Meta دون وضوح في نوافذ الإحالة أو تكلفة الاستحواذ الحقيقية.',
    outcome:
      'بعد تطبيق منهجية تحليل الأرقام وحاسبة الربحية في مختبر القيشاوي، انخفضت تكلفة الاستحواذ (CAC) بنسبة 35% خلال شهر واحد مع استقرار حجم المبيعات.',
  },
  {
    id: 'khalid',
    name: 'خالد الشريف',
    role: 'رئيس تنفيذي لشركة مقاولات',
    city: 'الرياض',
    metric: 'ضبط الميزانية',
    timeframe: 'هيكلة PMO كاملة',
    before: 'تأخيرات متكررة في تسليم المشاريع وصعوبة متابعة الانحرافات المالية عبر الفرق الهندسية.',
    outcome:
      'تأسيس مكتب إدارة المشاريع (PMO) بقوالب موحدة ومؤشرات KPIs حسّن ضبط الميزانية وقلّل التأخيرات التشغيلية بصورة ملموسة عبر مشاريع الشركة.',
  },
  {
    id: 'sara',
    name: 'سارة المهدي',
    role: 'مستشارة موارد بشرية',
    city: 'دبي',
    metric: 'صفقات عضوية',
    timeframe: 'توجيه فردي 1:1',
    before: 'خبرة مهنية قوية دون حضور رقمي منظم أو قناة واضحة لجذب عملاء الاستشارات.',
    outcome:
      'عبر برنامج التوجيه الفردي لبناء محتوى LinkedIn والتموضع الاحترافي، تحول الحساب إلى قناة مستمرة لجلب صفقات استشارية عضوية بدون إعلانات مدفوعة.',
  },
];

export const CAROUSEL_TESTIMONIALS = [
  {
    id: 't1',
    name: 'أحمد سامي',
    role: 'ميديا باير مستقل · القاهرة',
    quote:
      'أول مرة أفهم العلاقة الفعلية بين CPM وCPA والـ Attribution بطريقة عملية. المهمة الرابعة كانت نقطة تحول حقيقية وقدمت بها لعميلين في السعودية وتعاقدت معهما.',
    rating: 5,
  },
  {
    id: 't2',
    name: 'نورة القحطاني',
    role: 'قائدة فريق تسويق · الرياض',
    quote:
      'قوالب الـ Media Plan ولوحة الـ KPIs وفرت على فريقنا ساعات من العمل العشوائي أسبوعياً. الشرح مباشر وبدون حشو، وكل درس ينتهي بخطوة تطبيقية واضحة.',
    rating: 5,
  },
  {
    id: 't3',
    name: 'كريم المنصور',
    role: 'طالب هندسة ورائد أعمال · الإسكندرية',
    quote:
      'كنت خائفاً أن يكون المستوى متقدماً عليّ كمبتدئ، لكن التسلسل من التأسيس للأدوات ثم التطبيق جعلني أبني أول حملة مربحة لمتجرنا الناشئ بثقة كاملة.',
    rating: 5,
  },
  {
    id: 't4',
    name: 'طارق العتيبي',
    role: 'مدير مشاريع · دبي',
    quote:
      'دمج خلفية م. أحمد الهندسية مع حوكمة PMI والتسويق أعطانا رؤية نادرة جداً. جلسات التوجيه الفردي ساعدتني في إعادة هيكلة تسعير خدماتي ومضاعفة قيمة العقود.',
    rating: 5,
  },
];

export const STACKING_VOICES = [
  {
    id: 'sv1',
    author: 'م. محمود عبدالرحمن',
    context: 'مؤسس متجر إلكتروني · القاهرة',
    highlight: 'خفض تكلفة الاستحواذ CAC بنسبة 35% في 30 يوماً',
    quote:
      'الفرق الجوهري مع م. أحمد القيشاوي أنه لا يبيع شعارات؛ يعطيك الشيت، الأرقام، وطريقة اتخاذ القرار لحظة بلحظة داخل الحساب الإعلاني.',
  },
  {
    id: 'sv2',
    author: 'خالد الشريف',
    context: 'رئيس تنفيذي لشركة مقاولات · الرياض',
    highlight: 'حوكمة PMO وضبط التكاليف والجدول الزمني',
    quote:
      'انتقلنا من إدارة يومية بردود الأفعال إلى مكتب PMO يعمل بتقارير أسبوعية ومؤشرات أداء واضحة أمام الإدارة العليا.',
  },
  {
    id: 'sv3',
    author: 'سارة المهدي',
    context: 'مستشارة موارد بشرية · دبي',
    highlight: 'تحويل LinkedIn إلى مصدر صفقات استشارية مستمر',
    quote:
      'التوجيه الفردي اختصر عليّ شهوراً من التجربة والخطأ؛ في أسابيع قليلة بدأت أتلقى طلبات استشارات من شركات إقليمية مباشرة عبر LinkedIn.',
  },
];

export const CREDENTIALS = [
  {
    institution: 'جامعة الأزهر',
    title: 'بكالوريوس الهندسة المدنية',
    detail: 'الأساس الهندسي والمنهجي في تحليل الأنظمة وإدارة المشروعات',
    code: 'ENG',
  },
  {
    institution: 'هيئة المعرفة والتنمية البشرية بدبي',
    title: 'مدرب معتمد (TOT)',
    detail: 'اعتماد رسمي في تصميم وتقديم البرامج التدريبية التنفيذية',
    code: 'KHDA',
  },
  {
    institution: 'University of Cambridge',
    title: 'مدرب معتمد (Cambridge TOT)',
    detail: 'معايير التدريب الاحترافي والتقييم التطبيقي للمتدربين',
    code: 'CAMB',
  },
  {
    institution: 'معهد إدارة المشاريع PMI',
    title: 'متخصص مكاتب إدارة المشاريع (PMO)',
    detail: 'حوكمة المشاريع، ضبط الميزانيات، والمنهجيات الهجينة',
    code: 'PMI',
  },
  {
    institution: 'Special Course Academy',
    title: 'مؤسس ومدير تنفيذي — تسويق النمو',
    detail: 'تطوير مناهج الميديا باينج والأدوات العملية والمهام المقيّمة',
    code: 'SC',
  },
  {
    institution: 'Alison Leadership',
    title: 'القيادة والإدارة التنفيذية',
    detail: 'بناء الفرق، التخطيط الاستراتيجي، وقيادة التحول المؤسسي',
    code: 'LEAD',
  },
];

export const SPEAKING_HIGHLIGHTS = [
  {
    stage: 'منصة TEDx الدولية',
    topic: 'قيادة التحول الرقمي وبناء الأثر المستدام',
    metric: '50K+ مشاهدة',
  },
  {
    stage: 'جامعة القاهرة (قصر العيني)',
    topic: 'محاضرات القيادة المهنية والتسويق الحديث للطلاب والخريجين',
    metric: 'محاضرة جامعية',
  },
  {
    stage: 'مؤتمرات وورش عمل القاهرة والمنوفية والفيوم',
    topic: 'تأهيل الشباب ورواد الأعمال لسوق التسويق الرقمي وإدارة المشاريع',
    metric: 'ميداني وتطبيقي',
  },
];

export const CAREER_TIMELINE = [
  {
    period: '2010 — 2015',
    title: 'التأسيس الهندسي وإدارة المشروعات الميدانية',
    description:
      'دراسة الهندسة المدنية بجامعة الأزهر والانطلاق في إدارة وتنفيذ المشروعات بضبط الجداول الزمنية والميزانيات.',
  },
  {
    period: '2016 — 2019',
    title: 'حوكمة مكاتب الـ PMO والتحول الرقمي',
    description:
      'التخصص في تأسيس مكاتب إدارة المشاريع (PMI PMO) وقيادة مشاريع إعادة الهيكلة وخفض التكاليف التشغيلية للشركات.',
  },
  {
    period: '2020 — 2023',
    title: 'تأسيس Special Course ومنصة TEDx',
    description:
      'إطلاق أكاديمية Special Course لدمج المنهجية الهندسية بتسويق النمو، والحديث على منصة TEDx (أكثر من 50 ألف مشاهدة) وجامعة القاهرة.',
  },
  {
    period: '2024 — 2026',
    title: 'مختبر النمو الحديث • القاهرة والرياض ودبي',
    description:
      'تدريب أكثر من 500 متدرب ورائد أعمال، وهيكلة 50+ شركة في مصر والخليج، وإطلاق نظام الكورسات التطبيقية بالأدوات والمهام المقيّمة.',
  },
];

export const YOUTUBE_LESSONS = [
  {
    id: 'yt-1',
    title: 'وقفت الإعلان ولسه بيجيب مبيعات؟ افهم Attribution في إعلانات Meta!',
    category: 'Meta Ads · Attribution',
    duration: '12:40',
    summary:
      'كيف تقرأ نوافذ الإحالة بدقة وتتجنب إيقاف حملات مربحة بالخطأ عند مراجعة لوحة الأرقام.',
    image: MEDIA_ASSETS.ytAttribution,
    url: 'https://youtube.com/@qeshawy',
  },
  {
    id: 'yt-2',
    title: 'إزاي تحلل تكلفة إعلانات Meta؟ CPM أرخص 44% لكن النتيجة أغلى',
    category: 'تشخيص الأرقام · CPM vs CPA',
    duration: '15:18',
    summary:
      'تشريح عملي لحالة حقيقية توضح لماذا لا يعني انخفاض CPM دائماً انخفاض تكلفة البيع أو الاستحواذ.',
    image: MEDIA_ASSETS.ytCpmCpa,
    url: 'https://youtube.com/@qeshawy',
  },
  {
    id: 'yt-3',
    title: 'إزاي تعمل خطة تسويق من الصفر؟ Marketing Plan وKPIs | الدرس 6',
    category: 'تخطيط استراتيجي · KPIs',
    duration: '19:05',
    summary:
      'خطوة بخطوة لبناء وثيقة خطة تسويق قابلة للتنفيذ والقياس قبل صرف أول ميزانية إعلانية.',
    image: MEDIA_ASSETS.ytMarketingPlan,
    url: 'https://youtube.com/@qeshawy',
  },
];

export interface FaqItem {
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'هل الكورس مناسب للمبتدئين والطلاب الجامعيين أم للمحترفين فقط؟',
    answer:
      'المنهج مصمم بتدرج هندسي واضح: يبدأ من التأسيس الصحيح وبناء خطة التسويق (STP & KPIs) خطوة بخطوة بدون مصطلحات معقدة، ثم يتصاعد تدريجياً إلى تشخيص الـ Attribution وإدارة الميزانيات الكبيرة. كما يمكنك البدء مباشرة بـ «حزمة الأدوات والتأسيس» بسعر $29 إذا أردت خطوة أولى سريعة.',
  },
  {
    question: 'ما الأدوات والقوالب العملية التي سأحصل عليها داخل مختبر القيشاوي؟',
    answer:
      'تحصل على ملفات عمل قابلة للتعديل الفوري (Google Sheets / Excel وNotion)، تشمل: حاسبة ROAS وCAC ونقطة التعادل، قالب Media Plan متعدد المنصات، نموذج خطة التسويق وKPIs، وقالب ميزانية وحوكمة المشاريع (PMO) مع شرح فيديو لكل أداة.',
  },
  {
    question: 'كيف تعمل المهام التطبيقية المقيّمة وما شروط الحصول على الشهادة؟',
    answer:
      'بعد كل وحدة رئيسية تسلّم مهمة تطبيقية حقيقية (مثل تحليل تكلفة إعلان Meta أو إعداد Media Plan). في «الدفعة التطبيقية» يراجع م. أحمد القيشاوي مهمتك ومشروع التخرج وفق Rubric واضح، ولا تُمنح شهادة Special Course الموثقة إلا بعد اجتياز التطبيق العملي لضمان قيمتها الحقيقية في سيرتك الذاتية.',
  },
  {
    question: 'ما طرق الدفع المتاحة داخل مصر والسعودية والإمارات وباقي الدول؟',
    answer:
      'نوفر دفعاً فورياً وسلساً بالدولار الأمريكي (USD) أو الجنيه المصري (EGP) أو الريال السعودي (SAR) أو الدرهم الإماراتي (AED) عبر البطاقات البنكية (Visa وMastercard) وApple Pay ومدى (Mada) وتقسيط Tabby في الخليج، بالإضافة إلى خيارات الدفع المحلية داخل مصر عبر InstaPay وVodafone Cash وFawry مع فاتورة قابلة للتحميل وتفعيل فوري عبر واتساب.',
  },
  {
    question: 'ما الفرق بين التوجيه الفردي (1:1 Mentorship) واستشارات الشركات (PMO)؟',
    answer:
      'التوجيه الفردي (1:1) مخصص للأفراد — سواء مؤسسين وتنفيذيين (12 جلسة على 3 أشهر) أو مهندسين ومديرين (8 جلسات على شهرين) للعمل على أهدافهم وقراراتهم ومسارهم المهني. أما استشارات الشركات فتستهدف الفرق والمؤسسات في القاهرة والرياض ودبي لتأسيس مكتب PMO أو إجراء تدقيق تسويقي شامل.',
  },
];

export function normalizeSearchText(text: string): string {
  return text
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/\s+/g, ' ')
    .trim();
}

export function filterFaqItems(items: FaqItem[], query: string): FaqItem[] {
  const normalizedQuery = normalizeSearchText(query);
  if (!normalizedQuery) return items;
  const tokens = normalizedQuery.split(' ');
  return items.filter((item) => {
    const haystack = normalizeSearchText(`${item.question} ${item.answer}`);
    return tokens.every((token) => haystack.includes(token));
  });
}

