import type { ProgramCategory, ProgramItem } from './data';
import type { PublicNavItem } from './publicRoutes';
import type { PaidCourseItem } from './mediaLibrary';
import type { CourseFilterTag, CourseTagId } from './courseCatalogFilter';
import type { DynamicFaqEntry, FaqTopicId } from './faqAccordion';
import type { PricingConfig, QeshawyPlan } from '../types/pricing';
import type { SmartMarketerDiplomaData } from '../data/smartMarketerDiploma';
import type { UnifiedCourseCardItem, UnifiedCourseFilterId } from './lecurveCoursesLayout';
import type {
  CertificateEligibility,
  LiveBroadcastItem,
  StudentAssignment,
  StudentCourseCatalogItem,
} from './studentPortal';

export type SiteLanguage = 'ar' | 'en';
export type TextDirection = 'rtl' | 'ltr';

export const LANG_STORAGE_KEY = 'qeshawy_site_lang';
export const SITE_LANGUAGE_SYNC_EVENT = 'qeshawy-site-language-updated';

const SITE_TITLES: Record<SiteLanguage, string> = {
  ar: 'القيشاوي — مختبر النمو الحديث | م. أحمد عمر القيشاوي • أكاديمية الكورسات المتخصصة',
  en: 'Qeshawy — Modern Growth Lab | Eng. Ahmed Qeshawy • Special Course Academy',
};

export function getDirection(lang: SiteLanguage): TextDirection {
  return lang === 'en' ? 'ltr' : 'rtl';
}

export function toggleSiteLanguage(lang: SiteLanguage): SiteLanguage {
  return lang === 'ar' ? 'en' : 'ar';
}

export function detectInitialSiteLanguage(explicit?: string | null): SiteLanguage {
  if (explicit === 'en') return 'en';
  if (explicit === 'ar') return 'ar';
  if (typeof window !== 'undefined') {
    try {
      const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
      if (saved === 'en') return 'en';
      if (saved === 'ar') return 'ar';
    } catch {
      // ignore storage errors
    }
  }
  return 'ar';
}

export function persistSiteLanguage(lang: SiteLanguage): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LANG_STORAGE_KEY, lang);
    window.dispatchEvent(new CustomEvent(SITE_LANGUAGE_SYNC_EVENT, { detail: { lang } }));
  } catch {
    // ignore storage errors
  }
}

export function applySiteLanguageToDocument(lang: SiteLanguage): void {
  if (typeof document === 'undefined') return;
  const dir = getDirection(lang);
  document.documentElement.lang = lang;
  document.documentElement.dir = dir;
  document.documentElement.dataset.lang = lang;
  document.title = SITE_TITLES[lang];
}

export function translatePublicNavItems(
  items: ReadonlyArray<PublicNavItem>,
  lang: SiteLanguage
): ReadonlyArray<PublicNavItem> {
  if (lang === 'ar') return items;
  return items.map((item) => {
    if (item.path === '/') {
      return {
        ...item,
        label: 'Courses & Diploma',
        description: 'Smart Marketer Diploma & Applied Programs',
      };
    }
    if (item.path === '/about') {
      return {
        ...item,
        label: 'About Eng. Qeshawy',
        description: 'Profile, PMO, Certifications & Media Showcase',
      };
    }
    return item;
  });
}

const COUNTER_COURSE_TITLES_EN: Record<string, string> = {
  'smart-marketer-diploma': 'Smart Marketer Diploma',
  'digital-marketing-diploma': 'Integrated Digital Marketing Diploma',
  'pmo-setup-masterclass': 'PMO Setup & Structuring Masterclass',
  'content-brand-strategy': 'Content Strategy & Digital Brand Building',
  'mentorship-1on1': '1:1 Intensive Mentorship & Growth Coaching',
  'media-buyer-toolkit': 'Media Buyer Toolkit & Profitability Calculators Pack',
};

export function translateCounterCourseTitle(
  id: string,
  titleAr: string,
  lang: SiteLanguage
): string {
  if (lang === 'ar') return titleAr;
  return COUNTER_COURSE_TITLES_EN[id] ?? titleAr;
}

/* ── Program & Paid Course Dictionaries ─────────────────────────────────── */
const PROGRAM_EN_MAP: Record<
  string,
  {
    categoryLabel: string;
    title: string;
    durationLabel: string;
    formatLabel: string;
    summary: string;
    outcomes: string[];
    toolsIncluded: string[];
    ctaLabel: string;
    curriculum: Array<{ title: string; duration: string; deliverable: string; topics: string[] }>;
  }
> = {
  'growth-masterclass': {
    categoryLabel: 'Growth Marketing & Paid Media',
    title: 'Integrated Growth Marketing Diploma',
    durationLabel: '8 Weeks · Applied Cohort',
    formatLabel: 'Live Ad Accounts + Weekly Q&A + Special Course Certificate',
    summary:
      'Hands-on training inside real Meta, Google, TikTok & Snapchat ad accounts: funnel engineering, lowering CAC, and scaling budgets with strict unit economics.',
    outcomes: [
      'Build a complete Marketing Plan (STP + KPIs) from scratch',
      'Diagnose ad delivery (CPM vs. CPA) & real Attribution windows',
      'Scale multi-channel budgets without crashing ROAS',
      'Submit a rubric-graded Capstone portfolio project',
    ],
    toolsIncluded: [
      'CAC, ROAS & Break-Even Calculator',
      'Cross-Channel Media Plan Template',
      'Weekly Executive KPI Dashboard',
    ],
    ctaLabel: 'Enroll in the Diploma',
    curriculum: [
      {
        title: 'Strategic Foundation: STP, Funnel & Marketing Plan',
        duration: 'Weeks 1–2',
        deliverable: 'Assignment #01: Marketing Plan & KPI matrix for a live venture',
        topics: [
          'Market & competitor analysis and crafting the Value Proposition',
          'Engineering TOFU / MOFU / BOFU stages linked to clear metrics',
          'Budget modeling and Break-Even estimation before spending $1',
        ],
      },
      {
        title: 'Meta Ads Engineering, Attribution & CPM vs. CPA Diagnosis',
        duration: 'Weeks 3–4',
        deliverable: 'Assignment #02: Live ad account audit & CAC reduction report',
        topics: [
          'Modern account structure, Pixel & Conversions API setup',
          'Why cheaper CPM can still yield costlier CPA: reading metric trees',
          'Attribution window analysis before pausing winning campaigns',
        ],
      },
      {
        title: 'Multi-Channel Scaling: Google Ads, TikTok & Snapchat',
        duration: 'Weeks 5–6',
        deliverable: 'Assignment #03: Cross-channel Media Plan for Cairo / Riyadh / Dubai',
        topics: [
          'High-intent Google Search & Performance Max acquisition',
          'TikTok & Snapchat creative angles tailored for Arab markets',
          'Horizontal & Vertical scaling rules with strict risk guardrails',
        ],
      },
      {
        title: 'Graded Capstone Project & Executive Client Reporting',
        duration: 'Weeks 7–8',
        deliverable: 'Assignment #04 (Capstone): Growth plan defense & graded score',
        topics: [
          'Presenting net-profit performance reports to founders & clients',
          'Strict Rubric evaluation to unlock your verified Special Course credential',
          'Packaging your capstone into a high-trust LinkedIn case study',
        ],
      },
    ],
  },
  'pmo-governance': {
    categoryLabel: 'Corporate PMO Consulting',
    title: 'PMO Setup & Project Governance',
    durationLabel: '6 Weeks · Executive',
    formatLabel: 'Project Governance + PMI Templates + Hybrid Framework',
    summary:
      'An engineering methodology to establish PMOs inside companies, standardize KPIs, and control budgets and timelines using Hybrid Waterfall & Agile aligned with PMI.',
    outcomes: [
      'Architect a PMO charter cutting waste and delays by up to 30%',
      'Design executive cost, schedule & risk dashboards',
      'Apply Hybrid Waterfall & Agile across contracting & tech teams',
      'Unify team reporting, RACI accountability & approval workflows',
    ],
    toolsIncluded: [
      'PMO Budget & Variance Control Sheet',
      'Risk Register & RACI Matrix',
      'Executive Portfolio KPI Dashboard',
    ],
    ctaLabel: 'Request Corporate PMO Setup',
    curriculum: [
      {
        title: 'Project Maturity Audit & PMO Charter Architecture',
        duration: 'Weeks 1–2',
        deliverable: 'Executive Output: Gap Assessment & PMO Setup Roadmap',
        topics: [
          'Selecting Supportive, Controlling, or Directive PMO models',
          'Defining RACI authority matrices and executive reporting lines',
        ],
      },
      {
        title: 'Standardizing Templates, Cost & Schedule (PMI Hybrid)',
        duration: 'Weeks 3–4',
        deliverable: 'Executive Output: Unified Template Kit + Budget Tracker',
        topics: [
          'Bridging Waterfall engineering control with Agile growth sprints',
          'Earned Value Management (EVM) early-warning budget signals',
        ],
      },
      {
        title: 'Live Rollout, Change Management & Portfolio Reviews',
        duration: 'Weeks 5–6',
        deliverable: 'Executive Output: Running your first Portfolio Review cycle',
        topics: [
          'Aligning department heads and reducing change resistance',
          'Quarterly executive reporting packs for boards & investors',
        ],
      },
    ],
  },
  'personal-branding': {
    categoryLabel: 'Leadership & Personal Brand',
    title: 'Executive Content & Brand Authority',
    durationLabel: '4 Weeks · Practical',
    formatLabel: 'Live Profile Audit + LinkedIn Content System',
    summary:
      'Turn executive and consultant profiles—especially on LinkedIn—into organic client and B2B deal engines without heavy ad spend.',
    outcomes: [
      'Reposition your executive offer & overhaul your LinkedIn profile',
      'Build a weekly content engine attracting Cairo & GCC decision-makers',
      'Receive a live audit of your profile and editorial calendar',
      'Convert organic engagement into discovery calls & consulting deals',
    ],
    toolsIncluded: [
      '90-Day Executive Content Roadmap',
      'LinkedIn Profile Audit Checklist',
      'B2B Direct Outreach Message Scripts',
    ],
    ctaLabel: 'Reserve Brand Program Seat',
    curriculum: [
      {
        title: 'Executive Positioning & LinkedIn Conversion Architecture',
        duration: 'Weeks 1–2',
        deliverable: 'Applied Task: Full Profile Overhaul + Live Audit',
        topics: [
          'Defining high-ticket positioning & target buyer persona',
          'Turning past project outcomes into credible social proof',
        ],
      },
      {
        title: 'Weekly Content Engine & Inbound Deal Conversion',
        duration: 'Weeks 3–4',
        deliverable: 'Applied Task: 30-Day Publishing Calendar + DM Conversion Flow',
        topics: [
          'Writing authoritative case studies & educational breakdowns',
          'Converting inbound profile views without spammy sales pitches',
        ],
      },
    ],
  },
  'mentorship-exec': {
    categoryLabel: '1:1 Mentorship',
    title: 'Executive & Career 1:1 Mentorship',
    durationLabel: '2–3 Months · Private 1:1',
    formatLabel: 'Executive (12 Sessions) • Career Track (8 Sessions)',
    summary:
      'Two tailored 1:1 tracks: Executive Mentorship for founders with a dedicated WhatsApp emergency channel, and Career & Consulting for engineers & managers.',
    outcomes: [
      'Executive Track: 3 Months · 12 1:1 Sessions + WhatsApp Priority Channel',
      'Career & Consulting Track: 2 Months · 8 1:1 Sessions for LinkedIn & Pricing',
      'Live decision reviews for hiring, contracts, and growth budgets',
      'Measurable 90-day personal execution roadmap',
    ],
    toolsIncluded: [
      'Custom 90-Day Individual Roadmap',
      'Consulting Pricing & Proposal Templates',
      'Direct Private WhatsApp Support Channel',
    ],
    ctaLabel: 'Book 1:1 Assessment Call',
    curriculum: [
      {
        title: 'Executive Mentorship Track (3 Months · 12 Sessions)',
        duration: '12 Private Sessions',
        deliverable: 'Tailored for Founders & C-Level + WhatsApp Priority Channel',
        topics: [
          'Comprehensive audit of marketing, sales & PMO operations',
          'Data-backed scaling, hiring, and budget allocation decisions',
        ],
      },
      {
        title: 'Career & Consulting Track (2 Months · 8 Sessions)',
        duration: '8 Private Sessions',
        deliverable: 'Tailored for Engineers & Managers stepping into Consulting',
        topics: [
          'LinkedIn authority repositioning and consulting offer design',
          'Pricing frameworks, technical proposals & contract negotiation',
        ],
      },
    ],
  },
};

export function translateProgramItem(program: ProgramItem, lang: SiteLanguage): ProgramItem {
  if (lang === 'ar') return program;
  const en = PROGRAM_EN_MAP[program.id];
  if (!en) return program;
  return {
    ...program,
    categoryLabel: en.categoryLabel,
    title: en.title,
    durationLabel: en.durationLabel,
    formatLabel: en.formatLabel,
    summary: en.summary,
    outcomes: en.outcomes,
    toolsIncluded: en.toolsIncluded,
    ctaLabel: en.ctaLabel,
    curriculum: program.curriculum.map((mod, idx) => {
      const mEn = en.curriculum[idx];
      if (!mEn) return mod;
      return {
        ...mod,
        title: mEn.title,
        duration: mEn.duration,
        deliverable: mEn.deliverable,
        topics: mEn.topics,
      };
    }),
  };
}

const PAID_COURSE_EN_MAP: Record<
  string,
  {
    title: string;
    subtitle: string;
    badge: string;
    level: string;
    duration: string;
    highlights: string[];
    ctaLabel?: string;
  }
> = {
  'paid-growth-cohort': {
    title: 'Growth Marketing & Media Buying — Applied Cohort',
    subtitle: 'Live execution + ROAS/CAC calculators + Rubric-graded assignments',
    badge: 'Best Seller',
    level: 'Intermediate — Advanced',
    duration: '8 Weeks · 36 Lessons',
    highlights: [
      'Full Meta, Google & TikTok setup on real client accounts',
      'Weekly 1:1 campaign & growth plan feedback from Eng. Qeshawy',
      'Verified Special Course Certificate upon scoring 75+ on Capstone',
    ],
  },
  'paid-pmo-scale': {
    title: 'Corporate PMO Governance & Marketing Ops (PMI Hybrid)',
    subtitle: 'Ready-to-deploy system for founders & managers in Cairo, Riyadh & Dubai',
    badge: 'For Teams & Leaders',
    level: 'Executive',
    duration: '6 Weeks · 24 Lessons',
    highlights: [
      'PMO governance charters, budget sheets & weekly KPI dashboards',
      'Cut operational & ad waste up to 30% using PMI Hybrid workflows',
      'Lifetime access to paid modules and 2026 updates',
    ],
  },
  'paid-starter-toolkit': {
    title: 'Pro Media Buyer Toolkit & Profitability Calculators',
    subtitle: 'ROAS, CAC & Media Plan spreadsheets + focused video walkthroughs',
    badge: 'Quick Start',
    level: 'Beginner — Intermediate',
    duration: '12 Applied Lessons + 8 Templates',
    highlights: [
      'Plug-and-play Break-Even, POAS & Cost Cap profitability calculators',
      'CPM vs. CPA diagnostic guide & Attribution window playbook',
      'Instant unlock inside your Student Profile right after checkout',
    ],
  },
};

export function translatePaidCourseItem(course: PaidCourseItem, lang: SiteLanguage): PaidCourseItem {
  if (lang === 'ar') return course;
  const en = PAID_COURSE_EN_MAP[course.id];
  if (!en) return course;
  return {
    ...course,
    title: en.title,
    subtitle: en.subtitle,
    badge: en.badge,
    level: en.level,
    duration: en.duration,
    highlights: en.highlights,
  };
}

export function translateUnifiedCourseFilterTabLabel(
  id: UnifiedCourseFilterId,
  lang: SiteLanguage
): string {
  if (lang === 'ar') {
    const arMap: Record<UnifiedCourseFilterId, string> = {
      all: 'الكل',
      growth: 'التسويق الرقمي',
      pmo: 'حوكمة PMO',
      branding: 'البراند وLinkedIn',
      mentorship: 'التوجيه 1:1',
      paid: 'الدفع المباشر',
    };
    return arMap[id] ?? id;
  }
  const enMap: Record<UnifiedCourseFilterId, string> = {
    all: 'All Courses',
    growth: 'Growth & Ads',
    pmo: 'PMO Systems',
    branding: 'LinkedIn & Brand',
    mentorship: '1:1 Mentorship',
    paid: 'Direct Checkout',
  };
  return enMap[id] ?? id;
}

export function translateCourseFilterTag(tag: CourseFilterTag, lang: SiteLanguage): string {
  if (lang === 'ar') return tag.labelAr;
  const map: Record<CourseTagId, string> = {
    'meta-ads': 'Meta & Paid Ads',
    attribution: 'Attribution & ROAS',
    'media-plan': 'Marketing & Media Plan',
    pmo: 'PMO & Governance',
    linkedin: 'LinkedIn & Brand',
    mentorship: '1:1 Mentorship',
    certificate: 'Rubric Certificate',
    templates: 'Ready Templates',
  };
  return map[tag.id] ?? tag.labelAr;
}

export function translateUnifiedCourseCard(
  card: UnifiedCourseCardItem,
  lang: SiteLanguage
): UnifiedCourseCardItem {
  if (lang === 'ar') return card;
  const nextProgram = card.programRef ? translateProgramItem(card.programRef, 'en') : undefined;
  const nextPaid = card.paidCourseRef ? translatePaidCourseItem(card.paidCourseRef, 'en') : undefined;
  if (nextProgram) {
    const lessonTotal = nextProgram.curriculum.reduce(
      (sum, m) => sum + Math.max(1, m.topics.length),
      0
    );
    return {
      ...card,
      categoryLabel: nextProgram.categoryLabel,
      title: nextProgram.title,
      subtitle: nextProgram.summary,
      durationLabel: nextProgram.durationLabel,
      metaPrimary: `${nextProgram.curriculum.length} Modules · ${lessonTotal} Core Topics`,
      metaSecondary: nextProgram.toolsIncluded[0] ?? nextProgram.formatLabel,
      highlights: nextProgram.outcomes,
      ctaLabel: nextProgram.ctaLabel,
      programRef: nextProgram,
    };
  }
  if (nextPaid) {
    return {
      ...card,
      categoryLabel: nextPaid.badge || 'Direct Checkout',
      title: nextPaid.title,
      subtitle: nextPaid.subtitle,
      durationLabel: nextPaid.duration,
      metaPrimary: `${nextPaid.lessonsCount} Applied Lessons`,
      metaSecondary: nextPaid.gatewayLabel || 'Direct Electronic Checkout',
      highlights: nextPaid.highlights,
      ctaLabel: 'Enroll & Pay Now',
      paidCourseRef: nextPaid,
    };
  }
  return {
    ...card,
    ctaLabel: card.source === 'paid' ? 'Enroll & Pay Now' : card.ctaLabel,
  };
}

/* ── Smart Marketer Diploma Bilingual Mapper ────────────────────────────── */
const DIPLOMA_CASES_EN: Record<string, { label: string; title: string; description: string }> = {
  'case-ecommerce': {
    label: 'Case 01 · E-Commerce Apparel',
    title: 'Multi-Market Apparel E-Commerce Brand',
    description:
      'Managing ROAS, Break-Even ROAS, Stock Alerts, and Scaling Rules across Cairo, Riyadh & Dubai.',
  },
  'case-leadgen': {
    label: 'Case 02 · Lead Gen / Education',
    title: 'Training Academy & Lead Generation Funnel',
    description:
      'Balancing Lead Quality vs. CPL, WhatsApp/CRM conversion workflows, and Show-Up optimization.',
  },
  'case-highticket': {
    label: 'Case 03 · High-Ticket / B2B',
    title: 'Real Estate, Clinics & Executive Services',
    description:
      'Designing Qualified Lead funnels, long Attribution windows, and multi-channel follow-up cadences.',
  },
};

const DIPLOMA_QESH_EN: Record<'Q' | 'E' | 'S' | 'H', string> = {
  Q: 'Question — What exact metric broke in the funnel today?',
  E: 'Evidence — What do unit economics, cohorts & Attribution numbers prove?',
  S: 'System — Which rule, creative variable, or sheet template governs the fix?',
  H: 'Habit — How do we review & protect profit every week without guessing?',
};

const DIPLOMA_CRITERIA_EN: Record<string, string> = {
  crit_strategy: 'Strategic Plan & STP Clarity',
  crit_econ: 'Accuracy of Break-Even & Unit Economics',
  crit_creative: 'Creative Matrix & Testing Design',
  crit_scaling: 'Budget Allocation, Scaling & Kill Rules',
};

const MODULE_STORY_EN: Record<number, { story: string; deliverable: string }> = {
  1: {
    story: 'How does the market actually operate before spending your first ad dollar?',
    deliverable: 'ICP & Offer Positioning Sheet + Customer Journey Canvas',
  },
  2: {
    story: 'Turning chaotic ad spend into controllable financial math before launch.',
    deliverable: 'Break-Even ROAS, Max CPA & Contribution Margin Sheet',
  },
  3: {
    story: 'Structuring full-funnel ad accounts and resilient Pixel + Server CAPI signals.',
    deliverable: 'Funnel Map + CAPI Event Match & Deduplication Checklist',
  },
  4: {
    story: 'Mastering Meta & Instagram Ads Manager, creative testing & Attribution diagnosis.',
    deliverable: 'Meta Testing Matrix + Attribution Audit Sheet',
  },
  5: {
    story: 'Engineering short-form hooks and viral Creative Velocity on TikTok Ads.',
    deliverable: 'TikTok Hook Matrix & Spark Ads Scaling Sheet',
  },
  6: {
    story: 'Capturing high-intent demand across Google Search, YouTube & Performance Max.',
    deliverable: 'Keyword Intent Map + Search & PMax Campaign Blueprint',
  },
  7: {
    story: 'Unlocking high-converting GCC traffic on Snapchat Ads in Riyadh & Dubai.',
    deliverable: 'GCC Snapchat Creative Angle Pack + Dynamic Catalog Setup',
  },
  8: {
    story: 'Eliminating blind spots with Server-Side GTM, GA4 & Multi-Touch Attribution.',
    deliverable: 'UTM Taxonomy + Blended MER & Attribution Audit Report',
  },
  9: {
    story: 'Systematic Creative Production, AI workflows & Weekly Killing/Scaling Rules.',
    deliverable: 'Weekly Optimization SOP + Creative Fatigue Tracker',
  },
  10: {
    story: 'Capstone Execution: defending full growth plans & client advisory retainers.',
    deliverable: 'Graded Capstone Presentation + Executive Client Report',
  },
};

export function translateDiplomaSection(
  diploma: SmartMarketerDiplomaData,
  lang: SiteLanguage
): SmartMarketerDiplomaData {
  if (lang === 'ar') return diploma;
  return {
    ...diploma,
    overview: {
      ...diploma.overview,
      taglineAr: 'Learn the market before launching campaigns · Build an ad system powered by numbers, not guesswork',
      lessonDurationRule: '6–10 minutes per episode (focused execution, zero fluff)',
      episodeFormat: 'Every episode: Market Question → Live Screen Walkthrough → Sheet Application → Quick Check',
      targetMix: {
        ...diploma.overview.targetMix,
        summaryAr: `${diploma.overview.targetMix.practicalPct}% Hands-On Execution · ${diploma.overview.targetMix.fundamentalsPct}% Strategic Foundations · ${diploma.overview.targetMix.casesAndEvalPct}% Live Cases & Rubric`,
      },
    },
    heroStoryAr: 'Stop pushing boost buttons blindly — architect a measurable growth machine backed by clean data.',
    businessCases: diploma.businessCases.map((bc) => {
      const en = DIPLOMA_CASES_EN[bc.id];
      if (!en) return bc;
      return { ...bc, label: en.label, titleAr: en.title, descriptionAr: en.description };
    }),
    qeshSteps: diploma.qeshSteps.map((q) => ({
      ...q,
      titleAr: DIPLOMA_QESH_EN[q.letter] ?? q.titleEn,
    })),
    graduationCriteria: diploma.graduationCriteria.map((g) => ({
      ...g,
      labelAr: DIPLOMA_CRITERIA_EN[g.id] ?? g.labelAr,
    })),
    modules: diploma.modules.map((m) => {
      const st = MODULE_STORY_EN[m.id];
      return {
        ...m,
        storyProgressionAr: st?.story ?? m.storyProgressionAr,
        deliverableAr: st?.deliverable ?? m.deliverableAr,
        part1SummaryAr: m.part1SummaryAr
          ? 'Part 1: Foundations, Financial Readiness & Account Architecture'
          : m.part1SummaryAr,
        part1DeliverableAr: m.part1DeliverableAr
          ? 'Deliverable: Full Readiness Checklist & Funnel Economics Sheet'
          : m.part1DeliverableAr,
        part2SummaryAr: m.part2SummaryAr
          ? 'Part 2: Execution, Scaling & Live Ad Optimization Rules'
          : m.part2SummaryAr,
        part2DeliverableAr: m.part2DeliverableAr
          ? 'Deliverable: Live Account Optimization & Weekly Scaling Log'
          : m.part2DeliverableAr,
        lessons: m.lessons.map((l) => ({
          ...l,
          assignmentTitle: l.assignmentTitle
            ? `Applied Task: ${l.titleEn}`
            : l.assignmentTitle,
        })),
      };
    }),
  };
}

/* ── Glass Pricing Localization (Visual FX 100% Untouched) ──────────────── */
const PRICING_PLAN_EN_MAP: Record<
  string,
  {
    name: string;
    subtitle: string;
    badge: string;
    ctaLabel: string;
    features: string[];
  }
> = {
  starter: {
    name: 'Starter Toolkit',
    subtitle: 'Starter Toolkit · For Beginners & Students',
    badge: '',
    ctaLabel: 'Start with Toolkit',
    features: [
      'Ready-to-use Google Sheets & Operating Templates',
      'Step-by-step Meta Pixel & Conversions API Setup Guide',
      'QESH Framework for Diagnosing Ad Campaigns',
      'Pre-Launch Quality Assurance Campaign Checklist',
      'Lifetime Access to Core Updates',
    ],
  },
  diploma: {
    name: 'Smart Marketer Diploma',
    subtitle: 'Smart Marketer Diploma · Self-Paced + Lab Tools',
    badge: 'Most Popular',
    ctaLabel: 'Enroll in Diploma',
    features: [
      '107 Applied Lessons · 15 Hours · 10 Integrated Modules',
      'Master Meta, TikTok, Google & Snapchat Ads End-to-End',
      '3 Real-World Business Cases (Apparel, Academy, B2B)',
      'All Interactive Tools & Practical Assignments Included',
      '4-Pillar Rubric-Graded Capstone Graduation Project',
    ],
  },
  live: {
    name: 'Live Cohort & Review',
    subtitle: 'Live Cohort · 1:1 Review & Coaching',
    badge: '',
    ctaLabel: 'Reserve Cohort Seat',
    features: [
      'Full Smart Marketer Diploma Access (107 Lessons + Tools)',
      '1:1 Feedback & Grading on Every Assignment & Capstone',
      'Weekly Live Q&A Workshops with Eng. Ahmed Qeshawy',
      'Live Audit of a Real Ad Account During the Cohort',
      'Verified Special Course Graduation Certificate',
    ],
  },
};

export function translateGlassPricingConfig(
  config: PricingConfig,
  lang: SiteLanguage
): PricingConfig {
  if (lang === 'ar') return config;
  return {
    ...config,
    eyebrow: 'Pricing Plans · Smart Marketer Diploma',
    title: 'Choose the Track That Fits Your Stage',
    description:
      'Whether you are launching your media buying career or scaling major budgets and need a rigorous execution framework with ready tools and graded tasks.',
    plans: config.plans.map((p: QeshawyPlan) => {
      const en = PRICING_PLAN_EN_MAP[p.id];
      if (!en) return p;
      return {
        ...p,
        name: en.name,
        subtitle: en.subtitle,
        badge: p.badge ? en.badge || 'Most Popular' : '',
        ctaLabel: en.ctaLabel,
        features: en.features,
      };
    }),
  };
}

/* ── FAQ Localization ───────────────────────────────────────────────────── */
export function translateFaqTopicLabel(id: FaqTopicId, lang: SiteLanguage): string {
  if (lang === 'ar') {
    const ar: Record<FaqTopicId, string> = {
      all: 'كل الأسئلة',
      curriculum: 'المنهج والأدوات',
      enrollment: 'الاشتراك والدفع',
      certificate: 'التكليفات والشهادة',
      mentorship: 'البث والتوجيه',
    };
    return ar[id];
  }
  const en: Record<FaqTopicId, string> = {
    all: 'All Questions',
    curriculum: 'Curriculum & Tools',
    enrollment: 'Billing & Access',
    certificate: 'Tasks & Certificates',
    mentorship: 'Live & Mentorship',
  };
  return en[id];
}

export function translateFaqQuickKeywordLabel(
  id: 'billing' | 'curriculum' | 'certificate',
  lang: SiteLanguage
): string {
  if (lang === 'ar') {
    const ar = {
      billing: 'الدفع والرسوم (Billing)',
      curriculum: 'المنهج والأدوات (Curriculum)',
      certificate: 'الشهادة والتحقق (Certificate)',
    };
    return ar[id];
  }
  const en = {
    billing: 'Billing & Pricing',
    curriculum: 'Curriculum & Tools',
    certificate: 'Certificates & QR',
  };
  return en[id];
}

const FAQ_TRANSLATIONS_EN: Array<{
  match: RegExp;
  question: string;
  answer: string;
}> = [
  {
    match: /للمبتدئين|الطلاب الجامعيين/,
    question: 'Is this diploma suitable for beginners and students, or only senior marketers?',
    answer:
      'The curriculum follows a clean engineering progression: it starts from strategic foundations (STP & KPIs) with zero jargon, then scales into Attribution diagnostics and high-budget scaling. Beginners can also start immediately with the $29 Starter Toolkit.',
  },
  {
    match: /الأدوات والقوالب العملية/,
    question: 'Which practical tools and templates are included inside Qeshawy Lab?',
    answer:
      'You receive editable Google Sheets, Excel, and Notion templates including the Break-Even & ROAS/CAC Calculator, Multi-Platform Media Plan, Marketing & KPI Plan, and Corporate PMO Governance sheet—each backed by a step-by-step video walkthrough.',
  },
  {
    match: /المهام التطبيقية المقيّمة/,
    question: 'How do graded assignments work and what unlocks the verified certificate?',
    answer:
      'After core modules you submit real deliverables such as Meta CPA audits and cross-channel Media Plans. In the Applied Cohort, Eng. Ahmed Qeshawy reviews your work using a strict 4-pillar Rubric—and the Special Course credential only unlocks upon completion.',
  },
  {
    match: /طرق الدفع المتاحة/,
    question: 'Which payment methods are supported across Egypt, Saudi Arabia, UAE & worldwide?',
    answer:
      'We support instant checkout in USD, EGP, SAR, and AED via Visa, Mastercard, Apple Pay, Mada, and Tabby installments in the GCC, plus InstaPay, Vodafone Cash, and Fawry inside Egypt with downloadable invoices and immediate WhatsApp/Portal activation.',
  },
  {
    match: /الفرق بين التوجيه الفردي/,
    question: 'What is the difference between 1:1 Mentorship and Corporate PMO Consulting?',
    answer:
      '1:1 Mentorship is designed for founders (12 sessions / 3 months) or engineers & managers (8 sessions / 2 months) focused on personal career/scaling decisions. Corporate PMO Consulting serves company teams in Cairo, Riyadh & Dubai building PMO governance.',
  },
  {
    match: /مدة الوصول للدروس المسجلة/,
    question: 'How long do I retain access to lessons and do I get ad platform updates?',
    answer:
      'You keep open, continuous access to all recorded lessons and operating spreadsheets inside your Student Profile, including periodic Meta, TikTok, Google Ads, and Attribution updates at zero additional fee for your enrolled cohort.',
  },
  {
    match: /فتح الشهادة المعتمدة والتحقق/,
    question: 'How does the verified certificate unlock and QR verification work inside /student?',
    answer:
      'Inside your Student Profile (/student), each course certificate remains locked until you complete 100% of lessons and pass all graded assignments. Once unlocked, your personalized certificate issues with a unique QSH-... serial and instant verification QR.',
  },
  {
    match: /كم ساعة أسبوعياً/,
    question: 'How many hours per week are needed to finish the Smart Marketer Diploma?',
    answer:
      'Episodes are engineered as focused 6–10 minute execution units ideal for full-time professionals and students; dedicating 4 to 6 hours per week covers lessons, practical tasks, and weekly live Q&A reviews.',
  },
  {
    match: /أحضر البث المباشر/,
    question: 'How do I join Live Sessions with Eng. Qeshawy and what if I miss one?',
    answer:
      'Live platform rooms and YouTube/Instagram stream alerts appear automatically at the top of your Student Profile. If you miss a live broadcast, the full replay and Q&A summary are posted inside your course track within 24 hours.',
  },
  {
    match: /التحقق من صحة شهادة|إضافتها على LinkedIn/,
    question: 'How can employers verify a Special Course certificate and add it to LinkedIn?',
    answer:
      'Every graduation certificate carries a unique QSH-... serial and instant verification QR code printed on the bilingual high-resolution PDF. Employers can verify graduate details and Capstone scores through the official Verification Modal, and you can attach it directly to LinkedIn.',
  },
  {
    match: /درجة الاجتياز في مشروع التخرج/,
    question: 'What happens if I do not pass the Capstone project on the first attempt?',
    answer:
      'You receive detailed written feedback across all 4 grading pillars along with free revision resubmissions during your cohort until you achieve 75%+ and automatically unlock your verified certificate inside your Student Profile.',
  },
  {
    match: /نظام التقسيط|فاتورة رسمية|فاتورة ضريبية/,
    question: 'Are installments or official corporate invoices available for companies?',
    answer:
      'Yes—you can pay in 3 flexible monthly installments or via Tabby in Saudi Arabia and the UAE. We also issue downloadable official PDF invoices and group seat packages for corporate teams across Egypt and the GCC.',
  },
  {
    match: /متى يُفتح الكورس|بعد إتمام الدفع/,
    question: 'When are course lessons unlocked inside my account after payment?',
    answer:
      'Immediately upon confirming payment via card, Apple Pay, Mada, InstaPay, Vodafone Cash, or Fawry, your course and all its lessons and execution sheets unlock automatically inside your Student Profile (/student).',
  },
];

export function translateFaqEntry(entry: DynamicFaqEntry, lang: SiteLanguage): DynamicFaqEntry {
  if (lang === 'ar') return entry;
  const hit = FAQ_TRANSLATIONS_EN.find((t) => t.match.test(entry.question));
  return {
    ...entry,
    topicLabelAr: translateFaqTopicLabel(entry.topic, 'en'),
    question: hit ? hit.question : entry.question,
    answer: hit ? hit.answer : entry.answer,
  };
}

/* ── Student Portal Translation Helpers ─────────────────────────────────── */
const STUDENT_CATALOG_EN: Record<
  string,
  { category: string; reason: string; outcomes: string[] }
> = {
  'growth-masterclass': {
    category: 'Flagship Diploma',
    reason: 'Comprehensive flagship program covering Meta, TikTok, Google & Snapchat via QESH.',
    outcomes: [
      'Complete Marketing Plan & KPI architecture',
      'Master Attribution, CAPI & scaling guardrails',
      'Rubric-graded Capstone with verified certificate',
    ],
  },
  'meta-attribution': {
    category: 'Performance Marketing',
    reason: 'Ideal for fixing tracking blind spots and tying ad spend directly to net profit.',
    outcomes: [
      'Server-side Conversions API & deduplication',
      'Break-Even & Contribution Margin calculator',
      'Deep CPM vs. CPA numeric diagnostics',
    ],
  },
  'pmo-governance': {
    category: 'Leadership & Governance',
    reason: 'Your next executive step after media buying to lead growth teams & corporate PMOs.',
    outcomes: [
      'Executive weekly KPI portfolio dashboards',
      'Risk registers & project delivery templates',
      'PMI Hybrid PMO framework for enterprise scale',
    ],
  },
  'starter-toolkit': {
    category: 'Ready Tools',
    reason: 'Plug-and-play spreadsheets for monthly budget pacing, CAC tracking & weekly reports.',
    outcomes: [
      'Monthly media budget pacing templates',
      'Fast ad account audit & diagnostic sheet',
      'Creative velocity & A/B experiment log',
    ],
  },
};

export function translateStudentCatalogItem(
  item: StudentCourseCatalogItem,
  lang: SiteLanguage
): StudentCourseCatalogItem {
  if (lang === 'ar') return item;
  const en = STUDENT_CATALOG_EN[item.id];
  if (!en) return item;
  return {
    ...item,
    categoryAr: en.category,
    recommendationReasonAr: en.reason,
    outcomesAr: en.outcomes,
  };
}

const ASSIGNMENT_EN_MAP: Record<
  string,
  { title: string; hint: string; dueApproved: string; duePending: string }
> = {
  'asgn-gmm-1': {
    title: 'Assignment 01: Marketing Plan & Unit Economics Matrix',
    hint: 'Break-Even & contribution margin sheet for a real e-commerce store',
    dueApproved: 'Approved · Score 95/100',
    duePending: 'Required to unlock certificate',
  },
  'asgn-gmm-2': {
    title: 'Capstone Project: Meta & TikTok Scaling Blueprint',
    hint: 'Full 30-day performance report + kill & scale automation rules',
    dueApproved: 'Approved · Score 97/100',
    duePending: 'Required for graduation',
  },
  'asgn-mat-1': {
    title: 'Assignment 01: Meta Pixel & Conversions API Audit',
    hint: 'Verify Event Match Quality & remove browser/server event duplication',
    dueApproved: 'Approved · Score 93/100',
    duePending: 'Pending instructor review',
  },
  'asgn-mat-2': {
    title: 'Final Task: CPM vs. CPA Audit & Budget Reallocation',
    hint: 'Submit your executive budget shift memo to unlock your course certificate',
    dueApproved: 'Approved',
    duePending: 'Required to unlock certificate',
  },
};

export function translateStudentAssignment(
  asgn: StudentAssignment,
  lang: SiteLanguage
): StudentAssignment {
  if (lang === 'ar') return asgn;
  const en = ASSIGNMENT_EN_MAP[asgn.id];
  const dueFallback =
    asgn.status === 'approved'
      ? `Approved${asgn.score ? ` · Score ${asgn.score}/100` : ''}`
      : asgn.status === 'submitted'
        ? 'Submitted · Under Review'
        : 'Pending Submission';
  if (!en) {
    return {
      ...asgn,
      titleAr: asgn.titleAr.startsWith('التكليف') ? `Applied Task · ${asgn.courseId}` : asgn.titleAr,
      dueLabelAr: dueFallback,
    };
  }
  return {
    ...asgn,
    titleAr: en.title,
    deliverableHintAr: en.hint,
    dueLabelAr:
      asgn.status === 'approved'
        ? en.dueApproved
        : asgn.status === 'submitted'
          ? 'Submitted · Under Review'
          : en.duePending,
  };
}

export function translateLiveBroadcast(
  b: LiveBroadcastItem,
  lang: SiteLanguage
): LiveBroadcastItem {
  if (lang === 'ar') return b;
  const channelLabel =
    b.channel === 'platform'
      ? 'Platform Live Workshop'
      : b.channel === 'youtube'
        ? 'YouTube Live Stream'
        : b.channel === 'instagram'
          ? 'Upcoming on Instagram'
          : 'Live Broadcast';

  const mapById: Record<string, Partial<LiveBroadcastItem>> = {
    'live-platform-weekly': {
      titleAr: 'Live Applied Workshop: Meta & TikTok Campaign Dissection',
      subtitleAr:
        'Interactive session with Eng. Ahmed Qeshawy reviewing live student ad accounts and Q&A.',
      hostNameAr: 'Eng. Ahmed Omar Qeshawy',
      startedOrScheduledLabelAr: 'Live Now · Growth Lab Room',
      topicTagsAr: ['Live Audit', 'Direct Q&A', 'Applied Lab'],
    },
    'live-youtube-social': {
      titleAr: 'Eng. Qeshawy Live on YouTube: Scaling ROAS Without Burning Budget',
      subtitleAr:
        'Open broadcast on the official YouTube channel (@qeshawy) covering algorithm shifts & bidding.',
      hostNameAr: 'Eng. Ahmed Omar Qeshawy',
      startedOrScheduledLabelAr: 'Streaming Live on YouTube',
      topicTagsAr: ['YouTube Live', 'Live Breakdown'],
    },
    'live-instagram-upcoming': {
      titleAr: 'Quick Q&A: Building a High-Trust Media Buyer Portfolio for GCC',
      subtitleAr:
        'Upcoming broadcast on official Instagram (@qeshawy98) — turn on reminders before launch.',
      hostNameAr: 'Eng. Ahmed Omar Qeshawy',
      startedOrScheduledLabelAr: 'Next Thursday · 9:00 PM Cairo / 10:00 PM Riyadh',
      topicTagsAr: ['Instagram Live', 'GCC Market'],
    },
  };
  const hit = mapById[b.id];
  return {
    ...b,
    channelLabelAr: channelLabel,
    hostNameAr: hit?.hostNameAr ?? 'Eng. Ahmed Omar Qeshawy',
    titleAr: hit?.titleAr ?? b.titleAr,
    subtitleAr: hit?.subtitleAr ?? b.subtitleAr,
    startedOrScheduledLabelAr:
      hit?.startedOrScheduledLabelAr ??
      (b.status === 'live' ? 'Streaming Live Now' : 'Scheduled Session'),
    topicTagsAr: hit?.topicTagsAr ?? b.topicTagsAr,
  };
}

export function translateCertificateEligibilityReason(
  eligibility: CertificateEligibility,
  lang: SiteLanguage
): string {
  if (lang === 'ar') return eligibility.reasonAr;
  if (eligibility.unlocked) {
    return 'Certificate unlocked and ready for download & QR verification.';
  }
  const parts: string[] = [];
  if (eligibility.remainingLessons > 0) {
    parts.push(
      eligibility.remainingLessons === 1
        ? '1 remaining lesson'
        : `${eligibility.remainingLessons} remaining lessons`
    );
  }
  if (eligibility.remainingAssignments > 0) {
    parts.push(
      eligibility.remainingAssignments === 1
        ? '1 remaining assignment'
        : `${eligibility.remainingAssignments} remaining assignments`
    );
  }
  return `Locked until completing: ${parts.join(' + ')}`;
}

export function translateForecastStatus(
  status: 'ahead' | 'on-track' | 'completed' | 'behind',
  lang: SiteLanguage
): string {
  if (lang === 'ar') {
    if (status === 'completed') return 'مكتمل بالكامل — الشهادة جاهزة';
    if (status === 'ahead') return 'سابق للجدول المستهدف';
    if (status === 'on-track') return 'على المسار المنضبط';
    return 'يحتاج زيادة الوتيرة الأسبوعية';
  }
  if (status === 'completed') return 'Completed — Certificate Ready';
  if (status === 'ahead') return 'Ahead of Target Schedule';
  if (status === 'on-track') return 'On Target Pace';
  return 'Increase Weekly Study Velocity';
}

/* ── Unlocked Course Player Bilingual Captions (`CC`) & Transcript ────────── */
export interface LessonCaptionCue {
  time: string;
  text: string;
}

export interface LessonCaptionsPayload {
  cues: LessonCaptionCue[];
  transcript: string;
}

export function buildLessonCaptions(
  lesson: {
    titleAr: string;
    titleEn: string;
    deliverableAr?: string;
    deliverableEn?: string;
    attachedTool?: string;
    durationLabel: string;
  },
  lang: SiteLanguage
): LessonCaptionsPayload {
  const tool = lesson.attachedTool?.trim() || (lang === 'en' ? 'ROI & Execution Sheet' : 'شيت التطبيق وقياس العائد');
  if (lang === 'en') {
    const deliverable =
      lesson.deliverableEn?.trim() || 'Submit the weekly execution worksheet inside your cohort lab';
    const cues: LessonCaptionCue[] = [
      {
        time: '00:00',
        text: `Welcome to "${lesson.titleEn}" (${lesson.durationLabel}). Let's frame the core market question before touching ad settings.`,
      },
      {
        time: '02:15',
        text: `Examining the real unit economics & signal flow inside live accounts so decisions rely on clean proof, not intuition.`,
      },
      {
        time: '04:40',
        text: `Open "${tool}" and plug in your campaign baseline numbers to spot waste or scale headroom immediately.`,
      },
      {
        time: '06:50',
        text: `Action step before next lesson: ${deliverable}.`,
      },
    ];
    return {
      cues,
      transcript: cues.map((c) => `[${c.time}] ${c.text}`).join(' '),
    };
  }

  const deliverableAr =
    lesson.deliverableAr?.trim() || 'ارفع ملف التطبيق العملي في خانة التكليفات داخل بروفايل الطالب';
  const cues: LessonCaptionCue[] = [
    {
      time: '00:00',
      text: `أهلاً بك في درس «${lesson.titleAr}» (${lesson.durationLabel}) — نبدأ بسؤال السوق الفعلي قبل لمس أي زر إعلاني.`,
    },
    {
      time: '02:15',
      text: `قراءة تدفّق البيانات والإحالة (Attribution) داخل الحساب الحقيقي لاتخاذ القرار بالأرقام الصافية لا بالتخمين.`,
    },
    {
      time: '04:40',
      text: `افتح أداة «${tool}» وطبّق أرقام حملتك مباشرة لرصد فرص التوفير أو التوسع الآمن.`,
    },
    {
      time: '06:50',
      text: `الخطوة المطلوبة قبل الدرس التالي: ${deliverableAr}.`,
    },
  ];
  return {
    cues,
    transcript: cues.map((c) => `[${c.time}] ${c.text}`).join(' '),
  };
}
