import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ChevronsDownUp,
  ChevronsUpDown,
  MessageCircle,
  Minus,
  Plus,
  Search,
  ThumbsUp,
  X,
} from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';
import { useLanguage } from '../context/LanguageContext';
import {
  translateFaqEntry,
  translateFaqQuickKeywordLabel,
  translateFaqTopicLabel,
} from '../lib/i18n';
import {
  FAQ_QUICK_KEYWORDS,
  FAQ_TOPICS,
  buildDynamicFaqList,
  computeFaqTopicCounts,
  filterDynamicFaqs,
  serializeCoursesFaqSchema,
  type FaqTopicId,
} from '../lib/faqAccordion';
import { buildWhatsAppUrl, getStoredUtmParams, trackEvent } from '../lib/tracking';
import { isBuiltInSectionVisible } from '../lib/siteStudio';
import { CoursesRiseUp } from './CoursesMotionPrimitives';

export interface DynamicFaqAccordionProps {
  onOpenConsult?: (serviceName: string) => void;
}

const COURSES_FAQ_SCHEMA_ID = 'qeshawy-courses-faq-schema';

function renderHighlightedFaqText(text: string, rawQuery: string): React.ReactNode {
  const q = rawQuery.trim();
  if (!q || q.length < 2) return text;
  const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const parts = text.split(new RegExp(`(${escaped})`, 'gi'));
  if (parts.length <= 1) return text;
  return parts.map((part, idx) =>
    part.toLowerCase() === q.toLowerCase() ? (
      <mark
        key={idx}
        className="rounded bg-[#10B981]/20 px-0.5 text-inherit dark:bg-[#10B981]/30"
      >
        {part}
      </mark>
    ) : (
      part
    )
  );
}

/**
 * Section (07) — LeCurve Minimalist Split FAQ Accordion with Schema.org FAQPage JSON-LD + Microdata.
 * Sticky right column with section code (07) and WhatsApp contact pill; borderless hairline-only
 * accordion on the left using + in outline circle when closed and − in solid #10B981 circle when open.
 */
export function DynamicFaqAccordion({ onOpenConsult }: DynamicFaqAccordionProps) {
  const { content } = useSiteContent();
  const { lang, isEn } = useLanguage();
  const DirectionalArrow = isEn ? ArrowRight : ArrowLeft;
  const allFaqs = useMemo(
    () => buildDynamicFaqList(content.proof.faqs).map((entry) => translateFaqEntry(entry, lang)),
    [content.proof.faqs, lang]
  );

  const [activeTopic, setActiveTopic] = useState<FaqTopicId>('all');
  const [query, setQuery] = useState<string>('');
  const [openIds, setOpenIds] = useState<string[]>(() =>
    allFaqs[0] ? [allFaqs[0].id] : []
  );
  const [helpfulIds, setHelpfulIds] = useState<Record<string, boolean>>({});

  const topicCounts = useMemo(
    () => computeFaqTopicCounts(allFaqs, query),
    [allFaqs, query]
  );

  const visibleFaqs = useMemo(
    () => filterDynamicFaqs(allFaqs, { topic: activeTopic, query }),
    [allFaqs, activeTopic, query]
  );

  useEffect(() => {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;
    const pageUrl = `${window.location.origin}${window.location.pathname}`;
    const serialized = serializeCoursesFaqSchema(allFaqs, pageUrl);

    let scriptEl = document.getElementById(
      COURSES_FAQ_SCHEMA_ID
    ) as HTMLScriptElement | null;
    if (!scriptEl) {
      scriptEl = document.createElement('script');
      scriptEl.id = COURSES_FAQ_SCHEMA_ID;
      scriptEl.type = 'application/ld+json';
      scriptEl.setAttribute('data-testid', 'faq-accordion-schema');
      document.head.appendChild(scriptEl);
    }
    scriptEl.textContent = serialized;

    return () => {
      const existing = document.getElementById(COURSES_FAQ_SCHEMA_ID);
      if (existing) {
        existing.remove();
      }
    };
  }, [allFaqs]);

  const allVisibleOpen =
    visibleFaqs.length > 0 &&
    visibleFaqs.every((entry) => openIds.includes(entry.id));

  const toggleItem = (id: string, question: string) => {
    setOpenIds((prev) => {
      const isOpen = prev.includes(id);
      if (isOpen) {
        return prev.filter((item) => item !== id);
      }
      trackEvent('ViewContent', {
        action: 'faq_expand',
        faq_id: id,
        question: question.slice(0, 60),
      });
      return [...prev, id];
    });
  };

  const handleToggleAll = () => {
    if (allVisibleOpen) {
      setOpenIds([]);
    } else {
      setOpenIds(visibleFaqs.map((entry) => entry.id));
    }
  };

  const handleSearchChange = (value: string) => {
    setQuery(value);
    const matches = filterDynamicFaqs(allFaqs, {
      topic: activeTopic,
      query: value,
    });
    if (matches.length > 0) {
      setOpenIds([matches[0].id]);
    }
  };

  const handleQuickKeywordClick = (keywordQuery: string) => {
    const isSame = query.trim().toLowerCase() === keywordQuery.toLowerCase();
    const nextQuery = isSame ? '' : keywordQuery;
    if (isSame) {
      setActiveTopic('all');
    } else {
      setActiveTopic('all');
    }
    handleSearchChange(nextQuery);
    trackEvent('ViewContent', {
      action: 'faq_quick_keyword',
      keyword: nextQuery || 'reset',
    });
  };

  const waFaqHref = buildWhatsAppUrl(
    'مرحباً فريق م. أحمد القيشاوي، لدي استفسار بخصوص الكورسات ودبلومة المسوق الذكي.',
    getStoredUtmParams()
  );

  if (!isBuiltInSectionVisible(content.general.copyOverrides, 'faq')) {
    return null;
  }

  return (
    <section
      id="faq"
      data-testid="dynamic-faq-section"
      itemScope
      itemType="https://schema.org/FAQPage"
      className="lecurve-theme-scope scroll-mt-24 border-t border-slate-200/80 bg-[#F8FAFC] py-24 lg:py-32 dark:border-slate-800 dark:bg-[#090F1D]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Right Sticky Intro Column (4 cols) */}
          <div className="lg:col-span-4">
            <CoursesRiseUp className="lg:sticky lg:top-28">
              <div className="flex items-center gap-3">
                <span
                  dir="ltr"
                  className="font-mono-num text-xs font-bold tracking-[0.2em] text-[#10B981]"
                >
                  (07)
                </span>
                <span
                  aria-hidden="true"
                  className="h-px w-8 bg-slate-300 dark:bg-slate-700"
                />
                <span
                  dir="ltr"
                  className="font-mono-num text-xs font-semibold uppercase tracking-[0.2em] text-[#0EA5E9]"
                >
                  FAQ &amp; CLARITY
                </span>
              </div>

              <h2 className="mt-3 text-3xl font-extrabold leading-tight tracking-tight text-[#0F172A] sm:text-4xl dark:text-[#F8FAFC]">
                {isEn
                  ? content.general.copyOverrides?.faqTitleEn || 'Frequently Asked Questions'
                  : content.general.copyOverrides?.faqTitleAr || 'الأسئلة الشائعة'}
                <span className="text-[#10B981]">.</span>
              </h2>

              <p className="mt-4 text-sm leading-relaxed text-[#475569] sm:text-base dark:text-slate-300">
                {isEn
                  ? 'Everything you need to know about the applied curriculum, local & international payment options, verified certificates, and live sessions before enrolling.'
                  : 'كل ما تحتاج معرفته عن المنهج التطبيقي، طرق الدفع المحلية والعالمية، فتح الشهادة المعتمدة، وجلسات البث المباشر قبل التسجيل.'}
              </p>

              {/* Contact WhatsApp & Consult Pills */}
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <a
                  href={waFaqHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex h-11 items-center gap-2.5 rounded-full bg-[#10B981] ps-5 pe-2 text-xs font-bold text-[#041310] transition hover:brightness-105"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {isEn ? 'Instant WhatsApp Support' : 'استفسار فوري عبر واتساب'}
                  </span>
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#0F172A] text-[#F8FAFC] transition-transform group-hover:scale-105">
                    <DirectionalArrow className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </a>

                {onOpenConsult && (
                  <button
                    type="button"
                    onClick={() =>
                      onOpenConsult(
                        isEn
                          ? 'Pre-Enrollment Course Guidance'
                          : 'استشارة ما قبل التسجيل في الكورسات'
                      )
                    }
                    className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full border border-slate-300 bg-white px-5 text-xs font-bold text-[#0F172A] transition hover:border-[#0EA5E9] dark:border-slate-700 dark:bg-slate-900 dark:text-[#F8FAFC]"
                  >
                    <span>
                      {isEn ? 'Book Guidance Call' : 'احجز مكالمة إرشادية'}
                    </span>
                  </button>
                )}
              </div>
            </CoursesRiseUp>
          </div>

          {/* Minimalist Borderless Accordion Column (8 cols) */}
          <CoursesRiseUp delay={0.06} className="lg:col-span-8">
            {/* Search & Topic Pills Strip */}
            <div className="mb-6 space-y-4">
              <div data-testid="faq-search-bar" className="space-y-2.5">
                <div className="relative">
                  <label htmlFor="faq-search-input" className="sr-only">
                    {isEn ? 'Search FAQs' : 'ابحث في الأسئلة الشائعة'}
                  </label>
                  <Search
                    className="pointer-events-none absolute start-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    id="faq-search-input"
                    type="text"
                    role="searchbox"
                    data-testid="faq-search-input"
                    value={query}
                    onChange={(e) => handleSearchChange(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Escape' && query) {
                        handleSearchChange('');
                      }
                    }}
                    placeholder={
                      isEn
                        ? 'Instant search: courses, certificates, payment methods, installments...'
                        : 'ابحث فوراً: الكورسات، الشهادات، طرق الدفع، التقسيط، البث المباشر...'
                    }
                    className="qeshawy-liquid-glass h-12 w-full rounded-full ps-11 pe-28 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#10B981] focus:outline-none focus:ring-2 focus:ring-[#10B981]/25 dark:text-[#F8FAFC]"
                  />
                  <span
                    aria-live="polite"
                    data-testid="faq-live-match-pill"
                    className="pointer-events-none absolute end-11 top-1/2 -translate-y-1/2 rounded-full bg-[#10B981]/12 px-2.5 py-0.5 font-mono-num text-[11px] font-bold text-[#059669] dark:text-[#34D399]"
                  >
                    {visibleFaqs.length} {isEn ? 'found' : 'نتيجة'}
                  </span>
                  {query && (
                    <button
                      type="button"
                      data-testid="faq-clear-search-btn"
                      onClick={() => handleSearchChange('')}
                      aria-label={isEn ? 'Clear FAQ search' : 'مسح البحث في الأسئلة الشائعة'}
                      className="absolute end-2.5 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-[#475569] hover:bg-slate-100 hover:text-[#0F172A] dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}
                </div>

                {/* Quick Keyword Filter Chips */}
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-semibold text-slate-500">
                    {isEn ? 'Quick filter:' : 'بحث سريع:'}
                  </span>
                  {FAQ_QUICK_KEYWORDS.map((kw) => {
                    const active =
                      query.trim().toLowerCase() === kw.query.toLowerCase();
                    return (
                      <button
                        key={kw.id}
                        type="button"
                        data-testid={`faq-quick-keyword-${kw.id}`}
                        onClick={() => handleQuickKeywordClick(kw.query)}
                        aria-pressed={active}
                        className={`cursor-pointer rounded-full px-3 py-1 text-[11px] font-semibold transition-colors ${
                          active
                            ? 'bg-[#0F172A] text-[#F8FAFC] dark:bg-[#10B981] dark:text-[#041310]'
                            : 'border border-slate-200 bg-white text-[#475569] hover:border-[#10B981] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                        }`}
                      >
                        {translateFaqQuickKeywordLabel(kw.id, lang)}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div
                  role="tablist"
                  aria-label={isEn ? 'FAQ categories' : 'تصنيف الأسئلة الشائعة'}
                  className="flex flex-wrap items-center gap-1.5"
                >
                  {FAQ_TOPICS.map((topic) => {
                    const isActive = activeTopic === topic.id;
                    const count = topicCounts[topic.id] ?? 0;
                    return (
                      <button
                        key={topic.id}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        data-testid={`faq-topic-tab-${topic.id}`}
                        onClick={() => {
                          setActiveTopic(topic.id);
                          const next = filterDynamicFaqs(allFaqs, {
                            topic: topic.id,
                            query,
                          });
                          if (next[0]) setOpenIds([next[0].id]);
                        }}
                        className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-bold transition-all ${
                          isActive
                            ? 'bg-[#10B981] text-[#041310]'
                            : 'border border-slate-200 bg-white text-[#475569] hover:border-[#0EA5E9] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                        }`}
                      >
                        <span>{translateFaqTopicLabel(topic.id, lang)}</span>
                        <span dir="ltr" className="font-mono-num ms-1.5 text-[11px] opacity-80">
                          {count}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-2">
                  <span
                    data-testid="faq-result-count"
                    dir="ltr"
                    className="font-mono-num text-[11px] font-semibold text-slate-500"
                  >
                    {visibleFaqs.length} / {allFaqs.length}
                  </span>
                  {visibleFaqs.length > 1 && (
                    <button
                      type="button"
                      data-testid="faq-toggle-all-btn"
                      onClick={handleToggleAll}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#0F172A] hover:border-[#10B981] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                    >
                      {allVisibleOpen ? (
                        <>
                          <ChevronsDownUp className="h-3.5 w-3.5" />
                          <span>{isEn ? 'Collapse All' : 'طيّ الكل'}</span>
                        </>
                      ) : (
                        <>
                          <ChevronsUpDown className="h-3.5 w-3.5" />
                          <span>{isEn ? 'Expand All' : 'فتح الكل'}</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Minimalist Hairline Accordion List */}
            <div
              data-testid="faq-accordion-list"
              className="divide-y divide-slate-200 border-y border-slate-200 dark:divide-slate-800 dark:border-slate-800"
            >
              {visibleFaqs.length === 0 ? (
                <div data-testid="faq-empty-state" className="py-12 text-center">
                  <p className="text-base font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                    {isEn
                      ? `No questions matching "${query}"`
                      : `لم نجد أسئلة مطابقة لـ «${query}»`}
                  </p>
                  <button
                    type="button"
                    data-testid="faq-reset-filters-btn"
                    onClick={() => {
                      setQuery('');
                      setActiveTopic('all');
                      if (allFaqs[0]) setOpenIds([allFaqs[0].id]);
                    }}
                    className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#10B981] px-5 py-2 text-xs font-bold text-[#041310]"
                  >
                    {isEn
                      ? `Show all questions (${allFaqs.length})`
                      : `عرض جميع الأسئلة (${allFaqs.length})`}
                  </button>
                </div>
              ) : (
                visibleFaqs.map((entry, idx) => {
                  const isOpen = openIds.includes(entry.id);
                  const isHelpful = Boolean(helpfulIds[entry.id]);

                  return (
                    <div
                      key={entry.id}
                      data-testid={`faq-item-${idx}`}
                      itemScope
                      itemProp="mainEntity"
                      itemType="https://schema.org/Question"
                      className="py-6 transition-colors"
                    >
                      <h3 className="m-0">
                        <button
                          type="button"
                          id={`faq-btn-${entry.id}`}
                          data-testid={`faq-trigger-${idx}`}
                          aria-expanded={isOpen}
                          aria-controls={`faq-panel-${entry.id}`}
                          onClick={() => toggleItem(entry.id, entry.question)}
                          className="flex w-full cursor-pointer items-start justify-between gap-4 text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10B981]"
                        >
                          <div className="flex min-w-0 items-start gap-4">
                            <span
                              dir="ltr"
                              className="font-mono-num mt-1 shrink-0 text-xs font-bold text-[#10B981]"
                            >
                              {String(idx + 1).padStart(2, '0')}
                            </span>
                            <div className="min-w-0">
                              <span
                                itemProp="name"
                                className={`block text-base font-extrabold leading-snug transition-colors sm:text-lg ${
                                  isOpen
                                    ? 'text-[#059669] dark:text-[#10B981]'
                                    : 'text-[#0F172A] hover:text-[#059669] dark:text-[#F8FAFC]'
                                }`}
                              >
                                {renderHighlightedFaqText(entry.question, query)}
                              </span>
                              <span className="mt-1 inline-block text-[11px] font-medium text-slate-400">
                                {entry.topicLabelAr}
                              </span>
                            </div>
                          </div>

                          {/* LeCurve Plus/Minus Toggle Circle */}
                          <span
                            aria-hidden="true"
                            className={`mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-all ${
                              isOpen
                                ? 'border-[#10B981] bg-[#10B981] text-[#041310]'
                                : 'border-slate-300 bg-transparent text-[#0F172A] hover:border-[#10B981] dark:border-slate-700 dark:text-slate-300'
                            }`}
                          >
                            {isOpen ? (
                              <Minus className="h-4 w-4" />
                            ) : (
                              <Plus className="h-4 w-4" />
                            )}
                          </span>
                        </button>
                      </h3>

                      {isOpen && (
                        <div
                          id={`faq-panel-${entry.id}`}
                          role="region"
                          aria-labelledby={`faq-btn-${entry.id}`}
                          data-testid={`faq-answer-${idx}`}
                          itemScope
                          itemProp="acceptedAnswer"
                          itemType="https://schema.org/Answer"
                          className="ps-9 pt-4"
                        >
                          <p
                            itemProp="text"
                            className="text-sm leading-relaxed text-[#475569] sm:text-[15px] dark:text-slate-300"
                          >
                            {renderHighlightedFaqText(entry.answer, query)}
                          </p>

                          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs">
                            <span className="text-slate-400">
                              {isEn
                                ? 'Did this answer your question?'
                                : 'هل أجاب هذا على استفسارك؟'}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                setHelpfulIds((prev) => ({
                                  ...prev,
                                  [entry.id]: true,
                                }))
                              }
                              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-bold transition-colors ${
                                isHelpful
                                  ? 'border-[#10B981] bg-[#10B981]/15 text-[#059669] dark:text-[#34D399]'
                                  : 'border-slate-200 bg-white text-[#475569] hover:border-[#10B981] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                              }`}
                            >
                              <ThumbsUp className="h-3 w-3" aria-hidden="true" />
                              <span>
                                {isHelpful
                                  ? isEn
                                    ? 'Thanks for your feedback!'
                                    : 'شكراً لتقييمك!'
                                  : isEn
                                    ? 'Yes, helpful'
                                    : 'نعم، إجابة واضحة'}
                              </span>
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </CoursesRiseUp>
        </div>
      </div>
    </section>
  );
}
