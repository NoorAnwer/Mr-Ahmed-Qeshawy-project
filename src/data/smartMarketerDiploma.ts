import type { VideoThumbnailMode, VideoThumbnailPosition } from '../lib/videoThumbnail';

export type LessonStatus =
  | 'planned'
  | 'scripted'
  | 'recorded'
  | 'editing'
  | 'ready'
  | 'published';

export type MilestoneStatus = 'pending' | 'in_progress' | 'done';

export interface CourseOverview {
  titleAr: string;
  titleEn: string;
  taglineAr: string;
  totalHours: number;
  platformsHours: number;
  totalLessons: number;
  totalModules: number;
  targetMix: {
    practicalPct: number;
    fundamentalsPct: number;
    casesAndEvalPct: number;
    summaryAr: string;
  };
  lessonDurationRule: string;
  episodeFormat: string;
}

export interface BusinessCase {
  id: string;
  code: string;
  label: string;
  titleAr: string;
  descriptionAr: string;
}

export interface QeshStep {
  letter: 'Q' | 'E' | 'S' | 'H';
  titleEn: string;
  titleAr: string;
}

export interface GraduationCriterion {
  id: string;
  labelAr: string;
  weightPercent: number;
}

export interface Lesson {
  id: string;
  moduleId: number;
  part?: 1 | 2;
  titleEn: string;
  titleAr: string;
  durationMin: number;
  videoUrl: string;
  thumbnailUrl?: string;
  thumbnailMode?: VideoThumbnailMode;
  thumbnailPosition?: VideoThumbnailPosition;
  isFreePreview: boolean;
  isPublished: boolean;
  status: LessonStatus;
  hasAssignment: boolean;
  assignmentTitle: string;
  hasQuiz: boolean;
  attachedTool: string;
  reelExtractable: boolean;
}

export interface Module {
  id: number;
  code: string;
  titleEn: string;
  titleAr: string;
  durationMin: number;
  lessonCount: number;
  storyProgressionAr: string;
  deliverableAr: string;
  part1SummaryAr?: string;
  part1DeliverableAr?: string;
  part2SummaryAr?: string;
  part2DeliverableAr?: string;
  productionNoteAr?: string;
  isPublished: boolean;
  lessons: Lesson[];
}

export interface ProductionMilestone {
  id: string;
  dateRange: string;
  taskAr: string;
  moduleIds: number[];
  targetLessons: number;
  status: MilestoneStatus;
}

export interface ReadinessCheckItem {
  id: string;
  labelAr: string;
  detailAr: string;
  completed: boolean;
}

export interface SmartMarketerDiplomaData {
  version: string;
  overview: CourseOverview;
  heroStoryAr: string;
  businessCases: BusinessCase[];
  qeshSteps: QeshStep[];
  graduationCriteria: GraduationCriterion[];
  modules: Module[];
  productionRoadmap: ProductionMilestone[];
  readinessChecklist: ReadinessCheckItem[];
}

export const PLATFORM_MODULE_IDS = [4, 5, 6, 7] as const;

export const LESSON_STATUS_LABELS: Record<
  LessonStatus,
  { en: string; ar: string; tone: string }
> = {
  planned: { en: 'Planned', ar: 'مخطط', tone: 'slate' },
  scripted: { en: 'Scripted', ar: 'سكريبت جاهز', tone: 'sky' },
  recorded: { en: 'Recorded', ar: 'تم التصوير', tone: 'amber' },
  editing: { en: 'Editing', ar: 'قيد المونتاج', tone: 'violet' },
  ready: { en: 'Ready', ar: 'جاهز للرفع', tone: 'teal' },
  published: { en: 'Published', ar: 'منشور', tone: 'emerald' },
};

export const MILESTONE_STATUS_LABELS: Record<
  MilestoneStatus,
  { en: string; ar: string }
> = {
  pending: { en: 'Pending', ar: 'قيد الانتظار' },
  in_progress: { en: 'In Progress', ar: 'قيد التنفيذ' },
  done: { en: 'Done', ar: 'مكتمل' },
};

type SeedLessonTuple = [
  id: string,
  titleEn: string,
  titleAr: string,
  durationMin: number,
  opts?: {
    part?: 1 | 2;
    hasAssignment?: boolean;
    assignmentTitle?: string;
    hasQuiz?: boolean;
    attachedTool?: string;
    reelExtractable?: boolean;
  },
];

function buildSeedLessons(
  moduleId: number,
  tuples: SeedLessonTuple[]
): Lesson[] {
  return tuples.map(([id, titleEn, titleAr, durationMin, opts]) => ({
    id,
    moduleId,
    ...(opts?.part ? { part: opts.part } : {}),
    titleEn,
    titleAr,
    durationMin,
    videoUrl: '',
    isFreePreview: id === '001',
    isPublished: true,
    status: 'planned',
    hasAssignment: Boolean(opts?.hasAssignment),
    assignmentTitle: opts?.assignmentTitle ?? '',
    hasQuiz: Boolean(opts?.hasQuiz),
    attachedTool: opts?.attachedTool ?? '',
    reelExtractable: Boolean(opts?.reelExtractable),
  }));
}

export const DEFAULT_SMART_MARKETER_DIPLOMA: SmartMarketerDiplomaData = {
  version: 'V1.0',
  overview: {
    titleAr: 'دبلومة المسوق الذكي',
    titleEn: 'Smart Marketer Diploma',
    taglineAr:
      'من أول عميل لحد قرار التوسّع. رحلة عملية لصناعة ميديا باير يعرف يفكّر، ينفّذ، ويحلّل.',
    totalHours: 15,
    platformsHours: 9.5,
    totalLessons: 107,
    totalModules: 10,
    targetMix: {
      practicalPct: 70,
      fundamentalsPct: 20,
      casesAndEvalPct: 10,
      summaryAr:
        '70% تطبيق عملي • 20% أساسيات واستراتيجية • 10% حالات وتقييمات مدمجة',
    },
    lessonDurationRule:
      'المدة من 7 إلى 10 دقائق لكل درس؛ التطبيق العملي والشرح القصصي داخل زمن الفيديو، أما الواجبات والاختبارات المستقلة فخارج الـ 15 ساعة.',
    episodeFormat:
      '30ث Hook • دقيقة قصة • دقيقتان شرح • 4 دقائق تطبيق • 30ث خلاصة وتمهيد (مع استخراج Reel أو اثنين عند ملاءمة المحتوى)',
  },
  heroStoryAr:
    'الطالب هو بطل القصة: ميديا باير يستلم أول عميل، يتعلم من الأخطاء ويكتسب مسؤوليات أكبر مع كل جزء. القيشاوي هو المرشد، والـ AI مساعد للتحليل والتنفيذ.',
  businessCases: [
    {
      id: 'case-ecommerce',
      code: '01',
      label: 'MAIN STORY / E-COMMERCE',
      titleAr: 'براند ملابس - القصة الأساسية',
      descriptionAr:
        'صاحبا البراند يطلبان زيادة الأوردرات مع الحفاظ على الربحية. رحلة من التشخيص والتتبع حتى اختبار الإعلانات والتوسع.',
    },
    {
      id: 'case-leadgen',
      code: '02',
      label: 'SIDE CASE / LEAD GENERATION',
      titleAr: 'أكاديمية تعليمية - القصة الفرعية',
      descriptionAr:
        'تحدي الحصول على ليدز مؤهلة وتحويل الرسائل إلى اشتراكات، وربط التسويق بفريق المبيعات والـ CRM.',
    },
    {
      id: 'case-highticket',
      code: '03',
      label: 'SIDE CASE / HIGH TICKET',
      titleAr: 'شركة أبواب سعودية - القصة الفرعية',
      descriptionAr:
        'تحدي الوصول إلى عميل مرتفع القيمة باستخدام البحث والإعلانات الاجتماعية، وقياس جودة الفرص بدل الاكتفاء بعددها.',
    },
  ],
  qeshSteps: [
    { letter: 'Q', titleEn: 'Question', titleAr: 'اسأل وافهم' },
    { letter: 'E', titleEn: 'Evaluate', titleAr: 'قيّم السوق والأرقام' },
    { letter: 'S', titleEn: 'Strategize', titleAr: 'خطط ونفّذ واختبر' },
    { letter: 'H', titleEn: 'Hone', titleAr: 'حسّن ووسّع' },
  ],
  graduationCriteria: [
    {
      id: 'crit-strategy',
      labelAr: 'فهم البيزنس والاستراتيجية',
      weightPercent: 25,
    },
    {
      id: 'crit-execution',
      labelAr: 'خطة التنفيذ والتتبع وإدارة الميزانية',
      weightPercent: 30,
    },
    {
      id: 'crit-analysis',
      labelAr: 'تحليل الأداء وتبرير القرارات',
      weightPercent: 30,
    },
    {
      id: 'crit-reporting',
      labelAr: 'وضوح التقرير والعرض المهني',
      weightPercent: 15,
    },
  ],
  modules: [
    {
      id: 1,
      code: '01',
      titleEn: 'Marketing Mindset',
      titleAr: 'ولادة المسوق الذكي',
      durationMin: 60,
      lessonCount: 7,
      storyProgressionAr:
        'براند الملابس يطلب مساعدة الميديا باير لأول مرة. هل المشكلة في الإعلان أم في البيزنس؟',
      deliverableAr:
        'بطاقة تشخيص للبيزنس: السوق، العميل، العرض، رحلة الشراء والهدف.',
      productionNoteAr:
        'التصوير: مكتب القيشاوي + سبورة أو جرافيك بسيط. التقييم: موقف عملي لاختبار فهم البيزنس قبل الانتقال للمؤشرات.',
      isPublished: true,
      lessons: buildSeedLessons(1, [
        ['001', 'Your First Client: Where to Start', 'أول عميل... هتبدأ منين؟', 8, { reelExtractable: true, attachedTool: 'بطاقة تشخيص أول عميل (Client Intake Card)' }],
        ['002', 'Marketing vs. Advertising', 'التسويق مش إعلان وخلاص', 8, { reelExtractable: true }],
        ['003', "The Media Buyer's Role", 'مين الميديا باير وإيه شغلته؟', 8, { reelExtractable: true }],
        ['004', 'Business Models & Unit Economics', 'البيزنس ده بيكسب إزاي؟', 9, { attachedTool: 'شيت Unit Economics & Margin' }],
        ['005', 'Market & Competitor Research', 'اعرف السوق قبل ما السوق يعرفك', 9, { attachedTool: 'قالب تحليل المنافسين (Competitor Matrix)' }],
        ['006', 'Customer Insights & Buying Behavior', 'مين اللي هيشتري وليه؟', 9, { attachedTool: 'خريطة شرائح العملاء (Customer Insights)' }],
        ['007', 'Customer Journey & Marketing Funnel', 'من أول نظرة لحد الأوردر', 9, { hasAssignment: true, assignmentTitle: 'إعداد بطاقة تشخيص كاملة لبراند الملابس', hasQuiz: true }],
      ]),
    },
    {
      id: 2,
      code: '02',
      titleEn: 'Media Buying Fundamentals',
      titleAr: 'عقلية الميديا باير',
      durationMin: 75,
      lessonCount: 9,
      storyProgressionAr:
        'العميل يضع ميزانية افتراضية على الطاولة؛ البطل يحدد معنى النجاح قبل أي إنفاق.',
      deliverableAr: 'ورقة مؤشرات وربحية وخطة ميزانية أولية.',
      isPublished: true,
      lessons: buildSeedLessons(2, [
        ['008', 'Paid Media & Ad Auction', 'فلوس الإعلان بتروح فين؟', 8, { reelExtractable: true }],
        ['009', 'Objectives & Funnel Alignment', 'اختار الهدف الصح قبل ما تدوس Publish', 8, { reelExtractable: true }],
        ['010', 'Demand Creation vs. Demand Capture', 'تخلق الطلب ولا تصطاده؟', 8, { reelExtractable: true }],
        ['011', 'Reach, Frequency & CPM', 'الإعلان وصل لمين وبكام؟', 8],
        ['012', 'CTR, CPC & Click Quality', 'الناس بتضغط ولا بتعدّي؟', 8],
        ['013', 'CPL, CPA & CAC', 'الليد رخيص... بس هل هو كويس؟', 9, { reelExtractable: true }],
        ['014', 'ROAS, ROI & Break-even ROAS', 'الـ ROAS عالي... طب في مكسب؟', 9, { attachedTool: 'حاسبة ROAS و Break-even ROAS', reelExtractable: true }],
        ['015', 'Budget Allocation & Forecasting', 'معاك ميزانية... هتوزعها إزاي؟', 9, { attachedTool: 'شيت توزيع وتوقع الميزانية الأولية' }],
        ['016', 'Testing, Optimization & Scaling', 'اختبر، حسّن، كبّر... بالترتيب', 8, { hasAssignment: true, assignmentTitle: 'ورقة مؤشرات وربحية وخطة ميزانية أولية', hasQuiz: true }],
      ]),
    },
    {
      id: 3,
      code: '03',
      titleEn: 'Strategy, Creative & Tracking',
      titleAr: 'قبل أول إعلان',
      durationMin: 75,
      lessonCount: 9,
      storyProgressionAr:
        'فريق البراند يريد إطلاق الإعلان بسرعة؛ الميديا باير يجهز العرض والتتبع والخطة أولاً.',
      deliverableAr: 'Media Plan وCreative Brief وخريطة تتبع وقائمة فحص قبل الإطلاق.',
      isPublished: true,
      lessons: buildSeedLessons(3, [
        ['017', 'Client Brief & Business Audit', 'اسأل صح قبل ما تصرف', 8, { attachedTool: 'قالب Client Brief & Audit' }],
        ['018', 'Media Planning & KPIs', 'خطة مش مجرد ميزانية', 8, { attachedTool: 'قالب Media Plan & KPIs' }],
        ['019', 'Offer & Landing Page Audit', 'عرض يخلي العميل يقول آه', 8, { attachedTool: 'قائمة فحص العرض وصفحة الهبوط' }],
        ['020', 'Marketing Angles & Creative Brief', 'بيع نفس المنتج بأكتر من زاوية', 8, { attachedTool: 'قالب Creative Brief', reelExtractable: true }],
        ['021', 'Hooks, UGC & Creative Testing', 'أول 3 ثواني بتفرق', 9, { reelExtractable: true }],
        ['022', 'Pixels & Conversion Events', 'العميل عمل إيه بعد الإعلان؟', 9],
        ['023', 'Conversions API Fundamentals', 'إشارات من السيرفر... ليه؟', 8],
        ['024', 'UTMs, GTM & GA4 Basics', 'خريطة التتبع من أول لينك', 9, { attachedTool: 'منشئ روابط UTM وخريطة التتبع' }],
        ['025', 'Attribution & Tracking QA', 'قبل ما تطلق: الأرقام هتتحسب صح؟', 8, { hasAssignment: true, assignmentTitle: 'بناء Media Plan وCreative Brief وقائمة QA قبل الإطلاق', hasQuiz: true, attachedTool: 'قائمة فحص التتبع قبل الإطلاق (Pre-Launch QA)' }],
      ]),
    },
    {
      id: 4,
      code: '04',
      titleEn: 'Meta Ads Masterclass',
      titleAr: 'ميتا: من أول حساب لأول نتائج',
      durationMin: 240,
      lessonCount: 28,
      storyProgressionAr:
        'الجزء الأول: تأسيس الأصول والصلاحيات، وفهم الهيكل الإعلاني، وتجهيز القياس قبل الإنفاق. الجزء الثاني: إطلاق الحملات للحالات التدريبية، ثم اختبار الإعلانات وإعادة الاستهداف وتحليل الأداء.',
      deliverableAr:
        'حساب منظم، أصول وتتبع مُختبر، حملات تدريبية، وتقرير قرار تحسين.',
      part1SummaryAr:
        'تأسيس الأصول والصلاحيات، وفهم الهيكل الإعلاني، ثم تجهيز القياس قبل الإنفاق.',
      part1DeliverableAr:
        'الحساب والأصول والتتبع جاهزة ومختبرة قبل بناء الحملات العملية.',
      part2SummaryAr:
        'إطلاق الحملات للحالات التدريبية، ثم اختبار الإعلانات وإعادة الاستهداف وتحليل الأداء.',
      part2DeliverableAr:
        'حساب منظم، حملات تدريبية، تتبع مُختبر، وتقرير قرار تحسين.',
      isPublished: true,
      lessons: buildSeedLessons(4, [
        // Part 1 / 2 (120 min, 14 lessons)
        ['026', 'Meta Ecosystem & Business Portfolio', 'إمبراطوريتك الإعلانية تبدأ هنا', 8, { part: 1 }],
        ['027', 'Ad Account Setup', 'حسابك الإعلاني من الصفر', 8, { part: 1 }],
        ['028', 'Assets & Instagram Connection', 'صفحتك وإنستجرام في مكان واحد', 8, { part: 1 }],
        ['029', 'Permissions, Security & 2FA', 'مين له صلاحية على فلوس العميل؟', 8, { part: 1, reelExtractable: true }],
        ['030', 'Billing & Account Readiness', 'جهّز الدفع قبل ما تبدأ', 8, { part: 1 }],
        ['031', 'Campaign Objectives & Conversion Locations', 'فك شفرة أهداف ميتا', 9, { part: 1 }],
        ['032', 'Campaign, Ad Set & Ad Structure', '3 مستويات... كل مستوى ليه قرار', 9, { part: 1, reelExtractable: true }],
        ['033', 'Audience Strategy & Advantage+ Audience', 'مين اللي هيشوف الإعلان؟', 9, { part: 1 }],
        ['034', 'Placements & Advantage+ Placements', 'فين الإعلان هيظهر؟', 9, { part: 1 }],
        ['035', 'Campaign vs. Ad Set Budget & Bidding', 'ميزانية فوق ولا تحت؟', 9, { part: 1, reelExtractable: true }],
        ['036', 'Meta Pixel & Dataset Setup', 'ركّب عين الميديا باير', 9, { part: 1, attachedTool: 'دليل إعداد Meta Pixel & Dataset' }],
        ['037', 'Events Manager & Event Setup', 'خلي الأحداث تحكي الحقيقة', 9, { part: 1 }],
        ['038', 'Conversions API & Deduplication', 'الإشارة اللي ناقصة من السيرفر', 9, { part: 1 }],
        ['039', 'Catalog & Event Matching', 'منتجاتك تتحول لإعلانات', 8, { part: 1, hasAssignment: true, assignmentTitle: 'تجهيز واختبار الحساب والأصول والتتبع (Part 1)', hasQuiz: true }],
        // Part 2 / 2 (120 min, 14 lessons)
        ['040', 'Awareness Campaign Build', 'خلي الناس تعرف البراند', 8, { part: 2 }],
        ['041', 'Traffic Campaign Build', 'زيارات حقيقية ولا مجرد ضغطات؟', 8, { part: 2 }],
        ['042', 'Engagement Campaign Build', 'التفاعل مش كله مبيعات', 8, { part: 2 }],
        ['043', 'Messaging Campaign Build', 'افتح محادثة تتحول لفرصة بيع', 8, { part: 2 }],
        ['044', 'Instant Forms & Lead Generation', 'هات ليدز مش مجرد أرقام', 8, { part: 2 }],
        ['045', 'Website Sales Campaign Build', 'أول حملة هدفها الأوردر', 10, { part: 2, attachedTool: 'قالب هيكلة حملة مبيعات ميتا' }],
        ['046', 'Advantage+ Sales & Automation', 'جرّب الأتمتة من غير ما تفقد السيطرة', 8, { part: 2 }],
        ['047', 'Lead Routing, CRM & Lead Quality', 'من الفورم لفريق السيلز', 8, { part: 2 }],
        ['048', 'Custom Audiences & Retargeting', 'العميل اللي مشي لسه فرصة', 9, { part: 2 }],
        ['049', 'A/B Tests & Creative Experiments', 'اختبار منظم بدل التخمين', 9, { part: 2, attachedTool: 'مصفوفة اختبارات A/B على ميتا' }],
        ['050', 'Columns, Breakdowns & Reporting', 'اقرأ لوحة النتائج زي المحترفين', 9, { part: 2, attachedTool: 'إعداد أعمدة التقارير الاحترافية (Meta Columns)' }],
        ['051', 'Optimization & Decision Rules', 'الحملة بتخسر... تعمل إيه؟', 9, { part: 2, reelExtractable: true }],
        ['052', 'Budget Scaling & Learning', 'إزاي تكبّر من غير ما تهد الأداء؟', 8, { part: 2, reelExtractable: true }],
        ['053', 'Meta Account Audit & Case Review', 'استلم حساب عميل بعين خبيرة', 10, { part: 2, hasAssignment: true, assignmentTitle: 'إطلاق حملات تدريبية وتقديم تقرير قرار تحسين (Part 2)', hasQuiz: true, attachedTool: 'قائمة تدقيق حسابات ميتا (Meta Audit Checklist)' }],
      ]),
    },
    {
      id: 5,
      code: '05',
      titleEn: 'TikTok Ads Masterclass',
      titleAr: 'تيك توك: الإعلان اللي الناس بتحب تتفرج عليه',
      durationMin: 120,
      lessonCount: 14,
      storyProgressionAr:
        'براند الملابس يختبر فيديوهات قصيرة بطرق مختلفة، والأكاديمية تجرب الوصول لعملاء جدد.',
      deliverableAr: 'حملتان تدريبيتان للمبيعات والليدز، ومصفوفة اختبار فيديوهات.',
      isPublished: true,
      lessons: buildSeedLessons(5, [
        ['054', 'TikTok Audience & Content Behavior', 'ليه إعلان ميتا مش شرط ينجح هنا؟', 8, { reelExtractable: true }],
        ['055', 'Business Center & Ad Account Setup', 'ابنِ حسابك من البداية', 8],
        ['056', 'TikTok Pixel & Events API', 'اتبع العميل بعد ما يسيب الفيديو', 9],
        ['057', 'Campaign Objectives & Structure', 'هدفك إيه على تيك توك؟', 8],
        ['058', 'Targeting, Budget & Bidding', 'مين الجمهور وبكام؟', 9],
        ['059', 'Spark Ads & Authorization', 'حوّل فيديو عادي لإعلان', 8, { reelExtractable: true }],
        ['060', 'Smart+ Campaigns', 'لما المنصة تساعدك في القرار', 8],
        ['061', 'Native Creative & Hooks', 'الفيديو اللي يوقف السكرول', 9, { reelExtractable: true, attachedTool: 'قالب Hooks & Script لفيديوهات تيك توك' }],
        ['062', 'Website Sales Campaign Build', 'خلي الفيديو يقفل أوردر', 10],
        ['063', 'Lead Generation Campaign Build', 'من الفيديو لليد', 9],
        ['064', 'Creative Testing Framework', 'اختبر الفيديو مش حظك', 8, { attachedTool: 'مصفوفة اختبار فيديوهات تيك توك' }],
        ['065', 'TikTok Reporting & KPIs', 'افهم أرقام المشاهدة والتحويل', 8],
        ['066', 'Optimization & Funnel Diagnosis', 'ليه الناس بتتفرج ومش بتشتري؟', 9, { reelExtractable: true }],
        ['067', 'TikTok Scaling & Case Review', 'اختار الإعلان اللي يستاهل يكبر', 9, { hasAssignment: true, assignmentTitle: 'بناء حملتي مبيعات وليدز ومصفوفة اختبار فيديوهات', hasQuiz: true }],
      ]),
    },
    {
      id: 6,
      code: '06',
      titleEn: 'Google Ads Masterclass',
      titleAr: 'جوجل: اصطاد العميل وقت ما بيدور عليك',
      durationMin: 135,
      lessonCount: 16,
      storyProgressionAr:
        'شركة الأبواب السعودية تريد الوصول لعملاء يبحثون عن حلول فعلية؛ براند الملابس يختبر التجارة الإلكترونية على جوجل.',
      deliverableAr: 'حملة Search تدريبية، قائمة كلمات سلبية، وخطة قياس وتوسع عبر جوجل.',
      isPublished: true,
      lessons: buildSeedLessons(6, [
        ['068', 'Google Ads & Search Intent', 'لما العميل هو اللي بيدور عليك', 8, { reelExtractable: true }],
        ['069', 'Account Setup & Billing', 'حساب جوجل جاهز للشغل', 8],
        ['070', 'Keyword Research & Keyword Planner', 'الكنز اللي جوه كلمات البحث', 9, { attachedTool: 'شيت بحث وتصنيف الكلمات المفتاحية' }],
        ['071', 'Keyword Match Types', 'الكلمة مش دايماً زي ما كتبتها', 8, { reelExtractable: true }],
        ['072', 'Negative Keywords & Search Terms', 'ادفع للي يهمك بس', 8, { attachedTool: 'قائمة الكلمات السلبية الأساسية (Negative Keywords)' }],
        ['073', 'Search Campaign Structure', 'ابنِ حملة بحث من الصفر', 10],
        ['074', 'Responsive Search Ads & Assets', 'اكتب إعلان الناس تختاره', 8],
        ['075', 'Ad Rank & Quality Score', 'ليه إعلانك فوق أو تحت؟', 8],
        ['076', 'Conversion Tracking & GA4', 'خلّي جوجل يعرف مين اتحوّل', 10],
        ['077', 'Smart Bidding & Budget Strategy', 'سيب المزايدة للآلة... إمتى؟', 8],
        ['078', 'Display Campaigns & Remarketing', 'إعلانك خارج صفحة البحث', 8],
        ['079', 'YouTube & Video Campaigns', 'يوتيوب مش مشاهدات وبس', 8],
        ['080', 'Merchant Center & Shopping', 'منتجاتك تظهر وقت الشراء', 9],
        ['081', 'Performance Max Fundamentals', 'حملة واحدة... قنوات كتير', 9],
        ['082', 'Search Terms & Optimization', 'اقرأ التقرير وامنع الهدر', 8],
        ['083', 'Google Ads Case Review', 'من كلمات البحث لعميل حقيقي', 8, { hasAssignment: true, assignmentTitle: 'بناء حملة Search وقائمة كلمات سلبية وخطة قياس', hasQuiz: true }],
      ]),
    },
    {
      id: 7,
      code: '07',
      titleEn: 'Snapchat Ads Masterclass',
      titleAr: 'سناب شات: نافذة على جمهور جديد',
      durationMin: 75,
      lessonCount: 9,
      storyProgressionAr:
        'شركة الأبواب تختبر سناب في السوق السعودي؛ الاختيار مبني على الجمهور وطبيعة المنتج، لا على افتراض أن المنصة مناسبة للجميع.',
      deliverableAr: 'حملة سناب تدريبية، Creative مناسب للموبايل، وتقرير قرار الاختبار.',
      isPublished: true,
      lessons: buildSeedLessons(7, [
        ['084', 'Snapchat Audience & Market Fit', 'هل جمهورك أصلاً على سناب؟', 8, { reelExtractable: true }],
        ['085', 'Business Manager & Ad Account Setup', 'ابدأ بحساب جاهز', 8],
        ['086', 'Snap Pixel & Conversions API', 'ركّب التتبع قبل الإنفاق', 9],
        ['087', 'Objectives & Campaign Structure', 'اختار الهدف اللي يخدم البيزنس', 8],
        ['088', 'Audience, Placements & Budget', 'استهدف من غير ما تضيّق زيادة', 8],
        ['089', 'Ad Formats & Creative Strategy', 'إعلان عمودي يوقف الإبهام', 9, { reelExtractable: true }],
        ['090', 'Snapchat Campaign Build', 'أول حملة سناب خطوة بخطوة', 10],
        ['091', 'Reporting & Performance Metrics', 'اقرأ النتيجة مش المشاهدات', 8],
        ['092', 'Optimization & GCC Case Review', 'نكمّل الاختبار ولا نوقف؟', 7, { hasAssignment: true, assignmentTitle: 'إطلاق حملة سناب تدريبية وتقرير قرار الاختبار', hasQuiz: true, attachedTool: 'قالب قرار اختبار السوق السعودي (GCC Test Card)' }],
      ]),
    },
    {
      id: 8,
      code: '08',
      titleEn: 'Optimization & Scaling',
      titleAr: 'غرفة عمليات الميديا باير',
      durationMin: 60,
      lessonCount: 7,
      storyProgressionAr:
        'تتراجع نتائج البراند، ويطلب أصحاب البيزنس تفسيراً واضحاً وخطة بديلة بدل زيادة الإنفاق عشوائياً.',
      deliverableAr: 'تقرير تشخيص متعدد المنصات مع قرار وإجراء وموعد مراجعة.',
      isPublished: true,
      lessons: buildSeedLessons(8, [
        ['093', 'Funnel Diagnosis & Root Causes', 'الحملة بتنزف... فين المشكلة؟', 9, { reelExtractable: true, attachedTool: 'شجرة تشخيص القمع الإعلاني (Funnel Diagnosis)' }],
        ['094', 'Decision Rules & Data Sufficiency', 'توقف الإعلان ولا تصبر عليه؟', 9, { reelExtractable: true, attachedTool: 'قواعد اتخاذ القرار (Decision Rules Matrix)' }],
        ['095', 'Creative Fatigue & Refresh Strategy', 'إعلانك اتشاف كتير... وبعدين؟', 8],
        ['096', 'Vertical & Horizontal Scaling', 'كبّر الميزانية من غير اندفاع', 9, { reelExtractable: true }],
        ['097', 'Cross-channel Budget Allocation', 'مين يستاهل الجنيه الجاي؟', 8],
        ['098', 'Account Audit & Measurement Gaps', 'استلم حساب مش حسابك', 8],
        ['099', 'Performance Reporting & Action Plan', 'قول للعميل الحقيقة بالأرقام', 9, { hasAssignment: true, assignmentTitle: 'إعداد تقرير تشخيص متعدد المنصات وخطة إجراء ومراجعة', hasQuiz: true, attachedTool: 'قالب تقرير الأداء التنفيذي للعميل' }],
      ]),
    },
    {
      id: 9,
      code: '09',
      titleEn: 'AI for Media Buyers',
      titleAr: 'الميديا باير ومعاه مساعد ذكي',
      durationMin: 30,
      lessonCount: 4,
      storyProgressionAr:
        'البطل يستعين بالذكاء الاصطناعي لتسريع التحليل والإبداع، لكن القرار النهائي يظل مسؤوليته.',
      deliverableAr: 'حزمة Prompts قابلة لإعادة الاستخدام مع خطوات مراجعة ومقارنة بالمصادر.',
      isPublished: true,
      lessons: buildSeedLessons(9, [
        ['100', 'AI-powered Brief & Market Research', 'مساعدك الذكي يفهم البيزنس', 7, { attachedTool: 'مكتبة Prompts بحث السوق والـ Brief' }],
        ['101', 'AI Media Planning & Creative Ideation', 'حوّل الفكرة لخطة وإعلانات', 8, { reelExtractable: true, attachedTool: 'Prompts توليد الزوايا والسكريبتات' }],
        ['102', 'AI-assisted Campaign Analysis', 'خلّي الأرقام تحكي قصة', 8, { attachedTool: 'Prompt تحليل تقارير الحملات' }],
        ['103', 'Media Buyer Assistant & Human QA', 'ابنِ مساعدك... وراجع شغله', 7, { hasAssignment: true, assignmentTitle: 'تجهيز حزمة Prompts مع خطوات مراجعة ومقارنة بالمصادر', hasQuiz: true }],
      ]),
    },
    {
      id: 10,
      code: '10',
      titleEn: 'Graduation & Career',
      titleAr: 'من طالب لميديا باير',
      durationMin: 30,
      lessonCount: 4,
      storyProgressionAr:
        'تصل للبطل دعوة من عميل جديد؛ عليه إثبات أنه يستطيع إدارة الحساب لا مجرد تشغيل إعلان.',
      deliverableAr: 'Portfolio ودراسة حالة نهائية وخطة عمل للعميل، مع تقييم مستقل.',
      isPublished: true,
      lessons: buildSeedLessons(10, [
        ['104', 'Portfolio & Case Study Building', 'أثبت شغلك قبل أول وظيفة', 7, { attachedTool: 'قالب Portfolio ودراسة الحالة الاحترافية' }],
        ['105', 'Pricing & Scope of Work', 'تسعّر شغلك من غير ما تظلم نفسك', 7, { reelExtractable: true, attachedTool: 'نموذج التسعير ونطاق العمل (SOW)' }],
        ['106', 'Client Onboarding & Communication', 'أول ميتنج... خليك صاحب قرار', 8, { attachedTool: 'دليل أول اجتماع واستلام العميل' }],
        ['107', 'Capstone Challenge & Evaluation', 'تحدي التخرج: أنت الميديا باير', 8, { hasAssignment: true, assignmentTitle: 'مشروع التخرج: Portfolio ودراسة حالة وخطة عمل كاملة', hasQuiz: true }],
      ]),
    },
  ],
  productionRoadmap: [
    {
      id: 'ms-01',
      dateRange: '06–08 DEC',
      taskAr: 'اعتماد الهيكل والقصة والشخصيات وتجهيز عناوين الدروس والقوالب.',
      moduleIds: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
      targetLessons: 0,
      status: 'done',
    },
    {
      id: 'ms-02',
      dateRange: '09–12 DEC',
      taskAr: 'تصوير الأجزاء 1–3: أساسيات التسويق، عقلية الميديا باير، الخطة والتتبع.',
      moduleIds: [1, 2, 3],
      targetLessons: 25,
      status: 'in_progress',
    },
    {
      id: 'ms-03',
      dateRange: '13–16 DEC',
      taskAr: 'تصوير Meta Ads: 28 درساً.',
      moduleIds: [4],
      targetLessons: 28,
      status: 'pending',
    },
    {
      id: 'ms-04',
      dateRange: '17–19 DEC',
      taskAr: 'تصوير TikTok Ads: 14 درساً.',
      moduleIds: [5],
      targetLessons: 14,
      status: 'pending',
    },
    {
      id: 'ms-05',
      dateRange: '20–22 DEC',
      taskAr: 'تصوير Google Ads: 16 درساً.',
      moduleIds: [6],
      targetLessons: 16,
      status: 'pending',
    },
    {
      id: 'ms-06',
      dateRange: '23–24 DEC',
      taskAr: 'تصوير Snapchat Ads: 9 دروس.',
      moduleIds: [7],
      targetLessons: 9,
      status: 'pending',
    },
    {
      id: 'ms-07',
      dateRange: '25–26 DEC',
      taskAr: 'تصوير التحليل والتوسع والـ AI والتخرج: 15 درساً.',
      moduleIds: [8, 9, 10],
      targetLessons: 15,
      status: 'pending',
    },
    {
      id: 'ms-08',
      dateRange: '27–29 DEC',
      taskAr: 'إقفال المونتاج والاختبارات والرفع ومراجعة الملفات.',
      moduleIds: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
      targetLessons: 107,
      status: 'pending',
    },
    {
      id: 'ms-09',
      dateRange: '30 DEC',
      taskAr: 'مراجعة تجربة الطالب والإطلاق المستهدف.',
      moduleIds: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
      targetLessons: 107,
      status: 'pending',
    },
    {
      id: 'ms-10',
      dateRange: '31 DEC',
      taskAr: 'احتياطي لأي تأخير أو إصلاحات نهائية.',
      moduleIds: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
      targetLessons: 107,
      status: 'pending',
    },
  ],
  readinessChecklist: [
    {
      id: 'ready-script',
      labelAr: 'اعتماد السكريبت والقصة وهيكل الحلقات (8 دقائق)',
      detailAr: 'تأكيد الـ Hook وتطور القصة والملخص في جميع الدروس الـ 107.',
      completed: true,
    },
    {
      id: 'ready-accounts',
      labelAr: 'تجهيز الحسابات التجريبية والتتبع (Pixels / CAPI / GA4)',
      detailAr: 'اختبار حسابات Meta وTikTok وGoogle وSnapchat قبل التسجيل العملي.',
      completed: false,
    },
    {
      id: 'ready-masking',
      labelAr: 'إخفاء بيانات العملاء الحساسة (Case Data Masking)',
      detailAr: 'مراجعة جميع لقطات الشاشة وتقارير الحالات التدريبية الثلاث لحماية الخصوصية.',
      completed: false,
    },
    {
      id: 'ready-qa',
      labelAr: 'مراجعة جودة الصوت والفيديو والاختبارات والملفات المرفقة (QA)',
      detailAr: 'التأكد من وضوح الصوت، تطابق القوالب، وصلاحية الاختبارات المستقلة قبل الإطلاق.',
      completed: false,
    },
  ],
};

/* ── Pure Helpers & Computations ──────────────────────────────────────────── */

export function cloneDefaultDiploma(): SmartMarketerDiplomaData {
  return JSON.parse(
    JSON.stringify(DEFAULT_SMART_MARKETER_DIPLOMA)
  ) as SmartMarketerDiplomaData;
}

const VALID_LESSON_STATUSES = new Set<LessonStatus>([
  'planned',
  'scripted',
  'recorded',
  'editing',
  'ready',
  'published',
]);

const VALID_MILESTONE_STATUSES = new Set<MilestoneStatus>([
  'pending',
  'in_progress',
  'done',
]);

function clampStr(v: unknown, max: number, fallback = ''): string {
  if (typeof v !== 'string') return fallback;
  return v.trim().slice(0, max);
}

function clampNum(v: unknown, min: number, max: number, fallback: number): number {
  const n = Number(v);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

export function sanitizeLessonVideoUrl(raw: unknown): string {
  const str = clampStr(raw, 500, '');
  if (!str) return '';
  if (str.startsWith('/uploads/') && !str.includes('..')) return str;
  try {
    const parsed = new URL(str);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    return '';
  }
  return '';
}

export function recomputeModuleTotals(mod: Module): Module {
  const lessons = mod.lessons ?? [];
  const durationMin = lessons.reduce((sum, l) => sum + Math.max(0, Number(l.durationMin) || 0), 0);
  return {
    ...mod,
    lessonCount: lessons.length,
    durationMin,
  };
}

export function sanitizeDiplomaData(raw: unknown): SmartMarketerDiplomaData {
  const fallback = cloneDefaultDiploma();
  if (!raw || typeof raw !== 'object') return fallback;
  const obj = raw as Partial<SmartMarketerDiplomaData>;

  const rawModules = Array.isArray(obj.modules) && obj.modules.length > 0
    ? obj.modules
    : fallback.modules;

  const modules: Module[] = rawModules
    .filter((m): m is Module => Boolean(m && typeof m === 'object'))
    .map((m, idx) => {
      const modId = Math.round(clampNum(m.id, 1, 999, idx + 1));
      const code = clampStr(m.code, 6, String(modId).padStart(2, '0'));
      const rawLessons = Array.isArray(m.lessons) ? m.lessons : [];
      const lessons: Lesson[] = rawLessons
        .filter((l): l is Lesson => Boolean(l && typeof l === 'object'))
        .map((l, lIdx) => {
          const status = VALID_LESSON_STATUSES.has(l.status) ? l.status : 'planned';
          return {
            id: clampStr(l.id, 12, String(lIdx + 1).padStart(3, '0')),
            moduleId: modId,
            ...(l.part === 1 || l.part === 2 ? { part: l.part } : {}),
            titleEn: clampStr(l.titleEn, 180, 'Untitled Lesson'),
            titleAr: clampStr(l.titleAr, 180, 'درس بدون عنوان'),
            durationMin: Math.round(clampNum(l.durationMin, 1, 180, 8)),
            videoUrl: sanitizeLessonVideoUrl(l.videoUrl),
            isFreePreview: Boolean(l.isFreePreview),
            isPublished: l.isPublished !== false,
            status,
            hasAssignment: Boolean(l.hasAssignment),
            assignmentTitle: clampStr(l.assignmentTitle, 240, ''),
            hasQuiz: Boolean(l.hasQuiz),
            attachedTool: clampStr(l.attachedTool, 200, ''),
            reelExtractable: Boolean(l.reelExtractable),
          };
        });

      const computedDuration = lessons.reduce((sum, l) => sum + l.durationMin, 0);
      return {
        id: modId,
        code,
        titleEn: clampStr(m.titleEn, 160, `Module ${code}`),
        titleAr: clampStr(m.titleAr, 160, `الوحدة ${code}`),
        durationMin: lessons.length > 0 ? computedDuration : Math.round(clampNum(m.durationMin, 0, 5000, 0)),
        lessonCount: lessons.length,
        storyProgressionAr: clampStr(m.storyProgressionAr, 600, ''),
        deliverableAr: clampStr(m.deliverableAr, 400, ''),
        ...(m.part1SummaryAr ? { part1SummaryAr: clampStr(m.part1SummaryAr, 400, '') } : {}),
        ...(m.part1DeliverableAr ? { part1DeliverableAr: clampStr(m.part1DeliverableAr, 400, '') } : {}),
        ...(m.part2SummaryAr ? { part2SummaryAr: clampStr(m.part2SummaryAr, 400, '') } : {}),
        ...(m.part2DeliverableAr ? { part2DeliverableAr: clampStr(m.part2DeliverableAr, 400, '') } : {}),
        ...(m.productionNoteAr ? { productionNoteAr: clampStr(m.productionNoteAr, 500, '') } : {}),
        isPublished: m.isPublished !== false,
        lessons,
      };
    });

  const businessCases: BusinessCase[] =
    Array.isArray(obj.businessCases) && obj.businessCases.length > 0
      ? obj.businessCases.slice(0, 8).map((c, idx) => ({
          id: clampStr(c.id, 60, `case-${idx + 1}`),
          code: clampStr(c.code, 6, String(idx + 1).padStart(2, '0')),
          label: clampStr(c.label, 80, 'BUSINESS CASE'),
          titleAr: clampStr(c.titleAr, 160, 'حالة تطبيقية'),
          descriptionAr: clampStr(c.descriptionAr, 500, ''),
        }))
      : fallback.businessCases;

  const qeshSteps: QeshStep[] =
    Array.isArray(obj.qeshSteps) && obj.qeshSteps.length === 4
      ? obj.qeshSteps.map((s, idx) => ({
          letter: (['Q', 'E', 'S', 'H'] as const)[idx],
          titleEn: clampStr(s.titleEn, 60, fallback.qeshSteps[idx].titleEn),
          titleAr: clampStr(s.titleAr, 120, fallback.qeshSteps[idx].titleAr),
        }))
      : fallback.qeshSteps;

  const graduationCriteria: GraduationCriterion[] =
    Array.isArray(obj.graduationCriteria) && obj.graduationCriteria.length > 0
      ? obj.graduationCriteria.slice(0, 8).map((g, idx) => ({
          id: clampStr(g.id, 60, `crit-${idx + 1}`),
          labelAr: clampStr(g.labelAr, 160, 'معيار تقييم'),
          weightPercent: Math.round(clampNum(g.weightPercent, 0, 100, 25)),
        }))
      : fallback.graduationCriteria;

  const productionRoadmap: ProductionMilestone[] =
    Array.isArray(obj.productionRoadmap) && obj.productionRoadmap.length > 0
      ? obj.productionRoadmap.slice(0, 30).map((ms, idx) => ({
          id: clampStr(ms.id, 60, `ms-${idx + 1}`),
          dateRange: clampStr(ms.dateRange, 40, 'DEC 2026'),
          taskAr: clampStr(ms.taskAr, 300, ''),
          moduleIds: Array.isArray(ms.moduleIds)
            ? ms.moduleIds.map((n) => Math.round(Number(n))).filter((n) => Number.isFinite(n) && n > 0)
            : [],
          targetLessons: Math.round(clampNum(ms.targetLessons, 0, 500, 0)),
          status: VALID_MILESTONE_STATUSES.has(ms.status) ? ms.status : 'pending',
        }))
      : fallback.productionRoadmap;

  const readinessChecklist: ReadinessCheckItem[] =
    Array.isArray(obj.readinessChecklist) && obj.readinessChecklist.length > 0
      ? obj.readinessChecklist.slice(0, 20).map((r, idx) => ({
          id: clampStr(r.id, 60, `ready-${idx + 1}`),
          labelAr: clampStr(r.labelAr, 200, ''),
          detailAr: clampStr(r.detailAr, 320, ''),
          completed: Boolean(r.completed),
        }))
      : fallback.readinessChecklist;

  const totalLessons = modules.reduce((s, m) => s + m.lessons.length, 0);
  const totalMinutes = modules.reduce((s, m) => s + m.durationMin, 0);
  const platformsMinutes = modules
    .filter((m) => (PLATFORM_MODULE_IDS as readonly number[]).includes(m.id))
    .reduce((s, m) => s + m.durationMin, 0);

  const rawOv = obj.overview ?? fallback.overview;
  const overview: CourseOverview = {
    titleAr: clampStr(rawOv.titleAr, 140, fallback.overview.titleAr),
    titleEn: clampStr(rawOv.titleEn, 140, fallback.overview.titleEn),
    taglineAr: clampStr(rawOv.taglineAr, 360, fallback.overview.taglineAr),
    totalHours: Math.round((totalMinutes / 60) * 10) / 10,
    platformsHours: Math.round((platformsMinutes / 60) * 10) / 10,
    totalLessons,
    totalModules: modules.length,
    targetMix: {
      practicalPct: Math.round(
        clampNum(rawOv.targetMix?.practicalPct, 0, 100, fallback.overview.targetMix.practicalPct)
      ),
      fundamentalsPct: Math.round(
        clampNum(rawOv.targetMix?.fundamentalsPct, 0, 100, fallback.overview.targetMix.fundamentalsPct)
      ),
      casesAndEvalPct: Math.round(
        clampNum(rawOv.targetMix?.casesAndEvalPct, 0, 100, fallback.overview.targetMix.casesAndEvalPct)
      ),
      summaryAr: clampStr(
        rawOv.targetMix?.summaryAr,
        240,
        fallback.overview.targetMix.summaryAr
      ),
    },
    lessonDurationRule: clampStr(
      rawOv.lessonDurationRule,
      360,
      fallback.overview.lessonDurationRule
    ),
    episodeFormat: clampStr(
      rawOv.episodeFormat,
      360,
      fallback.overview.episodeFormat
    ),
  };

  return {
    version: clampStr(obj.version, 24, 'V1.0'),
    overview,
    heroStoryAr: clampStr(obj.heroStoryAr, 500, fallback.heroStoryAr),
    businessCases,
    qeshSteps,
    graduationCriteria,
    modules,
    productionRoadmap,
    readinessChecklist,
  };
}

export interface DiplomaComputedStats {
  totalModules: number;
  publishedModules: number;
  totalLessons: number;
  publishedLessons: number;
  totalDurationMin: number;
  totalHours: number;
  platformsDurationMin: number;
  platformsHours: number;
  recordedOrFurtherCount: number;
  remainingToRecordCount: number;
  productionProgressPct: number;
  readyToolsCount: number;
  assignmentsCount: number;
  quizzesCount: number;
  freePreviewCount: number;
  reelExtractableCount: number;
  graduationWeightsSum: number;
  graduationWeightsValid: boolean;
  milestonesDoneCount: number;
  milestonesTotalCount: number;
  readinessDoneCount: number;
  readinessTotalCount: number;
}

export function computeDiplomaStats(
  data: SmartMarketerDiplomaData
): DiplomaComputedStats {
  const allLessons = data.modules.flatMap((m) => m.lessons);
  const publishedModules = data.modules.filter((m) => m.isPublished);
  const publishedLessons = data.modules
    .filter((m) => m.isPublished)
    .flatMap((m) => m.lessons.filter((l) => l.isPublished));

  const totalDurationMin = allLessons.reduce((s, l) => s + l.durationMin, 0);
  const platformsDurationMin = data.modules
    .filter((m) => (PLATFORM_MODULE_IDS as readonly number[]).includes(m.id))
    .reduce((s, m) => s + m.lessons.reduce((ls, l) => ls + l.durationMin, 0), 0);

  const recordedStatuses = new Set<LessonStatus>([
    'recorded',
    'editing',
    'ready',
    'published',
  ]);
  const recordedOrFurtherCount = allLessons.filter((l) =>
    recordedStatuses.has(l.status)
  ).length;
  const remainingToRecordCount = Math.max(
    0,
    allLessons.length - recordedOrFurtherCount
  );
  const productionProgressPct =
    allLessons.length > 0
      ? Math.round((recordedOrFurtherCount / allLessons.length) * 100)
      : 0;

  const graduationWeightsSum = data.graduationCriteria.reduce(
    (s, c) => s + (Number(c.weightPercent) || 0),
    0
  );

  return {
    totalModules: data.modules.length,
    publishedModules: publishedModules.length,
    totalLessons: allLessons.length,
    publishedLessons: publishedLessons.length,
    totalDurationMin,
    totalHours: Math.round((totalDurationMin / 60) * 10) / 10,
    platformsDurationMin,
    platformsHours: Math.round((platformsDurationMin / 60) * 10) / 10,
    recordedOrFurtherCount,
    remainingToRecordCount,
    productionProgressPct,
    readyToolsCount: allLessons.filter((l) => Boolean(l.attachedTool.trim())).length,
    assignmentsCount: allLessons.filter((l) => l.hasAssignment).length,
    quizzesCount: allLessons.filter((l) => l.hasQuiz).length,
    freePreviewCount: allLessons.filter((l) => l.isFreePreview).length,
    reelExtractableCount: allLessons.filter((l) => l.reelExtractable).length,
    graduationWeightsSum,
    graduationWeightsValid: graduationWeightsSum === 100,
    milestonesDoneCount: data.productionRoadmap.filter((m) => m.status === 'done')
      .length,
    milestonesTotalCount: data.productionRoadmap.length,
    readinessDoneCount: data.readinessChecklist.filter((r) => r.completed).length,
    readinessTotalCount: data.readinessChecklist.length,
  };
}

export interface DiplomaFilterOptions {
  search?: string;
  moduleId?: number | 'all';
  platformsOnly?: boolean;
  publishedOnly?: boolean;
  status?: LessonStatus | 'all';
  part?: 1 | 2 | 'all';
  freePreviewOnly?: boolean;
}

export function normalizeDiplomaSearch(text: string): string {
  return text
    .trim()
    .toLowerCase()
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/[\u064B-\u0652]/g, '');
}

export function filterDiplomaModulesAndLessons(
  modules: Module[],
  opts: DiplomaFilterOptions
): Module[] {
  const q = normalizeDiplomaSearch(opts.search ?? '');
  return modules
    .filter((mod) => {
      if (opts.publishedOnly && !mod.isPublished) return false;
      if (opts.moduleId && opts.moduleId !== 'all' && mod.id !== opts.moduleId) {
        return false;
      }
      if (
        opts.platformsOnly &&
        !(PLATFORM_MODULE_IDS as readonly number[]).includes(mod.id)
      ) {
        return false;
      }
      return true;
    })
    .map((mod) => {
      const moduleMatchesSearch =
        !q ||
        normalizeDiplomaSearch(
          `${mod.code} ${mod.titleAr} ${mod.titleEn} ${mod.storyProgressionAr} ${mod.deliverableAr}`
        ).includes(q);

      const filteredLessons = mod.lessons.filter((lesson) => {
        if (opts.publishedOnly && !lesson.isPublished) return false;
        if (opts.status && opts.status !== 'all' && lesson.status !== opts.status) {
          return false;
        }
        if (opts.part && opts.part !== 'all' && lesson.part !== opts.part) {
          return false;
        }
        if (opts.freePreviewOnly && !lesson.isFreePreview) return false;

        if (!q) return true;
        const lessonMatches = normalizeDiplomaSearch(
          `${lesson.id} #${lesson.id} ${lesson.titleAr} ${lesson.titleEn} ${lesson.attachedTool} ${lesson.assignmentTitle}`
        ).includes(q);
        return lessonMatches || moduleMatchesSearch;
      });

      return {
        ...mod,
        lessons: filteredLessons,
      };
    })
    .filter((mod) => {
      // When actively searching or filtering lessons, hide modules with 0 matching lessons
      if (
        q ||
        (opts.status && opts.status !== 'all') ||
        (opts.part && opts.part !== 'all') ||
        opts.freePreviewOnly
      ) {
        return mod.lessons.length > 0;
      }
      return true;
    });
}

export function reorderArrayItem<T>(
  list: T[],
  fromIndex: number,
  toIndex: number
): T[] {
  if (
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= list.length ||
    toIndex >= list.length ||
    fromIndex === toIndex
  ) {
    return list;
  }
  const next = [...list];
  const [moved] = next.splice(fromIndex, 1);
  next.splice(toIndex, 0, moved);
  return next;
}

export function generateNextLessonId(modules: Module[]): string {
  const maxNum = modules
    .flatMap((m) => m.lessons)
    .reduce((max, l) => {
      const n = Number.parseInt(l.id, 10);
      return Number.isFinite(n) && n > max ? n : max;
    }, 0);
  return String(maxNum + 1).padStart(3, '0');
}

function csvSafeCell(value: unknown): string {
  let str = String(value ?? '');
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  return `"${str.replace(/"/g, '""')}"`;
}

export function buildDiplomaCsv(data: SmartMarketerDiplomaData): string {
  const headers = [
    'Module Code',
    'Module EN',
    'Module AR',
    'Part',
    'Lesson ID',
    'Lesson EN',
    'Lesson AR',
    'Duration (min)',
    'Status',
    'Published',
    'Free Preview',
    'Has Assignment',
    'Assignment Title',
    'Has Quiz',
    'Attached Tool',
    'Reel Extractable',
    'Video URL',
  ];

  const rows: unknown[][] = [headers];
  for (const mod of data.modules) {
    for (const l of mod.lessons) {
      rows.push([
        mod.code,
        mod.titleEn,
        mod.titleAr,
        l.part ? `Part ${l.part}` : '',
        l.id,
        l.titleEn,
        l.titleAr,
        l.durationMin,
        l.status,
        l.isPublished ? 'Yes' : 'No',
        l.isFreePreview ? 'Yes' : 'No',
        l.hasAssignment ? 'Yes' : 'No',
        l.assignmentTitle,
        l.hasQuiz ? 'Yes' : 'No',
        l.attachedTool,
        l.reelExtractable ? 'Yes' : 'No',
        l.videoUrl,
      ]);
    }
  }

  return `\uFEFF${rows.map((r) => r.map(csvSafeCell).join(',')).join('\n')}`;
}

export function buildDiplomaJson(data: SmartMarketerDiplomaData): string {
  return JSON.stringify(data, null, 2);
}
