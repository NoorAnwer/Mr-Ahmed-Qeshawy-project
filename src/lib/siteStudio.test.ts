import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_SITE_TYPOGRAPHY,
  buildTypographyCssVars,
  createCustomSectionDraft,
  createQuickCourseBundle,
  getCustomSectionsForSlot,
  moveCustomSection,
  sanitizeCustomSections,
  sanitizeSiteCopyOverrides,
  sanitizeSiteTypography,
} from './siteStudio';
import {
  DEFAULT_LIVE_COUNTER_CONFIG,
  buildCourseCounterCatalog,
  computeCatalogSummaryTotals,
  computeLiveCounterSnapshot,
  sanitizeLiveCounterConfig,
} from './liveCounter';
import { DEFAULT_SMART_MARKETER_DIPLOMA } from '../data/smartMarketerDiploma';
import { PROGRAMS } from './data';
import { DEFAULT_PAID_COURSES } from './mediaLibrary';

describe('Site Studio typography & copy overrides', () => {
  it('sanitizes typography config and clamps fontScalePct to [90..115]', () => {
    const cleanLow = sanitizeSiteTypography({
      fontAr: 'tajawal',
      fontEn: 'space-grotesk',
      fontScalePct: 40,
      headingWeight: '900',
    });
    assert.equal(cleanLow.fontAr, 'tajawal');
    assert.equal(cleanLow.fontEn, 'space-grotesk');
    assert.equal(cleanLow.fontScalePct, 90);
    assert.equal(cleanLow.headingWeight, '900');

    const cleanInvalid = sanitizeSiteTypography({
      fontAr: 'unknown-font' as never,
      fontEn: 'bad-font' as never,
      fontScalePct: 999,
      headingWeight: '400' as never,
    });
    assert.equal(cleanInvalid.fontAr, DEFAULT_SITE_TYPOGRAPHY.fontAr);
    assert.equal(cleanInvalid.fontEn, DEFAULT_SITE_TYPOGRAPHY.fontEn);
    assert.equal(cleanInvalid.fontScalePct, 115);
    assert.equal(cleanInvalid.headingWeight, DEFAULT_SITE_TYPOGRAPHY.headingWeight);
  });

  it('builds valid CSS custom properties from typography config', () => {
    const vars = buildTypographyCssVars({
      fontAr: 'ibm-plex-arabic',
      fontEn: 'inter',
      fontScalePct: 105,
      headingWeight: '700',
    });
    assert.ok(vars['--qsh-font-ar'].includes('IBM Plex Sans Arabic'));
    assert.ok(vars['--qsh-font-en'].includes('Inter'));
    assert.equal(vars['--qsh-font-scale'], '1.050');
    assert.equal(vars['--qsh-heading-weight'], '700');
  });

  it('sanitizes site copy overrides and drops empty or non-string fields', () => {
    const out = sanitizeSiteCopyOverrides({
      brandName: '  Qeshawy Growth Academy  ',
      coursesHeroHeadlineAr: '  تعلّم التسويق بالتطبيق  ',
      coursesHeroHeadlineEn: '   ',
      aboutHeroBioAr: 12345,
    });
    assert.equal(out.brandName, 'Qeshawy Growth Academy');
    assert.equal(out.coursesHeroHeadlineAr, 'تعلّم التسويق بالتطبيق');
    assert.equal(out.coursesHeroHeadlineEn, undefined);
    assert.equal(out.aboutHeroBioAr, undefined);
  });
});

describe('Site Studio custom sections builder', () => {
  it('blocks unsafe javascript: URLs in ctaUrl and imageUrl', () => {
    const sanitized = sanitizeCustomSections([
      {
        id: 'sec-1',
        targetPage: 'courses',
        placement: 'after-courses',
        layout: 'course-spotlight',
        accent: 'emerald',
        visible: true,
        titleAr: 'قسم اختبار',
        titleEn: 'Test Section',
        ctaUrl: 'javascript:alert(1)',
        imageUrl: 'javascript:evil()',
      },
    ]);
    assert.equal(sanitized.length, 1);
    assert.equal(sanitized[0].ctaUrl, '#pricing');
    assert.equal(sanitized[0].imageUrl, undefined);
  });

  it('reorders custom sections up and down and filters visible sections by page/slot', () => {
    const s1 = { ...createCustomSectionDraft({ targetPage: 'courses', placement: 'after-hero' }), id: 'a' };
    const s2 = { ...createCustomSectionDraft({ targetPage: 'courses', placement: 'after-hero' }), id: 'b' };
    const s3 = {
      ...createCustomSectionDraft({ targetPage: 'about', placement: 'before-footer' }),
      id: 'c',
      visible: false,
    };
    const s4 = { ...createCustomSectionDraft({ targetPage: 'about', placement: 'before-footer' }), id: 'd' };

    const moved = moveCustomSection([s1, s2, s3, s4], 'b', 'up');
    assert.deepEqual(
      moved.map((s) => s.id),
      ['b', 'a', 'c', 'd']
    );

    const coursesAfterHero = getCustomSectionsForSlot(moved, 'courses', 'after-hero');
    assert.deepEqual(
      coursesAfterHero.map((s) => s.id),
      ['b', 'a']
    );

    const aboutFooter = getCustomSectionsForSlot(moved, 'about', 'before-footer');
    assert.deepEqual(
      aboutFooter.map((s) => s.id),
      ['d']
    );
  });
});

describe('Site Studio Quick Course Publisher & Live Counter integration', () => {
  it('creates a paired program + paid course that increments catalog totals cleanly without double-counting', () => {
    const baseCatalog = buildCourseCounterCatalog({
      diploma: DEFAULT_SMART_MARKETER_DIPLOMA,
      programs: PROGRAMS,
      paidCourses: DEFAULT_PAID_COURSES,
    });
    const baseTotals = computeCatalogSummaryTotals(baseCatalog);

    const { program, paidCourse } = createQuickCourseBundle({
      titleAr: 'كورس إعلانات تيك توك وجوجل 2026',
      titleEn: 'TikTok & Google Performance Ads 2026',
      category: 'growth',
      durationHours: 14,
      lessonsCount: 28,
      modulesCount: 4,
      priceUsd: 149,
      summaryAr: 'منهج تطبيقي كامل لرفع العائد الإعلاني.',
      outcomesAr: ['بناء حملات تحويل مربحة', 'تحليل ROAS الأسبوعي'],
      toolsIncludedAr: ['شيت ميزانية تيك توك'],
      alsoCreatePaidCard: true,
    });

    assert.ok(paidCourse !== null);
    assert.equal(paidCourse?.id, `paid-${program.id}`);

    const nextCatalog = buildCourseCounterCatalog({
      diploma: DEFAULT_SMART_MARKETER_DIPLOMA,
      programs: [...PROGRAMS, program],
      paidCourses: [...DEFAULT_PAID_COURSES, paidCourse!],
    });
    const nextTotals = computeCatalogSummaryTotals(nextCatalog);

    assert.equal(nextTotals.coursesCount, baseTotals.coursesCount + 1);
    assert.equal(nextTotals.totalLessons, baseTotals.totalLessons + 28);
    assert.equal(Math.round(nextTotals.netHours - baseTotals.netHours), 14);
  });

  it('supports Live Counter streaming mode with custom stream titles and active ticking', () => {
    const cfg = sanitizeLiveCounterConfig({
      ...DEFAULT_LIVE_COUNTER_CONFIG,
      mode: 'streaming',
      streamTitleAr: 'بث مباشر خاص لدفعة مايو',
      streamTitleEn: 'Special May Cohort Live Stream',
    });

    assert.equal(cfg.mode, 'streaming');
    assert.equal(cfg.streamTitleAr, 'بث مباشر خاص لدفعة مايو');
    assert.equal(cfg.streamTitleEn, 'Special May Cohort Live Stream');

    const catalog = buildCourseCounterCatalog({
      diploma: DEFAULT_SMART_MARKETER_DIPLOMA,
      programs: PROGRAMS,
      paidCourses: DEFAULT_PAID_COURSES,
    });

    const snapAll = computeLiveCounterSnapshot({
      config: cfg,
      catalog,
      selectedCourseId: 'all',
      liveTickDelta: 8,
    });
    assert.equal(snapAll.mode, 'streaming');
    assert.equal(snapAll.liveStudentsNow, cfg.baseLiveStudents + 8);

    const snapSingle = computeLiveCounterSnapshot({
      config: cfg,
      catalog,
      selectedCourseId: 'smart-marketer-diploma',
      liveTickDelta: 10,
    });
    const snapSingleBase = computeLiveCounterSnapshot({
      config: cfg,
      catalog,
      selectedCourseId: 'smart-marketer-diploma',
      liveTickDelta: 0,
    });
    assert.equal(snapSingle.mode, 'streaming');
    assert.ok(snapSingle.liveStudentsNow > snapSingleBase.liveStudentsNow);
  });
});
