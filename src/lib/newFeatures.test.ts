import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { DEFAULT_SITE_CONTENT } from './siteContent';
import { buildSiteSeoJsonLd } from './seoSchema';
import { EXTRA_STUDENT_COURSE_FAQS } from './faqAccordion';
import {
  localizeDigits,
  localizeTextForLanguage,
  toArabicDigits,
  toWesternDigits,
} from './domLanguageEnforcer';
import {
  buildEnrollmentStatisticsRows,
  escapeCsvCell,
  serializeEnrollmentStatsCsv,
} from './studentEnrollmentCsv';
import {
  buildFirstFrameVideoSrc,
  resolveVideoThumbnail,
} from './videoThumbnail';
import {
  ADMIN_TOUR_STEPS,
  isAdminTourCompleted,
  markAdminTourCompleted,
  resetAdminTourCompletion,
  shouldAutoStartAdminTour,
} from './adminTour';
import {
  isBuiltInSectionVisible,
  sanitizeSiteCopyOverrides,
} from './siteStudio';

/* ── 1. SEO JSON-LD FAQ Schema Verification & Expansion ─────────────────── */
test('index.html static JSON-LD is valid and includes expanded certificate & payment FAQs', () => {
  const html = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf8');
  const match = html.match(
    /<script\s+id="qeshawy-static-seo-schema"\s+type="application\/ld\+json">([\s\S]*?)<\/script>/
  );
  assert.ok(match, 'Static SEO JSON-LD script tag must exist in index.html');
  const parsed = JSON.parse(match[1]);
  assert.equal(parsed['@context'], 'https://schema.org');
  assert.ok(Array.isArray(parsed['@graph']));

  const faqNode = parsed['@graph'].find((n: { '@type'?: string }) => n['@type'] === 'FAQPage');
  assert.ok(faqNode, 'FAQPage node must exist inside static JSON-LD @graph');
  assert.ok(
    faqNode.mainEntity.length >= 9,
    `Expected >= 9 FAQ entries in static JSON-LD, found ${faqNode.mainEntity.length}`
  );

  const combinedText = JSON.stringify(faqNode.mainEntity);
  assert.match(combinedText, /LinkedIn|QR/i, 'FAQ schema should cover LinkedIn/QR certificate verification');
  assert.match(combinedText, /تقسيط|Tabby|تابي/i, 'FAQ schema should cover installment / Tabby payment methods');
  assert.match(combinedText, /فتح الكورس|مباشرة/i, 'FAQ schema should cover instant post-payment unlock');
});

test('buildSiteSeoJsonLd merges expanded EXTRA_STUDENT_COURSE_FAQS without duplicates', () => {
  const doc = buildSiteSeoJsonLd({
    siteUrl: 'https://qeshawy.com/',
    content: DEFAULT_SITE_CONTENT,
    currency: 'USD',
  });
  const graph = doc['@graph'] as Array<Record<string, unknown>>;
  const faqNode = graph.find((n) => n['@type'] === 'FAQPage') as {
    mainEntity: Array<{ name: string }>;
  };
  assert.ok(faqNode);
  assert.ok(faqNode.mainEntity.length >= EXTRA_STUDENT_COURSE_FAQS.length);
  const names = faqNode.mainEntity.map((q) => q.name.trim());
  assert.equal(new Set(names).size, names.length, 'FAQ schema questions must be deduplicated');
});

/* ── 2. Strict 100% Bilingual Translation + Arabic-Indic Numerals ───────── */
test('toArabicDigits and toWesternDigits convert numerals while preserving emails, URLs & hex', () => {
  assert.equal(toArabicDigits('2026 · 107 lessons · 98.5%'), '٢٠٢٦ · ١٠٧ lessons · ٩٨.٥%');
  assert.equal(toWesternDigits('٢٠٢٦ · ١٠٧ درس · ٩٨.٥%'), '2026 · 107 درس · 98.5%');
  assert.equal(
    toArabicDigits('Contact ahmad123@qeshawy.com or https://qeshawy.com/v2/course1'),
    'Contact ahmad123@qeshawy.com or https://qeshawy.com/v2/course1'
  );
  assert.equal(localizeDigits('1234', 'ar'), '١٢٣٤');
  assert.equal(localizeDigits('١٢٣٤', 'en'), '1234');
});

test('localizeTextForLanguage guarantees ZERO Arabic characters in EN mode', () => {
  const samples = [
    'دبلومة المسوّق الذكي — 107 درساً (2026)',
    'م. أحمد عمر القيشاوي • مختبر النمو الحديث',
    'الأسئلة الشائعة قبل التسجيل · ٤٢٠ طالب',
    'اشتراك فوري عبر إنستاباي أو فودافون كاش',
    'تخصيص نص جديد غير موجود في القاموس ١٢٣',
  ];
  for (const s of samples) {
    const out = localizeTextForLanguage(s, 'en');
    assert.equal(
      /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/.test(out),
      false,
      `English output must have zero Arabic characters: "${s}" -> "${out}"`
    );
    assert.equal(/[٠-٩]/.test(out), false, `English output must use Western digits: "${out}"`);
  }
});

test('localizeTextForLanguage translates English UI terms and digits strictly into Arabic in AR mode', () => {
  assert.equal(localizeTextForLanguage('Dashboard', 'ar'), 'لوحة القيادة');
  assert.equal(localizeTextForLanguage('Export Enrollments CSV', 'ar'), 'تصدير إحصائيات الطلاب');
  assert.equal(localizeTextForLanguage('First Video Frame', 'ar'), 'أول لقطة من الفيديو');
  const mixed = localizeTextForLanguage('Total Revenue: 2450 USD · Growth Marketing', 'ar');
  assert.equal(/[A-Za-z]/.test(mixed), false, `Arabic UI output should contain zero Latin letters: "${mixed}"`);
  assert.equal(/[0-9]/.test(mixed), false, `Arabic UI output should convert digits to Arabic-Indic: "${mixed}"`);
  assert.match(mixed, /٢٤٥٠/);
  // Emails must remain intact in AR mode
  const withEmail = localizeTextForLanguage('Email: info@qeshawy.com', 'ar');
  assert.match(withEmail, /info@qeshawy\.com/);
});

/* ── 3. Admin CSV Enrollment Statistics & Course Completion Rates ───────── */
test('studentEnrollmentCsv builds per-course stats + summary row and neutralizes CSV injection', () => {
  const rows = buildEnrollmentStatisticsRows({
    content: DEFAULT_SITE_CONTENT,
    orders: [
      {
        orderId: 'QSH-101',
        fullName: '=CMD|calc',
        email: 's1@example.com',
        phone: '+201000000001',
        planId: 'advanced-cohort',
        planName: 'Smart Marketer Diploma',
        priceUsd: 240,
        currency: 'USD',
        amountLocal: 240,
        paymentMethod: 'instapay',
        paymentMethodLabel: 'Instapay',
        utmSource: 'direct',
        utmMedium: 'none',
        utmCampaign: 'launch',
        status: 'paid',
        adminNotes: '',
        issuedAt: '2026-03-01T10:00:00Z',
        createdAtMs: 1772359200000,
        updatedAtMs: 1772359200000,
        updatedBy: 'admin',
      },
    ],
    lang: 'en',
  });

  assert.ok(rows.length >= 2, 'Should include flagship diploma, paid courses, and summary row');
  const summary = rows[rows.length - 1];
  assert.equal(summary.isSummary, true);
  assert.equal(summary.courseId, 'TOTAL_SUMMARY');
  assert.ok(summary.enrolledStudents > 0);
  assert.ok(summary.completionRatePct >= 0 && summary.completionRatePct <= 100);

  assert.equal(escapeCsvCell('=SUM(A1:A2)'), "'=SUM(A1:A2)");
  assert.equal(escapeCsvCell('+1234'), "'+1234");
  assert.equal(escapeCsvCell('Hello, "World"'), '"Hello, ""World"""');

  const csvEn = serializeEnrollmentStatsCsv(rows, 'en', '2026-05-01T00:00:00Z');
  assert.ok(csvEn.startsWith('\uFEFFCourse ID,'), 'CSV must start with UTF-8 BOM and headers');
  assert.match(csvEn, /TOTAL_SUMMARY/);

  const csvAr = serializeEnrollmentStatsCsv(rows, 'ar', '2026-05-01T00:00:00Z');
  assert.ok(csvAr.startsWith('\uFEFFمعرّف الكورس,'), 'Arabic CSV must include Arabic headers + BOM');
});

/* ── 4. Video Thumbnail / Cover Customizer (custom | first-frame | none) ── */
test('resolveVideoThumbnail supports custom cover, first-frame #t=0.1, and no-thumbnail modes', () => {
  assert.equal(buildFirstFrameVideoSrc('/uploads/demo.mp4'), '/uploads/demo.mp4#t=0.1');

  const customRes = resolveVideoThumbnail({
    videoUrl: '/uploads/demo.mp4',
    thumbnailUrl: '/uploads/cover.webp',
    thumbnailMode: 'custom',
    thumbnailPosition: 'top',
  });
  assert.equal(customRes.mode, 'custom');
  assert.equal(customRes.imageUrl, '/uploads/cover.webp');
  assert.equal(customRes.objectPosition, 'top');

  const firstFrameRes = resolveVideoThumbnail({
    videoUrl: '/uploads/demo.mp4',
    thumbnailUrl: '/uploads/cover.webp',
    thumbnailMode: 'first-frame',
  });
  assert.equal(firstFrameRes.mode, 'first-frame');
  assert.equal(firstFrameRes.firstFrameVideoUrl, '/uploads/demo.mp4#t=0.1');
  assert.equal(firstFrameRes.imageUrl, null);

  const ytFirstFrame = resolveVideoThumbnail({
    videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    thumbnailMode: 'first-frame',
  });
  assert.equal(ytFirstFrame.imageUrl, 'https://img.youtube.com/vi/dQw4w9WgXcQ/hqdefault.jpg');

  const noneRes = resolveVideoThumbnail({
    videoUrl: '/uploads/demo.mp4',
    thumbnailUrl: '/uploads/cover.webp',
    thumbnailMode: 'none',
  });
  assert.equal(noneRes.mode, 'none');
  assert.equal(noneRes.imageUrl, null);
  assert.equal(noneRes.firstFrameVideoUrl, null);
});

/* ── 5. First-Time Admin Onboarding Tour Persistence ────────────────────── */
test('adminTour auto-starts only on first open and stays suppressed after completion', () => {
  const store = new Map<string, string>();
  const mockStorage = {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => {
      store.set(k, v);
    },
    removeItem: (k: string) => {
      store.delete(k);
    },
  };

  assert.ok(ADMIN_TOUR_STEPS.length >= 6);
  assert.equal(
    shouldAutoStartAdminTour({ adminIdentity: 'admin@qeshawy.com', storage: mockStorage }),
    true
  );

  markAdminTourCompleted('admin@qeshawy.com', mockStorage);
  assert.equal(isAdminTourCompleted('admin@qeshawy.com', mockStorage), true);
  assert.equal(
    shouldAutoStartAdminTour({ adminIdentity: 'admin@qeshawy.com', storage: mockStorage }),
    false
  );
  // Explicit ?autostart=1 override still allows replay/automated testing
  assert.equal(
    shouldAutoStartAdminTour({
      adminIdentity: 'admin@qeshawy.com',
      search: '?autostart=1',
      storage: mockStorage,
    }),
    true
  );

  resetAdminTourCompletion('admin@qeshawy.com', mockStorage);
  assert.equal(isAdminTourCompleted('admin@qeshawy.com', mockStorage), false);
});

/* ── 6. No-Code Site Studio Visibility & Copy Overrides ─────────────────── */
test('sanitizeSiteCopyOverrides validates hiddenBuiltInSections and FAQ/Footer overrides', () => {
  const cleaned = sanitizeSiteCopyOverrides({
    faqTitleAr: 'أسئلة المتدربين الشائعة',
    faqTitleEn: 'Student FAQs',
    footerTaglineEn: 'Custom Footer Tagline',
    hiddenBuiltInSections: ['faq', 'about-bridge', 'invalid-id'],
  });
  assert.equal(cleaned.faqTitleAr, 'أسئلة المتدربين الشائعة');
  assert.deepEqual(cleaned.hiddenBuiltInSections, ['faq', 'about-bridge']);
  assert.equal(isBuiltInSectionVisible(cleaned, 'faq'), false);
  assert.equal(isBuiltInSectionVisible(cleaned, 'pricing'), true);
});
