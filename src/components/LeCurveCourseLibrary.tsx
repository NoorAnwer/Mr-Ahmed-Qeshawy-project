import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Clock,
  CreditCard,
  ExternalLink,
  Layers,
  RotateCcw,
  Search,
  ShieldCheck,
  Tag,
  Unlock,
  X,
} from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';
import { useLanguage } from '../context/LanguageContext';
import {
  translateCourseFilterTag,
  translateUnifiedCourseCard,
  translateUnifiedCourseFilterTabLabel,
} from '../lib/i18n';
import { MEDIA_ASSETS, type ProgramCategory, type ProgramItem } from '../lib/data';
import {
  COURSE_FILTER_TAGS,
  computeCourseTagCounts,
  toggleCourseTag,
  type CourseTagId,
} from '../lib/courseCatalogFilter';
import {
  buildUnifiedCourseLibrary,
  type UnifiedCourseCardItem,
  type UnifiedCourseFilterId,
} from '../lib/lecurveCoursesLayout';
import {
  PAYMENT_GATEWAY_META,
  buildSafePaymentGatewayUrl,
  normalizeLegacyMediaThumb,
} from '../lib/mediaLibrary';
import type { CheckoutPlan, CurrencyCode } from '../lib/pricing';
import { sanitizeUrl } from '../lib/siteContent';
import {
  STUDENT_PORTAL_SYNC_EVENT,
  clearPendingGatewayUnlock,
  isCourseUnlockedAfterPayment,
  loadPendingGatewayUnlock,
  loadStudentPortalState,
  savePendingGatewayUnlock,
  unlockCoursesAfterPayment,
  type PendingGatewayUnlock,
  type StudentPortalState,
} from '../lib/studentPortal';
import { trackEvent } from '../lib/tracking';
import { CoursesCertificateModal } from './CoursesCertificateModal';
import {
  CoursesHoverScrollStage,
  CoursesRiseUp,
} from './CoursesMotionPrimitives';
import { SafeImage } from './MotionPrimitives';
import { RegionalCurrencyBar } from './RegionalCurrencyBar';

export interface LeCurveCourseLibraryProps {
  currency: CurrencyCode;
  onCurrencyChange: (c: CurrencyCode) => void;
  activeCategory: ProgramCategory;
  recommendedProgramId: string;
  onCategoryChange: (cat: ProgramCategory) => void;
  onProgramAction: (program: ProgramItem) => void;
  onOpenCheckout: (
    planId: CheckoutPlan['id'],
    paidCourseContext?: { paidCourseId: string; title: string }
  ) => void;
  onNavigate?: (href: string) => void;
}

/**
 * Section (02) — Unified Course Library & Paid Programs in LeCurve Borderless 3-Column Grid.
 * Consolidates the 4 applied programs + 3 paid courses with pill category filters,
 * tag filters, instant search, regional currency switcher, frosted-glass code badges,
 * expandable curriculum details, and verified Certificate Preview triggers.
 */
export function LeCurveCourseLibrary({
  currency,
  onCurrencyChange,
  activeCategory,
  recommendedProgramId,
  onCategoryChange,
  onProgramAction,
  onOpenCheckout,
  onNavigate,
}: LeCurveCourseLibraryProps) {
  const { content } = useSiteContent();
  const { lang, isEn } = useLanguage();
  const DirectionalArrow = isEn ? ArrowRight : ArrowLeft;
  const programs = content.courses.programs;
  const paidCourses = content.courses.paidCourses;

  const [libraryFilter, setLibraryFilter] =
    useState<UnifiedCourseFilterId>(activeCategory);
  const [query, setQuery] = useState('');
  const [selectedTags, setSelectedTags] = useState<CourseTagId[]>([]);
  const [expandedCardId, setExpandedCardId] = useState<string | null>(null);
  const [certPreviewCourseId, setCertPreviewCourseId] = useState<string | null>(
    null
  );
  const [portalState, setPortalState] = useState<StudentPortalState>(() =>
    loadStudentPortalState()
  );
  const [pendingGateway, setPendingGateway] =
    useState<PendingGatewayUnlock | null>(() => loadPendingGatewayUnlock());

  React.useEffect(() => {
    setLibraryFilter(activeCategory);
  }, [activeCategory]);

  React.useEffect(() => {
    const sync = () => {
      setPortalState(loadStudentPortalState());
      setPendingGateway(loadPendingGatewayUnlock());
    };
    window.addEventListener(STUDENT_PORTAL_SYNC_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(STUDENT_PORTAL_SYNC_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const library = useMemo(() => {
    const raw = buildUnifiedCourseLibrary({
      programs,
      paidCourses,
      currency,
      rates: content.pricing.rates,
      category: libraryFilter,
      selectedTags,
      query,
    });
    return {
      ...raw,
      tabs: raw.tabs.map((t) => ({
        ...t,
        label: translateUnifiedCourseFilterTabLabel(t.id, lang),
      })),
      items: raw.items.map((item) => translateUnifiedCourseCard(item, lang)),
    };
  }, [
    programs,
    paidCourses,
    currency,
    content.pricing.rates,
    libraryFilter,
    selectedTags,
    query,
    lang,
  ]);

  const tagCounts = useMemo(
    () =>
      computeCourseTagCounts(
        programs,
        libraryFilter === 'paid' ? 'all' : libraryFilter,
        query
      ),
    [programs, libraryFilter, query]
  );

  const hasActiveFilters =
    libraryFilter !== 'all' || selectedTags.length > 0 || query.trim() !== '';

  const resetFilters = () => {
    setLibraryFilter('all');
    onCategoryChange('all');
    setSelectedTags([]);
    setQuery('');
  };

  const handleConfirmPendingGateway = () => {
    if (!pendingGateway) return;
    unlockCoursesAfterPayment(loadStudentPortalState(), {
      paidCourseId: pendingGateway.courseId,
      paidCourseTitle: pendingGateway.courseTitle,
      planId: pendingGateway.linkedCheckoutPlanId,
      linkedCheckoutPlanId: pendingGateway.linkedCheckoutPlanId,
    });
    clearPendingGatewayUnlock();
    setPendingGateway(null);
    setPortalState(loadStudentPortalState());
    onNavigate?.('/student');
  };

  const handleCardAction = (card: UnifiedCourseCardItem, isUnlocked: boolean) => {
    if (isUnlocked && onNavigate) {
      onNavigate('/student');
      return;
    }
    if (card.source === 'program' && card.programRef) {
      onProgramAction(card.programRef);
      return;
    }
    if (card.source === 'paid' && card.paidCourseRef) {
      const course = card.paidCourseRef;
      const safeGatewayUrl = buildSafePaymentGatewayUrl(course);
      trackEvent('InitiateCheckout', {
        source: 'unified_paid_course_card',
        course_id: course.id,
        gateway: course.paymentGatewayProvider,
      });
      if (safeGatewayUrl) {
        const sanitized = sanitizeUrl(safeGatewayUrl, '');
        if (sanitized && typeof document !== 'undefined') {
          const pending: PendingGatewayUnlock = {
            courseId: course.id,
            courseTitle: course.title,
            linkedCheckoutPlanId: course.linkedCheckoutPlanId,
            provider: course.paymentGatewayProvider,
            initiatedAt: new Date().toISOString(),
          };
          savePendingGatewayUnlock(pending);
          setPendingGateway(pending);
          const link = document.createElement('a');
          link.href = sanitized;
          link.target = '_blank';
          link.rel = 'noopener noreferrer';
          link.style.display = 'none';
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          return;
        }
      }
      onOpenCheckout(course.linkedCheckoutPlanId, {
        paidCourseId: course.id,
        title: course.title,
      });
    }
  };

  return (
    <section
      id="programs"
      data-testid="unified-course-library-section"
      className="lecurve-theme-scope scroll-mt-24 border-t border-slate-200/80 bg-[#F8FAFC] py-24 lg:py-32 dark:border-slate-800 dark:bg-[#090F1D]"
    >
      <div id="paid-courses" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Editorial Section Header */}
        <CoursesRiseUp distance={24} testId="course-library-header-rise">
          <div className="flex flex-col justify-between gap-6 border-b border-slate-200 pb-8 lg:flex-row lg:items-end dark:border-slate-800">
          <div className="max-w-2xl">
            <div className="flex items-center gap-3">
              <span
                dir="ltr"
                className="font-mono-num text-xs font-bold tracking-[0.2em] text-[#10B981]"
              >
                (02)
              </span>
              <span aria-hidden="true" className="h-px w-8 bg-slate-300 dark:bg-slate-700" />
              <span
                dir="ltr"
                className="font-mono-num text-xs font-semibold uppercase tracking-[0.2em] text-[#0EA5E9]"
              >
                PROGRAMS &amp; EXECUTIVE TRACKS
              </span>
            </div>

            <h2 className="mt-3 text-3xl font-extrabold leading-tight tracking-tight text-[#0F172A] sm:text-4xl lg:text-[42px] dark:text-[#F8FAFC]">
              {isEn
                ? 'Applied Programs & Specialized Courses'
                : 'البرامج التدريبية والكورسات المتخصصة'}
              <span className="text-[#10B981]">.</span>
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#475569] sm:text-base dark:text-slate-300">
              {isEn
                ? 'Every track pairs hands-on execution, ready operating spreadsheets, and rubric-based evaluation — filter by topic or search by keyword to view programs and pricing in your local currency.'
                : 'كل مسار يجمع بين الشرح العملي، شيتات التنفيذ الجاهزة، والتقييم الحقيقي — اختر المجال أو ابحث بالكلمة المفتاحية لترى البرامج والأسعار بعملتك المحلية.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              data-testid="courses-certificate-preview-trigger"
              onClick={() => setCertPreviewCourseId('smart-marketer-diploma')}
              className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full border border-[#10B981]/40 bg-[#10B981]/10 px-5 text-xs font-bold text-[#059669] transition hover:bg-[#10B981] hover:text-[#041310] dark:text-[#34D399]"
            >
              <Award className="h-4 w-4" aria-hidden="true" />
              <span>
                {isEn ? 'Preview Verified QR Certificate' : 'معاينة الشهادة الموثقة QR'}
              </span>
            </button>
          </div>
          </div>
        </CoursesRiseUp>

        {pendingGateway && (
          <div
            data-testid="gateway-pending-confirm-banner"
            className="qeshawy-liquid-glass mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#10B981]/45 px-5 py-4"
          >
            <div className="flex items-center gap-3 text-xs">
              <Unlock className="h-5 w-5 shrink-0 text-[#10B981]" aria-hidden="true" />
              <div>
                <p className="font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                  {isEn
                    ? `Payment gateway opened for "${pendingGateway.courseTitle}"`
                    : `تم فتح بوابة الدفع لكورس «${pendingGateway.courseTitle}»`}
                </p>
                <p className="mt-0.5 text-[#475569] dark:text-slate-300">
                  {isEn
                    ? 'Once you complete checkout on the external gateway, click below to unlock the course and jump straight in.'
                    : 'بمجرد إتمام السداد في البوابة الخارجية، اضغط الزر المجاور لتفعيل الكورس والدخول فوراً.'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                data-testid="gateway-confirm-unlock-btn"
                onClick={handleConfirmPendingGateway}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#10B981] px-4 py-2 text-xs font-extrabold text-[#041310] transition hover:brightness-105"
              >
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {isEn
                    ? 'Payment Completed — Unlock in My Account'
                    : 'أتممت الدفع — افتح الكورس في حسابي'}
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  clearPendingGatewayUnlock();
                  setPendingGateway(null);
                }}
                aria-label={isEn ? 'Dismiss' : 'إخفاء'}
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-slate-200 text-slate-500 hover:text-slate-900 dark:border-slate-700"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* Filter Controls: Category Pills + Currency Bar + Instant Search + Tag Filters */}
        <div className="mt-8 space-y-5">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            {/* Pill Category Tabs */}
            <div className="flex flex-wrap items-center gap-2">
              {library.tabs.map((tab) => {
                const isActive = libraryFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    data-testid={`catalog-category-${tab.id}`}
                    onClick={() => {
                      setLibraryFilter(tab.id);
                      if (tab.id !== 'paid') {
                        onCategoryChange(tab.id);
                      }
                    }}
                    className={`cursor-pointer rounded-full px-4 py-2 text-xs font-bold transition-all ${
                      isActive
                        ? 'bg-[#10B981] text-[#041310] shadow-sm'
                        : 'border border-slate-200 bg-white text-[#475569] hover:border-[#10B981] hover:text-[#0F172A] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span dir="ltr" className="font-mono-num ms-1.5 text-[11px] opacity-80">
                      {tab.count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Regional Currency Switcher */}
            <RegionalCurrencyBar
              currency={currency}
              rates={content.pricing.rates}
              onChange={onCurrencyChange}
            />
          </div>

          {/* Search Input + Multi-Tag Filter Row */}
          <div className="qeshawy-liquid-glass flex flex-col gap-3 rounded-2xl p-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative w-full lg:max-w-sm">
              <Search
                className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                data-testid="course-catalog-search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={
                  isEn
                    ? 'Search courses, PMO, LinkedIn, ROAS...'
                    : 'ابحث عن كورس، PMO، LinkedIn، ROAS...'
                }
                className="h-10 w-full rounded-full border border-slate-200 bg-[#F8FAFC] ps-10 pe-9 text-xs text-[#0F172A] placeholder:text-slate-400 focus:border-[#10B981] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-[#F8FAFC]"
              />
              {query && (
                <button
                  type="button"
                  data-testid="course-catalog-clear-search"
                  onClick={() => setQuery('')}
                  aria-label={isEn ? 'Clear search' : 'مسح البحث'}
                  className="absolute end-3 top-1/2 -translate-y-1/2 cursor-pointer text-slate-400 hover:text-[#0F172A] dark:hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="me-1 inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500">
                <Tag className="h-3.5 w-3.5 text-[#0EA5E9]" />
                {isEn ? 'Tags:' : 'الوسوم:'}
              </span>
              {COURSE_FILTER_TAGS.map((tag) => {
                const active = selectedTags.includes(tag.id);
                const count = tagCounts[tag.id] ?? 0;
                return (
                  <button
                    key={tag.id}
                    type="button"
                    data-testid={`catalog-tag-${tag.id}`}
                    onClick={() =>
                      setSelectedTags((prev) => toggleCourseTag(prev, tag.id))
                    }
                    className={`cursor-pointer rounded-full px-3 py-1 text-[11px] font-semibold transition-colors ${
                      active
                        ? 'bg-[#0F172A] text-[#F8FAFC] dark:bg-[#0EA5E9] dark:text-[#041310]'
                        : 'border border-slate-200 bg-[#F8FAFC] text-[#475569] hover:border-[#0EA5E9] dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-300'
                    }`}
                  >
                    <span>{translateCourseFilterTag(tag, lang)}</span>
                    {count > 0 && (
                      <span dir="ltr" className="font-mono-num ms-1 text-[10px] opacity-70">
                        {count}
                      </span>
                    )}
                  </button>
                );
              })}

              {hasActiveFilters && (
                <button
                  type="button"
                  data-testid="course-catalog-reset-btn"
                  onClick={resetFilters}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold text-[#0EA5E9] hover:underline"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>{isEn ? 'Reset' : 'إعادة ضبط'}</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* ── 3-COLUMN BORDERLESS EDITORIAL COURSE GRID ──────────────────── */}
        {library.items.length === 0 ? (
          <div
            data-testid="course-catalog-empty"
            className="mt-12 rounded-3xl border border-slate-200 bg-white py-16 text-center dark:border-slate-800 dark:bg-[#0F172A]"
          >
            <BookOpen className="mx-auto h-9 w-9 text-slate-400" />
            <h3 className="mt-3 text-lg font-bold text-[#0F172A] dark:text-[#F8FAFC]">
              {isEn
                ? 'No programs match the current filters'
                : 'لا توجد برامج مطابقة للفلاتر الحالية'}
            </h3>
            <p className="mt-1 text-sm text-[#475569] dark:text-slate-400">
              {isEn
                ? 'Try clearing a few tags or searching with a broader keyword.'
                : 'جرّب إزالة بعض الوسوم أو البحث بكلمة أوسع.'}
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#10B981] px-6 py-2.5 text-xs font-bold text-[#041310]"
            >
              {isEn
                ? `Show all programs (${library.totalCount})`
                : `عرض جميع البرامج (${library.totalCount})`}
            </button>
          </div>
        ) : (
          <CoursesHoverScrollStage parallaxRange={[12, -10]} testId="course-library-grid-parallax">
            <div
              data-testid="unified-course-grid"
              className="mt-12 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3"
            >
              {library.items.map((card) => {
                const isExpanded = expandedCardId === card.id;
                const isRecommended = card.id === recommendedProgramId;
                const isUnlockedAfterPayment = isCourseUnlockedAfterPayment(
                  portalState,
                  {
                    paidCourseId: card.paidCourseRef?.id,
                    planId: card.paidCourseRef?.linkedCheckoutPlanId,
                  }
                );
                const thumbSrc = normalizeLegacyMediaThumb(
                  card.thumbnail,
                  MEDIA_ASSETS.ytCpmCpa
                );
                const gatewayMeta = card.paidCourseRef
                  ? PAYMENT_GATEWAY_META[card.paidCourseRef.paymentGatewayProvider]
                  : null;
                const hasGatewayUrl = card.paidCourseRef
                  ? Boolean(buildSafePaymentGatewayUrl(card.paidCourseRef))
                  : false;

                return (
                  <article
                    key={card.id}
                    data-testid={`unified-course-card-${card.id}`}
                    className="qeshawy-liquid-glass hero-card-lift group flex flex-col justify-between rounded-3xl p-4 sm:p-5"
                  >
                    <div>
                      {/* Visual Surface with Frosted Glass Monospace Code Badge */}
                      <div className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-slate-200 dark:bg-slate-800">
                        <SafeImage
                          src={thumbSrc}
                          alt={card.title}
                          fallbackTitle={card.title}
                          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                        />
                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0F172A]/75 via-[#0F172A]/15 to-transparent" />

                        {/* Frosted Glass Monospace Code Pill */}
                        <div className="absolute top-3.5 start-3.5 flex flex-wrap items-center gap-2">
                          <span
                            dir="ltr"
                            className="font-mono-num rounded-full border border-white/25 bg-[#0F172A]/65 px-3 py-1 text-[11px] font-bold tracking-wider text-white backdrop-blur-md"
                          >
                            {card.code}
                          </span>
                          {isUnlockedAfterPayment && (
                            <span
                              data-testid={`course-unlocked-badge-${card.id}`}
                              className="inline-flex items-center gap-1 rounded-full bg-[#10B981] px-3 py-1 text-[10px] font-extrabold text-[#041310]"
                            >
                              <Unlock className="h-3 w-3" aria-hidden="true" />
                              <span>{isEn ? 'Unlocked in Account' : 'مفتوح في حسابك'}</span>
                            </span>
                          )}
                          {!isUnlockedAfterPayment && (card.featured || isRecommended) && (
                            <span className="rounded-full bg-[#10B981] px-3 py-1 text-[10px] font-extrabold text-[#041310]">
                              {isRecommended
                                ? isEn
                                  ? 'Recommended'
                                  : 'مرشح لمسارك'
                                : isEn
                                  ? 'Best Seller'
                                  : 'الأكثر مبيعاً'}
                            </span>
                          )}
                        </div>

                      <div className="absolute inset-x-3.5 bottom-3 flex items-center justify-between gap-2 text-[11px] font-medium text-slate-200">
                        <span className="truncate">{card.categoryLabel}</span>
                        {gatewayMeta && (
                          <span dir="ltr" className="font-mono-num shrink-0 text-[#34D399]">
                            {gatewayMeta.label}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Title & Editorial Subtitle */}
                    <div className="mt-5">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          dir="ltr"
                          className="font-mono-num text-[11px] font-semibold uppercase tracking-wider text-[#0EA5E9]"
                        >
                          {card.englishTitle}
                        </span>
                        <button
                          type="button"
                          onClick={() => setCertPreviewCourseId(card.id)}
                          className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-semibold text-[#059669] hover:underline dark:text-[#34D399]"
                        >
                          <Award className="h-3 w-3" />
                          <span>{isEn ? 'Certificate Preview' : 'معاينة الشهادة'}</span>
                        </button>
                      </div>

                      <h3 className="mt-2 text-xl font-extrabold leading-snug text-[#0F172A] transition-colors group-hover:text-[#059669] dark:text-[#F8FAFC] dark:group-hover:text-[#10B981]">
                        {card.title}
                      </h3>

                      <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[#475569] dark:text-slate-300">
                        {card.subtitle}
                      </p>
                    </div>

                    {/* Hairline Metadata Strip */}
                    <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-y border-slate-200/80 py-3 text-xs text-[#475569] dark:border-slate-800 dark:text-slate-400">
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5 text-[#10B981]" />
                        {card.durationLabel}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <BookOpen className="h-3.5 w-3.5 text-[#0EA5E9]" />
                        {card.metaPrimary}
                      </span>
                      <span className="inline-flex items-center gap-1.5 truncate">
                        <Layers className="h-3.5 w-3.5 text-slate-400" />
                        {card.metaSecondary}
                      </span>
                    </div>

                    {/* Expandable Syllabus & Outcomes */}
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedCardId(isExpanded ? null : card.id)
                      }
                      aria-expanded={isExpanded}
                      className="mt-3 flex w-full cursor-pointer items-center justify-between py-1 text-xs font-bold text-[#0F172A] hover:text-[#10B981] dark:text-slate-200"
                    >
                      <span>
                        {isEn
                          ? 'View syllabus & practical deliverables'
                          : 'عرض محاور المنهج والمخرجات العملية'}
                      </span>
                      <ChevronDown
                        className={`h-4 w-4 transition-transform ${
                          isExpanded ? 'rotate-180 text-[#10B981]' : ''
                        }`}
                      />
                    </button>

                    {isExpanded && (
                      <div className="mt-3 space-y-3 border-s-2 border-[#10B981]/60 ps-3.5 text-xs">
                        <ul className="space-y-1.5">
                          {card.highlights.map((item) => (
                            <li
                              key={item}
                              className="flex items-start gap-2 text-[#475569] dark:text-slate-300"
                            >
                              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#10B981]" />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>

                        {card.programRef && (
                          <div className="space-y-2 border-t border-slate-200/70 pt-2.5 dark:border-slate-800">
                            {card.programRef.curriculum.map((mod) => (
                              <div key={mod.code}>
                                <p className="font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                                  <span dir="ltr" className="font-mono-num text-[#0EA5E9] me-1.5">
                                    {mod.code}
                                  </span>
                                  {mod.title}
                                </p>
                                <p className="text-[11px] text-slate-500">
                                  {mod.deliverable}
                                </p>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Bottom Price + Pill CTA Bar */}
                  <div className="mt-5 flex items-center justify-between gap-3 pt-2">
                    <div dir="ltr" className="flex items-baseline gap-1.5">
                      <span className="font-mono-num text-xl font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                        {card.priceDisplay}
                      </span>
                      <span className="font-mono-num text-[11px] font-bold text-[#0EA5E9]">
                        {card.priceCurrencySuffix}
                      </span>
                      {card.compareAtDisplay && (
                        <span className="font-mono-num ml-1 text-xs text-slate-400 line-through">
                          {card.compareAtDisplay}
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => handleCardAction(card, isUnlockedAfterPayment)}
                      data-testid={`course-card-action-${card.id}`}
                      className={`group/btn inline-flex cursor-pointer items-center gap-2.5 rounded-full border ps-4 pe-1.5 py-1.5 text-xs font-bold transition-all ${
                        isUnlockedAfterPayment
                          ? 'border-[#10B981] bg-[#10B981] text-[#041310] hover:brightness-105'
                          : 'border-slate-200 bg-white text-[#0F172A] hover:border-[#10B981] hover:bg-[#10B981] hover:text-[#041310] dark:border-slate-700 dark:bg-slate-900 dark:text-[#F8FAFC]'
                      }`}
                    >
                      <span>
                        {isUnlockedAfterPayment
                          ? isEn
                            ? 'Open Unlocked Course'
                            : 'دخول الكورس المفتوح'
                          : card.ctaLabel}
                      </span>
                      <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-slate-100 text-[#0F172A] transition-colors group-hover/btn:bg-[#0F172A] group-hover/btn:text-white dark:bg-slate-800 dark:text-white">
                        {isUnlockedAfterPayment ? (
                          <Unlock className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : hasGatewayUrl ? (
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : (
                          <DirectionalArrow className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                      </span>
                    </button>
                  </div>
                </article>
              );
            })}
            </div>
          </CoursesHoverScrollStage>
        )}

        {/* Payment Gateway Security Footnote */}
        <div className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200/80 pt-6 text-xs text-[#475569] dark:border-slate-800 dark:text-slate-400">
          <span className="inline-flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-[#10B981]" />
            <span>
              {isEn
                ? '100% encrypted checkout supporting Paymob, Stripe, Tabby, Mada & InstaPay with instant course activation.'
                : 'دفع إلكتروني مشفّر 100% يدعم Paymob، Stripe، Tabby، مدى، وInstaPay مع تفعيل فوري للمحتوى.'}
            </span>
          </span>
          <span className="inline-flex items-center gap-1.5 font-semibold text-[#0EA5E9]">
            <CreditCard className="h-3.5 w-3.5" />
            <span>
              {isEn
                ? 'Prices update automatically for your selected currency'
                : 'الأسعار تتحدّث تلقائياً حسب العملة المختارة'}
            </span>
          </span>
        </div>
      </div>

      {certPreviewCourseId && (
        <CoursesCertificateModal
          initialCourseId={certPreviewCourseId}
          onClose={() => setCertPreviewCourseId(null)}
        />
      )}
    </section>
  );
}
