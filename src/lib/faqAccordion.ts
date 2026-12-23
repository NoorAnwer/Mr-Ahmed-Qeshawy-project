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
}

const TOPIC_LABEL_MAP: Record<Exclude<FaqTopicId, 'all'>, string> = {
  curriculum: 'المنهج والأدوات',
  enrollment: 'الاشتراك والدفع',
  certificate: 'التكليفات والشهادة',
  mentorship: 'البث والتوجيه',
};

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
 * by normalized question text and assigning deterministic IDs and topic categories.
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
    });
  }

  return result;
}

/**
 * Filters dynamic FAQ entries by topic tab and instant Arabic/English search query.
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
      const haystack = normalizeSearchText(
        `${item.question} ${item.answer} ${item.topicLabelAr}`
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
