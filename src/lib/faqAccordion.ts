import { FAQ_ITEMS, normalizeSearchText, type FaqItem } from './data';

export type FaqTopicId =
  | 'all'
  | 'enrollment'
  | 'curriculum'
  | 'certificate'
  | 'mentorship';

export interface FaqTopicMeta {
  id: FaqTopicId;
  labelAr: string;
}

export const FAQ_TOPICS: FaqTopicMeta[] = [
  { id: 'all', labelAr: 'كل الأسئلة' },
  { id: 'curriculum', labelAr: 'المنهج والأدوات' },
  { id: 'enrollment', labelAr: 'الاشتراك والدفع' },
  { id: 'certificate', labelAr: 'التكليفات والشهادة' },
  { id: 'mentorship', labelAr: 'البث والتوجيه' },
];

export interface DynamicFaqEntry {
  id: string;
  question: string;
  answer: string;
  topic: Exclude<FaqTopicId, 'all'>;
  topicLabelAr: string;
  searchKeywords?: string[];
}

export interface FaqQuickKeyword {
  id: 'billing' | 'curriculum' | 'certificate';
  labelAr: string;
  query: string;
}

export const FAQ_QUICK_KEYWORDS: FaqQuickKeyword[] = [
  { id: 'billing', labelAr: 'الدفع والرسوم (Billing)', query: 'billing' },
  { id: 'curriculum', labelAr: 'المنهج والأدوات (Curriculum)', query: 'curriculum' },
  { id: 'certificate', labelAr: 'الشهادة والتحقق (Certificate)', query: 'certificate' },
];

const TOPIC_LABEL_MAP: Record<Exclude<FaqTopicId, 'all'>, string> = {
  curriculum: 'المنهج والأدوات',
  enrollment: 'الاشتراك والدفع',
  certificate: 'التكليفات والشهادة',
  mentorship: 'البث والتوجيه',
};

const TOPIC_SEARCH_KEYWORDS: Record<Exclude<FaqTopicId, 'all'>, string[]> = {
  curriculum: [
    'curriculum',
    'syllabus',
    'modules',
    'lessons',
    'course',
    'tools',
    'templates',
    'beginner',
    'hours',
    'roas',
    'cac',
    'kpi',
    'منهج',
    'محتوى',
    'دروس',
    'ادوات',
    'قوالب',
    'مبتدئين',
  ],
  enrollment: [
    'billing',
    'payment',
    'payments',
    'price',
    'pricing',
    'cost',
    'fees',
    'installment',
    'installments',
    'invoice',
    'refund',
    'subscription',
    'access',
    'instapay',
    'vodafone',
    'fawry',
    'tabby',
    'mada',
    'دفع',
    'سعر',
    'اسعار',
    'رسوم',
    'تقسيط',
    'فاتوره',
    'اشتراك',
  ],
  certificate: [
    'certificate',
    'certification',
    'credential',
    'credentials',
    'qr',
    'verify',
    'verification',
    'assignment',
    'assignments',
    'rubric',
    'capstone',
    'pdf',
    'شهاده',
    'شهادات',
    'كود',
    'تحقق',
    'تكليف',
    'تكليفات',
    'مهام',
  ],
  mentorship: [
    'mentorship',
    'mentor',
    'coaching',
    'live',
    'session',
    'sessions',
    'youtube',
    'pmo',
    'consultation',
    'بث',
    'لايف',
    'مباشر',
    'توجيه',
    'استشارات',
  ],
};

function deriveEntrySearchKeywords(
  question: string,
  _answer: string,
  topic: Exclude<FaqTopicId, 'all'>
): string[] {
  const qNorm = normalizeSearchText(question);
  const base = new Set<string>(TOPIC_SEARCH_KEYWORDS[topic] ?? []);

  if (/دفع|سعر|اسعار|رسوم|تقسيط|instapay|vodafone|fawry|tabby|mada|فاتوره|دولار|جنيه|ريال/.test(qNorm)) {
    ['billing', 'payment', 'payments', 'invoice', 'pricing', 'installment', 'currency'].forEach((k) =>
      base.add(k)
    );
  }
  if (/شهاده|شهادات|قفل|مقفله|qsh|تحقق|كود|مقيمه|rubric/.test(qNorm)) {
    ['certificate', 'credential', 'qr', 'verification', 'unlock', 'pdf'].forEach((k) =>
      base.add(k)
    );
  }
  if (/منهج|ادوات|قوالب|دروس|ساعه|مبتدئين|تحديثات|meta|tiktok|google/.test(qNorm)) {
    ['curriculum', 'syllabus', 'modules', 'lessons', 'schedule', 'weekly'].forEach((k) =>
      base.add(k)
    );
  }

  return Array.from(base);
}

/**
 * Additional high-intent student course inquiries merged cleanly alongside CMS FAQs
 * (deduplicated by normalized question text).
 */
export const EXTRA_STUDENT_COURSE_FAQS: Array<{
  question: string;
  answer: string;
  topic: Exclude<FaqTopicId, 'all'>;
}> = [
  {
    question: 'ما مدة الوصول للدروس المسجلة وهل تشمل تحديثات المنصات الإعلانية؟',
    answer:
      'تحصل على وصول مفتوح ومستمر لجميع الدروس المسجلة والشيتات التطبيقية داخل بروفايل المتدرب، مع إضافة التحديثات الدورية الخاصة بخوارزميات Meta وTikTok وGoogle Ads وقياس الـ Attribution بدون أي رسوم إضافية على الدفعة المسجل بها.',
    topic: 'enrollment',
  },
  {
    question: 'كيف يتم فتح الشهادة المعتمدة والتحقق من كودها الرسمي داخل بروفايل الطالب؟',
    answer:
      'داخل صفحة بروفايل المتدرب (/student) تبقى شهادة كل كورس مقفلة تلقائياً حتى إتمام 100% من الدروس وتسليم واعتماد التكليفات التطبيقية الخاصة به. فور الإكمال تُفتح شهادتك باسمك وكود تحقق فريد بصيغة QSH-... يمكنك تحميلها أو التحقق منها مباشرة في أي وقت.',
    topic: 'certificate',
  },
  {
    question: 'كم ساعة أسبوعياً أحتاج للالتزام بدبلومة المسوق الذكي وإنهاء التكليفات؟',
    answer:
      'تم تصميم الدروس بنظام وحدات مركّزة وعملية لتناسب العاملين بدوام كامل والطلاب؛ يكفي تخصيص 4 إلى 6 ساعات أسبوعياً لمشاهدة التطبيقات وتنفيذ مهمة الأسبوع العملية وحضور جلسة الأسئلة والمراجعة المباشرة.',
    topic: 'curriculum',
  },
  {
    question: 'كيف أحضر البث المباشر مع م. أحمد القيشاوي وماذا لو فاتتني جلسة لايف؟',
    answer:
      'تظهر تنبيهات البث المباشر تلقائياً أعلى بروفايل الطالب سواء للجلسات التفاعلية داخل المنصة أو البث المباشر على YouTube والسوشيال ميديا. وفي حال تعذّر حضورك المباشر، يُرفع تسجيل الجلسة مع ملخص الأسئلة داخل مسارك خلال 24 ساعة.',
    topic: 'mentorship',
  },
  {
    question: 'كيف يمكن لأصحاب العمل التحقق من صحة شهادة Special Course وإضافتها على LinkedIn؟',
    answer:
      'تصدر كل شهادة تخرج برقم تسلسلي فريد بصيغة QSH-... ورمز تحقق فوري QR Code مطبوع على ملف PDF عالي الدقة باللغتين العربية والإنجليزية، ويمكن لأي شركة التحقق منها عبر نافذة التحقق الرسمية بالموقع وإضافتها مباشرة إلى LinkedIn.',
    topic: 'certificate',
  },
  {
    question: 'ماذا يحدث إذا لم أحصل على درجة الاجتياز في مشروع التخرج من المحاولة الأولى؟',
    answer:
      'تحصل على ملاحظات تفصيلية مكتوبة وفق معايير التقييم الأربعة مع فرصة إعادة تسليم التعديلات مجاناً خلال الدفعة حتى تجتاز نسبة 75% فما فوق وتُفتح شهادتك الموثقة تلقائياً داخل بروفايل الطالب.',
    topic: 'certificate',
  },
  {
    question: 'هل يتوفر نظام التقسيط أو دفع فاتورة رسمية للشركات والمؤسسات؟',
    answer:
      'نعم، يتوفر التقسيط الميسّر على 3 دفعات شهرية أو عبر Tabby في السعودية والإمارات، كما نوفر للشركات فواتير رسمية قابلة للتحميل الفوري بصيغة PDF مع باقات مقاعد جماعية للفرق.',
    topic: 'enrollment',
  },
  {
    question: 'متى يُفتح الكورس والدروس داخل حسابي بعد إتمام الدفع؟',
    answer:
      'فور تأكيد الدفع عبر البطاقة البنكية أو Apple Pay أو مدى أو InstaPay أو Vodafone Cash أو Fawry يُفتح الكورس وجميع دروسه وقوالبه تلقائياً داخل بروفايل الطالب (/student) لتبدأ التطبيق في نفس اللحظة.',
    topic: 'enrollment',
  },
];

/**
 * Automatically classifies any FAQ entry (including custom CMS entries) into a clean topic bucket.
 */
export function categorizeFaqItem(item: FaqItem): Exclude<FaqTopicId, 'all'> {
  const qText = normalizeSearchText(item.question);
  const fullText = normalizeSearchText(`${item.question} ${item.answer}`);

  if (/شهاده|شهادات|تكليف|مهام|مقيمه|rubric|كود|بورتفوليو|capstone/.test(qText)) {
    return 'certificate';
  }
  if (/دفع|سعر|اسعار|تقسيط|instapay|vodafone|fawry|tabby|mada|اشتراك|وصول|استرداد|عمله|دولار/.test(qText)) {
    return 'enrollment';
  }
  if (/توجيه|mentorship|pmo|استشارات|لايف|بث|مباشر|جلسات|شركات/.test(qText)) {
    return 'mentorship';
  }
  if (/مبتدئين|منهج|ادوات|قوالب|ساعه|دروس|مناسب/.test(qText)) {
    return 'curriculum';
  }

  if (/شهاده|شهادات|تكليف|مهام|مقيمه|rubric|كود|بورتفوليو|capstone/.test(fullText)) {
    return 'certificate';
  }
  if (/دفع|سعر|اسعار|تقسيط|instapay|vodafone|fawry|tabby|mada|اشتراك|وصول|استرداد|عمله|دولار/.test(fullText)) {
    return 'enrollment';
  }
  if (/توجيه|mentorship|pmo|استشارات|لايف|بث|مباشر|جلسات|شركات/.test(fullText)) {
    return 'mentorship';
  }
  return 'curriculum';
}

function makeFaqId(question: string, index: number): string {
  const slug = normalizeSearchText(question)
    .replace(/[^a-z0-9\u0621-\u064a]+/gi, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 32);
  return `faq-${index + 1}-${slug || 'item'}`;
}

/**
 * Merges CMS FAQ entries with curated student course inquiries, deduplicating cleanly
 * by normalized question text and assigning deterministic IDs, topic categories, and bilingual keywords.
 */
export function buildDynamicFaqList(cmsFaqs?: FaqItem[]): DynamicFaqEntry[] {
  const sourceCms = (cmsFaqs && cmsFaqs.length > 0 ? cmsFaqs : FAQ_ITEMS).filter(
    (item) => Boolean(item.question?.trim()) && Boolean(item.answer?.trim())
  );

  const seen = new Set<string>();
  const result: DynamicFaqEntry[] = [];

  for (const item of sourceCms) {
    const norm = normalizeSearchText(item.question);
    if (!norm || seen.has(norm)) continue;
    seen.add(norm);
    const topic = categorizeFaqItem(item);
    result.push({
      id: makeFaqId(item.question, result.length),
      question: item.question.trim(),
      answer: item.answer.trim(),
      topic,
      topicLabelAr: TOPIC_LABEL_MAP[topic],
      searchKeywords: deriveEntrySearchKeywords(item.question, item.answer, topic),
    });
  }

  for (const extra of EXTRA_STUDENT_COURSE_FAQS) {
    const norm = normalizeSearchText(extra.question);
    if (!norm || seen.has(norm)) continue;
    seen.add(norm);
    result.push({
      id: makeFaqId(extra.question, result.length),
      question: extra.question.trim(),
      answer: extra.answer.trim(),
      topic: extra.topic,
      topicLabelAr: TOPIC_LABEL_MAP[extra.topic],
      searchKeywords: deriveEntrySearchKeywords(extra.question, extra.answer, extra.topic),
    });
  }

  return result;
}

/**
 * Filters dynamic FAQ entries by topic tab and instant Arabic/English search query
 * across question, answer, topic label, and bilingual search keyword aliases.
 */
export function filterDynamicFaqs(
  items: DynamicFaqEntry[],
  options: { topic: FaqTopicId; query: string }
): DynamicFaqEntry[] {
  const { topic, query } = options;
  const normalizedQuery = normalizeSearchText(query);
  const tokens = normalizedQuery ? normalizedQuery.split(' ').filter(Boolean) : [];

  return items.filter((item) => {
    if (topic !== 'all' && item.topic !== topic) {
      return false;
    }
    if (tokens.length > 0) {
      const keywordsText = (item.searchKeywords ?? []).join(' ');
      const haystack = normalizeSearchText(
        `${item.question} ${item.answer} ${item.topicLabelAr} ${keywordsText}`
      );
      return tokens.every((token) => haystack.includes(token));
    }
    return true;
  });
}

/**
 * Computes live item counts for each FAQ topic tab.
 */
export function computeFaqTopicCounts(
  items: DynamicFaqEntry[],
  query: string
): Record<FaqTopicId, number> {
  const matchingQuery = filterDynamicFaqs(items, { topic: 'all', query });
  return {
    all: matchingQuery.length,
    curriculum: matchingQuery.filter((i) => i.topic === 'curriculum').length,
    enrollment: matchingQuery.filter((i) => i.topic === 'enrollment').length,
    certificate: matchingQuery.filter((i) => i.topic === 'certificate').length,
    mentorship: matchingQuery.filter((i) => i.topic === 'mentorship').length,
  };
}

/**
 * Builds a Google Search–valid Schema.org FAQPage JSON-LD object specifically for
 * the Courses page FAQ accordion component.
 */
export function buildCoursesFaqSchemaJsonLd(
  items: DynamicFaqEntry[],
  pageUrl: string = 'https://qeshawy.com'
): Record<string, unknown> {
  const cleanUrl = (pageUrl || 'https://qeshawy.com').replace(/\/+$/, '');
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    '@id': `${cleanUrl}/#courses-faq`,
    url: `${cleanUrl}/#faq`,
    inLanguage: 'ar',
    name: 'الأسئلة الشائعة حول كورسات ودبلومة مختبر القيشاوي',
    mainEntity: items
      .filter((item) => Boolean(item.question.trim()) && Boolean(item.answer.trim()))
      .map((item) => ({
        '@type': 'Question',
        name: item.question.trim(),
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.answer.trim(),
        },
      })),
  };
}

/**
 * Serializes the FAQPage JSON-LD safely against XSS script-tag breakouts.
 */
export function serializeCoursesFaqSchema(
  items: DynamicFaqEntry[],
  pageUrl?: string
): string {
  return JSON.stringify(buildCoursesFaqSchemaJsonLd(items, pageUrl))
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}
