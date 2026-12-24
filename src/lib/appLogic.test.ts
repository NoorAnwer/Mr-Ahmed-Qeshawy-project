import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_SMART_MARKETER_DIPLOMA,
  PLATFORM_MODULE_IDS,
  buildDiplomaCsv,
  buildDiplomaJson,
  cloneDefaultDiploma,
  computeDiplomaStats,
  filterDiplomaModulesAndLessons,
  generateNextLessonId,
  reorderArrayItem,
  sanitizeDiplomaData,
  sanitizeLessonVideoUrl,
} from '../data/smartMarketerDiploma';
import {
  DEFAULT_PRICING_CONFIG,
  buildPlanSelectionAction,
  cloneDefaultPricingConfig,
  computeMaxSavePercent,
  computePlanSavePercent,
  formatPlanPriceDisplay,
  reorderPlanFeatures,
  sanitizePricingConfig,
  setPopularPlan,
} from '../types/pricing';
import {
  PUBLIC_NAV_ITEMS,
  isNavLinkActive,
  normalizePublicPathname,
  parseRouteTarget,
  resolvePublicPage,
} from './publicRoutes';
import {
  buildRoiForecastSeries,
  formatCompactAxisValue,
  formatForecastCurrency,
} from './roiForecast';
import {
  STUDENT_SUCCESS_STORIES,
  filterSuccessStories,
  getSuccessStoryWindow,
  stepSuccessStoryIndex,
} from './studentSuccessStories';
import {
  advanceCourseLesson,
  computeStudentOverviewMetrics,
  createDefaultStudentPortalState,
  enrollStudentInCourse,
  evaluateCertificateUnlock,
  getRecommendedCoursesForStudent,
  isCourseUnlockedAfterPayment,
  mapPaymentTargetToStudentCourseIds,
  submitCourseAssignment,
  unlockCoursesAfterPayment,
} from './studentPortal';
import {
  convertPrice,
  formatPrice,
  validateCheckoutForm,
  validateConsultForm,
  isValidEmail,
  buildOrderInvoiceHtml,
  buildOrderWhatsAppMessage,
  buildConsultBriefHtml,
} from './pricing';
import {
  COURSES_HERO_SUCCESS_METRICS,
  computeCountUpValue,
  computeScrollCountUpFrame,
  computeStaggeredTiming,
  easeOutExpo,
  easeOutQuart,
  formatKpiFullText,
  formatKpiIndex,
  formatKpiNumber,
} from './kpiCountUp';
import {
  calculateRegionalInstallment,
  convertAmountAcrossCurrencies,
  detectRegionalCurrencyFromTimezone,
  formatExchangeRateLabel,
  getRankedPaymentMethodsForCurrency,
} from './currencyConverter';
import {
  CERTIFICATE_COURSE_CATALOG,
  buildCertificateRecord,
  buildCertificateSvgMarkup,
  buildCertificateVerificationUrl,
  buildDeterministicQrMatrix,
  buildPrintableCertificateHtml,
  generateCertificateSerial,
  getCertificateDistinction,
  validateCertificateInput,
} from './certificateGenerator';
import {
  DEFAULT_LIVE_COUNTER_CONFIG,
  buildCourseCounterCatalog,
  computeCatalogSummaryTotals,
  computeLiveCounterSnapshot,
  sanitizeLiveCounterConfig,
  stepLiveStudentTick,
} from './liveCounter';
import {
  SAMPLE_VERIFICATION_IDS,
  getVerifiableCertificatesRegistry,
  isCertificateIdFormatValid,
  normalizeCertificateId,
  verifyCertificateById,
} from './certificateVerification';
import {
  buildRetroDotMatrix,
  computeDotIntensity,
} from './retroDotMatrix';
import {
  ROI_CHANNEL_PRESETS,
  buildRoiPresetInput,
  simulateAdSpendRoi,
} from './roiSimulator';
import {
  ATTRIBUTION_MODELS,
  REGIONAL_ATTRIBUTION_PRESETS,
  buildAttributionPresetInput,
  getPresetIdForCurrency,
  simulateMultiChannelAttribution,
} from './multiChannelAttribution';
import {
  buildSiteSeoJsonLd,
  serializeJsonLd,
} from './seoSchema';
import {
  DEFAULT_WEBSITE_PALETTE,
  WEBSITE_PALETTE_PRESETS,
  buildAdminDashboardCssVars,
  computeContrastRatio,
  deriveDarkerAccent,
  deriveLighterAccent,
  evaluateContrastBadge,
  getContrastInkForHex,
  getWebsitePalettePreset,
  isValidHexColor,
  normalizeWebsitePalette,
} from './siteThemePalette';
import {
  VERIFIED_STUDENT_REVIEWS,
  computeReviewsSummary,
  filterStudentReviews,
  getCarouselWindow,
  mergeCmsTestimonialsIntoReviews,
  stepCarouselIndex,
} from './studentReviews';
import {
  computeCircleRingCircumference,
  computeCircleRingOffset,
  computeScrollProgressState,
  isInternalPublicPath,
  isScrollComplete,
} from './scrollProgress';
import {
  DEFAULT_PAID_COURSES,
  buildSafePaymentGatewayUrl,
  detectReelPlatform,
  extractSafeVideoEmbedUrl,
  isDirectPlayableVideoUrl,
  isValidExternalHttpsUrl,
  partitionVideosByTier,
} from './mediaLibrary';
import {
  parseUtmParams,
  createTrackingPayload,
  buildWhatsAppUrl,
} from './tracking';
import {
  PROGRAMS,
  filterPrograms,
  AUDIENCE_SEGMENTS,
  FAQ_ITEMS,
  filterFaqItems,
} from './data';
import {
  COURSE_FILTER_TAGS,
  computeCourseTagCounts,
  filterCourseCatalog,
  getProgramTags,
  toggleCourseTag,
} from './courseCatalogFilter';
import {
  FAQ_QUICK_KEYWORDS,
  buildCoursesFaqSchemaJsonLd,
  buildDynamicFaqList,
  computeFaqTopicCounts,
  filterDynamicFaqs,
  serializeCoursesFaqSchema,
} from './faqAccordion';
import {
  areCourseAssignmentsCompleted,
  buildStudentProgressAnalytics,
  clampVelocityTarget,
  computeProjectedCompletion,
} from './studentAnalytics';
import {
  buildCertificatePdfFilename,
  buildHighResCertificateSvgForPdf,
} from './certificatePdfExporter';
import {
  BUSINESS_MODEL_PRESETS,
  buildBusinessModelInput,
  calculateGrowthMetrics,
  computeCacHealthPercent,
  computeMediaBuyerKpis,
  REGIONAL_CALCULATOR_PRESETS,
  gradeSampleAssignment,
  buildScalingProjection,
  buildUnitEconomicsBreakdown,
  formatCalculatorSummaryText,
  createBudgetScenarioSlot,
  buildScaledBudgetVariant,
  compareBudgetScenarios,
  formatScenarioComparisonSummary,
  buildScenarioComparisonCsv,
} from './growthLabTools';
import {
  HERO_REGIONAL_TRUST_CITIES,
  REGIONAL_TRUST_BADGES,
  computeHeroRegionalCitySnapshot,
  filterTrustBadgesByCity,
} from './trustBadges';
import {
  GRADUATE_TESTIMONIALS,
  computeRatingBreakdown,
  filterGraduates,
  filterGraduatesByCity,
  formatVideoTime,
  summarizeGraduates,
} from './graduateTestimonials';
import {
  COHORT_TIMEZONES,
  COHORT_TRACKS,
  computeCountdownParts,
  computeSeatAvailability,
  formatSessionLocalTime,
  resolveCohortTargetMs,
} from './cohortSchedule';
import {
  BOOK_3D_LIMITS,
  BOOK_3D_REST,
  BOOK_FULLSCREEN_ZOOM,
  applyBookDragDelta,
  clampBookAngles,
  clampBookZoom,
  computeBookGlare,
  computeBookShadowOffset,
  computeGyroTiltAngles,
  computeMouseTiltAngles,
  computeResponsiveDragSensitivity,
  isBookBackFacing,
  lerpBookAngles,
  normalizePointerToStage,
  shouldTreatAsBookClick,
  stepPlaybookIndex,
} from './book3d';
import {
  DEFAULT_SITE_CONTENT,
  isSafeUrl,
  sanitizeUrl,
  mergeSiteSection,
  formatDynamicPrice,
  formatDynamicPriceParts,
} from './siteContent';
import {
  isValidSocialPlatform,
  createOAuthState,
  consumeOAuthState,
  saveProviderToken,
  getSessionTokens,
  removeProviderToken,
  isAllowedRequestOrigin,
  getExpectedOrigin,
} from '../../server/socialOAuth';
import {
  rdfHex,
  rdfPack,
  rdfDither,
  rdfRidgeline,
  rdfElevation,
} from '../components/RidgelineDitherFooter';
import {
  buildTraineeProfileFromGoogleUser,
  hexToRgbNormalized,
  mapFirebaseAuthErrorToArabic,
  validateAdminLoginInput,
  validateTraineeAuthForm,
} from './adminLoginUtils';
import {
  DEFAULT_PDF_OPTIONS,
  buildAnalyticsPdfDocument,
  buildAudienceChartSvg,
  buildChannelDonutSvg,
  buildChartSvgById,
  buildGrowthGaugeSvg,
  buildHeatmapSvg,
  sanitizeExportFilename,
  type AnalyticsReportSnapshot,
} from './adminAnalyticsExport';
import {
  DATE_RANGE_OPTIONS,
  computeFilteredAnalytics,
  getDateRangeMeta,
} from './adminAnalyticsRange';
import {
  SITE_THEME_STORAGE_KEY,
  resolveInitialSiteTheme,
  toggleSiteTheme,
} from './themeMode';
import {
  buildOutcomesJourneySteps,
  buildUnifiedCourseLibrary,
  buildUnifiedDiplomaChartData,
  computeActiveJourneyNodes,
} from './lecurveCoursesLayout';
import {
  formatPdfCurrency,
  formatPdfPercentDelta,
  toScenarioPdfLabel,
  buildScenarioExecutiveNarrative,
  buildScenarioComparisonChartSvg,
  buildScenarioComparisonPdfDocument,
} from './scenarioComparisonPdf';
import {
  mapCityToCode,
  sanitizeOrderLeadPayload,
  sanitizeConsultLeadPayload,
  generateOrderId,
  generateConsultRefId,
  sanitizeAdminOrderPayload,
  sanitizeAdminConsultPayload,
  filterOrderLeads,
  filterConsultLeads,
  computeCrmKpis,
  buildOrderFollowUpWhatsAppUrl,
  buildConsultFollowUpWhatsAppUrl,
  buildCrmOrdersCsv,
  buildCrmConsultLeadsCsv,
  type OrderLeadRecord,
  type ConsultLeadRecord,
} from './crmLeads';
import {
  normalizeYouTubeChannelTarget,
  parseIsoDurationToSeconds,
  formatVideoDuration,
  computeYouTubeEngagementRate,
  summarizeYouTubeDailyAnalytics,
} from '../../server/youtubeApi';
import {
  computeYouTubeSnapshotDeltas,
  type YouTubeSnapshotRecord,
} from './youtubeLive';
import {
  DEFAULT_MARKETING_DATA,
  slugifyMarketerName,
  normalizePromoCode,
  generateDiscountCode,
  buildAffiliateLink,
  detectTrafficChannelFromVisit,
  parseReferralFromSearch,
  inferBuyerLocationFromCurrency,
  inferTrafficChannelFromOrder,
  sanitizeMarketingSectionData,
  validateAndApplyDiscountCode,
  computeMarketerProfiles,
  computeChannelBreakdown,
  buildSalesTrendSeries,
  mergeLiveAndLocalOrders,
  buildMarketingCsv,
  buildMarketerProfileCsv,
  buildMarketingReportPdfBytes,
  buildMarketerProfilePdfDoc,
} from './marketingAffiliate';
import {
  isValidTrafficChannel,
  recordWebsiteVisit,
  getMarketingTrafficSnapshot,
} from '../../server/marketingTraffic';

test('currency conversion and formatting work accurately across USD, EGP, SAR, and AED', () => {
  assert.equal(convertPrice(29, 'USD'), 29);
  assert.equal(convertPrice(29, 'EGP'), 1450);
  assert.equal(convertPrice(149, 'SAR'), Math.round(149 * 3.75));
  assert.equal(convertPrice(249, 'AED'), Math.round(249 * 3.67));
  assert.equal(formatPrice(149, 'USD'), '$149');
  assert.equal(formatPrice(249, 'EGP'), '12,450 ج.م');
  assert.ok(formatPrice(149, 'SAR').endsWith('ر.س'));
  assert.ok(formatPrice(249, 'AED').endsWith('د.إ'));

  const customRates = { EGP: 52, SAR: 3.8, AED: 3.7 };
  assert.equal(formatDynamicPrice(100, 'EGP', customRates), '5,200 ج.م');
  assert.deepEqual(formatDynamicPriceParts(100, 'SAR', customRates), {
    numberText: '380',
    suffixText: 'ر.س',
  });
});

test('checkout form validation rejects invalid inputs and accepts valid data', () => {
  const invalid = validateCheckoutForm({
    fullName: 'أ',
    email: 'not-an-email',
    phone: '123',
    paymentMethod: 'card',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.fullName);
  assert.ok(invalid.errors.email);
  assert.ok(invalid.errors.phone);

  const valid = validateCheckoutForm({
    fullName: 'محمود عبدالرحمن',
    email: 'mahmoud@example.com',
    phone: '+201060623482',
    paymentMethod: 'mada',
  });
  assert.equal(valid.valid, true);
  assert.deepEqual(valid.errors, {});
});

test('invoice HTML, consult brief HTML, and WhatsApp order message escape & format correctly', () => {
  const html = buildOrderInvoiceHtml({
    orderId: 'QSH-123456',
    issuedAt: '2026-12-19',
    fullName: 'أحمد <script>alert(1)</script>',
    email: 'ahmed@example.com',
    phone: '+966501234567',
    planId: 'advanced-cohort',
    planName: 'الكورس المتقدم',
    billingNote: 'دفعة 8 أسابيع',
    includes: ['حاسبة ROAS', 'تقييم شخصي'],
    priceUsd: 249,
    currency: 'SAR',
    paymentMethodLabel: 'Mada (مدى)',
  });
  assert.ok(html.includes('QSH-123456'));
  assert.ok(!html.includes('<script>alert(1)</script>'));
  assert.ok(html.includes('&lt;script&gt;'));

  const waMsg = buildOrderWhatsAppMessage({
    orderId: 'QSH-123456',
    issuedAt: '2026-12-19',
    fullName: 'أحمد',
    email: 'ahmed@example.com',
    phone: '+966501234567',
    planId: 'advanced-cohort',
    planName: 'الكورس المتقدم',
    billingNote: 'دفعة 8 أسابيع',
    includes: [],
    priceUsd: 249,
    currency: 'SAR',
    paymentMethodLabel: 'Mada (مدى)',
  });
  assert.ok(waMsg.includes('QSH-123456'));
  assert.ok(waMsg.includes('SAR'));

  const consultHtml = buildConsultBriefHtml({
    refId: 'QSH-CNS-9911',
    issuedAt: '2026-12-19',
    fullName: 'خالد الشريف',
    company: 'الشريف للمقاولات',
    city: 'الرياض',
    service: 'تأسيس PMO',
    phone: '+966501234567',
    notes: 'بناء مكتب PMO',
  });
  assert.ok(consultHtml.includes('QSH-CNS-9911'));
  assert.ok(consultHtml.includes('الرياض'));
});

test('consulting form validation and email validator behave deterministically', () => {
  assert.equal(isValidEmail('info@qeshawy.com'), true);
  assert.equal(isValidEmail('invalid@domain'), false);

  const badConsult = validateConsultForm({
    fullName: '',
    company: 'شركة',
    city: 'الرياض',
    service: '',
    phone: 'abc',
    notes: '',
  });
  assert.equal(badConsult.valid, false);
  assert.ok(badConsult.errors.fullName);
  assert.ok(badConsult.errors.service);
  assert.ok(badConsult.errors.phone);

  const goodConsult = validateConsultForm({
    fullName: 'خالد الشريف',
    company: 'الشريف للمقاولات',
    city: 'الرياض',
    service: 'تأسيس PMO',
    phone: '+966501234567',
    notes: 'نرغب في تأسيس مكتب PMO للربع القادم',
  });
  assert.equal(goodConsult.valid, true);
});

test('UTM parameter parsing and WhatsApp URL builder preserve attribution', () => {
  const utm = parseUtmParams('?utm_source=meta&utm_medium=cpc&utm_campaign=growth_2026&ignored=1');
  assert.deepEqual(utm, {
    utm_source: 'meta',
    utm_medium: 'cpc',
    utm_campaign: 'growth_2026',
  });

  const payload = createTrackingPayload('InitiateCheckout', { plan: 'advanced-cohort', value: 249 }, utm);
  assert.equal(payload.event, 'InitiateCheckout');
  assert.equal(payload.utm.utm_source, 'meta');
  assert.equal(payload.data.value, 249);

  const waUrl = buildWhatsAppUrl('مرحباً، أرغب في استشارة PMO', utm);
  assert.ok(waUrl.startsWith('https://wa.me/201060623482?text='));
  assert.ok(decodeURIComponent(waUrl).includes('meta / growth_2026'));
});

test('program filtering and audience segment routing cover all categories', () => {
  assert.equal(filterPrograms(PROGRAMS, 'all').length, 4);
  assert.equal(filterPrograms(PROGRAMS, 'growth').length, 1);
  assert.equal(filterPrograms(PROGRAMS, 'pmo').length, 1);
  assert.equal(filterPrograms(PROGRAMS, 'branding').length, 1);
  assert.equal(filterPrograms(PROGRAMS, 'mentorship').length, 1);

  assert.equal(AUDIENCE_SEGMENTS.length, 5);
  for (const seg of AUDIENCE_SEGMENTS) {
    const matched = PROGRAMS.find((p) => p.id === seg.recommendedProgramId);
    assert.ok(matched, `Segment ${seg.id} must map to a valid program`);
  }
});

test('FAQ real-time search handles Arabic normalization, English acronyms, and empty results', () => {
  assert.equal(filterFaqItems(FAQ_ITEMS, '').length, FAQ_ITEMS.length);
  assert.equal(filterFaqItems(FAQ_ITEMS, '   ').length, FAQ_ITEMS.length);

  const toolsMatch = filterFaqItems(FAQ_ITEMS, 'الادوات');
  assert.ok(toolsMatch.length >= 1);
  assert.ok(toolsMatch.some((i) => i.question.includes('الأدوات')));

  const certMatch = filterFaqItems(FAQ_ITEMS, 'الشهاده');
  assert.equal(certMatch.length, 1);
  assert.ok(certMatch[0].question.includes('الشهادة'));

  const paymentMatch = filterFaqItems(FAQ_ITEMS, 'instapay');
  assert.equal(paymentMatch.length, 1);
  assert.ok(paymentMatch[0].question.includes('الدفع'));

  const pmoMatch = filterFaqItems(FAQ_ITEMS, 'pmo');
  assert.ok(pmoMatch.length >= 2);

  assert.equal(filterFaqItems(FAQ_ITEMS, 'كلمة غير موجودة تماما 999').length, 0);
});

test('ROAS/CAC calculator computes profitability, break-even, LTV, scaling projections, and regional presets accurately', () => {
  assert.equal(REGIONAL_CALCULATOR_PRESETS.length, 5);
  const profitable = calculateGrowthMetrics({
    currency: 'SAR',
    adSpend: 10000,
    orders: 200,
    aov: 200,
    grossMarginPct: 50,
  });
  assert.equal(profitable.revenue, 40000);
  assert.equal(profitable.roas, 4);
  assert.equal(profitable.cac, 50);
  assert.equal(profitable.breakEvenRoas, 2);
  assert.equal(profitable.maxAllowableCac, 100);
  assert.equal(profitable.netProfit, 10000);
  assert.equal(profitable.ltv, 100);
  assert.equal(profitable.ltvToCac, 2);
  assert.equal(profitable.status, 'profitable');

  // Full funnel & LTV mode with fulfillment fees and repeat purchases
  const advanced = calculateGrowthMetrics({
    currency: 'SAR',
    adSpend: 10000,
    orders: 200,
    aov: 200,
    grossMarginPct: 50,
    fulfillmentFeePerOrder: 20,
    repeatPurchases: 2.5,
    conversionRatePct: 2,
  });
  // Contribution per order = 200 * 0.5 - 20 = 80
  assert.equal(advanced.maxAllowableCac, 80);
  assert.equal(advanced.totalFulfillmentFees, 4000);
  assert.equal(advanced.netProfit, 6000);
  assert.equal(advanced.ltv, 200);
  assert.equal(advanced.ltvToCac, 4);
  assert.equal(advanced.estimatedClicks, 10000);
  assert.equal(advanced.impliedCpc, 1);

  const losing = calculateGrowthMetrics({
    currency: 'USD',
    adSpend: 5000,
    orders: 20,
    aov: 100,
    grossMarginPct: 30,
  });
  assert.equal(losing.status, 'losing');
  assert.ok(losing.netProfit < 0);

  // Unit economics breakdown includes fulfillment bar when fees > 0
  const breakdownWithFees = buildUnitEconomicsBreakdown(
    {
      currency: 'SAR',
      adSpend: 10000,
      orders: 200,
      aov: 200,
      grossMarginPct: 50,
      fulfillmentFeePerOrder: 20,
    },
    advanced
  );
  assert.equal(breakdownWithFees.length, 5);
  assert.equal(breakdownWithFees.find((b) => b.id === 'fees')?.amount, 4000);

  // Scaling projection with diminishing returns vs linear scaling
  const linearScale = buildScalingProjection(
    {
      currency: 'SAR',
      adSpend: 10000,
      orders: 200,
      aov: 200,
      grossMarginPct: 50,
    },
    { applyDiminishingReturns: false }
  );
  const saturatedScale = buildScalingProjection(
    {
      currency: 'SAR',
      adSpend: 10000,
      orders: 200,
      aov: 200,
      grossMarginPct: 50,
    },
    { applyDiminishingReturns: true }
  );
  assert.equal(linearScale.length, 5);
  assert.ok(
    linearScale[3].netProfit > saturatedScale[3].netProfit,
    '2x linear scaling must yield higher net profit than diminishing-returns scaling'
  );

  // Summary formatter includes ROAS, CAC, and LTV:CAC
  const summary = formatCalculatorSummaryText(
    {
      currency: 'SAR',
      adSpend: 10000,
      orders: 200,
      aov: 200,
      grossMarginPct: 50,
    },
    profitable
  );
  assert.ok(summary.includes('4.00x'));
  assert.ok(summary.includes('LTV:CAC'));
});

test('sample capstone grader evaluates rubric criteria and pass threshold (75+)', () => {
  const perfect = gradeSampleAssignment({
    attribution: 'attr-correct',
    cpm_cpa: 'cpm-correct',
    scaling: 'scale-correct',
  });
  assert.equal(perfect.totalScore, 100);
  assert.equal(perfect.maxScore, 100);
  assert.equal(perfect.passed, true);

  const failing = gradeSampleAssignment({
    attribution: 'attr-wrong',
    cpm_cpa: 'cpm-wrong',
    scaling: 'scale-wrong',
  });
  assert.equal(failing.totalScore, 0);
  assert.equal(failing.passed, false);
});

test('CMS URL sanitization blocks dangerous schemes and mergeSiteSection preserves defaults', () => {
  assert.equal(isSafeUrl('https://youtube.com/@qeshawy'), true);
  assert.equal(isSafeUrl('/src/assets/hero-studio.png'), true);
  assert.equal(isSafeUrl('javascript:alert(1)'), false);
  assert.equal(isSafeUrl('data:text/html,<script>alert(1)</script>'), false);
  assert.equal(isSafeUrl('//evil.example.com/phish'), false);
  assert.equal(sanitizeUrl('javascript:void(0)', '/fallback.png'), '/fallback.png');

  const merged = mergeSiteSection(DEFAULT_SITE_CONTENT, 'pricing', {
    rates: { EGP: 55, SAR: 3.75, AED: 3.67 },
  });
  assert.equal(merged.pricing.rates.EGP, 55);
  assert.equal(merged.pricing.plans['starter-toolkit'].priceUsd, 29);
});

test('server OAuth state/nonce verification, platform validation, and session token store work securely', () => {
  assert.equal(isValidSocialPlatform('youtube'), true);
  assert.equal(isValidSocialPlatform('meta'), true);
  assert.equal(isValidSocialPlatform('unknown_network'), false);

  const { state, nonce } = createOAuthState('youtube');
  // Wrong nonce must fail and consume state
  const { state: s2, nonce: n2 } = createOAuthState('linkedin');
  assert.equal(consumeOAuthState(s2, 'wrong-nonce'), null);
  assert.equal(consumeOAuthState(s2, n2), null);

  // Valid state + nonce succeeds once, replay fails
  assert.equal(consumeOAuthState(state, nonce), 'youtube');
  assert.equal(consumeOAuthState(state, nonce), null);

  // Session token lifecycle
  const sid = 'test-session-123';
  saveProviderToken(sid, 'meta', 'tok-abc');
  assert.equal(getSessionTokens(sid).meta?.accessToken, 'tok-abc');
  removeProviderToken(sid, 'meta');
  assert.equal(getSessionTokens(sid).meta, undefined);

  // Origin check
  const expected = getExpectedOrigin();
  assert.equal(isAllowedRequestOrigin(expected), true);
  assert.equal(isAllowedRequestOrigin('https://evil.example.com'), false);
  assert.equal(isAllowedRequestOrigin(undefined), false);
});

test('Ridgeline Dither Footer pure color, Bayer dither, ridgeline, and elevation math work deterministically', () => {
  assert.deepEqual(rdfHex('#10B981'), [16, 185, 129]);
  assert.deepEqual(rdfHex('#0f0'), [0, 255, 0]);
  assert.equal(rdfHex('not-a-color'), null);

  assert.equal(rdfPack([16, 185, 129]) >>> 24, 255);
  assert.equal(rdfDither(0, 7, 0.01), 0);
  assert.equal(rdfDither(1, 7, 0.99), 6);

  const ridge = rdfRidgeline(120, 80, 2, 6, 19, 8);
  assert.equal(ridge.length, 120 + 16);
  for (let i = 0; i < ridge.length; i++) {
    assert.ok(Number.isFinite(ridge[i]));
  }

  const highPeak = rdfElevation(10, 100, 0, 6);
  const lowValley = rdfElevation(90, 100, 5, 6);
  assert.ok(highPeak > lowValley);
});

test('Admin Smokey Login helpers normalize WebGL hex colors, validate form inputs, and map Firebase errors to Arabic', () => {
  const [r, g, b] = hexToRgbNormalized('#10B981');
  assert.ok(Math.abs(r - 16 / 255) < 1e-6);
  assert.ok(Math.abs(g - 185 / 255) < 1e-6);
  assert.ok(Math.abs(b - 129 / 255) < 1e-6);

  // Shorthand hex & invalid fallback
  assert.deepEqual(hexToRgbNormalized('#fff'), [1, 1, 1]);
  const fallback = hexToRgbNormalized('invalid');
  assert.ok(Math.abs(fallback[1] - 185 / 255) < 1e-6);

  // Form validation
  const emptyRes = validateAdminLoginInput('', '');
  assert.equal(emptyRes.valid, false);
  assert.ok(emptyRes.errors.email);
  assert.ok(emptyRes.errors.password);

  const shortPass = validateAdminLoginInput('admin@qeshawy.com', '123');
  assert.equal(shortPass.valid, false);
  assert.equal(shortPass.errors.email, undefined);
  assert.ok(shortPass.errors.password);

  const validRes = validateAdminLoginInput('info@qeshawy.com', 'qeshawy2026');
  assert.equal(validRes.valid, true);
  assert.deepEqual(validRes.errors, {});

  // Arabic Firebase error mapping
  assert.ok(
    mapFirebaseAuthErrorToArabic(new Error('Firebase: Error (auth/invalid-credential).')).includes(
      'بيانات الدخول غير صحيحة'
    )
  );
  assert.ok(
    mapFirebaseAuthErrorToArabic(new Error('auth/popup-closed-by-user')).includes('إغلاق نافذة')
  );
  assert.ok(
    mapFirebaseAuthErrorToArabic(new Error('auth/operation-not-allowed')).includes('Google')
  );
});

test('Business model benchmark presets (E-commerce, B2B Lead Gen, SaaS) scale accurately across currencies', () => {
  assert.equal(BUSINESS_MODEL_PRESETS.length, 3);
  assert.deepEqual(
    BUSINESS_MODEL_PRESETS.map((m) => m.id),
    ['ecommerce', 'b2b', 'saas']
  );

  const ecomUsd = buildBusinessModelInput('ecommerce', 'USD');
  const b2bUsd = buildBusinessModelInput('b2b', 'USD');
  const saasUsd = buildBusinessModelInput('saas', 'USD');

  // Relative gross margin hierarchy: SaaS > B2B > E-commerce
  assert.ok(saasUsd.grossMarginPct > b2bUsd.grossMarginPct);
  assert.ok(b2bUsd.grossMarginPct > ecomUsd.grossMarginPct);

  // All 3 benchmarks yield healthy profitable unit economics
  const ecomMetrics = calculateGrowthMetrics(ecomUsd);
  const b2bMetrics = calculateGrowthMetrics(b2bUsd);
  const saasMetrics = calculateGrowthMetrics(saasUsd);

  assert.equal(ecomMetrics.status, 'profitable');
  assert.equal(b2bMetrics.status, 'profitable');
  assert.equal(saasMetrics.status, 'profitable');
  assert.ok(saasMetrics.ltvToCac >= 5);

  // Regional currency scaling preserves ROAS ratio while scaling spend & AOV into SAR / EGP / AED
  const ecomSar = buildBusinessModelInput('ecommerce', 'SAR');
  const ecomSarMetrics = calculateGrowthMetrics(ecomSar);
  assert.equal(ecomSar.currency, 'SAR');
  assert.ok(ecomSar.adSpend > ecomUsd.adSpend);
  assert.ok(Math.abs(ecomSarMetrics.roas - ecomMetrics.roas) < 0.25);

  const b2bEgp = buildBusinessModelInput('b2b', 'EGP');
  assert.equal(b2bEgp.currency, 'EGP');
  assert.ok(b2bEgp.aov > b2bUsd.aov * 30);

  // CAC health gauge percentage helper
  assert.equal(computeCacHealthPercent(0, 100), 0);
  assert.equal(computeCacHealthPercent(50, 100), 50);
  assert.equal(computeCacHealthPercent(150, 100), 100);
  assert.equal(computeCacHealthPercent(10, 0), 100);
});

test('Scenario comparison mode evaluates two media buying budgets side by side with deltas, winner, and mixed-currency normalization', () => {
  const slotA = createBudgetScenarioSlot('A', 'خطة الاختبار', {
    currency: 'USD',
    adSpend: 5000,
    orders: 200,
    aov: 100,
    grossMarginPct: 50,
    repeatPurchases: 1.5,
  });
  // Scenario A: Rev = 20,000, Gross = 10,000, Net = 5,000, ROAS = 4.0, CAC = 25

  const slotB = createBudgetScenarioSlot('B', 'خطة التوسع', {
    currency: 'USD',
    adSpend: 10000,
    orders: 450,
    aov: 100,
    grossMarginPct: 50,
    repeatPurchases: 1.5,
  });
  // Scenario B: Rev = 45,000, Gross = 22,500, Net = 12,500, ROAS = 4.5, CAC = 22.22

  const cmp = compareBudgetScenarios(slotA, slotB);
  assert.equal(cmp.winner, 'B');
  assert.equal(cmp.betterRoasSlot, 'B');
  assert.equal(cmp.lowerCacSlot, 'B');
  assert.equal(cmp.mixedCurrency, false);
  assert.equal(cmp.adSpendDelta, 5000);
  assert.equal(cmp.ordersDelta, 250);
  assert.equal(cmp.revenueDelta, 25000);
  assert.equal(cmp.netProfitDelta, 7500);
  assert.ok(Math.abs(cmp.roasDelta - 0.5) < 1e-6);
  assert.ok(cmp.cacDelta < 0);
  assert.equal(cmp.chartRows.length, 4);
  assert.equal(cmp.chartRows.find((r) => r.id === 'netProfit')?.scenarioA, 5000);
  assert.equal(cmp.chartRows.find((r) => r.id === 'netProfit')?.scenarioB, 12500);

  // Tie detection when both budgets are identical
  const slotBIdentical = createBudgetScenarioSlot('B', 'نسخة مطابقة', slotA.input);
  const tieCmp = compareBudgetScenarios(slotA, slotBIdentical);
  assert.equal(tieCmp.winner, 'tie');
  assert.equal(tieCmp.netProfitDelta, 0);

  // Mixed-currency normalization (USD vs SAR)
  const slotBSar = createBudgetScenarioSlot('B', 'ميزانية الرياض', {
    currency: 'SAR',
    adSpend: 18750, // ~5,000 USD at 3.75
    orders: 260,
    aov: 375, // ~100 USD at 3.75
    grossMarginPct: 50,
  });
  const mixedCmp = compareBudgetScenarios(slotA, slotBSar);
  assert.equal(mixedCmp.mixedCurrency, true);
  assert.equal(mixedCmp.displayCurrency, 'USD');
  assert.equal(mixedCmp.winner, 'B');

  // Scaled variant builder produces higher spend and projected orders
  const scaled = buildScaledBudgetVariant(slotA.input, 2, 10, 5);
  assert.equal(scaled.adSpend, 10000);
  assert.equal(scaled.aov, 105);
  assert.ok(scaled.orders > slotA.input.orders);

  // Summary & CSV output contain both scenario names and delta header
  const summaryText = formatScenarioComparisonSummary(slotA, slotB, cmp);
  assert.ok(summaryText.includes('خطة الاختبار'));
  assert.ok(summaryText.includes('خطة التوسع'));

  const csvText = buildScenarioComparisonCsv(slotA, slotB, cmp, 'أحمد');
  assert.ok(csvText.startsWith('\uFEFF'));
  assert.ok(csvText.includes('Delta (B - A)'));
  assert.ok(csvText.includes('خطة التوسع'));
});

test('Admin analytics SVG chart builders, filename sanitizer, and jsPDF report engine generate valid outputs', () => {
  assert.equal(
    sanitizeExportFilename('Qeshawy Report 2026 / Q4!'),
    'qeshawy-report-2026-q4'
  );
  assert.equal(sanitizeExportFilename('!!!', 'fallback-report'), 'fallback-report');

  const sampleSnapshot: AnalyticsReportSnapshot = {
    reportTitle: 'Qeshawy Growth & Social <Live> Report',
    generatedAtIso: '2026-12-19T14:30:00.000Z',
    ownerName: 'Eng. Ahmed Qeshawy',
    scope: 'all',
    scopeLabel: 'All Channels',
    year: 2026,
    isCurrentYear: true,
    currentMonthIndex: 9,
    activeLearners: 560,
    connectedAccountsCount: 3,
    growthScore: 90,
    growthScoreDelta: 4,
    kpis: {
      totalFollowers: 24800,
      totalViews: 142500,
      publishedAssets: 128,
      engagementRatePct: 5.4,
    },
    months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    monthlySeriesK: [32.6, 37.7, 43.9, 41.3, 51.2, 61.1, 57.0, 64.0, 70.9, 81.0, 87.6, 95.7],
    prevMonthlySeriesK: [22.5, 25.8, 30.4, 28.9, 34.9, 42.0, 39.4, 43.9, 48.9, 53.9, 59.1, 67.0],
    days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    dayparts: ['12 AM – 8 AM', '8 AM – 12 PM', '12 PM – 4 PM', '4 PM – 12 AM'],
    heatmapMatrix: [
      [1560, 1430, 1510, 1730, 2000, 2520, 2320],
      [5650, 5230, 6130, 5610, 5200, 7400, 8030],
      [7220, 6930, 7810, 8530, 8160, 10420, 11010],
      [11220, 10390, 12130, 11640, 10180, 9050, 11070],
    ],
    channelParts: [
      { label: 'YouTube <@qeshawy>', value: 54000 },
      { label: 'LinkedIn Executive', value: 26000 },
      { label: 'Instagram & TikTok', value: 19500 },
    ],
    channelTotal: 99500,
    channelDelta: 0.118,
    platforms: [
      {
        platformId: 'youtube',
        displayName: 'YouTube',
        connected: true,
        accountName: '@qeshawy',
        followers: 15200,
        views: 98400,
        postsCount: 84,
        engagementRate: 6.1,
      },
      {
        platformId: 'linkedin',
        displayName: 'LinkedIn',
        connected: false,
        followers: 0,
        views: 0,
        postsCount: 0,
        engagementRate: 0,
      },
    ],
    executiveNotes: 'Strong Q4 growth across Riyadh & Cairo cohorts.',
  };

  // Audience SVG (light vs dark theme)
  const audLight = buildAudienceChartSvg(sampleSnapshot, 'light');
  const audDark = buildAudienceChartSvg(sampleSnapshot, 'dark');
  assert.ok(audLight.svg.startsWith('<svg xmlns="http://www.w3.org/2000/svg"'));
  assert.ok(audLight.svg.includes('fill="#FFFFFF"'));
  assert.ok(audDark.svg.includes('fill="#0F172A"'));
  assert.ok(audLight.svg.includes('81.0k'));

  // Heatmap SVG
  const heatSvg = buildHeatmapSvg(sampleSnapshot, 'light');
  assert.ok(heatSvg.svg.includes('Audience Peak Hours'));
  assert.ok(heatSvg.svg.includes('12.1k'));

  // Channel Donut SVG escapes XML characters cleanly
  const donutSvg = buildChannelDonutSvg(sampleSnapshot, 'light');
  assert.ok(donutSvg.svg.includes('YouTube &lt;@qeshawy&gt;'));
  assert.ok(!donutSvg.svg.includes('<@qeshawy>'));
  assert.ok(donutSvg.svg.includes('99,500'));

  // Growth Gauge SVG
  const gaugeSvg = buildGrowthGaugeSvg(sampleSnapshot);
  assert.ok(gaugeSvg.svg.includes('>90</text>'));
  assert.ok(gaugeSvg.svg.includes('3 live OAuth channel(s)'));

  // Dispatcher builds expected filename slugs
  const byId = buildChartSvgById('channels', sampleSnapshot, 'dark');
  assert.equal(byId.baseFilename, 'qeshawy-channel-split-all-2026');

  // Real binary jsPDF generation
  const fullPdf = buildAnalyticsPdfDocument(sampleSnapshot, DEFAULT_PDF_OPTIONS);
  const fullBytes = new Uint8Array(fullPdf.output('arraybuffer'));
  const header = String.fromCharCode(...fullBytes.slice(0, 7));
  assert.equal(header, '%PDF-1.');
  assert.ok(fullBytes.byteLength > 1500);

  // Minimal PDF with only KPIs enabled
  const minimalPdf = buildAnalyticsPdfDocument(sampleSnapshot, {
    includeKpis: true,
    includeGauge: false,
    includeAudience: false,
    includeChannels: false,
    includeHeatmap: false,
    includePlatformsTable: false,
  });
  const minimalBytes = new Uint8Array(minimalPdf.output('arraybuffer'));
  assert.equal(String.fromCharCode(...minimalBytes.slice(0, 7)), '%PDF-1.');
  assert.ok(minimalBytes.byteLength < fullBytes.byteLength);
});

test('Admin analytics date range selector dynamically filters social media and sales metrics across 7d, 30d, and ytd', () => {
  assert.equal(DATE_RANGE_OPTIONS.length, 3);
  assert.equal(getDateRangeMeta('7d').label, 'Last 7 Days');
  assert.equal(getDateRangeMeta('30d').label, 'Last 30 Days');
  assert.equal(getDateRangeMeta('ytd').label, 'Year-to-Date');

  const baseInput = {
    scope: 'all' as const,
    yearMode: 'cur' as const,
    currentYear: 2026,
    currentMonthIndex: 11,
    isAdmin: true,
    liveFollowers: 0,
    liveViews: 0,
    livePosts: 0,
    liveAvgEngagement: 0,
    connectedAccountsCount: 0,
    fallbackAssetsCount: 120,
    connectedChannelParts: [],
  };

  const r7 = computeFilteredAnalytics({ ...baseInput, dateRange: '7d' });
  const r30 = computeFilteredAnalytics({ ...baseInput, dateRange: '30d' });
  const rYtd = computeFilteredAnalytics({ ...baseInput, dateRange: 'ytd' });

  // Bucket counts adapt per window (7 daily, 10 rolling 3-day, 12 monthly)
  assert.equal(r7.chart.labels.length, 7);
  assert.equal(r30.chart.labels.length, 10);
  assert.equal(rYtd.chart.labels.length, 12);

  // Forecast markers only appear on YTD
  assert.equal(r7.chart.hasForecast, false);
  assert.equal(r30.chart.hasForecast, false);
  assert.equal(rYtd.chart.hasForecast, true);

  // Cumulative social views & course sales grow monotonically with wider date ranges
  assert.ok(r7.kpis.views > 0 && r30.kpis.views > r7.kpis.views);
  assert.ok(rYtd.kpis.views > r30.kpis.views);
  assert.ok(r7.kpis.salesRevenueUsd > 0 && r30.kpis.salesRevenueUsd > r7.kpis.salesRevenueUsd);
  assert.ok(rYtd.kpis.salesRevenueUsd > r30.kpis.salesRevenueUsd);
  assert.ok(
    rYtd.kpis.salesOrders > r30.kpis.salesOrders &&
      r30.kpis.salesOrders > r7.kpis.salesOrders
  );

  // Scopes partition metrics cleanly
  const video30 = computeFilteredAnalytics({
    ...baseInput,
    dateRange: '30d',
    scope: 'video',
  });
  const social30 = computeFilteredAnalytics({
    ...baseInput,
    dateRange: '30d',
    scope: 'social',
  });
  assert.ok(video30.kpis.views < r30.kpis.views);
  assert.ok(social30.kpis.views < r30.kpis.views);
  assert.ok(video30.kpis.salesRevenueUsd < r30.kpis.salesRevenueUsd);

  // Live OAuth views & followers blend cleanly into filtered views
  const live7 = computeFilteredAnalytics({
    ...baseInput,
    dateRange: '7d',
    liveFollowers: 42000,
    liveViews: 310000,
    livePosts: 88,
    liveAvgEngagement: 6.4,
    connectedAccountsCount: 2,
  });
  assert.ok(live7.kpis.views > r7.kpis.views);
  assert.ok(live7.kpis.engagementRatePct >= 6.4);
});

test('Website light/dark theme helpers resolve preference deterministically and toggle cleanly', () => {
  assert.equal(SITE_THEME_STORAGE_KEY, 'qeshawy_site_theme');

  // Explicit stored preference overrides OS preference
  assert.equal(resolveInitialSiteTheme('dark', false), 'dark');
  assert.equal(resolveInitialSiteTheme('light', true), 'light');

  // Invalid or missing stored value falls back to OS preference
  assert.equal(resolveInitialSiteTheme(null, true), 'dark');
  assert.equal(resolveInitialSiteTheme(null, false), 'light');
  assert.equal(resolveInitialSiteTheme('sepia', false), 'light');
  assert.equal(resolveInitialSiteTheme('sepia', true), 'dark');

  // Toggle flips light <-> dark
  assert.equal(toggleSiteTheme('light'), 'dark');
  assert.equal(toggleSiteTheme('dark'), 'light');
});

test('ROAS scenario comparison PDF engine generates formatted single-page A4 PDF, escaped SVG chart, and ASCII-safe labels', () => {
  // Currency & percent delta formatters
  assert.equal(formatPdfCurrency(3500, 'USD'), '$3,500');
  assert.equal(formatPdfCurrency(3500, 'USD', true), '+$3,500');
  assert.equal(formatPdfCurrency(-1200, 'SAR', true), '-SAR 1,200');
  assert.equal(formatPdfCurrency(55000, 'EGP'), 'EGP 55,000');
  assert.equal(formatPdfCurrency(18000, 'AED'), 'AED 18,000');
  assert.equal(formatPdfPercentDelta(24.6), '+25%');
  assert.equal(formatPdfPercentDelta(-12.2), '-12%');
  assert.equal(formatPdfPercentDelta(0), '0%');
  assert.equal(formatPdfPercentDelta(null), 'N/A');

  // Arabic preset label translation & custom ASCII preservation
  assert.equal(
    toScenarioPdfLabel('A', 'ميزانية A — التجارة الإلكترونية'),
    'Scenario A - E-Commerce'
  );
  assert.equal(
    toScenarioPdfLabel('B', 'الميزانية B — توسيع A (×1.75)'),
    'Scenario B - Scaling Plan (x1.75)'
  );
  assert.equal(
    toScenarioPdfLabel('A', 'Q4 Retargeting <VIP> & Brand'),
    'Scenario A - Q4 Retargeting <VIP> & Brand'
  );
  assert.equal(toScenarioPdfLabel('B', 'خطة مبدئية'), 'Scenario B - Comparison Budget');

  const slotA = createBudgetScenarioSlot('A', 'Q4 <VIP> & Brand', {
    currency: 'USD',
    adSpend: 5000,
    orders: 200,
    aov: 100,
    grossMarginPct: 50,
    repeatPurchases: 1.5,
  });
  const slotB = createBudgetScenarioSlot('B', 'الميزانية B — توسيع A (×1.75)', {
    currency: 'USD',
    adSpend: 8750,
    orders: 380,
    aov: 105,
    grossMarginPct: 50,
    repeatPurchases: 1.8,
  });

  const analysis = compareBudgetScenarios(slotA, slotB);
  const narrative = buildScenarioExecutiveNarrative(slotA, slotB, analysis);
  assert.equal(narrative.filename, 'qeshawy-roas-comparison-usd.pdf');
  assert.ok(narrative.verdictHeadline.includes('Scenario B - Scaling Plan (x1.75)'));
  assert.equal(narrative.recommendations.length, 3);

  // SVG chart builder escapes XML characters and renders all 4 financial categories
  const chart = buildScenarioComparisonChartSvg(slotA, slotB, analysis);
  assert.ok(chart.svg.startsWith('<svg xmlns="http://www.w3.org/2000/svg"'));
  assert.ok(chart.svg.includes('Financial Flow Comparison (USD)'));
  assert.ok(chart.svg.includes('Ad Spend'));
  assert.ok(chart.svg.includes('Net Profit'));
  assert.ok(chart.svg.includes('&lt;VIP&gt;'));
  assert.ok(!chart.svg.includes('<VIP>'));

  // Standard single-page binary PDF output
  const pdfDoc = buildScenarioComparisonPdfDocument(slotA, slotB, analysis, {
    preparedFor: 'Eng. Ahmed Qeshawy',
    generatedAtIso: '2026-12-19T14:30:00.000Z',
  });
  assert.equal(pdfDoc.getNumberOfPages(), 1);
  const pdfBytes = new Uint8Array(pdfDoc.output('arraybuffer'));
  assert.equal(String.fromCharCode(...pdfBytes.slice(0, 7)), '%PDF-1.');
  assert.ok(pdfBytes.byteLength > 2000);

  // Mixed-currency (USD vs SAR) + losing negative-profit scenario edge case
  const losingSar = createBudgetScenarioSlot('B', 'ميزانية الرياض', {
    currency: 'SAR',
    adSpend: 30000,
    orders: 50,
    aov: 200,
    grossMarginPct: 35,
  });
  const mixedAnalysis = compareBudgetScenarios(slotA, losingSar);
  const losingChart = buildScenarioComparisonChartSvg(slotA, losingSar, mixedAnalysis);
  assert.ok(losingChart.svg.includes('#D97706'));
  const mixedPdf = buildScenarioComparisonPdfDocument(slotA, losingSar, mixedAnalysis);
  const mixedBytes = new Uint8Array(mixedPdf.output('arraybuffer'));
  assert.equal(String.fromCharCode(...mixedBytes.slice(0, 7)), '%PDF-1.');
  assert.ok(mixedBytes.byteLength > 2000);
});

test('CRM leads & orders helpers sanitize blueprint payloads, compute KPIs, filter records, and escape CSV formulas', () => {
  // City mapping
  assert.equal(mapCityToCode('القاهرة'), 'cairo');
  assert.equal(mapCityToCode('الرياض'), 'riyadh');
  assert.equal(mapCityToCode('دبي'), 'dubai');
  assert.equal(mapCityToCode('أخرى'), 'other');
  assert.equal(mapCityToCode('Alexandria'), 'other');

  // Blueprint payload sanitization enforces strict defaults, IDs & bounds
  const orderPayload = sanitizeOrderLeadPayload({
    orderId: 'QSH-123456',
    fullName: '  محمود عبدالرحمن  ',
    email: '  MAHMOUD@Example.com ',
    phone: '+201060623482',
    planId: 'advanced-cohort',
    planName: 'الكورس المتقدم — الدفعة التطبيقية',
    priceUsd: 249,
    currency: 'SAR',
    paymentMethod: 'mada',
    paymentMethodLabel: 'Mada (مدى)',
    issuedAt: '2026-12-19',
    utm: { utm_source: 'meta', utm_medium: 'cpc', utm_campaign: 'q4_cohort' },
  });
  assert.equal(orderPayload.status, 'new');
  assert.equal(orderPayload.adminNotes, '');
  assert.equal(orderPayload.updatedBy, '');
  assert.equal(orderPayload.email, 'mahmoud@example.com');
  assert.equal(orderPayload.amountLocal, Math.round(249 * 3.75));
  assert.equal(orderPayload.utmSource, 'meta');

  const consultPayload = sanitizeConsultLeadPayload({
    refId: 'QSH-CNS-9911',
    fullName: 'خالد الشريف',
    company: 'الشريف للمقاولات',
    city: 'الرياض',
    serviceType: 'تأسيس PMO',
    phone: '+966501234567',
    notes: 'بناء مكتب PMO لـ 15 موظف',
    issuedAt: '2026-12-19',
  });
  assert.equal(consultPayload.cityCode, 'riyadh');
  assert.equal(consultPayload.city, 'الرياض');
  assert.equal(consultPayload.status, 'new');
  assert.equal(consultPayload.updatedBy, '');

  // Records & KPI computation
  const orders: OrderLeadRecord[] = [
    { ...orderPayload, createdAtMs: 1000, updatedAtMs: 1000 },
    {
      ...orderPayload,
      orderId: 'QSH-654321',
      fullName: 'سارة علي',
      email: 'sara@example.com',
      phone: '01012345678',
      planId: 'starter-toolkit',
      priceUsd: 29,
      currency: 'USD',
      amountLocal: 29,
      status: 'paid',
      utmSource: 'youtube',
      createdAtMs: 2000,
      updatedAtMs: 2000,
    },
  ];
  const consults: ConsultLeadRecord[] = [
    { ...consultPayload, createdAtMs: 1000, updatedAtMs: 1000 },
    {
      ...consultPayload,
      refId: 'QSH-CNS-8822',
      fullName: '=HYPERLINK("evil")',
      status: 'qualified',
      city: 'دبي',
      cityCode: 'dubai',
      createdAtMs: 2000,
      updatedAtMs: 2000,
    },
  ];

  const kpis = computeCrmKpis(orders, consults);
  assert.equal(kpis.totalOrders, 2);
  assert.equal(kpis.newOrders, 1);
  assert.equal(kpis.paidOrders, 1);
  assert.equal(kpis.paidRevenueUsd, 29);
  assert.equal(kpis.pipelineRevenueUsd, 249);
  assert.equal(kpis.totalConsults, 2);
  assert.equal(kpis.newConsults, 1);
  assert.equal(kpis.qualifiedConsults, 1);
  assert.equal(kpis.totalNewItems, 2);

  // Filters
  assert.equal(filterOrderLeads(orders, 'paid', '').length, 1);
  assert.equal(filterOrderLeads(orders, 'all', 'youtube').length, 1);
  assert.equal(filterConsultLeads(consults, 'qualified', '').length, 1);
  assert.equal(filterConsultLeads(consults, 'all', 'الرياض').length, 1);

  // WhatsApp follow-up links normalize Egyptian/Saudi local numbers cleanly
  const waOrder = buildOrderFollowUpWhatsAppUrl(orders[1]);
  assert.ok(waOrder.startsWith('https://wa.me/201012345678?text='));
  const waConsult = buildConsultFollowUpWhatsAppUrl(consults[0]);
  assert.ok(waConsult.startsWith('https://wa.me/966501234567?text='));

  // CSV export includes UTF-8 BOM and protects against spreadsheet formula injection
  const ordersCsv = buildCrmOrdersCsv(orders);
  assert.ok(ordersCsv.startsWith('\uFEFF'));
  assert.ok(ordersCsv.includes('QSH-123456'));

  const consultsCsv = buildCrmConsultLeadsCsv(consults);
  assert.ok(consultsCsv.startsWith('\uFEFF'));
  assert.ok(consultsCsv.includes("'=HYPERLINK"));
});

test('Admin direct CRM creation helpers generate valid IDs and preserve verified admin status and notes', () => {
  const orderId = generateOrderId();
  assert.match(orderId, /^QSH-\d{6}$/);

  const refId = generateConsultRefId();
  assert.match(refId, /^QSH-CNS-\d{4}$/);

  const adminOrder = sanitizeAdminOrderPayload(
    {
      orderId,
      fullName: '  عمر حسن  ',
      email: 'OMAR@Example.com',
      phone: '+201099887766',
      planId: 'advanced-cohort',
      planName: 'الكورس المتقدم',
      priceUsd: 249,
      currency: 'EGP',
      paymentMethod: 'instapay',
      paymentMethodLabel: 'InstaPay',
      issuedAt: '2026-12-19',
      status: 'paid',
      adminNotes: 'تم تأكيد التحويل عبر انستاباي',
      utm: { utm_source: 'whatsapp' },
    },
    'admin-uid-123'
  );
  assert.equal(adminOrder.status, 'paid');
  assert.equal(adminOrder.adminNotes, 'تم تأكيد التحويل عبر انستاباي');
  assert.equal(adminOrder.updatedBy, 'admin-uid-123');
  assert.equal(adminOrder.email, 'omar@example.com');
  assert.equal(adminOrder.utmSource, 'whatsapp');

  // Invalid status clamps safely to 'new'
  const clampedOrder = sanitizeAdminOrderPayload(
    {
      orderId: 'QSH-778899',
      fullName: 'Test User',
      email: 'test@example.com',
      phone: '+966501112233',
      planId: 'starter-toolkit',
      planName: 'Starter',
      priceUsd: 29,
      currency: 'USD',
      paymentMethod: 'card',
      paymentMethodLabel: 'Card',
      issuedAt: '2026-12-19',
      status: 'hacked' as 'new',
    },
    'admin-uid-123'
  );
  assert.equal(clampedOrder.status, 'new');

  const adminConsult = sanitizeAdminConsultPayload(
    {
      refId,
      fullName: 'منى العتيبي',
      company: 'شركة أفق النمو',
      city: 'دبي',
      serviceType: 'تأسيس PMO',
      phone: '+971501234567',
      notes: 'تطوير حوكمة المشاريع للربع الأول',
      issuedAt: '2026-12-19',
      status: 'qualified',
      adminNotes: 'مكالمة أولية ناجحة — إرسال العرض الفني',
      utm: { utm_source: 'phone' },
    },
    'admin-uid-123'
  );
  assert.equal(adminConsult.status, 'qualified');
  assert.equal(adminConsult.cityCode, 'dubai');
  assert.equal(adminConsult.adminNotes, 'مكالمة أولية ناجحة — إرسال العرض الفني');
  assert.equal(adminConsult.updatedBy, 'admin-uid-123');
  assert.equal(adminConsult.utmSource, 'phone');
});

test('YouTube Data API v3 helpers normalize handles/URLs, parse durations, compute engagement, and track new-subscriber deltas', () => {
  // Handle, URL, and channel ID normalization
  assert.deepEqual(normalizeYouTubeChannelTarget('@qeshawy'), {
    type: 'handle',
    value: '@qeshawy',
  });
  assert.deepEqual(normalizeYouTubeChannelTarget('qeshawy'), {
    type: 'handle',
    value: '@qeshawy',
  });
  assert.deepEqual(
    normalizeYouTubeChannelTarget('https://www.youtube.com/@qeshawy'),
    { type: 'handle', value: '@qeshawy' }
  );
  assert.deepEqual(
    normalizeYouTubeChannelTarget('UC1234567890123456789012'),
    { type: 'id', value: 'UC1234567890123456789012' }
  );
  assert.equal(normalizeYouTubeChannelTarget('https://evil.example.com/@fake'), null);
  assert.equal(normalizeYouTubeChannelTarget('!!'), null);

  // ISO duration parsing & formatting
  assert.equal(parseIsoDurationToSeconds('PT15M18S'), 918);
  assert.equal(parseIsoDurationToSeconds('PT1H02M05S'), 3725);
  assert.equal(parseIsoDurationToSeconds('INVALID'), 0);
  assert.equal(formatVideoDuration(918), '15:18');
  assert.equal(formatVideoDuration(3725), '1:02:05');

  // Engagement rate calculation ((likes + comments) / views * 100)
  const eng = computeYouTubeEngagementRate([
    {
      id: 'v1',
      title: 'Video 1',
      url: 'https://www.youtube.com/watch?v=v1',
      thumbnailUrl: '',
      publishedAt: '2026-12-10',
      views: 1000,
      likes: 45,
      comments: 5,
      durationSec: 600,
    },
    {
      id: 'v2',
      title: 'Video 2',
      url: 'https://www.youtube.com/watch?v=v2',
      thumbnailUrl: '',
      publishedAt: '2026-12-12',
      views: 1000,
      likes: 30,
      comments: 20,
      durationSec: 420,
    },
  ]);
  assert.equal(eng, 5);
  assert.equal(computeYouTubeEngagementRate([]), 0);

  // New subscribers / new views delta calculation vs Firestore baseline
  const baseline: YouTubeSnapshotRecord = {
    platformId: 'youtube',
    accountName: 'Ahmed Qeshawy',
    handle: '@qeshawy',
    followers: 15000,
    views: 420000,
    postsCount: 112,
    engagementRate: 4.8,
    source: 'api_key_live',
    updatedAtMs: 1700000000000,
    updatedBy: 'admin-uid',
  };
  const deltas = computeYouTubeSnapshotDeltas(
    {
      connected: true,
      subscribers: 15240,
      views: 428500,
      videosCount: 114,
    },
    baseline
  );
  assert.equal(deltas.hasBaseline, true);
  assert.equal(deltas.newSubscribers, 240);
  assert.equal(deltas.newViews, 8500);
  assert.equal(deltas.newVideos, 2);

  // No baseline returns safe zero deltas
  const noBaseline = computeYouTubeSnapshotDeltas(
    { connected: true, subscribers: 100, views: 500, videosCount: 5 },
    null
  );
  assert.equal(noBaseline.hasBaseline, false);
  assert.equal(noBaseline.newSubscribers, 0);

  // YouTube Analytics API v2 daily report summary (new subs + watch hours)
  const summary = summarizeYouTubeDailyAnalytics(
    [
      {
        date: '2026-12-17',
        views: 1200,
        subscribersGained: 45,
        subscribersLost: 5,
        netSubscribers: 40,
        estimatedMinutesWatched: 3600,
      },
      {
        date: '2026-12-18',
        views: 1850,
        subscribersGained: 62,
        subscribersLost: 7,
        netSubscribers: 55,
        estimatedMinutesWatched: 5400,
      },
    ],
    7
  );
  assert.equal(summary.days, 7);
  assert.equal(summary.views, 3050);
  assert.equal(summary.subscribersGained, 107);
  assert.equal(summary.subscribersLost, 12);
  assert.equal(summary.netSubscribers, 95);
  assert.equal(summary.watchHours, 150);
});

test('Regional trust badges filter accurately across Cairo, Riyadh, and Dubai', () => {
  assert.equal(filterTrustBadgesByCity(REGIONAL_TRUST_BADGES, 'all').length, 6);
  const cairo = filterTrustBadgesByCity(REGIONAL_TRUST_BADGES, 'cairo');
  const riyadh = filterTrustBadgesByCity(REGIONAL_TRUST_BADGES, 'riyadh');
  const dubai = filterTrustBadgesByCity(REGIONAL_TRUST_BADGES, 'dubai');

  assert.ok(cairo.some((b) => b.id === 'al-azhar-eng'));
  assert.ok(riyadh.some((b) => b.id === 'pmi-pmo'));
  assert.ok(dubai.some((b) => b.id === 'khda-dubai'));
  assert.ok(cairo.every((b) => b.cityTags.includes('cairo')));
  assert.ok(riyadh.every((b) => b.cityTags.includes('riyadh')));
  assert.ok(dubai.every((b) => b.cityTags.includes('dubai')));
});

test('Media Buyer KPIs compute POAS, ACoS, CPA headroom, Target Cost Cap, EPC, Max CPC, and action verdicts', () => {
  // Strong profitable campaign -> scale
  const scaleInput = {
    currency: 'USD' as const,
    adSpend: 2000,
    orders: 100,
    aov: 100,
    grossMarginPct: 60,
    conversionRatePct: 2.5,
  };
  const scaleRes = calculateGrowthMetrics(scaleInput);
  const scaleKpi = computeMediaBuyerKpis(scaleInput, scaleRes);
  assert.equal(scaleKpi.poas, 3);
  assert.equal(scaleKpi.adSpendToRevenuePct, 20);
  assert.ok(scaleKpi.cpaHeadroomPct > 60);
  assert.equal(scaleKpi.targetScaleCac, 48);
  assert.equal(scaleKpi.maxAllowableCpc, 1.5);
  assert.equal(scaleKpi.revenuePerClick, 2.5);
  assert.equal(scaleKpi.decision, 'scale');

  // Losing campaign -> pause
  const losingInput = {
    currency: 'SAR' as const,
    adSpend: 10000,
    orders: 40,
    aov: 300,
    grossMarginPct: 40,
    conversionRatePct: 1.5,
  };
  const losingRes = calculateGrowthMetrics(losingInput);
  const losingKpi = computeMediaBuyerKpis(losingInput, losingRes);
  assert.ok(losingKpi.poas < 0.95);
  assert.ok(losingKpi.cpaHeadroomPct < 0);
  assert.equal(losingKpi.decision, 'pause');

  // Near break-even campaign -> optimize
  const optInput = {
    currency: 'USD' as const,
    adSpend: 4800,
    orders: 100,
    aov: 100,
    grossMarginPct: 50,
    conversionRatePct: 2,
  };
  const optRes = calculateGrowthMetrics(optInput);
  const optKpi = computeMediaBuyerKpis(optInput, optRes);
  assert.equal(optKpi.decision, 'optimize');

  // Zero spend -> idle
  const idleInput = {
    currency: 'USD' as const,
    adSpend: 0,
    orders: 0,
    aov: 100,
    grossMarginPct: 45,
  };
  const idleKpi = computeMediaBuyerKpis(idleInput, calculateGrowthMetrics(idleInput));
  assert.equal(idleKpi.decision, 'idle');
});

test('Graduate testimonials filter accurately across Cairo, Riyadh, Dubai, rating stars, and video reviews', () => {
  const all = filterGraduatesByCity(GRADUATE_TESTIMONIALS, 'all');
  const cairo = filterGraduatesByCity(GRADUATE_TESTIMONIALS, 'cairo');
  const riyadh = filterGraduatesByCity(GRADUATE_TESTIMONIALS, 'riyadh');
  const dubai = filterGraduatesByCity(GRADUATE_TESTIMONIALS, 'dubai');

  assert.equal(all.length, 8);
  assert.equal(cairo.length, 3);
  assert.equal(riyadh.length, 3);
  assert.equal(dubai.length, 2);
  assert.ok(cairo.every((g) => g.city === 'cairo'));
  assert.ok(riyadh.every((g) => g.city === 'riyadh'));
  assert.ok(dubai.every((g) => g.city === 'dubai'));

  const summaryAll = summarizeGraduates(all, GRADUATE_TESTIMONIALS);
  assert.equal(summaryAll.count, 8);
  assert.ok(summaryAll.avgRubricScore >= 90 && summaryAll.avgRubricScore <= 100);
  assert.equal(summaryAll.avgRating, 4.8);
  assert.equal(summaryAll.videoCount, 5);
  assert.deepEqual(summaryAll.cityCounts, { all: 8, cairo: 3, riyadh: 3, dubai: 2 });

  const breakdown = computeRatingBreakdown(GRADUATE_TESTIMONIALS);
  assert.equal(breakdown.total, 8);
  assert.equal(breakdown.avgRating, 4.8);
  assert.equal(breakdown.videoCount, 5);
  assert.equal(breakdown.buckets.find((b) => b.stars === 5)?.count, 6);
  assert.equal(breakdown.buckets.find((b) => b.stars === 5)?.percentage, 75);
  assert.equal(breakdown.buckets.find((b) => b.stars === 4)?.count, 2);
  assert.equal(breakdown.buckets.find((b) => b.stars === 4)?.percentage, 25);

  const fourStarOnly = filterGraduates(GRADUATE_TESTIMONIALS, { rating: 4 });
  assert.equal(fourStarOnly.length, 2);
  assert.ok(fourStarOnly.every((g) => g.rating === 4));

  const riyadhVideos = filterGraduates(GRADUATE_TESTIMONIALS, {
    city: 'riyadh',
    rating: 5,
    videoOnly: true,
  });
  assert.equal(riyadhVideos.length, 2);
  assert.ok(riyadhVideos.every((g) => g.city === 'riyadh' && Boolean(g.videoReview)));

  assert.equal(formatVideoTime(0), '00:00');
  assert.equal(formatVideoTime(125), '02:05');

  const summaryEmpty = summarizeGraduates([], GRADUATE_TESTIMONIALS);
  assert.equal(summaryEmpty.count, 0);
  assert.equal(summaryEmpty.avgRubricScore, 0);
  assert.equal(summaryEmpty.avgRating, 0);
});

test('3D interactive book physics clamp angles, apply drag deltas, compute specular glare, detect back face, and step playbooks safely', () => {
  // Angle clamping bounds yaw & pitch cleanly
  assert.deepEqual(clampBookAngles(400, 90), {
    rotateY: BOOK_3D_LIMITS.maxRotateY,
    rotateX: BOOK_3D_LIMITS.maxRotateX,
  });
  assert.deepEqual(clampBookAngles(-300, -90), {
    rotateY: BOOK_3D_LIMITS.minRotateY,
    rotateX: BOOK_3D_LIMITS.minRotateX,
  });
  assert.deepEqual(clampBookAngles(Number.NaN, Number.NaN), BOOK_3D_REST);

  // Drag delta rotates horizontally & vertically with natural inversion
  const dragged = applyBookDragDelta({ rotateY: -26, rotateX: 8 }, 100, -20, 0.5);
  assert.equal(dragged.rotateY, 24);
  assert.equal(dragged.rotateX, 14.5);

  // Specular glare shifts smoothly and stays within [0, 100]
  const glare = computeBookGlare(-26, 8);
  assert.ok(glare.xPct >= 0 && glare.xPct <= 100);
  assert.ok(glare.yPct >= 0 && glare.yPct <= 100);
  assert.ok(glare.opacity > 0.1 && glare.opacity <= 0.45);

  // Click vs drag threshold
  assert.equal(shouldTreatAsBookClick(2), true);
  assert.equal(shouldTreatAsBookClick(5.9), true);
  assert.equal(shouldTreatAsBookClick(6), false);
  assert.equal(shouldTreatAsBookClick(24), false);

  // Back-face detection
  assert.equal(isBookBackFacing(-26), false);
  assert.equal(isBookBackFacing(90), false);
  assert.equal(isBookBackFacing(145), true);
  assert.equal(isBookBackFacing(-155), true);

  // Safe wrap-around playbook index stepping
  assert.equal(stepPlaybookIndex(0, 1, 4), 1);
  assert.equal(stepPlaybookIndex(0, -1, 4), 3);
  assert.equal(stepPlaybookIndex(3, 1, 4), 0);
  assert.equal(stepPlaybookIndex(2, 0, 0), 0);
});

test('3D book mouse-tilt, gyroscope calibration, exponential damping, and dynamic shadow offset work deterministically', () => {
  // Pointer normalization clamps cleanly and handles degenerate rects
  assert.deepEqual(normalizePointerToStage(50, 50, { left: 0, top: 0, width: 100, height: 100 }), {
    nx: 0,
    ny: 0,
  });
  assert.deepEqual(normalizePointerToStage(250, -50, { left: 0, top: 0, width: 100, height: 100 }), {
    nx: 1,
    ny: -1,
  });
  assert.deepEqual(normalizePointerToStage(50, 50, { left: 0, top: 0, width: 0, height: 0 }), {
    nx: 0,
    ny: 0,
  });

  // Mouse-tilt orbits smoothly around resting pose
  const tiltedRight = computeMouseTiltAngles(1, -1, BOOK_3D_REST, 20, 12);
  assert.equal(tiltedRight.rotateY, -6);
  assert.equal(tiltedRight.rotateX, 20);

  // Gyroscope honors baseline calibration and 1.5° jitter dead-zone
  const still = computeGyroTiltAngles(45.8, -0.9, { beta: 45, gamma: 0 }, BOOK_3D_REST, 28, 18);
  assert.deepEqual(still, BOOK_3D_REST);

  const tiltedPhone = computeGyroTiltAngles(69, 28, { beta: 45, gamma: 0 }, BOOK_3D_REST, 28, 18);
  assert.equal(tiltedPhone.rotateY, 2);
  assert.equal(tiltedPhone.rotateX, -10);

  // Exponential damping moves smoothly toward target without overshoot
  const step = lerpBookAngles({ rotateY: -26, rotateX: 8 }, { rotateY: 14, rotateX: -12 }, 0.25);
  assert.equal(step.rotateY, -16);
  assert.equal(step.rotateX, 3);

  // Dynamic grounded shadow offsets opposite the rotation angle and stays bounded
  const shadow = computeBookShadowOffset(-26, 8);
  assert.ok(shadow.xPx > 0);
  assert.ok(shadow.blurPx >= 5 && shadow.blurPx <= 10);
  assert.ok(shadow.opacity > 0.2 && shadow.opacity <= 0.4);
});

test('Hero live regional trust badges compute accurate Cairo, Riyadh, and Dubai clocks and business-hours state', () => {
  assert.deepEqual(
    HERO_REGIONAL_TRUST_CITIES.map((c) => c.id),
    ['cairo', 'riyadh', 'dubai']
  );

  // Tuesday 2026-06-16 09:30 UTC -> Cairo (12:30 PM), Riyadh (12:30 PM), Dubai (01:30 PM) — all active business hours
  const tuesdayMidday = new Date('2026-06-16T09:30:00Z');
  for (const city of HERO_REGIONAL_TRUST_CITIES) {
    const snap = computeHeroRegionalCitySnapshot(city, tuesdayMidday);
    assert.match(snap.timeText, /^\d{2}:\d{2} (AM|PM)$/);
    assert.equal(snap.isBusinessHours, true);
    assert.equal(snap.statusLabel, 'مكتب الاستشارات نشط الآن');
  }

  // Late night UTC 22:00 -> after hours in all three cities
  const lateNight = new Date('2026-06-16T22:00:00Z');
  for (const city of HERO_REGIONAL_TRUST_CITIES) {
    const snap = computeHeroRegionalCitySnapshot(city, lateNight);
    assert.equal(snap.isBusinessHours, false);
    assert.equal(snap.statusLabel, 'متاح للحجز والرسائل');
  }

  // Friday 2026-06-19 09:30 UTC -> Dubai open (Mon-Fri), Cairo & Riyadh weekend (Sun-Thu)
  const fridayMidday = new Date('2026-06-19T09:30:00Z');
  const cairoFri = computeHeroRegionalCitySnapshot(HERO_REGIONAL_TRUST_CITIES[0], fridayMidday);
  const riyadhFri = computeHeroRegionalCitySnapshot(HERO_REGIONAL_TRUST_CITIES[1], fridayMidday);
  const dubaiFri = computeHeroRegionalCitySnapshot(HERO_REGIONAL_TRUST_CITIES[2], fridayMidday);
  assert.equal(cairoFri.isBusinessHours, false);
  assert.equal(riyadhFri.isBusinessHours, false);
  assert.equal(dubaiFri.isBusinessHours, true);
});

test('Dynamic ROI & Ad-Spend Simulator models diminishing returns, creative refresh lift, and sweet spot accurately', () => {
  assert.equal(ROI_CHANNEL_PRESETS.length, 4);
  const metaInput = buildRoiPresetInput('meta', 'USD');
  const sim = simulateAdSpendRoi(metaInput);

  assert.equal(sim.monthlySeries.length, metaInput.horizonMonths);
  assert.ok(sim.totalSpend > 0);
  assert.ok(sim.totalRevenue > sim.totalSpend);
  assert.ok(sim.blendedRoas > 1);
  assert.ok(sim.checkpoints.some((cp) => cp.status === 'sweet_spot'));

  // Higher creative refresh lift should improve net profit at high scaling
  const noRefresh = simulateAdSpendRoi({
    ...metaInput,
    targetScaleMultiplier: 4,
    saturationRatePct: 22,
    creativeRefreshLiftPct: 0,
  });
  const strongRefresh = simulateAdSpendRoi({
    ...metaInput,
    targetScaleMultiplier: 4,
    saturationRatePct: 22,
    creativeRefreshLiftPct: 20,
  });
  assert.ok(strongRefresh.totalNetProfit > noRefresh.totalNetProfit);

  // Severe negative economics triggers hold_budget recommendation
  const losing = simulateAdSpendRoi({
    ...metaInput,
    cpc: 4.5,
    cvrPct: 0.6,
    grossMarginPct: 25,
    targetScaleMultiplier: 3,
  });
  assert.equal(losing.recommendation, 'hold_budget');
});

test('Website theme palette helpers validate hex colors, compute accessible ink, and normalize CMS payloads', () => {
  assert.equal(isValidHexColor('#2F6B4F'), true);
  assert.equal(isValidHexColor('javascript:alert(1)'), false);
  assert.equal(isValidHexColor('#FFF'), false);

  const sage = getWebsitePalettePreset('sage');
  assert.equal(sage.presetId, 'sage');
  assert.equal(sage.accentPrimary, '#2F6B4F');
  assert.equal(getContrastInkForHex('#2F6B4F'), '#FFFFFF');
  assert.equal(getContrastInkForHex('#ECE2A8'), '#090F1D');

  const sanitized = normalizeWebsitePalette({
    presetId: 'custom',
    accentPrimary: 'not-a-hex',
    accentDark: '#123456',
  });
  assert.equal(sanitized.accentPrimary, DEFAULT_WEBSITE_PALETTE.accentPrimary);
  assert.equal(sanitized.accentDark, '#123456');

  assert.equal(DEFAULT_WEBSITE_PALETTE.accentPrimary, '#029CE2');
  assert.equal(getContrastInkForHex('#029CE2'), '#FFFFFF');

  const migratedLegacy = mergeSiteSection(DEFAULT_SITE_CONTENT, 'general', {
    sitePalette: {
      ...DEFAULT_WEBSITE_PALETTE,
      presetId: 'qeshawy',
      accentPrimary: '#0F172A',
    },
  });
  assert.equal(migratedLegacy.general.sitePalette.accentPrimary, '#029CE2');

  const merged = mergeSiteSection(DEFAULT_SITE_CONTENT, 'general', {
    sitePalette: sage,
  });
  assert.equal(merged.general.sitePalette.presetId, 'sage');
});

test('Media library helpers partition Free vs Paid videos, detect Reel platforms, and enforce HTTPS payment gateways', () => {
  const { free, paid } = partitionVideosByTier(DEFAULT_SITE_CONTENT.videos.lessons);
  assert.ok(free.length >= 3);
  assert.ok(paid.length >= 2);

  assert.equal(detectReelPlatform('https://www.instagram.com/reel/abc123/'), 'instagram');
  assert.equal(detectReelPlatform('https://www.tiktok.com/@qeshawy/video/123'), 'tiktok');
  assert.equal(detectReelPlatform('https://www.youtube.com/shorts/AbCdEf123'), 'youtube_shorts');
  assert.equal(detectReelPlatform('https://www.facebook.com/reel/999'), 'facebook');
  assert.equal(detectReelPlatform('javascript:alert(1)'), 'other');

  assert.equal(
    extractSafeVideoEmbedUrl('https://www.youtube.com/shorts/AbCdEf123'),
    'https://www.youtube.com/embed/AbCdEf123'
  );
  assert.equal(extractSafeVideoEmbedUrl('javascript:void(0)'), null);

  assert.equal(isDirectPlayableVideoUrl('/uploads/video-abc123.mp4'), true);
  assert.equal(isDirectPlayableVideoUrl('/uploads/../secret.mp4'), false);
  assert.equal(isValidExternalHttpsUrl('https://accept.paymob.com/checkout'), true);
  assert.equal(isValidExternalHttpsUrl('javascript:alert(1)'), false);

  // Payment gateway URL must be strictly HTTPS
  const courseWithHttps = {
    ...DEFAULT_PAID_COURSES[0],
    paymentGatewayUrl: 'https://accept.paymob.com/standalone/?ref=123',
  };
  const courseWithHttp = {
    ...DEFAULT_PAID_COURSES[0],
    paymentGatewayUrl: 'http://insecure.example.com/pay',
  };
  assert.equal(
    buildSafePaymentGatewayUrl(courseWithHttps),
    'https://accept.paymob.com/standalone/?ref=123'
  );
  assert.equal(buildSafePaymentGatewayUrl(courseWithHttp), null);
});

test('KPI count-up helpers interpolate smoothly with ease-out curves, formatting, and staggered timings', () => {
  assert.equal(easeOutExpo(0), 0);
  assert.equal(easeOutExpo(1), 1);
  assert.ok(easeOutExpo(0.5) > 0.9);
  assert.equal(easeOutQuart(0), 0);
  assert.equal(easeOutQuart(1), 1);

  assert.equal(computeCountUpValue(0, 500, 0), 0);
  assert.equal(computeCountUpValue(0, 500, 1), 500);
  const mid = computeCountUpValue(0, 500, 0.25);
  assert.ok(mid > 350 && mid < 500);

  assert.equal(computeCountUpValue(0, 4.9, 1, 1), 4.9);
  assert.equal(formatKpiNumber(1250), '1,250');
  assert.equal(formatKpiNumber(4.9, 1), '4.9');
  assert.equal(formatKpiFullText({ target: 100, suffix: 'K+' }), '100K+');

  const t0 = computeStaggeredTiming(0);
  const t3 = computeStaggeredTiming(3);
  assert.ok(t3.durationMs > t0.durationMs);
  assert.ok(t3.delayMs > t0.delayMs);
});

test('Regional currency converter computes 4-currency breakdown, installments, timezone detection, and payment method ranking', () => {
  const rates = { EGP: 50, SAR: 3.75, AED: 3.67 };
  const breakdown = convertAmountAcrossCurrencies(249, rates);
  assert.equal(breakdown.length, 4);
  const egp = breakdown.find((item) => item.code === 'EGP');
  const sar = breakdown.find((item) => item.code === 'SAR');
  const aed = breakdown.find((item) => item.code === 'AED');
  const usd = breakdown.find((item) => item.code === 'USD');

  assert.equal(egp?.amount, 12450);
  assert.equal(sar?.amount, Math.round(249 * 3.75));
  assert.equal(aed?.amount, Math.round(249 * 3.67));
  assert.equal(usd?.amount, 249);
  assert.ok(formatExchangeRateLabel('EGP', rates).includes('1 USD = 50'));

  const sarInstallment = calculateRegionalInstallment(249, 'SAR', rates);
  assert.ok(sarInstallment?.eligible);
  assert.equal(sarInstallment?.provider, 'Tabby');
  assert.equal(sarInstallment?.parts, 4);
  assert.equal(sarInstallment?.perInstallmentAmount, Math.ceil(Math.round(249 * 3.75) / 4));
  assert.equal(calculateRegionalInstallment(249, 'USD', rates), null);

  const egpMethods = getRankedPaymentMethodsForCurrency('EGP');
  assert.equal(egpMethods[0].id, 'instapay');
  assert.equal(egpMethods[0].recommended, true);
  const sarMethods = getRankedPaymentMethodsForCurrency('SAR');
  assert.equal(sarMethods[0].id, 'mada');

  assert.equal(detectRegionalCurrencyFromTimezone('Africa/Cairo'), 'EGP');
  assert.equal(detectRegionalCurrencyFromTimezone('Asia/Riyadh'), 'SAR');
  assert.equal(detectRegionalCurrencyFromTimezone('Asia/Dubai'), 'AED');
  assert.equal(detectRegionalCurrencyFromTimezone('Europe/London'), 'USD');
});

test('Course completion certificate generator validates scores, creates deterministic serials, QR matrix, and escaped SVG/HTML', () => {
  const serialA = generateCertificateSerial('GMM', '2026-12-20', 'Ahmed-96');
  const serialB = generateCertificateSerial('GMM', '2026-12-20', 'Ahmed-96');
  assert.equal(serialA, serialB);
  assert.match(serialA, /^QSH-2026-GMM-\d{4}$/);
  assert.equal(
    buildCertificateVerificationUrl(serialA),
    `https://qeshawy.com/verify/${serialA}`
  );

  assert.equal(getCertificateDistinction(97).passed, true);
  assert.equal(getCertificateDistinction(97).labelEn, 'High Distinction Honors');
  assert.equal(getCertificateDistinction(72).passed, false);

  const invalidRes = validateCertificateInput({
    studentName: 'A',
    courseCode: 'GMM',
    courseTitleAr: 'دبلوم التسويق',
    courseTitleEn: 'Growth Marketing',
    creditHours: 48,
    rubricScore: 60,
    completionDate: 'invalid',
    city: 'القاهرة',
    instructorName: 'م. أحمد عمر القيشاوي',
    instructorTitle: 'PMI PMO Specialist',
    styleId: 'slate-obsidian',
  });
  assert.equal(invalidRes.valid, false);
  assert.ok(invalidRes.errors.studentName);
  assert.ok(invalidRes.errors.rubricScore);
  assert.ok(invalidRes.errors.completionDate);

  const record = buildCertificateRecord({
    studentName: 'محمد <خالد> & شريكه',
    studentNameEn: 'Mohamed Khaled',
    courseCode: 'GMM',
    courseTitleAr: 'دبلوم التسويق الرقمي التطبيقي',
    courseTitleEn: 'Growth Marketing Masterclass',
    creditHours: 48,
    rubricScore: 95,
    completionDate: '2026-12-20',
    city: 'الرياض',
    instructorName: 'م. أحمد عمر القيشاوي',
    instructorTitle: 'PMI PMO Specialist · KHDA TOT',
    styleId: 'slate-obsidian',
  });
  assert.equal(record.distinctionEn, 'High Distinction Honors');

  const qr = buildDeterministicQrMatrix(record.serial, 11);
  assert.equal(qr.length, 11);
  assert.equal(qr[0][0], true);

  const svg = buildCertificateSvgMarkup(record);
  assert.ok(svg.startsWith('<svg xmlns="http://www.w3.org/2000/svg"'));
  assert.ok(svg.includes('&lt;خالد&gt; &amp; شريكه'));
  assert.ok(!svg.includes('<خالد>'));
  assert.ok(svg.includes(record.serial));

  const html = buildPrintableCertificateHtml(record);
  assert.ok(html.includes('<!doctype html>'));
  assert.ok(html.includes(record.serial));
});

test('Cohort schedule computes live countdowns, timezone session times, and seat availability accurately', () => {
  assert.equal(COHORT_TRACKS.length, 3);
  assert.equal(COHORT_TIMEZONES.length, 3);

  const anchorMs = Date.UTC(2026, 11, 20, 10, 0, 0);
  const targetMs = resolveCohortTargetMs(COHORT_TRACKS[0], anchorMs);
  assert.ok(targetMs > anchorMs);

  const parts = computeCountdownParts(targetMs, anchorMs);
  assert.equal(parts.expired, false);
  assert.equal(parts.days, 5);
  assert.equal(parts.hours, 14);
  assert.equal(parts.minutes, 47);
  assert.equal(parts.seconds, 30);
  assert.equal(parts.urgencyLevel, 'medium');

  const expired = computeCountdownParts(anchorMs - 1000, anchorMs);
  assert.equal(expired.expired, true);
  assert.equal(expired.days, 0);
  assert.equal(expired.seconds, 0);

  assert.equal(formatSessionLocalTime(17, 'cairo'), '07:00 م بتوقيت القاهرة');
  assert.equal(formatSessionLocalTime(17, 'riyadh'), '08:00 م بتوقيت الرياض');
  assert.equal(formatSessionLocalTime(17, 'dubai'), '09:00 م بتوقيت دبي');

  const seats = computeSeatAvailability(19, 24);
  assert.equal(seats.remaining, 5);
  assert.equal(seats.fillPct, 79);
  assert.equal(seats.isAlmostFull, true);
  assert.ok(seats.statusLabel.includes('5'));
});

test('Fullscreen book zoom clamping and responsive drag sensitivity scale safely across viewports', () => {
  assert.equal(clampBookZoom(0.2), BOOK_FULLSCREEN_ZOOM.min);
  assert.equal(clampBookZoom(2.5), BOOK_FULLSCREEN_ZOOM.max);
  assert.equal(clampBookZoom(1.15), 1.15);
  assert.equal(clampBookZoom(Number.NaN), BOOK_FULLSCREEN_ZOOM.default);

  assert.equal(computeResponsiveDragSensitivity(390), 0.92);
  assert.equal(computeResponsiveDragSensitivity(820), 0.8);
  assert.equal(computeResponsiveDragSensitivity(1440), 0.68);
});

test('Multi-channel Meta & TikTok ROAS attribution simulator deduplicates overlap, shifts credit across 5 models, and optimizes budget split', () => {
  assert.equal(ATTRIBUTION_MODELS.length, 5);
  assert.equal(REGIONAL_ATTRIBUTION_PRESETS.length, 4);
  assert.equal(getPresetIdForCurrency('EGP'), 'cairo');
  assert.equal(getPresetIdForCurrency('SAR'), 'riyadh');
  assert.equal(getPresetIdForCurrency('AED'), 'dubai');
  assert.equal(getPresetIdForCurrency('USD'), 'global');

  const baseInput = buildAttributionPresetInput('riyadh', 'data-driven');
  const res = simulateMultiChannelAttribution(baseInput);

  // Deduplication removes double-counted overlap & view-through inflation
  assert.ok(res.deduplicatedConversions < res.platformReportedTotalConversions);
  assert.ok(res.overReportingGapPct > 0);
  assert.ok(res.blendedMer < res.platformReportedBlendedRoas);
  assert.ok(res.blendedMer > 0);
  assert.equal(res.modelComparison.length, 5);

  // For multi-touch models, Meta + TikTok attributed conversions conserve deduplicatedConversions
  const lastClickRes = simulateMultiChannelAttribution({ ...baseInput, model: 'last-click' });
  const firstClickRes = simulateMultiChannelAttribution({ ...baseInput, model: 'first-click' });
  assert.ok(
    Math.abs(
      lastClickRes.meta.attributedConversions +
        lastClickRes.tiktok.attributedConversions -
        lastClickRes.deduplicatedConversions
    ) < 0.05
  );
  assert.ok(
    Math.abs(
      firstClickRes.meta.attributedConversions +
        firstClickRes.tiktok.attributedConversions -
        firstClickRes.deduplicatedConversions
    ) < 0.05
  );

  // Because TikTok has a higher discovery role (78% vs Meta 40%), First-Click credits TikTok more than Last-Click
  assert.ok(firstClickRes.tiktok.attributedRoas > lastClickRes.tiktok.attributedRoas);
  assert.ok(lastClickRes.meta.attributedRoas > firstClickRes.meta.attributedRoas);

  // Stricter attribution window reduces platform-reported conversions & view-through noise
  const strictWindowRes = simulateMultiChannelAttribution({
    ...baseInput,
    meta: { ...baseInput.meta, window: '1d-click' },
    tiktok: { ...baseInput.tiktok, window: '1d-click' },
  });
  assert.ok(
    strictWindowRes.platformReportedTotalConversions <
      res.platformReportedTotalConversions
  );

  // Budget split optimizer always outputs valid Meta/TikTok shares summing to 100%
  assert.equal(
    res.splitRecommendation.optimalMetaSharePct +
      res.splitRecommendation.optimalTikTokSharePct,
    100
  );
  assert.equal(
    res.splitRecommendation.optimalMetaSpend +
      res.splitRecommendation.optimalTikTokSpend,
    res.totalSpend
  );
});

test('SEO JSON-LD schema builder outputs valid Schema.org FAQPage and Course items with XSS-safe serialization', () => {
  const doc = buildSiteSeoJsonLd({
    siteUrl: 'https://qeshawy.com/',
    content: DEFAULT_SITE_CONTENT,
    currency: 'SAR',
  });

  assert.equal(doc['@context'], 'https://schema.org');
  assert.equal(doc['@graph'].length, 3);

  const orgNode = doc['@graph'].find((n) => n['@type'] === 'EducationalOrganization');
  const faqNode = doc['@graph'].find((n) => n['@type'] === 'FAQPage') as
    | { mainEntity: Array<{ '@type': string; name: string; acceptedAnswer: { '@type': string; text: string } }> }
    | undefined;
  const courseListNode = doc['@graph'].find((n) => n['@type'] === 'ItemList') as
    | { numberOfItems: number; itemListElement: Array<{ position: number; item: Record<string, unknown> }> }
    | undefined;

  assert.ok(orgNode);
  assert.ok(faqNode);
  assert.ok(courseListNode);

  // FAQPage contains all default FAQ items plus expanded certificate & payment FAQs
  assert.ok(
    faqNode.mainEntity.length >= DEFAULT_SITE_CONTENT.proof.faqs.length,
    `Expected at least ${DEFAULT_SITE_CONTENT.proof.faqs.length} FAQ schema entries`
  );
  for (const entry of faqNode.mainEntity) {
    assert.equal(entry['@type'], 'Question');
    assert.ok(entry.name.length > 5);
    assert.equal(entry.acceptedAnswer['@type'], 'Answer');
    assert.ok(entry.acceptedAnswer.text.length > 10);
  }

  // Course ItemList contains all active paid courses + flagship programs with SAR currency offers
  const expectedCourseCount =
    DEFAULT_SITE_CONTENT.courses.paidCourses.filter((c) => c.active).length +
    DEFAULT_SITE_CONTENT.courses.programs.length;
  assert.equal(courseListNode.numberOfItems, expectedCourseCount);
  assert.equal(courseListNode.itemListElement.length, expectedCourseCount);

  const firstCourse = courseListNode.itemListElement[0].item as {
    '@type': string;
    name: string;
    offers: { '@type': string; priceCurrency: string; price: string };
    hasCourseInstance: { '@type': string; courseMode: string };
  };
  assert.equal(firstCourse['@type'], 'Course');
  assert.ok(firstCourse.name.length > 4);
  assert.equal(firstCourse.offers['@type'], 'Offer');
  assert.equal(firstCourse.offers.priceCurrency, 'SAR');
  assert.ok(Number(firstCourse.offers.price) > 0);
  assert.equal(firstCourse.hasCourseInstance['@type'], 'CourseInstance');
  assert.equal(firstCourse.hasCourseInstance.courseMode, 'online');

  // Serialization escapes `<` cleanly to prevent </script> injection
  const injectedContent = {
    ...DEFAULT_SITE_CONTENT,
    proof: {
      ...DEFAULT_SITE_CONTENT.proof,
      faqs: [
        {
          question: 'اختبار </script><img src=x>',
          answer: 'إجابة آمنة تماماً',
        },
      ],
    },
  };
  const serialized = serializeJsonLd(
    buildSiteSeoJsonLd({ siteUrl: 'https://qeshawy.com', content: injectedContent })
  );
  assert.ok(!serialized.includes('</script>'));
  assert.ok(serialized.includes('\\u003c/script>'));
  const parsed = JSON.parse(serialized);
  assert.equal(parsed['@context'], 'https://schema.org');
});

test('Marketing affiliate slugify, discount code generator, and link builder support Latin & Arabic names', () => {
  assert.equal(slugifyMarketerName('Ahmed Hassan'), 'ahmed-hassan');
  assert.equal(slugifyMarketerName('سارة القحطاني'), 'sara-alqhtany');
  assert.equal(slugifyMarketerName('!!!'), 'partner');

  assert.equal(normalizePromoCode('  ahmed 15!  '), 'AHMED15');

  const c1 = generateDiscountCode('Ahmed Hassan', 15, []);
  assert.equal(c1, 'AHMEDH15');
  const c2 = generateDiscountCode('Ahmed Hassan', 15, [c1]);
  assert.equal(c2, 'AHMEDH15-2');
  const c3 = generateDiscountCode('Ahmed Hassan', 15, [c1, c2]);
  assert.equal(c3, 'AHMEDH15-3');

  const link = buildAffiliateLink('https://qeshawy.com/', {
    name: 'Ahmed Hassan',
    slug: 'ahmed-hassan',
    discountCode: 'ahmed15',
  });
  const parsed = new URL(link);
  assert.equal(parsed.origin, 'https://qeshawy.com');
  assert.equal(parsed.searchParams.get('ref'), 'ahmed-hassan');
  assert.equal(parsed.searchParams.get('marketer'), 'Ahmed Hassan');
  assert.equal(parsed.searchParams.get('code'), 'AHMED15');
  assert.equal(parsed.searchParams.get('utm_source'), 'affiliate');
  assert.equal(parsed.searchParams.get('utm_medium'), 'referral');
  assert.equal(parsed.searchParams.get('utm_campaign'), 'ahmed-hassan');
});

test('Traffic channel detector classifies Google Ads, SEO, Affiliate, Social, and Direct accurately', () => {
  assert.equal(detectTrafficChannelFromVisit('?gclid=abc123', ''), 'google_ads');
  assert.equal(
    detectTrafficChannelFromVisit('?utm_source=google&utm_medium=cpc', ''),
    'google_ads'
  );
  assert.equal(
    detectTrafficChannelFromVisit('?utm_medium=organic', ''),
    'seo'
  );
  assert.equal(
    detectTrafficChannelFromVisit('', 'https://www.google.com/search?q=qeshawy'),
    'seo'
  );
  assert.equal(
    detectTrafficChannelFromVisit('?ref=ahmed-hassan&code=AHMED15', ''),
    'affiliate'
  );
  assert.equal(
    detectTrafficChannelFromVisit('?utm_source=tiktok&utm_medium=video', ''),
    'social'
  );
  assert.equal(
    detectTrafficChannelFromVisit('', 'https://www.linkedin.com/feed/'),
    'social'
  );
  assert.equal(detectTrafficChannelFromVisit('', ''), 'direct');

  const referral = parseReferralFromSearch(
    '?ref=ahmed-hassan&marketer=Ahmed%20Hassan&code=AHMED15'
  );
  assert.ok(referral);
  assert.equal(referral.marketerSlug, 'ahmed-hassan');
  assert.equal(referral.marketerName, 'Ahmed Hassan');
  assert.equal(referral.discountCode, 'AHMED15');
  assert.equal(referral.channel, 'affiliate');
  assert.equal(parseReferralFromSearch(''), null);
});

test('Discount code validator enforces active status, expiration, course scope, max uses, and price floor', () => {
  const mkt = sanitizeMarketingSectionData({
    ...DEFAULT_MARKETING_DATA,
    marketers: [
      {
        ...DEFAULT_MARKETING_DATA.marketers[0],
        discountCode: 'AHMED15',
        discountPercent: 15,
        courseScope: 'all',
        maxUses: 2,
        expiresAt: '2027-01-01',
        active: true,
      },
      {
        ...DEFAULT_MARKETING_DATA.marketers[1],
        discountCode: 'PAUSED20',
        discountPercent: 20,
        active: false,
      },
    ],
    discountCodes: [
      {
        id: 'c-cohort',
        code: 'COHORT25',
        label: 'Cohort Only',
        discountPercent: 25,
        active: true,
        courseScope: 'advanced-cohort',
        expiresAt: '2027-01-01',
        maxUses: 10,
        affiliateId: '',
        affiliateName: '',
        createdAt: '2026-10-01',
      },
      {
        id: 'c-expired',
        code: 'OLD30',
        label: 'Expired Promo',
        discountPercent: 30,
        active: true,
        courseScope: 'all',
        expiresAt: '2025-01-01',
        maxUses: 0,
        affiliateId: '',
        affiliateName: '',
        createdAt: '2025-01-01',
      },
    ],
  });

  // Valid marketer code
  const ok = validateAndApplyDiscountCode(
    'ahmed15',
    'advanced-cohort',
    249,
    mkt,
    {},
    '2026-12-20'
  );
  assert.equal(ok.valid, true);
  assert.equal(ok.discountPercent, 15);
  assert.equal(ok.discountAmountUsd, 37);
  assert.equal(ok.finalPriceUsd, 212);
  assert.equal(ok.affiliateName, 'Ahmed Hassan');

  // Standalone code scoped to cohort works on cohort, rejected on starter
  const cohortOk = validateAndApplyDiscountCode(
    'COHORT25',
    'advanced-cohort',
    249,
    mkt,
    {},
    '2026-12-20'
  );
  assert.equal(cohortOk.valid, true);
  const wrongScope = validateAndApplyDiscountCode(
    'COHORT25',
    'starter-toolkit',
    29,
    mkt,
    {},
    '2026-12-20'
  );
  assert.equal(wrongScope.valid, false);

  // Disabled, expired, max uses exceeded, and invalid codes
  assert.equal(
    validateAndApplyDiscountCode('PAUSED20', 'advanced-cohort', 249, mkt, {}, '2026-12-20')
      .valid,
    false
  );
  assert.equal(
    validateAndApplyDiscountCode('OLD30', 'advanced-cohort', 249, mkt, {}, '2026-12-20')
      .valid,
    false
  );
  assert.equal(
    validateAndApplyDiscountCode(
      'AHMED15',
      'advanced-cohort',
      249,
      mkt,
      { AHMED15: 2 },
      '2026-12-20'
    ).valid,
    false
  );
  assert.equal(
    validateAndApplyDiscountCode('NOPE99', 'advanced-cohort', 249, mkt, {}, '2026-12-20')
      .valid,
    false
  );

  // Floor keeps final price >= $1
  const tiny = validateAndApplyDiscountCode('AHMED15', 'starter-toolkit', 1, mkt, {}, '2026-12-20');
  assert.equal(tiny.valid, true);
  assert.equal(tiny.finalPriceUsd, 1);
});

test('Marketer profiles, channel breakdown, trend series, merge, CSV injection protection, and PDF exports work cleanly', () => {
  const todayIso = new Date().toISOString();
  const todayDate = todayIso.slice(0, 10);

  const localOrder: OrderLeadRecord = {
    orderId: 'QSH-100001',
    fullName: '=SUM(A1:A2) Buyer',
    email: 'buyer1@example.com',
    phone: '+201012345678',
    planId: 'advanced-cohort',
    planName: 'Advanced Cohort',
    priceUsd: 212,
    currency: 'EGP',
    amountLocal: 10600,
    paymentMethod: 'instapay',
    paymentMethodLabel: 'InstaPay',
    utmSource: 'affiliate',
    utmMedium: 'referral',
    utmCampaign: 'ahmed-hassan',
    status: 'paid',
    adminNotes: '',
    issuedAt: todayDate,
    createdAtMs: Date.now(),
    updatedAtMs: Date.now(),
    updatedBy: 'local',
    originalPriceUsd: 249,
    discountCode: 'AHMED15',
    discountPercent: 15,
    discountAmountUsd: 37,
    affiliateId: DEFAULT_MARKETING_DATA.marketers[0].id,
    affiliateName: 'Ahmed Hassan',
    affiliateSlug: 'ahmed-hassan',
    buyerLocation: 'Cairo, Egypt',
    purchasedAtIso: todayIso,
    trafficSource: 'affiliate',
  };

  const firestoreOverride: OrderLeadRecord = {
    ...localOrder,
    buyerLocation: 'Alexandria, Egypt',
  };

  const googleAdsOrder: OrderLeadRecord = {
    ...localOrder,
    orderId: 'QSH-100002',
    fullName: 'Sara Buyer',
    priceUsd: 149,
    originalPriceUsd: 149,
    discountCode: '',
    discountPercent: 0,
    discountAmountUsd: 0,
    affiliateId: '',
    affiliateName: '',
    affiliateSlug: '',
    utmSource: 'google',
    utmMedium: 'cpc',
    utmCampaign: 'search_cairo',
    buyerLocation: 'Riyadh, Saudi Arabia',
    trafficSource: 'google_ads',
  };

  const merged = mergeLiveAndLocalOrders([firestoreOverride], [localOrder, googleAdsOrder]);
  assert.equal(merged.length, 2);
  assert.equal(
    merged.find((o) => o.orderId === 'QSH-100001')?.buyerLocation,
    'Alexandria, Egypt'
  );

  assert.equal(inferBuyerLocationFromCurrency('EGP'), 'Cairo, Egypt');
  assert.equal(inferBuyerLocationFromCurrency('SAR'), 'Riyadh, Saudi Arabia');
  assert.equal(inferBuyerLocationFromCurrency('AED'), 'Dubai, UAE');
  assert.equal(inferTrafficChannelFromOrder(googleAdsOrder), 'google_ads');
  assert.equal(inferTrafficChannelFromOrder(firestoreOverride), 'affiliate');

  const liveTraffic = {
    totals: { google_ads: 40, seo: 60, affiliate: 20, social: 15, direct: 10 },
    marketerClicks: { 'ahmed-hassan': 20 },
    daily: [{ date: todayDate, google_ads: 4, seo: 6, affiliate: 2, social: 1, direct: 1 }],
    updatedAt: todayIso,
  };

  const profiles = computeMarketerProfiles(
    DEFAULT_MARKETING_DATA.marketers,
    merged,
    'https://qeshawy.com',
    liveTraffic.marketerClicks
  );
  const ahmedProfile = profiles.find((p) => p.marketer.slug === 'ahmed-hassan');
  assert.ok(ahmedProfile);
  assert.equal(ahmedProfile.ordersCount, 1);
  assert.equal(ahmedProfile.paidOrdersCount, 1);
  assert.equal(ahmedProfile.buyers[0].location, 'Alexandria, Egypt');
  assert.equal(ahmedProfile.discountGivenUsd, 37);
  assert.equal(ahmedProfile.commissionUsd, 42.4);
  assert.equal(ahmedProfile.clicksTotal, 20);
  assert.equal(ahmedProfile.conversionRatePct, 5);

  const channels = computeChannelBreakdown(merged, DEFAULT_MARKETING_DATA.trafficStats, liveTraffic);
  const gAdsRow = channels.find((c) => c.channel === 'google_ads');
  assert.ok(gAdsRow);
  assert.equal(gAdsRow.visitors, 40);
  assert.equal(gAdsRow.orders, 1);
  assert.equal(gAdsRow.revenueUsd, 149);

  const trend = buildSalesTrendSeries(merged, liveTraffic, 7);
  assert.equal(trend.length, 7);
  const todayPoint = trend.find((p) => p.date === todayDate);
  assert.ok(todayPoint);
  assert.equal(todayPoint.ordersCount, 2);
  assert.equal(todayPoint.salesUsd, 361);
  assert.equal(todayPoint.googleAdsVisitors, 4);

  // CSV formula injection protection
  const allCsv = buildMarketingCsv(profiles, channels);
  assert.ok(allCsv.startsWith('\uFEFF'));
  assert.ok(allCsv.includes("'=SUM(A1:A2) Buyer"));
  const profCsv = buildMarketerProfileCsv(ahmedProfile);
  assert.ok(profCsv.startsWith('\uFEFF'));
  assert.ok(profCsv.includes("'=SUM(A1:A2) Buyer"));
  assert.ok(profCsv.includes('Alexandria, Egypt'));

  // PDF binary generation
  const reportPdf = buildMarketingReportPdfBytes(profiles, channels, todayIso);
  const reportBytes = new Uint8Array(reportPdf.output('arraybuffer'));
  assert.equal(String.fromCharCode(...reportBytes.slice(0, 7)), '%PDF-1.');
  assert.ok(reportBytes.byteLength > 1500);

  const profilePdf = buildMarketerProfilePdfDoc(ahmedProfile, todayIso);
  const profileBytes = new Uint8Array(profilePdf.output('arraybuffer'));
  assert.equal(String.fromCharCode(...profileBytes.slice(0, 7)), '%PDF-1.');
  assert.ok(profileBytes.byteLength > 1500);
});

test('Server marketing traffic helper validates channels and aggregates visit counts', async () => {
  assert.equal(isValidTrafficChannel('google_ads'), true);
  assert.equal(isValidTrafficChannel('seo'), true);
  assert.equal(isValidTrafficChannel('affiliate'), true);
  assert.equal(isValidTrafficChannel('invalid_channel'), false);

  const before = await getMarketingTrafficSnapshot(7);
  await recordWebsiteVisit('google_ads');
  await recordWebsiteVisit('affiliate', 'Test_Partner!');
  const after = await getMarketingTrafficSnapshot(7);

  assert.equal(after.totals.google_ads, before.totals.google_ads + 1);
  assert.equal(after.totals.affiliate, before.totals.affiliate + 1);
  assert.equal(
    after.marketerClicks['test_partner'] ?? 0,
    (before.marketerClicks['test_partner'] ?? 0) + 1
  );
  assert.equal(after.daily.length, 7);
});

test('Smart Marketer Diploma V1.0 seeds all 10 modules and 107 lessons verbatim with exact durations, parts, cases, QESH, rubric, and roadmap', () => {
  const d = cloneDefaultDiploma();
  assert.equal(d.modules.length, 10);
  const allLessons = d.modules.flatMap((m) => m.lessons);
  assert.equal(allLessons.length, 107);

  // Verify contiguous IDs "001" through "107"
  for (let i = 0; i < 107; i++) {
    assert.equal(allLessons[i].id, String(i + 1).padStart(3, '0'));
  }

  // Exact totals: 15h (900 min) total, 9.5h (570 min) across 4 platform modules
  const stats = computeDiplomaStats(d);
  assert.equal(stats.totalModules, 10);
  assert.equal(stats.totalLessons, 107);
  assert.equal(stats.totalDurationMin, 900);
  assert.equal(stats.totalHours, 15);
  assert.equal(stats.platformsDurationMin, 570);
  assert.equal(stats.platformsHours, 9.5);
  assert.equal(stats.graduationWeightsSum, 100);
  assert.equal(stats.graduationWeightsValid, true);
  assert.equal(stats.milestonesTotalCount, 10);
  assert.equal(stats.readinessTotalCount, 4);

  // Free preview defaults to lesson 001 only
  const freePreviews = allLessons.filter((l) => l.isFreePreview);
  assert.equal(freePreviews.length, 1);
  assert.equal(freePreviews[0].id, '001');

  // Module 04 (Meta Ads) Part 1 (14 lessons, 120m) & Part 2 (14 lessons, 120m)
  const metaMod = d.modules.find((m) => m.id === 4);
  assert.ok(metaMod);
  assert.equal(metaMod.lessons.length, 28);
  assert.equal(metaMod.durationMin, 240);
  const p1 = metaMod.lessons.filter((l) => l.part === 1);
  const p2 = metaMod.lessons.filter((l) => l.part === 2);
  assert.equal(p1.length, 14);
  assert.equal(p2.length, 14);
  assert.equal(p1.reduce((s, l) => s + l.durationMin, 0), 120);
  assert.equal(p2.reduce((s, l) => s + l.durationMin, 0), 120);

  // 3 Business Cases & 4 QESH steps
  assert.equal(d.businessCases.length, 3);
  assert.deepEqual(
    d.qeshSteps.map((s) => s.letter),
    ['Q', 'E', 'S', 'H']
  );
  assert.deepEqual(
    d.graduationCriteria.map((c) => c.weightPercent),
    [25, 30, 30, 15]
  );
  assert.deepEqual([...PLATFORM_MODULE_IDS], [4, 5, 6, 7]);
});

test('Smart Marketer Diploma filters, reorders, sanitizes malicious URLs, and neutralizes CSV formulas', () => {
  const d = cloneDefaultDiploma();

  // Platforms-only filter returns exactly 4 modules (Meta, TikTok, Google, Snapchat)
  const platMods = filterDiplomaModulesAndLessons(d.modules, {
    platformsOnly: true,
    publishedOnly: true,
  });
  assert.deepEqual(
    platMods.map((m) => m.id),
    [4, 5, 6, 7]
  );

  // Search by English keyword "Conversions API" matches lessons #023 & #038
  const capiResults = filterDiplomaModulesAndLessons(d.modules, {
    search: 'Conversions API',
    publishedOnly: true,
  });
  const capiIds = capiResults.flatMap((m) => m.lessons.map((l) => l.id));
  assert.ok(capiIds.includes('023'));
  assert.ok(capiIds.includes('038'));

  // Search by #id
  const idSearch = filterDiplomaModulesAndLessons(d.modules, {
    search: '#107',
  });
  assert.equal(idSearch.flatMap((m) => m.lessons).length, 1);
  assert.equal(idSearch[0].lessons[0].id, '107');

  // Reorder & next lesson ID generation
  const reordered = reorderArrayItem(['a', 'b', 'c'], 0, 2);
  assert.deepEqual(reordered, ['b', 'c', 'a']);
  assert.equal(generateNextLessonId(d.modules), '108');

  // Video URL sanitization blocks javascript: & data: URLs
  assert.equal(sanitizeLessonVideoUrl('javascript:alert(1)'), '');
  assert.equal(sanitizeLessonVideoUrl('data:text/html,evil'), '');
  assert.equal(
    sanitizeLessonVideoUrl('https://www.youtube.com/watch?v=dQw4w9WgXcQ'),
    'https://www.youtube.com/watch?v=dQw4w9WgXcQ'
  );
  assert.equal(sanitizeLessonVideoUrl('/uploads/lesson-001.mp4'), '/uploads/lesson-001.mp4');

  // sanitizeDiplomaData cleans unsafe URLs and preserves fallback structure
  const dirty = cloneDefaultDiploma();
  dirty.modules[0].lessons[0].videoUrl = 'javascript:alert(1)';
  dirty.modules[0].lessons[0].titleEn = '=CMD|evil';
  const cleaned = sanitizeDiplomaData(dirty);
  assert.equal(cleaned.modules[0].lessons[0].videoUrl, '');

  // CSV formula injection protection & JSON serialization
  const csv = buildDiplomaCsv(cleaned);
  assert.ok(csv.startsWith('\uFEFF'));
  assert.ok(csv.includes("'=CMD|evil"));
  const json = buildDiplomaJson(DEFAULT_SMART_MARKETER_DIPLOMA);
  assert.equal(JSON.parse(json).modules.length, 10);
});

test('Scroll-triggered KPI count-up frame math handles stagger delay, smooth easing, settle glow, reduced motion, and editorial indices', () => {
  // During stagger delay -> holds at 0
  const delayed = computeScrollCountUpFrame({
    elapsedMs: 80,
    delayMs: 200,
    durationMs: 1500,
    target: 14500,
    decimals: 0,
  });
  assert.equal(delayed.value, 0);
  assert.equal(delayed.settled, false);
  assert.equal(delayed.settleGlow, 0);

  // Mid-animation -> ease-out-expo accelerates smoothly ahead of linear progress
  const mid = computeScrollCountUpFrame({
    elapsedMs: 950,
    delayMs: 200,
    durationMs: 1500,
    target: 1000,
    decimals: 0,
  });
  assert.equal(mid.rawProgress, 0.5);
  assert.ok(mid.value > 900 && mid.value < 1000);
  assert.ok(mid.barScaleX > 0.9);
  assert.equal(mid.settled, false);

  // Arrival window (92%) produces subtle glow peak
  const nearEnd = computeScrollCountUpFrame({
    elapsedMs: 1580,
    delayMs: 200,
    durationMs: 1500,
    target: 4.6,
    decimals: 1,
  });
  assert.ok(nearEnd.settleGlow > 0.5);
  assert.equal(nearEnd.settled, false);

  // Settled frame lands on exact target with 0 residual glow
  const settled = computeScrollCountUpFrame({
    elapsedMs: 1800,
    delayMs: 200,
    durationMs: 1500,
    target: 4.6,
    decimals: 1,
  });
  assert.equal(settled.value, 4.6);
  assert.equal(settled.formatted, '4.6');
  assert.equal(settled.barScaleX, 1);
  assert.equal(settled.settled, true);
  assert.equal(settled.settleGlow, 0);

  // Reduced motion resolves immediately at elapsedMs = 0
  const reduced = computeScrollCountUpFrame({
    elapsedMs: 0,
    delayMs: 300,
    durationMs: 1500,
    target: 12000,
    reducedMotion: true,
  });
  assert.equal(reduced.value, 12000);
  assert.equal(reduced.formatted, '12,000');
  assert.equal(reduced.settled, true);

  // Zero-padded editorial indices
  assert.equal(formatKpiIndex(0), '01');
  assert.equal(formatKpiIndex(3), '04');
});

test('Trainee Gmail auth validation and Google user profile mapping enforce form rules and derive clean profiles', () => {
  // Signup mode rejects missing first/last name, bad email, short password, and unchecked terms
  const badSignup = validateTraineeAuthForm({
    mode: 'signup',
    firstName: 'A',
    lastName: '',
    email: 'not-an-email',
    password: '12',
    acceptedTerms: false,
  });
  assert.equal(badSignup.valid, false);
  assert.ok(badSignup.errors.firstName);
  assert.ok(badSignup.errors.lastName);
  assert.ok(badSignup.errors.email);
  assert.ok(badSignup.errors.password);
  assert.ok(badSignup.errors.terms);

  // Valid signup passes cleanly
  const okSignup = validateTraineeAuthForm({
    mode: 'signup',
    firstName: 'أحمد',
    lastName: 'القيشاوي',
    email: 'ahmed@gmail.com',
    password: 'secret123',
    acceptedTerms: true,
  });
  assert.equal(okSignup.valid, true);

  // Signin mode does not require firstName/lastName/terms
  const okSignin = validateTraineeAuthForm({
    mode: 'signin',
    firstName: '',
    lastName: '',
    email: 'trainee@gmail.com',
    password: 'pass',
    acceptedTerms: false,
  });
  assert.equal(okSignin.valid, true);

  // Google user profile mapping uses displayName & photoURL when present
  const fromGoogle = buildTraineeProfileFromGoogleUser({
    displayName: 'Noor Anwer',
    email: 'Noor.Anwer@Gmail.com',
    photoURL: 'https://lh3.googleusercontent.com/avatar.jpg',
  });
  assert.equal(fromGoogle.nameAr, 'Noor Anwer');
  assert.equal(fromGoogle.email, 'noor.anwer@gmail.com');
  assert.equal(fromGoogle.photoURL, 'https://lh3.googleusercontent.com/avatar.jpg');

  // Falls back cleanly to formatted email handle when displayName is null
  const fromHandle = buildTraineeProfileFromGoogleUser({
    displayName: null,
    email: 'sara.mohamed@gmail.com',
  });
  assert.equal(fromHandle.nameEn, 'Sara Mohamed');
  assert.equal(fromHandle.email, 'sara.mohamed@gmail.com');
});

test('QeshawyPricing schema seeds 3 default plans, computes dynamic savings, enforces radio popular toggle, reorders features, and builds checkout/WhatsApp routes', () => {
  const cfg = cloneDefaultPricingConfig();
  assert.equal(cfg.plans.length, 3);
  assert.deepEqual(
    cfg.plans.map((p) => [p.id, p.oneTimePrice, p.installmentPrice, Boolean(p.popular)]),
    [
      ['starter', 29, 12, false],
      ['diploma', 149, 59, true],
      ['live', 249, 99, false],
    ]
  );
  assert.equal(cfg.enterpriseUrl, 'https://wa.me/201060623482');
  assert.equal(cfg.defaultOneTime, true);
  assert.equal(cfg.tilt, 12);
  assert.equal(cfg.water, true);

  // Save percentages & max save pill
  assert.equal(computePlanSavePercent(cfg.plans[0]), 19);
  assert.equal(computePlanSavePercent(cfg.plans[1]), 16);
  assert.equal(computePlanSavePercent(cfg.plans[2]), 16);
  assert.equal(computeMaxSavePercent(cfg.plans), 19);

  // Integer price formatting without unnecessary .00 decimals
  assert.deepEqual(formatPlanPriceDisplay(149, '$'), {
    prefix: '$',
    digits: '149',
    suffix: '',
    full: '$149',
  });
  assert.deepEqual(formatPlanPriceDisplay(4500, 'EGP'), {
    prefix: '',
    digits: '4,500',
    suffix: 'EGP',
    full: '4,500 EGP',
  });

  // Radio-style popular toggle clears previous popular plan
  const toggled = setPopularPlan(cfg.plans, 'live');
  assert.equal(toggled.filter((p) => p.popular).length, 1);
  assert.equal(toggled.find((p) => p.id === 'live')?.popular, true);
  assert.equal(toggled.find((p) => p.id === 'diploma')?.popular, false);

  // Reordering features moves cleanly and respects bounds
  const reordered = reorderPlanFeatures(['أ', 'ب', 'ج'], 2, 0);
  assert.deepEqual(reordered, ['ج', 'أ', 'ب']);
  assert.deepEqual(reorderPlanFeatures(['أ', 'ب'], 0, -1), ['أ', 'ب']);

  // Sanitization rejects javascript: URLs, clamps tilt [0,24], and keeps 1 popular max
  const sanitized = sanitizePricingConfig({
    ...DEFAULT_PRICING_CONFIG,
    tilt: 99,
    enterpriseUrl: 'javascript:alert(1)',
    backdropImage: 'javascript:evil()',
    plans: [
      { ...cfg.plans[0], popular: true, checkoutUrl: 'javascript:bad()' },
      { ...cfg.plans[1], popular: true, checkoutUrl: 'https://pay.qeshawy.com/go' },
    ],
  });
  assert.equal(sanitized.tilt, 24);
  assert.equal(sanitized.enterpriseUrl, 'https://wa.me/201060623482');
  assert.equal(sanitized.backdropImage, '');
  assert.equal(sanitized.plans.filter((p) => p.popular).length, 1);
  assert.equal(sanitized.plans[0].checkoutUrl, '');
  assert.equal(sanitized.plans[1].checkoutUrl, 'https://pay.qeshawy.com/go');

  // Action resolution: custom checkoutUrl appends ?plan=&mode=
  const customAction = buildPlanSelectionAction(
    { ...cfg.plans[1], checkoutUrl: 'https://pay.qeshawy.com/checkout' },
    'installment',
    cfg
  );
  assert.equal(customAction.targetType, 'checkout-url');
  assert.equal(
    customAction.url,
    'https://pay.qeshawy.com/checkout?plan=diploma&mode=installment'
  );

  // Action resolution: empty checkoutUrl falls back to pre-filled Arabic WhatsApp message
  const waAction = buildPlanSelectionAction(cfg.plans[1], 'onetime', cfg);
  assert.equal(waAction.targetType, 'whatsapp');
  assert.ok(waAction.url.startsWith('https://wa.me/201060623482?text='));
  assert.ok(waAction.message.includes('دبلومة المسوق الذكي'));
  assert.ok(waAction.message.includes('$149'));
  assert.ok(waAction.message.includes('دفع مرة واحدة'));
});

test('StudentReviewsCarousel helpers merge CMS testimonials, filter by track, compute verified summary, and step carousel windows safely', () => {
  assert.equal(VERIFIED_STUDENT_REVIEWS.length, 6);
  assert.equal(
    VERIFIED_STUDENT_REVIEWS.every((r) => r.verifiedEnrollment && r.enrollmentCode.startsWith('QSH-')),
    true
  );

  // Merge deduplicates by name and appends custom CMS testimonials with verified metadata
  const merged = mergeCmsTestimonialsIntoReviews([
    {
      id: 'dup',
      name: VERIFIED_STUDENT_REVIEWS[0].name,
      role: 'Duplicate',
      quote: 'Should not duplicate',
      rating: 5,
    },
    {
      id: 'custom-1',
      name: 'يوسف حلمي',
      role: 'مؤسس شركة تجارة إلكترونية',
      quote: 'تجربة عملية ممتازة في التتبع والتوسع.',
      rating: 5,
    },
  ]);
  assert.equal(merged.length, 7);
  const appended = merged[merged.length - 1];
  assert.equal(appended.name, 'يوسف حلمي');
  assert.equal(appended.verifiedEnrollment, true);
  assert.equal(appended.programKey, 'pmo');

  // Filter by track
  const diplomaOnly = filterStudentReviews(VERIFIED_STUDENT_REVIEWS, 'diploma');
  assert.equal(diplomaOnly.length, 3);
  assert.equal(diplomaOnly.every((r) => r.programKey === 'diploma'), true);

  // Summary metrics
  const summary = computeReviewsSummary(VERIFIED_STUDENT_REVIEWS);
  assert.equal(summary.totalCount, 6);
  assert.equal(summary.verifiedCount, 6);
  assert.equal(summary.averageRating, 4.8);
  assert.equal(summary.fiveStarPercent, 83);

  // Modulo wrap-around stepping and window slicing
  assert.equal(stepCarouselIndex(0, -1, 6), 5);
  assert.equal(stepCarouselIndex(5, 1, 6), 0);
  const win = getCarouselWindow(VERIFIED_STUDENT_REVIEWS, 5, 3);
  assert.equal(win.length, 3);
  assert.equal(win[0].id, VERIFIED_STUDENT_REVIEWS[5].id);
  assert.equal(win[1].id, VERIFIED_STUDENT_REVIEWS[0].id);
  assert.equal(win[2].id, VERIFIED_STUDENT_REVIEWS[1].id);
  // Small list never duplicates items beyond list length
  assert.equal(getCarouselWindow(diplomaOnly.slice(0, 2), 0, 3).length, 2);
});

test('Color scheme customizer helpers derive darker/lighter accents, compute WCAG contrast ratios, and generate live dashboard CSS variables', () => {
  // Default Qeshawy cyan (#029CE2) & new curated presets
  assert.equal(DEFAULT_WEBSITE_PALETTE.accentPrimary, '#029CE2');
  assert.ok(WEBSITE_PALETTE_PRESETS.some((p) => p.id === 'growth'));
  assert.ok(WEBSITE_PALETTE_PRESETS.some((p) => p.id === 'indigo'));

  const growth = getWebsitePalettePreset('growth');
  assert.equal(growth.accentPrimary, '#10B981');
  assert.equal(growth.accentSecondary, '#0EA5E9');

  // Darker & lighter derivation produce valid 6-digit hex
  const darker = deriveDarkerAccent('#029CE2', 0.18);
  const lighter = deriveLighterAccent('#029CE2', 0.3);
  assert.equal(isValidHexColor(darker), true);
  assert.equal(isValidHexColor(lighter), true);
  assert.notEqual(darker, '#029CE2');
  assert.notEqual(lighter, '#029CE2');

  // WCAG contrast calculation (Black on White = 21:1 AAA)
  assert.equal(computeContrastRatio('#000000', '#FFFFFF'), 21);
  assert.equal(evaluateContrastBadge('#000000', '#FFFFFF').level, 'AAA');
  assert.equal(evaluateContrastBadge('#FFFFFF', '#FFFFFF').level, 'Low');

  // Dashboard CSS variables reflect custom primary & secondary accents in light & dark modes
  const customPalette = normalizeWebsitePalette({
    presetId: 'custom',
    accentPrimary: '#7C3AED',
    accentDark: '#6D28D9',
    accentSecondary: '#F59E0B',
  });
  const lightVars = buildAdminDashboardCssVars(customPalette, 'light');
  assert.equal(lightVars['--cb-primary'], '#7C3AED');
  assert.equal(lightVars['--cb-primary-2'], '#F59E0B');
  assert.ok(lightVars['--cb-primary-soft'].startsWith('rgba(124, 58, 237,'));

  const darkVars = buildAdminDashboardCssVars(customPalette, 'dark');
  assert.equal(isValidHexColor(darkVars['--cb-primary']), true);
  assert.equal(isValidHexColor(darkVars['--cb-secondary']), true);
});

test('Synchronized scroll progress normalizes Hero-to-Footer on Home, handles internal routes, and computes SVG ring strokeDashoffset', () => {
  assert.equal(isInternalPublicPath('/'), false);
  assert.equal(isInternalPublicPath('/admin'), false);
  assert.equal(isInternalPublicPath('/admin/pricing'), false);
  assert.equal(isInternalPublicPath('/courses'), true);
  assert.equal(isInternalPublicPath('/about/'), true);
  assert.equal(isInternalPublicPath('/results'), true);

  const introState = computeScrollProgressState({
    scrollY: 0,
    viewportHeight: 900,
    documentHeight: 15000,
    heroTop: 6200,
    footerBottom: 15000,
    isInternalRoute: false,
  });
  assert.equal(introState.navbarVisible, false);
  assert.equal(introState.backToTopVisible, false);
  assert.equal(introState.progress, 0);
  assert.equal(introState.isComplete, false);

  const midIntro = computeScrollProgressState({
    scrollY: 4200,
    viewportHeight: 900,
    documentHeight: 15000,
    heroTop: 6200,
    footerBottom: 15000,
    isInternalRoute: false,
  });
  assert.equal(midIntro.navbarVisible, false);
  assert.equal(midIntro.backToTopVisible, false);
  assert.equal(midIntro.progress, 0);

  const heroEntry = computeScrollProgressState({
    scrollY: 6200,
    viewportHeight: 900,
    documentHeight: 15000,
    heroTop: 6200,
    footerBottom: 15000,
    isInternalRoute: false,
  });
  assert.equal(heroEntry.navbarVisible, true);
  assert.equal(heroEntry.backToTopVisible, true);
  assert.equal(heroEntry.progress, 0);
  assert.equal(heroEntry.percent, 0);

  const midpoint = computeScrollProgressState({
    scrollY: 10150,
    viewportHeight: 900,
    documentHeight: 15000,
    heroTop: 6200,
    footerBottom: 15000,
    isInternalRoute: false,
  });
  assert.equal(midpoint.percent, 50);
  assert.equal(midpoint.isComplete, false);

  const footerEnd = computeScrollProgressState({
    scrollY: 14100,
    viewportHeight: 900,
    documentHeight: 15000,
    heroTop: 6200,
    footerBottom: 15000,
    isInternalRoute: false,
  });
  assert.equal(footerEnd.progress, 1);
  assert.equal(footerEnd.percent, 100);
  assert.equal(footerEnd.isComplete, true);
  assert.equal(isScrollComplete(0.98), true);
  assert.equal(isScrollComplete(0.979), false);

  const internalTop = computeScrollProgressState({
    scrollY: 0,
    viewportHeight: 900,
    documentHeight: 3900,
    heroTop: null,
    footerBottom: 3900,
    isInternalRoute: true,
  });
  assert.equal(internalTop.navbarVisible, true);
  assert.equal(internalTop.backToTopVisible, false);
  assert.equal(internalTop.progress, 0);

  const internalScrolled = computeScrollProgressState({
    scrollY: 1500,
    viewportHeight: 900,
    documentHeight: 3900,
    heroTop: null,
    footerBottom: 3900,
    isInternalRoute: true,
  });
  assert.equal(internalScrolled.navbarVisible, true);
  assert.equal(internalScrolled.backToTopVisible, true);
  assert.equal(internalScrolled.percent, 50);

  const circ = computeCircleRingCircumference(23.5);
  assert.ok(Math.abs(computeCircleRingOffset(0, 23.5) - circ) < 0.001);
  assert.ok(Math.abs(computeCircleRingOffset(0.5, 23.5) - circ * 0.5) < 0.001);
  assert.ok(Math.abs(computeCircleRingOffset(1, 23.5)) < 0.001);
});

test('Public two-page routing helpers normalize paths, parse hash targets, and highlight active nav links accurately', () => {
  assert.equal(PUBLIC_NAV_ITEMS.length, 2);
  assert.equal(PUBLIC_NAV_ITEMS[0].path, '/');
  assert.equal(PUBLIC_NAV_ITEMS[1].path, '/about');

  assert.equal(normalizePublicPathname(''), '/');
  assert.equal(normalizePublicPathname('/about/'), '/about');
  assert.equal(normalizePublicPathname('/ABOUT'), '/about');

  assert.equal(resolvePublicPage('/'), 'courses');
  assert.equal(resolvePublicPage('/courses'), 'courses');
  assert.equal(resolvePublicPage('/about'), 'about');
  assert.equal(resolvePublicPage('/about/'), 'about');
  assert.equal(resolvePublicPage('/about/story'), 'about');

  assert.deepEqual(parseRouteTarget('/#pricing'), {
    path: '/',
    hash: 'pricing',
  });
  assert.deepEqual(parseRouteTarget('/about#student-reviews'), {
    path: '/about',
    hash: 'student-reviews',
  });
  assert.deepEqual(parseRouteTarget('/about/'), {
    path: '/about',
    hash: null,
  });
  assert.deepEqual(parseRouteTarget(''), {
    path: '/',
    hash: null,
  });

  assert.equal(isNavLinkActive('/', '/'), true);
  assert.equal(isNavLinkActive('/about', '/'), false);
  assert.equal(isNavLinkActive('/about', '/about'), true);
  assert.equal(isNavLinkActive('/', '/about'), false);
  assert.equal(isNavLinkActive('/about', '/about/'), true);
});

test('Certificate verification engine normalizes IDs, validates format, merges runtime records, and verifies credentials', () => {
  assert.equal(normalizeCertificateId('  qsh 2026 gmm 9412  '), 'QSH-2026-GMM-9412');
  assert.equal(normalizeCertificateId('\u200Fqsh-2026-smd-4821\u200E'), 'QSH-2026-SMD-4821');
  assert.equal(isCertificateIdFormatValid('QSH-2026-GMM-9412'), true);
  assert.equal(isCertificateIdFormatValid('BAD'), false);
  assert.equal(isCertificateIdFormatValid('QSH@2026!'), false);

  const emptyRes = verifyCertificateById('   ', []);
  assert.equal(emptyRes.status, 'empty');

  const invalidRes = verifyCertificateById('123', []);
  assert.equal(invalidRes.status, 'invalid_format');

  const notFoundRes = verifyCertificateById('QSH-2026-ZZZ-9999', []);
  assert.equal(notFoundRes.status, 'not_found');

  // Seeded sample IDs verify cleanly
  for (const sampleId of SAMPLE_VERIFICATION_IDS) {
    const res = verifyCertificateById(sampleId.toLowerCase(), []);
    assert.equal(res.status, 'verified');
    if (res.status === 'verified') {
      assert.equal(res.certificate.serial, sampleId);
      assert.equal(res.qrMatrix.length, 11);
    }
  }

  // Newly issued runtime certificate merges and verifies immediately
  const customRecord = buildCertificateRecord({
    studentName: 'طارق العتيبي',
    studentNameEn: 'Tarek Al-Otaibi',
    courseCode: 'SMD',
    courseTitleAr: 'دبلومة المسوق الذكي',
    courseTitleEn: 'Smart Marketer Diploma',
    creditHours: 40,
    rubricScore: 94,
    completionDate: '2026-12-20',
    city: 'الرياض',
    instructorName: 'م. أحمد عمر القيشاوي',
    instructorTitle: 'PMI PMO Specialist',
    styleId: 'slate-obsidian',
    customSerial: 'QSH-2026-SMD-5501',
  });
  const merged = getVerifiableCertificatesRegistry([customRecord]);
  assert.ok(merged.length >= 4);

  const runtimeRes = verifyCertificateById('qsh-2026-smd-5501', [customRecord]);
  assert.equal(runtimeRes.status, 'verified');
  if (runtimeRes.status === 'verified') {
    assert.equal(runtimeRes.certificate.studentName, 'طارق العتيبي');
    assert.equal(runtimeRes.certificate.rubricScore, 94);
  }
});

test('54. Retro dot-matrix QESHAWY wordmark generates valid grid points & live pointer intensity', () => {
  const layout = buildRetroDotMatrix('QESHAWY');
  assert.equal(layout.text, 'QESHAWY');
  assert.ok(layout.totalCols >= 55, 'Expected full 7-letter dot-matrix width');
  assert.equal(layout.totalRows, 11);
  assert.equal(layout.points.length, layout.totalCols * layout.totalRows);
  assert.ok(layout.activeCount > 120, 'Expected rich active dot count for QESHAWY');

  const activePt = layout.points.find((p) => p.active)!;
  const bgPt = layout.points.find((p) => !p.active)!;
  const baseActive = computeDotIntensity(activePt, 1.2);
  const boostedActive = computeDotIntensity(activePt, 1.2, {
    nx: activePt.nx,
    ny: activePt.ny,
    strength: 1,
  });
  const baseBg = computeDotIntensity(bgPt, 1.2);

  assert.ok(baseActive >= 0.55 && baseActive <= 1);
  assert.ok(boostedActive >= baseActive);
  assert.ok(baseBg < baseActive);
});

test('55. 12-Month ROI forecast builds monotonic upside, payback month, track scaling, and currency formatting', () => {
  const diploma = buildRoiForecastSeries({
    monthlyAdSpendUsd: 2000,
    currentRoas: 1.8,
    track: 'diploma',
    currency: 'USD',
  });
  assert.equal(diploma.points.length, 12);
  assert.ok(diploma.totalProjected12m > diploma.totalBaseline12m);
  assert.ok(diploma.totalNetUpside12m > 0);
  assert.ok(diploma.paybackMonth !== null && diploma.paybackMonth >= 1 && diploma.paybackMonth <= 12);
  assert.ok(diploma.month12Roas > 1.8);

  // Higher track yields stronger upside
  const cohort = buildRoiForecastSeries({
    monthlyAdSpendUsd: 2000,
    currentRoas: 1.8,
    track: 'cohort',
    currency: 'USD',
  });
  assert.ok(cohort.totalProjected12m > diploma.totalProjected12m);

  // Currency formatting works cleanly
  assert.equal(formatForecastCurrency(1450, 'USD'), '$1,450');
  assert.equal(formatCompactAxisValue(12500, 'USD'), '$13K');

  // Monotonic cumulative upside
  for (let i = 1; i < diploma.points.length; i++) {
    assert.ok(diploma.points[i].cumulativeUpside >= diploma.points[i - 1].cumulativeUpside);
  }
});

test('56. Student Profile Dashboard gates certificates strictly on lessons + assignments and computes course recommendations', () => {
  const initial = createDefaultStudentPortalState({
    nameAr: 'ياسين طارق',
    nameEn: 'Yassin Tarek',
    city: 'القاهرة',
  });

  // Growth masterclass starts 100% completed -> unlocked with student name + serial code
  const gmmEnr = initial.enrolledCourses.find((c) => c.courseId === 'growth-masterclass')!;
  const gmmCheck = evaluateCertificateUnlock(gmmEnr, initial.assignments);
  assert.equal(gmmCheck.unlocked, true);
  assert.equal(initial.issuedCertificates['growth-masterclass']?.studentName, 'ياسين طارق');

  // Meta attribution starts with 7/8 lessons and 1 pending assignment -> strictly LOCKED
  const matEnr = initial.enrolledCourses.find((c) => c.courseId === 'meta-attribution')!;
  const matLocked = evaluateCertificateUnlock(matEnr, initial.assignments);
  assert.equal(matLocked.unlocked, false);
  assert.equal(matLocked.remainingLessons, 1);
  assert.equal(matLocked.remainingAssignments, 1);
  assert.equal(initial.issuedCertificates['meta-attribution'], undefined);

  // Completing the remaining lesson alone STILL keeps certificate locked until assignment is submitted
  const afterLesson = advanceCourseLesson(initial, 'meta-attribution');
  const matStillLocked = evaluateCertificateUnlock(
    afterLesson.enrolledCourses.find((c) => c.courseId === 'meta-attribution')!,
    afterLesson.assignments
  );
  assert.equal(matStillLocked.unlocked, false);
  assert.equal(matStillLocked.remainingLessons, 0);
  assert.equal(matStillLocked.remainingAssignments, 1);

  // Submitting the pending assignment automatically unlocks and issues the verified certificate
  const afterAssignment = submitCourseAssignment(afterLesson, 'asgn-mat-2', 'تم التسليم');
  const matUnlocked = evaluateCertificateUnlock(
    afterAssignment.enrolledCourses.find((c) => c.courseId === 'meta-attribution')!,
    afterAssignment.assignments
  );
  assert.equal(matUnlocked.unlocked, true);
  assert.ok(afterAssignment.issuedCertificates['meta-attribution']?.serial.startsWith('QSH-'));
  assert.equal(afterAssignment.issuedCertificates['meta-attribution']?.studentName, 'ياسين طارق');

  // Recommendations exclude enrolled courses and update dynamically when enrolling
  const recommendedBefore = getRecommendedCoursesForStudent(afterAssignment.enrolledCourses);
  assert.ok(recommendedBefore.some((c) => c.id === 'pmo-governance'));
  assert.ok(!recommendedBefore.some((c) => c.id === 'growth-masterclass'));

  const afterEnroll = enrollStudentInCourse(afterAssignment, 'pmo-governance');
  const recommendedAfter = getRecommendedCoursesForStudent(afterEnroll.enrolledCourses);
  assert.ok(!recommendedAfter.some((c) => c.id === 'pmo-governance'));

  const overview = computeStudentOverviewMetrics(afterEnroll);
  assert.equal(overview.enrolledCount, 3);
  assert.equal(overview.unlockedCertificatesCount, 2);
});

test('57. Student Success Stories carousel filters by track and wraps indices safely', () => {
  assert.ok(STUDENT_SUCCESS_STORIES.length >= 5);
  const diplomaStories = filterSuccessStories(STUDENT_SUCCESS_STORIES, 'diploma');
  assert.ok(diplomaStories.length >= 2);
  assert.ok(diplomaStories.every((s) => s.track === 'diploma'));

  assert.equal(stepSuccessStoryIndex(0, -1, 5), 4);
  assert.equal(stepSuccessStoryIndex(4, 1, 5), 0);

  const window3 = getSuccessStoryWindow(STUDENT_SUCCESS_STORIES, 3, 3);
  assert.equal(window3.length, 3);
  assert.equal(window3[0].id, STUDENT_SUCCESS_STORIES[3].id);
  assert.equal(window3[2].id, STUDENT_SUCCESS_STORIES[0].id);
});

test('58. Enhanced course catalog filter supports multi-tag intersection, instant Arabic/English search, and live tag counts', () => {
  assert.ok(COURSE_FILTER_TAGS.length >= 6);

  // Tag derivation classifies flagship programs accurately
  const growthProgram = PROGRAMS.find((p) => p.id === 'growth-masterclass')!;
  const growthTags = getProgramTags(growthProgram);
  assert.ok(growthTags.includes('meta-ads'));
  assert.ok(growthTags.includes('attribution'));
  assert.ok(growthTags.includes('certificate'));

  // Tag-based filtering narrows catalog cleanly
  const pmoFiltered = filterCourseCatalog(PROGRAMS, {
    category: 'all',
    selectedTags: ['pmo'],
    query: '',
  });
  assert.equal(pmoFiltered.length, 1);
  assert.equal(pmoFiltered[0].id, 'pmo-governance');

  // Multi-tag intersection narrows accurately and toggles cleanly
  const toggledOn = toggleCourseTag([], 'meta-ads');
  assert.deepEqual(toggledOn, ['meta-ads']);
  const toggledOff = toggleCourseTag(toggledOn, 'meta-ads');
  assert.deepEqual(toggledOff, []);

  // Instant search works across Arabic and English curriculum terms
  const linkedinMatches = filterCourseCatalog(PROGRAMS, {
    category: 'all',
    selectedTags: [],
    query: 'LinkedIn',
  });
  assert.ok(linkedinMatches.some((p) => p.id === 'personal-branding'));

  const arabicMatches = filterCourseCatalog(PROGRAMS, {
    category: 'all',
    selectedTags: [],
    query: 'إحالة',
  });
  assert.equal(arabicMatches.length, 1);
  assert.equal(arabicMatches[0].id, 'growth-masterclass');

  // Live tag counts reflect active category & query
  const counts = computeCourseTagCounts(PROGRAMS, 'all', '');
  assert.ok(counts['meta-ads'] >= 1);
  assert.ok(counts['pmo'] >= 1);
  assert.ok(counts['templates'] >= 3);
});

test('59. Dynamic FAQ accordion merges CMS + student FAQs, filters by topic/search, and outputs valid XSS-safe FAQPage JSON-LD', () => {
  const merged = buildDynamicFaqList(FAQ_ITEMS);
  assert.ok(merged.length >= FAQ_ITEMS.length + 3);

  // Deduplicates when CMS already includes a matching question
  const withDup = buildDynamicFaqList([
    ...FAQ_ITEMS,
    { question: FAQ_ITEMS[0].question, answer: 'duplicate' },
  ]);
  assert.equal(withDup.length, merged.length);

  // Topic filtering & counts sum accurately
  const counts = computeFaqTopicCounts(merged, '');
  assert.equal(counts.all, merged.length);
  assert.equal(
    counts.curriculum + counts.enrollment + counts.certificate + counts.mentorship,
    merged.length
  );

  const certFaqs = filterDynamicFaqs(merged, { topic: 'certificate', query: '' });
  assert.ok(certFaqs.length >= 2);
  assert.ok(certFaqs.every((f) => f.topic === 'certificate'));

  // Search filtering matches Arabic queries reliably
  const paymentSearch = filterDynamicFaqs(merged, { topic: 'all', query: 'InstaPay' });
  assert.ok(paymentSearch.length >= 1);

  // Schema.org FAQPage JSON-LD validity & XSS safety
  const schema = buildCoursesFaqSchemaJsonLd(merged, 'https://qeshawy.com/courses');
  assert.equal(schema['@context'], 'https://schema.org');
  assert.equal(schema['@type'], 'FAQPage');
  const mainEntity = schema.mainEntity as Array<{
    '@type': string;
    name: string;
    acceptedAnswer: { '@type': string; text: string };
  }>;
  assert.equal(mainEntity.length, merged.length);
  assert.equal(mainEntity[0]['@type'], 'Question');
  assert.equal(mainEntity[0].acceptedAnswer['@type'], 'Answer');

  const xssSafe = serializeCoursesFaqSchema([
    {
      id: 'xss',
      question: 'Test </script><script>alert(1)</script>',
      answer: 'Safe answer',
      topic: 'curriculum',
      topicLabelAr: 'المنهج والأدوات',
    },
  ]);
  assert.ok(!xssSafe.includes('</script>'));
});

test('60. Student progress analytics computes live modules, assignment scores, learning velocity, and assignment completion trigger', () => {
  const initial = createDefaultStudentPortalState({ nameAr: 'سارة علي' });
  const statsBefore = buildStudentProgressAnalytics(initial, '8w');

  assert.equal(statsBefore.series.length, 8);
  assert.equal(statsBefore.totalCompletedModules, 19);
  assert.equal(statsBefore.series[7].completedModules, 19);
  assert.equal(statsBefore.allAssignmentsCompleted, false);
  assert.equal(areCourseAssignmentsCompleted(initial, 'meta-attribution'), false);
  assert.ok(statsBefore.avgAssignmentScore >= 85);
  assert.ok(statsBefore.currentVelocityPerWeek > 0);

  // 4-week range returns trailing 4 data points
  const stats4w = buildStudentProgressAnalytics(initial, '4w');
  assert.equal(stats4w.series.length, 4);
  assert.equal(stats4w.series[3].completedModules, 19);

  // Advancing a lesson and submitting the last pending assignment updates analytics in real time
  const afterLesson = advanceCourseLesson(initial, 'meta-attribution');
  const afterAllAsgns = submitCourseAssignment(afterLesson, 'asgn-mat-2', 'Done');

  assert.equal(areCourseAssignmentsCompleted(afterAllAsgns, 'meta-attribution'), true);
  const statsAfter = buildStudentProgressAnalytics(afterAllAsgns, '8w');
  assert.equal(statsAfter.totalCompletedModules, 20);
  assert.equal(statsAfter.completionRatePct, 100);
  assert.equal(statsAfter.allAssignmentsCompleted, true);
  assert.equal(statsAfter.completedAssignmentsCount, statsAfter.totalAssignmentsCount);
  assert.ok(statsAfter.currentVelocityPerWeek > statsBefore.currentVelocityPerWeek);
});

test('61. Customized learning velocity target setter clamps cleanly and computes accurate projected completion dates', () => {
  assert.equal(clampVelocityTarget(0.1), 0.5);
  assert.equal(clampVelocityTarget(99), 12.0);
  assert.equal(clampVelocityTarget(4.3), 4.5);
  assert.equal(clampVelocityTarget(Number.NaN), 3.0);

  const refDate = new Date('2026-12-23T00:00:00Z');

  // 14 remaining lessons at 7.0 lessons/week => 2.0 weeks => 14 days => 2027-01-06
  const fastPlan = computeProjectedCompletion({
    totalCompletedModules: 6,
    totalModules: 20,
    targetVelocityPerWeek: 7.0,
    currentVelocityPerWeek: 4.5,
    referenceDate: refDate,
  });
  assert.equal(fastPlan.remainingModules, 14);
  assert.equal(fastPlan.isCompleted, false);
  assert.equal(fastPlan.weeksRemainingAtTarget, 2);
  assert.equal(fastPlan.daysRemainingAtTarget, 14);
  assert.equal(fastPlan.projectedDateIso, '2027-01-06');
  assert.equal(fastPlan.paceStatus, 'behind');
  assert.equal(fastPlan.paceGapPerWeek, -2.5);

  // Slower target (2.0 lessons/week) yields later completion date & 'ahead' status
  const steadyPlan = computeProjectedCompletion({
    totalCompletedModules: 6,
    totalModules: 20,
    targetVelocityPerWeek: 2.0,
    currentVelocityPerWeek: 4.5,
    referenceDate: refDate,
  });
  assert.equal(steadyPlan.weeksRemainingAtTarget, 7);
  assert.equal(steadyPlan.daysRemainingAtTarget, 49);
  assert.ok(steadyPlan.projectedDateIso > fastPlan.projectedDateIso);
  assert.equal(steadyPlan.paceStatus, 'ahead');

  // Fully completed state
  const donePlan = computeProjectedCompletion({
    totalCompletedModules: 20,
    totalModules: 20,
    targetVelocityPerWeek: 3.0,
    currentVelocityPerWeek: 3.5,
    referenceDate: refDate,
  });
  assert.equal(donePlan.isCompleted, true);
  assert.equal(donePlan.daysRemainingAtTarget, 0);
  assert.equal(donePlan.paceStatus, 'completed');
});

test('62. High-resolution certificate PDF exporter produces deterministic PDF filename and XML-valid SVG with embedded verified QR code', () => {
  const cert = buildCertificateRecord({
    studentName: 'أحمد سامي المنصوري',
    studentNameEn: 'Ahmed Samy El-Mansoury',
    courseCode: 'MAT',
    courseTitleAr: 'تشخيص Attribution وقياس ربحية الإعلانات',
    courseTitleEn: 'Meta Ads Attribution & Unit Economics Lab',
    creditHours: 24,
    rubricScore: 95,
    completionDate: '2026-12-23',
    city: 'الرياض',
    instructorName: 'م. أحمد عمر القيشاوي',
    instructorTitle: 'PMI PMO Specialist · KHDA & Cambridge TOT',
    styleId: 'executive-dark',
    customSerial: 'QSH-2026-MAT-7026',
  });

  assert.equal(buildCertificatePdfFilename(cert), 'QSH-2026-MAT-7026-certificate.pdf');
  const svgDoc = buildHighResCertificateSvgForPdf(cert);
  assert.ok(svgDoc.startsWith('<?xml version="1.0" encoding="UTF-8"?>'));
  assert.ok(svgDoc.includes('xmlns="http://www.w3.org/2000/svg"'));
  assert.ok(svgDoc.includes('QSH-2026-MAT-7026'));
  assert.ok(svgDoc.includes('أحمد سامي المنصوري'));
  // Ensure QR matrix rects are embedded
  const rectMatches = svgDoc.match(/<rect /g) ?? [];
  assert.ok(rectMatches.length > 35);
});

test('63. Courses hero student success metric badges compute staggered count-up frames from 0 to settled targets', () => {
  assert.equal(COURSES_HERO_SUCCESS_METRICS.length, 3);
  assert.deepEqual(
    COURSES_HERO_SUCCESS_METRICS.map((m) => m.id),
    ['active-learners', 'completion-rate', 'salary-growth']
  );

  COURSES_HERO_SUCCESS_METRICS.forEach((metric, idx) => {
    const timing = computeStaggeredTiming(idx, 1250, 160, 110);
    const frameAtStart = computeScrollCountUpFrame({
      elapsedMs: 0,
      delayMs: timing.delayMs,
      durationMs: timing.durationMs,
      target: metric.target,
      decimals: metric.decimals,
      reducedMotion: false,
    });
    assert.equal(frameAtStart.value, 0);
    assert.equal(frameAtStart.settled, false);

    const frameMid = computeScrollCountUpFrame({
      elapsedMs: timing.delayMs + Math.round(timing.durationMs * 0.4),
      delayMs: timing.delayMs,
      durationMs: timing.durationMs,
      target: metric.target,
      decimals: metric.decimals,
      reducedMotion: false,
    });
    assert.ok(frameMid.value > 0 && frameMid.value <= metric.target);

    const frameDone = computeScrollCountUpFrame({
      elapsedMs: timing.delayMs + timing.durationMs + 50,
      delayMs: timing.delayMs,
      durationMs: timing.durationMs,
      target: metric.target,
      decimals: metric.decimals,
      reducedMotion: false,
    });
    assert.equal(frameDone.value, metric.target);
    assert.equal(frameDone.settled, true);

    const frameReduced = computeScrollCountUpFrame({
      elapsedMs: 0,
      delayMs: timing.delayMs,
      durationMs: timing.durationMs,
      target: metric.target,
      decimals: metric.decimals,
      reducedMotion: true,
    });
    assert.equal(frameReduced.value, metric.target);
    assert.equal(frameReduced.settled, true);
  });

  assert.equal(formatKpiFullText(COURSES_HERO_SUCCESS_METRICS[0]), '540+');
  assert.equal(formatKpiFullText(COURSES_HERO_SUCCESS_METRICS[1]), '94%');
  assert.equal(formatKpiFullText(COURSES_HERO_SUCCESS_METRICS[2]), '+42%');
});

test('64. FAQ keyword search filters accurately on bilingual billing, curriculum, and certificate queries and supports quick resets', () => {
  assert.deepEqual(
    FAQ_QUICK_KEYWORDS.map((k) => k.id),
    ['billing', 'curriculum', 'certificate']
  );

  const list = buildDynamicFaqList(FAQ_ITEMS);

  // English billing query narrows directly to enrollment/billing FAQs (including payment methods)
  const billingMatches = filterDynamicFaqs(list, { topic: 'all', query: 'billing' });
  assert.ok(billingMatches.length >= 1);
  assert.ok(billingMatches.every((f) => f.topic === 'enrollment'));
  assert.ok(billingMatches.some((f) => f.answer.includes('InstaPay')));

  // English curriculum query narrows to curriculum-relevant FAQs
  const curriculumMatches = filterDynamicFaqs(list, { topic: 'all', query: 'curriculum' });
  assert.ok(curriculumMatches.length >= 2);
  assert.ok(curriculumMatches.some((f) => f.topic === 'curriculum'));
  assert.ok(curriculumMatches.some((f) => f.question.includes('الأدوات')));
  assert.equal(curriculumMatches.some((f) => f.topic === 'mentorship'), false);

  // English certificate query narrows to certificate FAQs (including QSH- verification)
  const certMatches = filterDynamicFaqs(list, { topic: 'all', query: 'certificate' });
  assert.ok(certMatches.length >= 2);
  assert.ok(certMatches.every((f) => f.topic === 'certificate'));
  assert.ok(certMatches.some((f) => f.answer.includes('QSH-')));

  // Empty query returns full list
  const resetMatches = filterDynamicFaqs(list, { topic: 'all', query: '' });
  assert.equal(resetMatches.length, list.length);
});

test('65. Live academy & course counter computes exact net hours/lessons per course or all courses and obeys live/paused/manual admin modes', () => {
  const catalog = buildCourseCounterCatalog({
    diploma: DEFAULT_SMART_MARKETER_DIPLOMA,
    programs: PROGRAMS,
    paidCourses: DEFAULT_PAID_COURSES,
  });

  // Includes flagship diploma + catalog tracks + starter toolkit
  assert.ok(catalog.length >= 5);
  const diplomaEntry = catalog.find((c) => c.id === 'smart-marketer-diploma');
  assert.ok(diplomaEntry);
  assert.equal(diplomaEntry.lessonsCount, 107);
  assert.equal(diplomaEntry.modulesCount, 10);
  assert.equal(diplomaEntry.netHours, 15);

  // ALL courses net sum in LIVE mode applies tick delta
  const allLive = computeLiveCounterSnapshot({
    config: DEFAULT_LIVE_COUNTER_CONFIG,
    catalog,
    selectedCourseId: 'all',
    liveTickDelta: 6,
  });
  assert.equal(allLive.coursesCount, catalog.length);
  assert.equal(allLive.totalLessons, catalog.reduce((s, c) => s + c.lessonsCount, 0));
  assert.equal(allLive.liveStudentsNow, DEFAULT_LIVE_COUNTER_CONFIG.baseLiveStudents + 6);
  assert.ok(allLive.enteredStudents >= allLive.liveStudentsNow);
  assert.ok(allLive.completedStudents <= allLive.enteredStudents);

  // Single course selection isolates that course's net hours & lessons
  const diplomaOnly = computeLiveCounterSnapshot({
    config: DEFAULT_LIVE_COUNTER_CONFIG,
    catalog,
    selectedCourseId: 'smart-marketer-diploma',
    liveTickDelta: 6,
  });
  assert.equal(diplomaOnly.coursesCount, 1);
  assert.equal(diplomaOnly.netHours, 15);
  assert.equal(diplomaOnly.totalLessons, 107);
  assert.ok(diplomaOnly.liveStudentsNow < allLive.liveStudentsNow);

  // PAUSED mode freezes tick delta completely
  const pausedSnap = computeLiveCounterSnapshot({
    config: { ...DEFAULT_LIVE_COUNTER_CONFIG, mode: 'paused' },
    catalog,
    selectedCourseId: 'all',
    liveTickDelta: 12,
  });
  assert.equal(pausedSnap.mode, 'paused');
  assert.equal(pausedSnap.liveStudentsNow, DEFAULT_LIVE_COUNTER_CONFIG.baseLiveStudents);

  // MANUAL mode applies admin overrides cleanly & ignores tick delta
  const manualSnap = computeLiveCounterSnapshot({
    config: sanitizeLiveCounterConfig({
      visible: true,
      mode: 'manual',
      baseLiveStudents: 630,
      baseEnteredStudents: 780,
      baseCompletedStudents: 590,
      manualTotalCourses: 7,
      manualTotalHours: 140,
      manualTotalLessons: 260,
    }),
    catalog,
    selectedCourseId: 'all',
    liveTickDelta: 10,
  });
  assert.equal(manualSnap.mode, 'manual');
  assert.equal(manualSnap.coursesCount, 7);
  assert.equal(manualSnap.netHours, 140);
  assert.equal(manualSnap.totalLessons, 260);
  assert.equal(manualSnap.liveStudentsNow, 630);
  assert.equal(manualSnap.enteredStudents, 780);
  assert.equal(manualSnap.completedStudents, 590);

  // stepLiveStudentTick keeps bounds safe
  assert.equal(stepLiveStudentTick(24, 1), 20);
  assert.equal(stepLiveStudentTick(-12, -1), -8);
});

test('66. Courses verified certificate catalog personalizes Special Course Academy credentials with unique QSH IDs and QR matrices', () => {
  assert.ok(CERTIFICATE_COURSE_CATALOG.length >= 4);
  for (const option of CERTIFICATE_COURSE_CATALOG) {
    const record = buildCertificateRecord({
      studentName: 'سارة علي المنصوري',
      studentNameEn: 'Sara Ali El-Mansoury',
      courseCode: option.code,
      courseTitleAr: option.titleAr,
      courseTitleEn: option.titleEn,
      creditHours: option.creditHours,
      rubricScore: 96,
      completionDate: '2026-12-24',
      city: 'الرياض',
      instructorName: 'م. أحمد عمر القيشاوي',
      instructorTitle: 'PMI PMO Specialist · KHDA & Cambridge TOT',
      styleId: 'slate-obsidian',
    });

    assert.ok(record.serial.startsWith(`QSH-2026-${option.code}-`));
    assert.equal(record.studentName, 'سارة علي المنصوري');
    assert.equal(record.creditHours, option.creditHours);
    assert.ok(record.verificationUrl.includes(record.serial));

    const qr = buildDeterministicQrMatrix(record.serial, 11);
    assert.equal(qr.length, 11);
    assert.equal(qr[0].length, 11);
  }
});

test('67. Unified diploma chart data consolidates all 10 modules, 107 lessons, hours, and 70/20/10 content mix cleanly', () => {
  const chart = buildUnifiedDiplomaChartData(DEFAULT_SMART_MARKETER_DIPLOMA);
  assert.equal(chart.totalModules, 10);
  assert.equal(chart.totalLessons, 107);
  assert.equal(chart.totalHours, 15);
  assert.equal(chart.platformsHours, 9.5);
  assert.equal(chart.bars.length, 10);
  assert.equal(chart.contentMix.practicalPct, 70);
  assert.equal(chart.contentMix.fundamentalsPct, 20);
  assert.equal(chart.contentMix.casesAndEvalPct, 10);

  const metaBar = chart.bars.find((b) => b.id === 4);
  assert.ok(metaBar);
  assert.equal(metaBar.durationMin, 240);
  assert.equal(metaBar.lessonCount, 28);
  assert.equal(metaBar.heightPct, 100);
  assert.equal(metaBar.isPlatform, true);

  const journey = buildOutcomesJourneySteps();
  assert.equal(journey.length, 4);
  assert.equal(journey[0].code, '01');
  assert.equal(journey[3].eyebrowEn, 'SCALE');
  assert.equal(computeActiveJourneyNodes(0, 4), 1);
  assert.equal(computeActiveJourneyNodes(0.55, 4), 3);
  assert.equal(computeActiveJourneyNodes(1, 4), 4);
});

test('68. Unified course library merges applied programs and paid programs with accurate category counts, tags, and currency formatting', () => {
  const all = buildUnifiedCourseLibrary({
    programs: PROGRAMS,
    paidCourses: DEFAULT_PAID_COURSES,
    currency: 'EGP',
    rates: DEFAULT_SITE_CONTENT.pricing.rates,
    category: 'all',
    selectedTags: [],
    query: '',
  });
  assert.equal(all.items.length, PROGRAMS.length + DEFAULT_PAID_COURSES.filter((c) => c.active).length);
  assert.equal(all.tabs.find((t) => t.id === 'all')?.count, all.totalCount);
  assert.equal(all.tabs.find((t) => t.id === 'paid')?.count, 3);
  assert.ok(all.items.every((item) => item.priceCurrencySuffix === 'ج.م'));

  const paidOnly = buildUnifiedCourseLibrary({
    programs: PROGRAMS,
    paidCourses: DEFAULT_PAID_COURSES,
    currency: 'USD',
    rates: DEFAULT_SITE_CONTENT.pricing.rates,
    category: 'paid',
    selectedTags: [],
    query: '',
  });
  assert.equal(paidOnly.items.length, 3);
  assert.ok(paidOnly.items.every((item) => item.source === 'paid'));

  const pmoSearch = buildUnifiedCourseLibrary({
    programs: PROGRAMS,
    paidCourses: DEFAULT_PAID_COURSES,
    currency: 'USD',
    rates: DEFAULT_SITE_CONTENT.pricing.rates,
    category: 'all',
    selectedTags: ['pmo'],
    query: 'PMO',
  });
  assert.equal(pmoSearch.items.length, 2);
});

test('69. Hero catalog summary totals bind dynamically to real course data and reflect newly added courses immediately', () => {
  const baseCatalog = buildCourseCounterCatalog({
    diploma: DEFAULT_SMART_MARKETER_DIPLOMA,
    programs: PROGRAMS,
    paidCourses: DEFAULT_PAID_COURSES,
  });
  const baseTotals = computeCatalogSummaryTotals(baseCatalog);

  assert.equal(baseTotals.coursesCount, baseCatalog.length);
  assert.equal(
    baseTotals.totalLessons,
    baseCatalog.reduce((sum, entry) => sum + entry.lessonsCount, 0)
  );
  assert.equal(
    baseTotals.netHours,
    Math.round((baseCatalog.reduce((sum, entry) => sum + entry.netMinutes, 0) / 60) * 10) / 10
  );

  const expandedPaidCourses = [
    ...DEFAULT_PAID_COURSES,
    {
      ...DEFAULT_PAID_COURSES[0],
      id: 'paid-tiktok-scale-2026',
      title: 'كورس توسع TikTok وSnap للأرباح',
      subtitle: 'مسار تطبيقي جديد',
      priceUsd: 129,
      duration: '12 ساعة · 18 درساً',
      lessonsCount: 18,
      badge: 'جديد',
      paymentGatewayUrl: 'https://checkout.qeshawy.com/tiktok-scale',
      active: true,
    },
  ];

  const expandedCatalog = buildCourseCounterCatalog({
    diploma: DEFAULT_SMART_MARKETER_DIPLOMA,
    programs: PROGRAMS,
    paidCourses: expandedPaidCourses,
  });
  const expandedTotals = computeCatalogSummaryTotals(expandedCatalog);

  assert.equal(expandedTotals.coursesCount, baseTotals.coursesCount + 1);
  assert.equal(expandedTotals.totalLessons, baseTotals.totalLessons + 18);
  assert.equal(expandedTotals.netHours, Math.round(((baseTotals.netMinutes + 720) / 60) * 10) / 10);
});

test('70. Checkout and payment gateway unlock courses immediately in StudentPortalState while preserving existing progress and certificates', () => {
  assert.deepEqual(
    mapPaymentTargetToStudentCourseIds({ planId: 'starter-toolkit' }),
    ['starter-toolkit']
  );
  assert.deepEqual(
    mapPaymentTargetToStudentCourseIds({ planId: 'advanced-self' }),
    ['growth-masterclass']
  );
  assert.deepEqual(
    mapPaymentTargetToStudentCourseIds({ planId: 'advanced-cohort' }),
    ['growth-masterclass', 'meta-attribution']
  );
  assert.deepEqual(
    mapPaymentTargetToStudentCourseIds({ paidCourseId: 'paid-pmo-scale' }),
    ['pmo-governance', 'growth-masterclass']
  );

  const initialState = createDefaultStudentPortalState();
  assert.equal(
    isCourseUnlockedAfterPayment(initialState, { paidCourseId: 'paid-pmo-scale' }),
    false
  );
  assert.equal(
    isCourseUnlockedAfterPayment(initialState, { planId: 'starter-toolkit' }),
    false
  );

  const existingGmmCertSerial = initialState.issuedCertificates['growth-masterclass']?.serial;
  assert.ok(existingGmmCertSerial);

  // Unlock Starter Toolkit after checkout
  const starterRes = unlockCoursesAfterPayment(initialState, {
    planId: 'starter-toolkit',
    paidCourseId: 'paid-starter-toolkit',
    paidCourseTitle: 'حزمة أدوات الميديا باير المحترف',
    studentName: 'كريم طارق فؤاد',
    studentEmail: 'kareem@example.com',
    orderId: 'QSH-901122',
  });

  assert.equal(starterRes.primaryCourseId, 'starter-toolkit');
  assert.equal(starterRes.nextState.nameAr, 'كريم طارق فؤاد');
  assert.equal(starterRes.nextState.email, 'kareem@example.com');
  assert.equal(
    starterRes.nextState.issuedCertificates['growth-masterclass']?.serial,
    existingGmmCertSerial
  );
  assert.equal(
    isCourseUnlockedAfterPayment(starterRes.nextState, {
      paidCourseId: 'paid-starter-toolkit',
      planId: 'starter-toolkit',
    }),
    true
  );
  assert.ok(
    starterRes.nextState.enrolledCourses.some((c) => c.courseId === 'starter-toolkit')
  );
  assert.equal(starterRes.nextState.paidOrders?.[0]?.orderId, 'QSH-901122');

  // Unlock PMO Scale after external gateway payment
  const pmoRes = unlockCoursesAfterPayment(starterRes.nextState, {
    paidCourseId: 'paid-pmo-scale',
    planId: 'advanced-self',
    paidCourseTitle: 'برنامج تأسيس مكاتب PMO',
    orderId: 'QSH-901199',
  });

  assert.equal(pmoRes.primaryCourseId, 'pmo-governance');
  assert.equal(
    isCourseUnlockedAfterPayment(pmoRes.nextState, { paidCourseId: 'paid-pmo-scale' }),
    true
  );
  assert.ok(pmoRes.nextState.enrolledCourses.some((c) => c.courseId === 'pmo-governance'));
  assert.ok(pmoRes.nextState.assignments.some((a) => a.courseId === 'pmo-governance'));
});








