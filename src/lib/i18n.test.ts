import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildLessonCaptions,
  detectInitialSiteLanguage,
  getDirection,
  toggleSiteLanguage,
  translateCertificateEligibilityReason,
  translateCourseFilterTag,
  translateDiplomaSection,
  translateFaqEntry,
  translateFaqQuickKeywordLabel,
  translateFaqTopicLabel,
  translateForecastStatus,
  translateGlassPricingConfig,
  translateLiveBroadcast,
  translatePaidCourseItem,
  translateProgramItem,
  translatePublicNavItems,
  translateStudentAssignment,
  translateStudentCatalogItem,
  translateUnifiedCourseCard,
  translateUnifiedCourseFilterTabLabel,
} from './i18n';
import { PUBLIC_NAV_ITEMS } from './publicRoutes';
import { DEFAULT_SITE_CONTENT } from './siteContent';
import { DEFAULT_PRICING_CONFIG } from '../types/pricing';
import {
  STUDENT_COURSE_CATALOG,
  createDefaultStudentPortalState,
  evaluateCertificateUnlock,
  loadLiveBroadcasts,
} from './studentPortal';
import { buildUnifiedCourseLibrary } from './lecurveCoursesLayout';
import { buildDynamicFaqList } from './faqAccordion';
import { COURSE_FILTER_TAGS } from './courseCatalogFilter';

test('site language defaults to Arabic RTL and toggles cleanly to English LTR', () => {
  assert.equal(detectInitialSiteLanguage(), 'ar');
  assert.equal(detectInitialSiteLanguage('en'), 'en');
  assert.equal(getDirection('ar'), 'rtl');
  assert.equal(getDirection('en'), 'ltr');
  assert.equal(toggleSiteLanguage('ar'), 'en');
  assert.equal(toggleSiteLanguage('en'), 'ar');
});

test('public navigation translates cleanly to English while preserving routes', () => {
  const arNav = translatePublicNavItems(PUBLIC_NAV_ITEMS, 'ar');
  assert.equal(arNav, PUBLIC_NAV_ITEMS);

  const enNav = translatePublicNavItems(PUBLIC_NAV_ITEMS, 'en');
  assert.equal(enNav.length, PUBLIC_NAV_ITEMS.length);
  assert.equal(enNav[0].path, PUBLIC_NAV_ITEMS[0].path);
  assert.ok(enNav.every((item) => /[A-Za-z]/.test(item.label)));
});

test('course library cards, filter labels, programs, and paid courses translate accurately', () => {
  const sampleProgram = DEFAULT_SITE_CONTENT.courses.programs[0];
  const samplePaid = DEFAULT_SITE_CONTENT.courses.paidCourses[0];

  assert.equal(translateProgramItem(sampleProgram, 'ar'), sampleProgram);
  const enProgram = translateProgramItem(sampleProgram, 'en');
  assert.notEqual(enProgram.title, sampleProgram.title);
  assert.ok(enProgram.outcomes.length > 0);

  const enPaid = translatePaidCourseItem(samplePaid, 'en');
  assert.notEqual(enPaid.title, samplePaid.title);
  assert.ok(enPaid.highlights.length > 0);

  assert.equal(translateUnifiedCourseFilterTabLabel('all', 'en'), 'All Courses');
  const tagLabelEn = translateCourseFilterTag(COURSE_FILTER_TAGS[0], 'en');
  assert.ok(/[A-Za-z]/.test(tagLabelEn));

  const library = buildUnifiedCourseLibrary({
    programs: DEFAULT_SITE_CONTENT.courses.programs,
    paidCourses: DEFAULT_SITE_CONTENT.courses.paidCourses,
    currency: 'USD',
    rates: DEFAULT_SITE_CONTENT.pricing.rates,
    category: 'all',
    selectedTags: [],
    query: '',
  });
  const enCards = library.items.map((c) => translateUnifiedCourseCard(c, 'en'));
  assert.equal(enCards.length, library.items.length);
  assert.ok(enCards.every((c) => /[A-Za-z]/.test(c.title)));
});

test('Smart Marketer Diploma preserves 10 modules and 107 lessons when translated to English', () => {
  const diplomaAr = DEFAULT_SITE_CONTENT.diploma;
  const diplomaEn = translateDiplomaSection(diplomaAr, 'en');

  assert.equal(diplomaEn.modules.length, 10);
  const totalLessons = diplomaEn.modules.reduce((sum, m) => sum + m.lessons.length, 0);
  assert.equal(totalLessons, 107);
  assert.ok(diplomaEn.overview.taglineAr.includes('Learn the market'));
  assert.ok(diplomaEn.qeshSteps.every((s) => /[A-Za-z]/.test(s.titleAr)));
});

test('glass pricing config translates copy to English without altering prices or visual FX', () => {
  const enConfig = translateGlassPricingConfig(DEFAULT_PRICING_CONFIG, 'en');
  assert.equal(enConfig.water, DEFAULT_PRICING_CONFIG.water);
  assert.equal(enConfig.tilt, DEFAULT_PRICING_CONFIG.tilt);
  assert.equal(enConfig.plans.length, DEFAULT_PRICING_CONFIG.plans.length);
  assert.equal(enConfig.plans[0].oneTimePrice, DEFAULT_PRICING_CONFIG.plans[0].oneTimePrice);
  assert.equal(enConfig.plans[1].name, 'Smart Marketer Diploma');
  assert.equal(enConfig.plans[1].badge, 'Most Popular');
});

test('FAQ entries, topics, and quick keywords translate cleanly', () => {
  assert.equal(translateFaqTopicLabel('all', 'en'), 'All Questions');
  assert.equal(translateFaqQuickKeywordLabel('billing', 'en'), 'Billing & Pricing');

  const entries = buildDynamicFaqList(DEFAULT_SITE_CONTENT.proof.faqs);
  const enFirst = translateFaqEntry(entries[0], 'en');
  assert.ok(/[A-Za-z]/.test(enFirst.question));
  assert.ok(/[A-Za-z]/.test(enFirst.answer));
});

test('student portal catalog, assignments, live broadcasts, and certificate eligibility translate', () => {
  const portal = createDefaultStudentPortalState();
  const enItem = translateStudentCatalogItem(STUDENT_COURSE_CATALOG[0], 'en');
  assert.equal(enItem.categoryAr, 'Flagship Diploma');

  const enAsgn = translateStudentAssignment(portal.assignments[0], 'en');
  assert.ok(/[A-Za-z]/.test(enAsgn.titleAr));

  const broadcasts = loadLiveBroadcasts();
  const enBroadcast = translateLiveBroadcast(broadcasts[0], 'en');
  assert.ok(/[A-Za-z]/.test(enBroadcast.titleAr));

  const lockedEnrollment = portal.enrolledCourses.find((e) => e.completedLessons < e.totalLessons);
  assert.ok(lockedEnrollment);
  const eligibility = evaluateCertificateUnlock(lockedEnrollment, portal.assignments);
  const reasonEn = translateCertificateEligibilityReason(eligibility, 'en');
  assert.ok(reasonEn.startsWith('Locked until completing:'));

  assert.equal(translateForecastStatus('completed', 'en'), 'Completed — Certificate Ready');
});

test('buildLessonCaptions generates timestamped AR and EN cues plus full transcript', () => {
  const sampleLesson = {
    titleAr: 'هندسة حملات Meta وتحليل الإسناد',
    titleEn: 'Meta Campaign Architecture & Attribution Audit',
    deliverableAr: 'شيت تدقيق الحملات الأسبوعي',
    deliverableEn: 'Weekly Campaign Audit Sheet',
    attachedTool: 'Break-Even ROAS Calculator',
    durationLabel: '8m',
  };

  const enCaptions = buildLessonCaptions(sampleLesson, 'en');
  assert.equal(enCaptions.cues.length, 4);
  assert.equal(enCaptions.cues[0].time, '00:00');
  assert.ok(enCaptions.cues[0].text.includes(sampleLesson.titleEn));
  assert.ok(enCaptions.transcript.includes('[00:00]'));
  assert.ok(enCaptions.transcript.includes(sampleLesson.deliverableEn));

  const arCaptions = buildLessonCaptions(sampleLesson, 'ar');
  assert.equal(arCaptions.cues.length, 4);
  assert.ok(arCaptions.cues[0].text.includes(sampleLesson.titleAr));
  assert.ok(arCaptions.transcript.includes(sampleLesson.deliverableAr));
});
