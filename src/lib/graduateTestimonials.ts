export type GraduateCityFilter = 'all' | 'cairo' | 'riyadh' | 'dubai';
export type GraduateRatingFilter = 'all' | 5 | 4 | 3 | 2 | 1;

export interface VideoReviewChapter {
  timeSec: number;
  timeLabel: string;
  title: string;
  highlight: string;
}

export interface GraduateVideoReview {
  duration: string;
  durationSec: number;
  headline: string;
  recordedAt: string;
  thumbnailLabel: string;
  verifiedBy: string;
  transcriptSummary: string;
  youtubeWatchUrl?: string;
  chapters: VideoReviewChapter[];
}

export interface GraduateTestimonial {
  id: string;
  name: string;
  initials: string;
  role: string;
  organization: string;
  city: Exclude<GraduateCityFilter, 'all'>;
  cityLabel: string;
  marketContext: string;
  cohort: string;
  program: string;
  verifiedMetric: string;
  verifiedLabel: string;
  timeframe: string;
  rubricScore: number;
  rating: 1 | 2 | 3 | 4 | 5;
  appliedTool: string;
  before: string;
  change: string;
  outcome: string;
  quote: string;
  accent: 'emerald' | 'sky';
  videoReview?: GraduateVideoReview;
}

export const GRADUATE_CITY_FILTERS: Array<{
  id: GraduateCityFilter;
  label: string;
  sublabel: string;
}> = [
  { id: 'all', label: 'كل الأسواق', sublabel: 'مصر والخليج' },
  { id: 'cairo', label: 'القاهرة', sublabel: 'EGP · E-commerce' },
  { id: 'riyadh', label: 'الرياض', sublabel: 'SAR · Scaling & PMO' },
  { id: 'dubai', label: 'دبي', sublabel: 'AED · B2B & Growth' },
];

export const GRADUATE_TESTIMONIALS: GraduateTestimonial[] = [
  {
    id: 'grad-cairo-1',
    name: 'م. عمر عبدالمجيد',
    initials: 'ع م',
    role: 'ميديا باير أول',
    organization: 'متجر أزياء محلي — مدينة نصر',
    city: 'cairo',
    cityLabel: 'القاهرة',
    marketContext: 'التجارة الإلكترونية والدفع عند الاستلام (COD)',
    cohort: 'الدفعة التطبيقية 07',
    program: 'دبلوم التسويق الرقمي المتكامل',
    verifiedMetric: '-34% CAC',
    verifiedLabel: 'خفض تكلفة الاستحواذ الصافية',
    timeframe: 'خلال 6 أسابيع',
    rubricScore: 94,
    rating: 5,
    appliedTool: 'حاسبة ROAS ونقطة التعادل + مراجعة نافذة الإحالة 7-day click',
    before: 'كانت حملات Meta تحقق CPM منخفضاً لكن صافي الربح يتآكل بسبب المرتجعات وارتفاع تكلفة الطلب المؤكد.',
    change: 'إعادة تسعير نقطة التعادل بإدخال مصاريف الشحن وتصفية الإعلانات حسب CPA الفعلي لا التفاعل.',
    outcome: 'انخفضت تكلفة الاستحواذ بنسبة 34% مع رفع صافي الربح الشهري من نفس الميزانية الإعلانية تقريباً.',
    quote: 'أهم فارق في الدبلوم إننا بطلنا نحكم على الإعلان من CPM؛ لأول مرة بعرف أعرض لصاحب المتجر صافي الربح الحقيقي بعد الشحن والمرتجع.',
    accent: 'emerald',
    videoReview: {
      duration: '02:45',
      durationSec: 165,
      headline: 'كيف خفضنا تكلفة الاستحواذ 34% لمتجر أزياء COD في القاهرة',
      recordedAt: 'توثيق الدفعة 07 · القاهرة',
      thumbnailLabel: 'مراجعة فيديو موثقة · E-commerce COD',
      verifiedBy: 'تم التحقق عبر مشروع تخرج Rubric 94/100',
      transcriptSummary:
        'في بداية الدبلوم كانت التقارير كلها بتدور حول CPM وسعر النقرة، لكن لما طبقنا حاسبة نقطة التعادل بإدخال نسبة المرتجعات ومصاريف الشحن اكتشفنا إن 40% من الإنفاق رايح لإعلانات شكلها مربح على المنصة وخسرانة في الكاش فلو.',
      youtubeWatchUrl: 'https://youtube.com/@qeshawy',
      chapters: [
        {
          timeSec: 0,
          timeLabel: '00:00',
          title: 'المشكلة قبل الدبلوم',
          highlight: 'CPM منخفض لكن صافي الربح يتراجع بسبب مرتجعات الدفع عند الاستلام.',
        },
        {
          timeSec: 52,
          timeLabel: '00:52',
          title: 'تطبيق حاسبة نقطة التعادل',
          highlight: 'إدخال تكلفة الشحن والمرتجعات وفرز الحملات بناءً على صافي هامش المساهمة.',
        },
        {
          timeSec: 114,
          timeLabel: '01:54',
          title: 'النتيجة بعد 6 أسابيع',
          highlight: 'انخفاض CAC بنسبة 34% ورفع صافي الربح الشهري من نفس الميزانية.',
        },
      ],
    },
  },
  {
    id: 'grad-cairo-2',
    name: 'ياسمين فؤاد',
    initials: 'ي ف',
    role: 'قائدة نمو وتسويق أداء',
    organization: 'عيادات طبية متخصصة — التجمع الخامس',
    city: 'cairo',
    cityLabel: 'القاهرة',
    marketContext: 'حجز مواعيد وLead Generation عالي القيمة',
    cohort: 'الدفعة التطبيقية 08',
    program: 'دبلوم التسويق الرقمي المتكامل',
    verifiedMetric: '3.8x ROAS',
    verifiedLabel: 'عائد فعلي من حجوزات مؤكدة',
    timeframe: 'خلال 8 أسابيع',
    rubricScore: 91,
    rating: 5,
    appliedTool: 'قالب Media Plan متعدد القنوات + تتبع جودة Leads',
    before: 'ارتفاع عدد الرسائل غير الجادة وصعوبة ربط ميزانية Meta وGoogle بالحجوزات التي تتم فعلياً داخل العيادة.',
    change: 'إعادة بناء قمع التأهيل (TOFU/MOFU/BOFU) وربط كل حملة بنوع الخدمة ومؤشر التكلفة لكل حجز مؤكد.',
    outcome: 'ارتفع العائد الفعلي إلى 3.8x وانخفضت نسبة الاستفسارات غير المؤهلة بنسبة 41% خلال شهرين.',
    quote: 'قوالب الخطط والمهام المقيّمة خلتني أسلّم تقارير أسبوعية واضحة للإدارة بدل ما أرسل أرقام تفاعل ملهاش معنى مالي.',
    accent: 'sky',
    videoReview: {
      duration: '02:18',
      durationSec: 138,
      headline: 'تحويل رسائل Meta وGoogle إلى حجوزات عيادات بعائد 3.8x',
      recordedAt: 'توثيق الدفعة 08 · القاهرة',
      thumbnailLabel: 'مراجعة فيديو موثقة · Lead Generation',
      verifiedBy: 'تم التحقق عبر مشروع تخرج Rubric 91/100',
      transcriptSummary:
        'أكبر تحدٍ في القطاع الطبي هو الرسائل الكثيرة غير المؤهلة. بعد بناء قمع التأهيل وربط كل إعلان بسعر الحجز المؤكد داخل العيادة، الإدارة شافت لأول مرة العلاقة المباشرة بين الميزانية والإيراد.',
      youtubeWatchUrl: 'https://youtube.com/@qeshawy',
      chapters: [
        {
          timeSec: 0,
          timeLabel: '00:00',
          title: 'تحدي جودة الاستفسارات',
          highlight: 'حجم رسائل مرتفع مقابل نسبة حضور ضعيفة داخل العيادة.',
        },
        {
          timeSec: 46,
          timeLabel: '00:46',
          title: 'إعادة بناء قمع التأهيل',
          highlight: 'فصل حملات التوعية عن حملات الحجز المؤكد مع تتبع أسبوعي منظم.',
        },
        {
          timeSec: 95,
          timeLabel: '01:35',
          title: 'تقارير تنفيذية للإدارة',
          highlight: 'تحقيق 3.8x ROAS فعلي وخفض الاستفسارات غير المؤهلة بنسبة 41%.',
        },
      ],
    },
  },
  {
    id: 'grad-riyadh-1',
    name: 'فيصل العتيبي',
    initials: 'ف ع',
    role: 'مدير تسويق رقمي',
    organization: 'براند عطور وهدايا — العليا',
    city: 'riyadh',
    cityLabel: 'الرياض',
    marketContext: 'التوسع عبر Snapchat وTikTok في موسم الذروة',
    cohort: 'الدفعة التطبيقية 08',
    program: 'دبلوم التسويق الرقمي المتكامل',
    verifiedMetric: '4.7x ROAS',
    verifiedLabel: 'متوسط العائد بعد مضاعفة الإنفاق',
    timeframe: 'خلال 45 يوماً',
    rubricScore: 96,
    rating: 5,
    appliedTool: 'مقارنة سيناريوهات الميزانية + قاعدة Scaling 20–30%',
    before: 'كل محاولة لمضاعفة الميزانية في Snapchat كانت ترفع تكلفة الطلب بشكل حاد وتفقد الحملة ربحيتها.',
    change: 'اعتماد خطة توسيع تدريجية بضوابط Cost Cap مع مصفوفة اختبار كرييتف أسبوعية لثلاث زوايا بيعية.',
    outcome: 'نجح الفريق في رفع الميزانية إلى 2.1x مع الحفاظ على عائد 4.7x واستقرار هامش الربح طوال الموسم.',
    quote: 'مقارنة السيناريوهات وحساب الـ Cost Cap أنقذت ميزانية الموسم بالكامل؛ عرفنا متى نزود الإنفاق ومتى نوقف التوسع فوراً.',
    accent: 'emerald',
    videoReview: {
      duration: '03:12',
      durationSec: 192,
      headline: 'مضاعفة ميزانية Snapchat في موسم الرياض مع ثبات 4.7x ROAS',
      recordedAt: 'توثيق الدفعة 08 · الرياض',
      thumbnailLabel: 'مراجعة فيديو موثقة · Scaling SAR',
      verifiedBy: 'تم التحقق عبر مشروع تخرج Rubric 96/100',
      transcriptSummary:
        'في مواسم الهدايا بالسعودية أي قرار توسع عشوائي بيحرق الميزانية في 48 ساعة. تطبيق قاعدة الـ 20–30% مع ضوابط Cost Cap ومصفوفة الكرييتف الأسبوعية سمح لنا نضاعف الإنفاق بهدوء وبنفس العائد.',
      youtubeWatchUrl: 'https://youtube.com/@qeshawy',
      chapters: [
        {
          timeSec: 0,
          timeLabel: '00:00',
          title: 'مشكلة التوسع في مواسم الذروة',
          highlight: 'انهيار العائد فور رفع الميزانية اليومية على Snapchat.',
        },
        {
          timeSec: 64,
          timeLabel: '01:04',
          title: 'ضوابط Cost Cap ومصفوفة الكرييتف',
          highlight: 'اختبار 3 زوايا بيعية أسبوعياً وتوسيع الميزانية بخطوات محسوبة.',
        },
        {
          timeSec: 138,
          timeLabel: '02:18',
          title: 'أرقام نهاية الموسم',
          highlight: 'رفع الإنفاق إلى 2.1x مع متوسط عائد 4.7x واستقرار هامش الربح.',
        },
      ],
    },
  },
  {
    id: 'grad-riyadh-2',
    name: 'أ. نورة الدوسري',
    initials: 'ن د',
    role: 'مديرة مكتب إدارة المشاريع (PMO)',
    organization: 'شركة تقنية وحلول سحابية — الرياض',
    city: 'riyadh',
    cityLabel: 'الرياض',
    marketContext: 'حوكمة المشاريع وربط فرق النمو والمبيعات',
    cohort: 'البرنامج التنفيذي 05',
    program: 'تأسيس وهيكلة مكاتب إدارة المشاريع PMO',
    verifiedMetric: '-29% هدر',
    verifiedLabel: 'خفض التأخيرات وانحراف الميزانية',
    timeframe: 'خلال ربع سنوي',
    rubricScore: 93,
    rating: 5,
    appliedTool: 'مصفوفة الصلاحيات RACI + لوحة KPIs التنفيذية',
    before: 'تضارب أولويات بين فريق التسويق والمبيعات والتنفيذ مع تأخير متكرر في إطلاق الحملات والمبادرات.',
    change: 'تطبيق إطار عمل هجين (PMI Hybrid) بقوالب موحدة واجتماع مراجعة تنفيذي أسبوعي مبني على مؤشرات الأداء.',
    outcome: 'انخفض الهدر والتأخيرات بنسبة 29% وتحسّن التزام الفرق بمواعيد التسليم عبر أربع إدارات رئيسية.',
    quote: 'قوة المنهج في إنها هندسية ومباشرة؛ كل قالب طبقناه داخل الشركة من أول أسبوع وفرق مع الإدارة العليا فوراً.',
    accent: 'sky',
    videoReview: {
      duration: '02:54',
      durationSec: 174,
      headline: 'بناء حوكمة PMO ربطت 4 إدارات وخفضت التأخيرات بنسبة 29%',
      recordedAt: 'توثيق البرنامج التنفيذي 05 · الرياض',
      thumbnailLabel: 'مراجعة فيديو موثقة · Corporate PMO',
      verifiedBy: 'تم التحقق عبر مشروع تخرج Rubric 93/100',
      transcriptSummary:
        'لم نكن نحتاج مزيداً من الاجتماعات بل مصفوفة صلاحيات RACI واضحة ولوحة KPIs تنفيذية موحدة. خلال ربع سنوي واحد انخفضت الانحرافات الزمنية بنسبة 29%.',
      youtubeWatchUrl: 'https://youtube.com/@qeshawy',
      chapters: [
        {
          timeSec: 0,
          timeLabel: '00:00',
          title: 'تضارب الأولويات بين الإدارات',
          highlight: 'تأخر إطلاق المبادرات بسبب غياب المرجعية الموحدة.',
        },
        {
          timeSec: 58,
          timeLabel: '00:58',
          title: 'إطار PMI Hybrid ومصفوفة RACI',
          highlight: 'توحيد قوالب التسليم واعتماد اجتماع مراجعة أسبوعي بالأرقام.',
        },
        {
          timeSec: 120,
          timeLabel: '02:00',
          title: 'الأثر التنفيذي بعد 90 يوماً',
          highlight: 'خفض الهدر بنسبة 29% ووضوح كامل أمام الإدارة العليا.',
        },
      ],
    },
  },
  {
    id: 'grad-dubai-1',
    name: 'رامي الخوري',
    initials: 'ر خ',
    role: 'مدير أداء وشراكات',
    organization: 'وكالة تجارة إلكترونية — الخليج التجاري',
    city: 'dubai',
    cityLabel: 'دبي',
    marketContext: 'إدارة حسابات عملاء متعددة بميزانيات AED',
    cohort: 'الدفعة التطبيقية 07',
    program: 'دبلوم التسويق الرقمي المتكامل',
    verifiedMetric: '+62% POAS',
    verifiedLabel: 'نمو العائد على صافي الربح للمحفظة',
    timeframe: 'خلال 90 يوماً',
    rubricScore: 95,
    rating: 5,
    appliedTool: 'لوحة مؤشرات الميديا باير (POAS / ACoS / Max CPC)',
    before: 'تقارير العملاء كانت تركز على ROAS الإجمالي رغم اختلاف هوامش الربح بين المنتجات والعلامات التجارية.',
    change: 'نقل 6 عملاء رئيسيين إلى مؤشر POAS وربط سقف التكلفة بكل خط منتج قبل إطلاق حملات التوسع.',
    outcome: 'ارتفع متوسط العائد الصافي للمحفظة بنسبة 62% وتجددت عقود 5 من أصل 6 عملاء لمدة سنة إضافية.',
    quote: 'لما انتقلنا مع العملاء في دبي من لغة ROAS إلى POAS وMax CPC، تغيّر مستوى الثقة تماماً وتحولت علاقتنا إلى شراكة نمو حقيقية.',
    accent: 'emerald',
    videoReview: {
      duration: '02:36',
      durationSec: 156,
      headline: 'الانتقال من ROAS إلى POAS وتجديد 5 عقود وكالة في دبي',
      recordedAt: 'توثيق الدفعة 07 · دبي',
      thumbnailLabel: 'مراجعة فيديو موثقة · Agency AED',
      verifiedBy: 'تم التحقق عبر مشروع تخرج Rubric 95/100',
      transcriptSummary:
        'العميل في دبي لا يبحث عن لقطة شاشة من مدير الإعلانات؛ يريد معرفة صافي الربح لكل درهم مُنفق. اعتماد مؤشر POAS وحساب Max CPC لكل فئة منتج رفع احتفاظنا بالعملاء بصورة غير مسبوقة.',
      youtubeWatchUrl: 'https://youtube.com/@qeshawy',
      chapters: [
        {
          timeSec: 0,
          timeLabel: '00:00',
          title: 'فخ تقارير ROAS الإجمالية',
          highlight: 'اختلاف هوامش المنتجات جعل الأرقام الإجمالية مضللة للعملاء.',
        },
        {
          timeSec: 50,
          timeLabel: '00:50',
          title: 'تطبيق لوحة POAS وMax CPC',
          highlight: 'تحديد سقف تكلفة واضح لكل خط منتج قبل التوسع.',
        },
        {
          timeSec: 108,
          timeLabel: '01:48',
          title: 'نمو المحفظة وتجديد العقود',
          highlight: 'ارتفاع POAS بنسبة 62% وتجديد 5 من أصل 6 عقود سنوية.',
        },
      ],
    },
  },
  {
    id: 'grad-dubai-2',
    name: 'د. هدى المنصوري',
    initials: 'ه م',
    role: 'مستشارة تطوير قيادي',
    organization: 'ممارسة استشارية مستقلة — دبي مارينا',
    city: 'dubai',
    cityLabel: 'دبي',
    marketContext: 'بناء البراند التنفيذي وصفقات B2B على LinkedIn',
    cohort: 'مسار التوجيه الفردي 04',
    program: 'صناعة المحتوى وبناء البراند الرقمي',
    verifiedMetric: '11 عقد B2B',
    verifiedLabel: 'صفقات استشارية عضوية بدون إعلانات',
    timeframe: 'خلال 4 أشهر',
    rubricScore: 92,
    rating: 5,
    appliedTool: 'تدقيق LinkedIn + خريطة محتوى 90 يوماً',
    before: 'اعتماد شبه كامل على التوصيات الشخصية مع غياب قناة رقمية منظمة تجذب مديري الموارد البشرية في الخليج.',
    change: 'إعادة صياغة التموضع المهني ونشر دراسات حالة رقمية أسبوعية بلغة الأثر والعائد للمؤسسات.',
    outcome: 'إغلاق 11 عقداً استشارياً عضوياً مع شركات في دبي وأبوظبي والرياض بمتوسط قيمة عقد أعلى بوضوح.',
    quote: 'دراسة الحالة الواحدة المنظمة بالأرقام جابت لي مكالمات مع صناع قرار أكثر من سنة كاملة من المنشورات العامة.',
    accent: 'sky',
  },
  {
    id: 'grad-cairo-3',
    name: 'كريم الشاذلي',
    initials: 'ك ش',
    role: 'مؤسس براند مكملات غذائية',
    organization: 'تجارة إلكترونية مباشرة — المعادي',
    city: 'cairo',
    cityLabel: 'القاهرة',
    marketContext: 'رفع معدل إعادة الشراء وتخفيض الاعتماد على الإعلانات',
    cohort: 'الدفعة التطبيقية 08',
    program: 'دبلوم التسويق الرقمي المتكامل',
    verifiedMetric: '+28% LTV',
    verifiedLabel: 'زيادة متوسط قيمة العميل خلال ربع سنوي',
    timeframe: 'خلال 10 أسابيع',
    rubricScore: 88,
    rating: 4,
    appliedTool: 'حاسبة LTV:CAC + قمع الاحتفاظ عبر WhatsApp',
    before: 'معدل إعادة الشراء كان ضعيفاً ما جعل كل طلب جديد يعتمد كلياً على الإعلانات المدفوعة.',
    change: 'بناء تدفق متابعة بعد الشراء وربط حملات إعادة الاستهداف بدورة استهلاك المنتج كل 30 يوماً.',
    outcome: 'ارتفع متوسط قيمة العميل LTV بنسبة 28% مع استقرار تكلفة الاستحواذ؛ أتمنى فقط إضافة ساعات إضافية لأتمتة CRM.',
    quote: 'التطبيق العملي ممتاز جداً وأثره ظهر في الأرقام بسرعة، وتمنيت فقط لو كانت وحدة أتمتة الـ CRM أطول قليلاً لكن القوالب عوضت ذلك.',
    accent: 'emerald',
  },
  {
    id: 'grad-riyadh-3',
    name: 'سلمان القحطاني',
    initials: 'س ق',
    role: 'مشرف عمليات ونمو',
    organization: 'سلسلة مطاعم سحابية — شمال الرياض',
    city: 'riyadh',
    cityLabel: 'الرياض',
    marketContext: 'تحسين كفاءة الحملات المحلية وخفض تكلفة الطلب',
    cohort: 'البرنامج التنفيذي 05',
    program: 'تأسيس وهيكلة مكاتب إدارة المشاريع PMO',
    verifiedMetric: '-21% CPA',
    verifiedLabel: 'خفض تكلفة الطلب الأول على التطبيقات',
    timeframe: 'خلال 7 أسابيع',
    rubricScore: 89,
    rating: 4,
    appliedTool: 'لوحة متابعة الأداء الأسبوعية + خطة إطلاق الفروع',
    before: 'تشتت في تقارير الفروع وصعوبة توحيد مؤشرات التسويق مع فريق التشغيل والمطابخ السحابية.',
    change: 'توحيد لوحة KPIs أسبوعية لربط ميزانية الحملات الجغرافية بطاقة كل فرع وأوقات الذروة.',
    outcome: 'انخفضت تكلفة الطلب الأول بنسبة 21%، وكان ضغط المهام الأسبوعية مكثفاً لكنه أجبر الفريق على الانضباط الفعلي.',
    quote: 'البرنامج مكثف جداً ويحتاج التزاماً حقيقياً بالمهام الأسبوعية، لكن هذا بالضبط ما جعل فريقنا ينفّذ داخل الشركة بدل الاكتفاء بالحضور.',
    accent: 'sky',
  },
];

export interface RatingBreakdownBucket {
  stars: 5 | 4 | 3 | 2 | 1;
  count: number;
  percentage: number;
}

export interface RatingBreakdownSummary {
  total: number;
  avgRating: number;
  videoCount: number;
  buckets: RatingBreakdownBucket[];
}

export interface GraduateSummaryMetrics {
  count: number;
  avgRubricScore: number;
  avgRating: number;
  videoCount: number;
  cityCounts: Record<GraduateCityFilter, number>;
}

export interface GraduateFilterOptions {
  city?: GraduateCityFilter;
  rating?: GraduateRatingFilter;
  videoOnly?: boolean;
}

export function filterGraduatesByCity(
  items: GraduateTestimonial[],
  city: GraduateCityFilter
): GraduateTestimonial[] {
  if (city === 'all') return items;
  return items.filter((item) => item.city === city);
}

export function filterGraduates(
  items: GraduateTestimonial[],
  options: GraduateFilterOptions
): GraduateTestimonial[] {
  const { city = 'all', rating = 'all', videoOnly = false } = options;
  return items.filter((item) => {
    if (city !== 'all' && item.city !== city) return false;
    if (rating !== 'all' && item.rating !== rating) return false;
    if (videoOnly && !item.videoReview) return false;
    return true;
  });
}

export function computeRatingBreakdown(
  items: GraduateTestimonial[]
): RatingBreakdownSummary {
  const total = items.length;
  const avgRating =
    total > 0
      ? Math.round((items.reduce((sum, item) => sum + item.rating, 0) / total) * 10) / 10
      : 0;
  const videoCount = items.filter((item) => Boolean(item.videoReview)).length;
  const starLevels: Array<5 | 4 | 3 | 2 | 1> = [5, 4, 3, 2, 1];
  const buckets: RatingBreakdownBucket[] = starLevels.map((stars) => {
    const count = items.filter((item) => item.rating === stars).length;
    const percentage = total > 0 ? Math.round((count / total) * 100) : 0;
    return { stars, count, percentage };
  });

  return {
    total,
    avgRating,
    videoCount,
    buckets,
  };
}

export function summarizeGraduates(
  items: GraduateTestimonial[],
  allItems: GraduateTestimonial[] = items
): GraduateSummaryMetrics {
  const count = items.length;
  const avgRubricScore =
    count > 0
      ? Math.round((items.reduce((sum, item) => sum + item.rubricScore, 0) / count) * 10) / 10
      : 0;
  const avgRating =
    count > 0
      ? Math.round((items.reduce((sum, item) => sum + item.rating, 0) / count) * 10) / 10
      : 0;
  const videoCount = items.filter((item) => Boolean(item.videoReview)).length;

  return {
    count,
    avgRubricScore,
    avgRating,
    videoCount,
    cityCounts: {
      all: allItems.length,
      cairo: allItems.filter((item) => item.city === 'cairo').length,
      riyadh: allItems.filter((item) => item.city === 'riyadh').length,
      dubai: allItems.filter((item) => item.city === 'dubai').length,
    },
  };
}

export function formatVideoTime(seconds: number): string {
  const safe = Math.max(0, Math.floor(Number.isFinite(seconds) ? seconds : 0));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
