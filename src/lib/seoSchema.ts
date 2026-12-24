import type { FaqItem, ProgramItem } from './data';
import { EXTRA_STUDENT_COURSE_FAQS } from './faqAccordion';
import type { PaidCourseItem } from './mediaLibrary';
import { CHECKOUT_PLANS, CURRENCIES, type CurrencyCode, convertPrice } from './pricing';
import type { SiteContent } from './siteContent';

export interface JsonLdDocument {
  '@context': 'https://schema.org';
  '@graph': Array<Record<string, unknown>>;
}

export interface BuildSeoSchemaOptions {
  siteUrl: string;
  content: SiteContent;
  currency?: CurrencyCode;
}

function normalizeBaseUrl(rawUrl: string): string {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed) return 'https://qeshawy.com';
  try {
    const parsed = new URL(trimmed);
    return `${parsed.origin}${parsed.pathname}`.replace(/\/+$/, '');
  } catch {
    return 'https://qeshawy.com';
  }
}

function resolveAbsoluteUrl(baseUrl: string, maybeRelative: string): string {
  const value = (maybeRelative || '').trim();
  if (!value) return baseUrl;
  if (/^https?:\/\//i.test(value)) return value;
  const origin = (() => {
    try {
      return new URL(baseUrl).origin;
    } catch {
      return 'https://qeshawy.com';
    }
  })();
  return value.startsWith('/') ? `${origin}${value}` : `${origin}/${value}`;
}

function mapProgramOfferPriceUsd(program: ProgramItem): number {
  if (program.ctaAction === 'checkout-cohort') {
    return CHECKOUT_PLANS['advanced-cohort'].priceUsd;
  }
  if (program.ctaAction === 'checkout-self') {
    return CHECKOUT_PLANS['advanced-self'].priceUsd;
  }
  return CHECKOUT_PLANS['advanced-cohort'].priceUsd;
}

/**
 * Builds a Google Search–compliant Schema.org JSON-LD @graph containing:
 * 1. EducationalOrganization (Special Course Academy / Qeshawy)
 * 2. FAQPage (all active Q&A entries from CMS or verified defaults)
 * 3. ItemList of Course entities (paid courses + flagship programs with CourseInstance & Offers)
 */
export function buildSiteSeoJsonLd({
  siteUrl,
  content,
  currency = 'USD',
}: BuildSeoSchemaOptions): JsonLdDocument {
  const baseUrl = normalizeBaseUrl(siteUrl);
  const orgId = `${baseUrl}/#organization`;
  const faqId = `${baseUrl}/#faq`;
  const courseListId = `${baseUrl}/#courses`;

  const brandName = content.general.brandName || 'Qeshawy';
  const sameAs = (content.social.links || [])
    .map((link) => link.url)
    .filter((url) => /^https?:\/\//i.test(url));

  const organizationNode: Record<string, unknown> = {
    '@type': 'EducationalOrganization',
    '@id': orgId,
    name: `${brandName} — Special Course Academy`,
    alternateName: 'مختبر القيشاوي للنمو الحديث',
    url: baseUrl,
    description:
      content.general.heroDescription ||
      'كورسات تسويق النمو والميديا باينج بالتنفيذ، أدوات عملية جاهزة، واستشارات PMO في القاهرة والرياض ودبي.',
    founder: {
      '@type': 'Person',
      name: 'م. أحمد عمر القيشاوي',
      alternateName: 'Ahmed Qeshawy',
      jobTitle: 'PMO Consultant & Growth Marketing Strategist',
    },
    areaServed: ['Cairo', 'Riyadh', 'Dubai', 'MENA'],
    ...(sameAs.length > 0 ? { sameAs } : {}),
  };

  // 1. FAQPage Schema (CMS FAQs + Expanded Certificate & Payment Inquiries, deduplicated)
  const rawFaqs: FaqItem[] = [
    ...(content.proof.faqs || []),
    ...EXTRA_STUDENT_COURSE_FAQS.map((f) => ({ question: f.question, answer: f.answer })),
  ].filter((item) => Boolean(item.question?.trim()) && Boolean(item.answer?.trim()));

  const seenFaqQ = new Set<string>();
  const faqs: FaqItem[] = [];
  for (const item of rawFaqs) {
    const key = item.question.trim().toLowerCase();
    if (!seenFaqQ.has(key)) {
      seenFaqQ.add(key);
      faqs.push(item);
    }
  }

  const faqPageNode: Record<string, unknown> = {
    '@type': 'FAQPage',
    '@id': faqId,
    url: `${baseUrl}/#faq`,
    inLanguage: 'ar',
    mainEntity: faqs.map((item) => ({
      '@type': 'Question',
      name: item.question.trim(),
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer.trim(),
      },
    })),
  };

  // 2. Course Items (Paid Courses + Flagship Programs)
  const currencyConfig = CURRENCIES[currency] ?? CURRENCIES.USD;
  const activePaidCourses: PaidCourseItem[] = (content.courses.paidCourses || []).filter(
    (course) => course.active !== false && Boolean(course.title?.trim())
  );

  const paidCourseNodes: Array<Record<string, unknown>> = activePaidCourses.map(
    (course) => {
      const convertedPrice = convertPrice(course.priceUsd, currencyConfig.code);
      const offerUrl =
        course.paymentGatewayUrl && /^https?:\/\//i.test(course.paymentGatewayUrl)
          ? course.paymentGatewayUrl
          : `${baseUrl}/#paid-courses`;

      return {
        '@type': 'Course',
        '@id': `${baseUrl}/#course-${course.id}`,
        name: course.title.trim(),
        description: [course.subtitle, ...course.highlights].filter(Boolean).join(' — '),
        inLanguage: 'ar',
        url: `${baseUrl}/#paid-courses`,
        image: resolveAbsoluteUrl(baseUrl, course.thumbnail),
        educationalLevel: course.level || 'Intermediate to Advanced',
        numberOfCredits: course.lessonsCount,
        provider: { '@id': orgId },
        teaches: course.highlights,
        hasCourseInstance: {
          '@type': 'CourseInstance',
          courseMode: 'online',
          courseWorkload: course.duration || 'PT8W',
          instructor: {
            '@type': 'Person',
            name: 'م. أحمد عمر القيشاوي',
          },
        },
        offers: {
          '@type': 'Offer',
          category: 'Paid',
          price: String(convertedPrice),
          priceCurrency: currencyConfig.code,
          availability: 'https://schema.org/InStock',
          url: offerUrl,
        },
      };
    }
  );

  const programCourseNodes: Array<Record<string, unknown>> = (
    content.courses.programs || []
  )
    .filter((program) => Boolean(program.title?.trim()))
    .map((program) => {
      const usdPrice = mapProgramOfferPriceUsd(program);
      const convertedPrice = convertPrice(usdPrice, currencyConfig.code);
      return {
        '@type': 'Course',
        '@id': `${baseUrl}/#program-${program.id}`,
        name: program.title.trim(),
        alternateName: program.englishTitle,
        description: program.summary.trim(),
        inLanguage: 'ar',
        url: `${baseUrl}/#courses`,
        educationalLevel: program.categoryLabel,
        provider: { '@id': orgId },
        teaches: program.outcomes,
        syllabusSections: program.curriculum.map((mod) => ({
          '@type': 'Syllabus',
          name: `${mod.code}: ${mod.title}`,
          description: mod.deliverable,
          timeRequired: mod.duration,
        })),
        hasCourseInstance: {
          '@type': 'CourseInstance',
          courseMode: 'online',
          courseWorkload: program.durationLabel,
          instructor: {
            '@type': 'Person',
            name: 'م. أحمد عمر القيشاوي',
          },
        },
        offers: {
          '@type': 'Offer',
          category: 'Paid',
          price: String(convertedPrice),
          priceCurrency: currencyConfig.code,
          availability: 'https://schema.org/InStock',
          url: `${baseUrl}/#pricing`,
        },
      };
    });

  const allCourseNodes = [...paidCourseNodes, ...programCourseNodes];

  const courseItemListNode: Record<string, unknown> = {
    '@type': 'ItemList',
    '@id': courseListId,
    name: 'كورسات وبرامج مختبر القيشاوي للنمو الحديث',
    numberOfItems: allCourseNodes.length,
    itemListElement: allCourseNodes.map((courseNode, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      item: courseNode,
    })),
  };

  return {
    '@context': 'https://schema.org',
    '@graph': [organizationNode, faqPageNode, courseItemListNode],
  };
}

/**
 * Safely serializes JSON-LD so it can never prematurely close a <script> tag.
 */
export function serializeJsonLd(doc: JsonLdDocument): string {
  return JSON.stringify(doc).replace(/</g, '\\u003c');
}
