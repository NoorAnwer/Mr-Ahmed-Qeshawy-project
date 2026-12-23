import React, { useEffect, useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronsDownUp,
  ChevronsUpDown,
  HelpCircle,
  MessageCircle,
  Search,
  ThumbsUp,
  X,
} from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';
import {
  FAQ_TOPICS,
  buildDynamicFaqList,
  computeFaqTopicCounts,
  filterDynamicFaqs,
  serializeCoursesFaqSchema,
  type FaqTopicId,
} from '../lib/faqAccordion';
import { buildWhatsAppUrl, getStoredUtmParams, trackEvent } from '../lib/tracking';
import { BlurFadeIn } from './MotionPrimitives';

export interface DynamicFaqAccordionProps {
  onOpenConsult?: (serviceName: string) => void;
}

const COURSES_FAQ_SCHEMA_ID = 'qeshawy-courses-faq-schema';

/**
 * Dynamic FAQ Accordion with Schema.org FAQPage JSON-LD + Microdata markup,
 * topic category tabs, real-time Arabic-aware search, expand/collapse all,
 * helpfulness feedback, and direct consultation fallback.
 */
export function DynamicFaqAccordion({ onOpenConsult }: DynamicFaqAccordionProps) {
  const { content } = useSiteContent();
  const allFaqs = useMemo(
    () => buildDynamicFaqList(content.proof.faqs),
    [content.proof.faqs]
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

  // Sync valid Schema.org FAQPage JSON-LD script in <head> using safe textContent binding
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
      trackEvent('ViewContent', { action: 'faq_expand', faq_id: id, question: question.slice(0, 60) });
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
    if (value.trim() && matches.length > 0) {
      setOpenIds([matches[0].id]);
    } else if (!value.trim() && matches.length > 0) {
      setOpenIds([matches[0].id]);
    }
  };

  const handleTopicChange = (nextTopic: FaqTopicId) => {
    setActiveTopic(nextTopic);
    const matches = filterDynamicFaqs(allFaqs, { topic: nextTopic, query });
    if (matches.length > 0) {
      setOpenIds([matches[0].id]);
    }
    trackEvent('ViewContent', { action: 'faq_topic_filter', topic: nextTopic });
  };

  const handleResetFilters = () => {
    setQuery('');
    setActiveTopic('all');
    if (allFaqs[0]) {
      setOpenIds([allFaqs[0].id]);
    }
  };

  const waHref = buildWhatsAppUrl(
    'مرحباً فريق م. أحمد القيشاوي، لدي استفسار بخصوص الكورسات ودبلومة المسوق الذكي.',
    getStoredUtmParams()
  );

  const hasActiveFilter = activeTopic !== 'all' || query.trim() !== '';

  return (
    <section
      id="faq"
      data-testid="dynamic-faq-section"
      itemScope
      itemType="https://schema.org/FAQPage"
      className="relative z-10 scroll-mt-24 border-t border-slate-200/80 bg-[#F8FAFC] py-20 lg:py-24 dark:border-slate-800/80 dark:bg-[#090F1D]"
    >
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <BlurFadeIn>
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="inline-flex items-center gap-2 text-xs font-semibold text-[#029CE2]">
                <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
                <span>إجابات واضحة ومباشرة · أسئلة المتدربين</span>
              </p>
              <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#0F172A] sm:text-3xl lg:text-4xl dark:text-[#F8FAFC]">
                الأسئلة الشائعة حول الكورسات ومختبر القيشاوي
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[#475569] sm:text-base dark:text-slate-300">
                كل ما تحتاج معرفته عن المنهج التطبيقي، طرق الدفع المحلية والعالمية،
                فتح الشهادة المعتمدة، وجلسات البث المباشر قبل التسجيل.
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-2.5">
              <button
                type="button"
                data-testid="faq-toggle-all-btn"
                onClick={handleToggleAll}
                disabled={visibleFaqs.length === 0}
                className="inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-[#0F172A] transition-colors hover:border-[#029CE2] hover:text-[#029CE2] disabled:opacity-45 cursor-pointer dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              >
                {allVisibleOpen ? (
                  <>
                    <ChevronsDownUp className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>طيّ جميع الإجابات</span>
                  </>
                ) : (
                  <>
                    <ChevronsUpDown className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>فتح جميع الإجابات</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </BlurFadeIn>

        {/* Search + Topic Filter Bar */}
        <div className="qeshawy-glass-panel mt-8 rounded-[24px] p-4 sm:p-5">
          <div className="flex flex-col gap-4">
            {/* Instant Search */}
            <div className="relative">
              <label htmlFor="faq-search-input" className="sr-only">
                ابحث في الأسئلة الشائعة
              </label>
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#475569] dark:text-slate-400"
              />
              <input
                id="faq-search-input"
                data-testid="faq-search-input"
                type="text"
                role="searchbox"
                value={query}
                onChange={(e) => handleSearchChange(e.target.value)}
                placeholder="ابحث في الأسئلة الشائعة (مثال: الدفع، InstaPay، الشهادة، البث المباشر، المبتدئين، PMO)..."
                className="w-full rounded-2xl border border-slate-200/90 bg-white/95 py-3.5 pr-11 pl-11 text-sm text-[#0F172A] placeholder:text-slate-400 transition-colors focus:border-[#029CE2] focus:outline-none focus:ring-2 focus:ring-[#029CE2]/25 dark:border-slate-700 dark:bg-slate-950/80 dark:text-[#F8FAFC] dark:placeholder:text-slate-500"
              />
              {query && (
                <button
                  type="button"
                  data-testid="faq-clear-search-btn"
                  onClick={() => handleSearchChange('')}
                  aria-label="مسح البحث في الأسئلة الشائعة"
                  className="absolute left-3 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-[#475569] transition-colors hover:bg-slate-100 hover:text-[#0F172A] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#029CE2] dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>

            {/* Topic Category Filter Tabs + Result Counter */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div
                role="tablist"
                aria-label="تصنيف الأسئلة الشائعة"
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
                      onClick={() => handleTopicChange(topic.id)}
                      className={`inline-flex items-center gap-2 whitespace-nowrap rounded-full px-3.5 py-2 text-xs font-bold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#029CE2] ${
                        isActive
                          ? 'bg-[#029CE2] text-white shadow-sm'
                          : 'border border-slate-200/80 bg-white/80 text-[#475569] hover:border-[#029CE2]/50 hover:text-[#0F172A] dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-300 dark:hover:text-white'
                      }`}
                    >
                      <span>{topic.labelAr}</span>
                      <span
                        dir="ltr"
                        className={`font-mono-num text-[11px] ${
                          isActive
                            ? 'text-white/90'
                            : 'text-slate-400 dark:text-slate-500'
                        }`}
                      >
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div
                aria-live="polite"
                data-testid="faq-result-count"
                className="flex items-center gap-2 text-xs font-medium text-[#475569] dark:text-slate-400"
              >
                <span>
                  عرض{' '}
                  <span
                    dir="ltr"
                    className="font-mono-num font-bold text-[#0F172A] dark:text-[#F8FAFC]"
                  >
                    {visibleFaqs.length}
                  </span>{' '}
                  من أصل{' '}
                  <span
                    dir="ltr"
                    className="font-mono-num font-bold text-[#0F172A] dark:text-[#F8FAFC]"
                  >
                    {allFaqs.length}
                  </span>{' '}
                  أسئلة
                </span>
                {hasActiveFilter && (
                  <button
                    type="button"
                    data-testid="faq-reset-filters-btn"
                    onClick={handleResetFilters}
                    className="font-bold text-[#029CE2] hover:underline cursor-pointer"
                  >
                    إعادة ضبط
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Dynamic Accordion List with Schema.org Microdata */}
        <div
          data-testid="faq-accordion-list"
          className="mt-5 divide-y divide-slate-200/80 overflow-hidden rounded-[24px] border border-slate-200/90 bg-white/95 shadow-sm backdrop-blur-sm dark:divide-slate-800 dark:border-slate-800 dark:bg-[#0F172A]/90"
        >
          {visibleFaqs.length > 0 ? (
            visibleFaqs.map((item, idx) => {
              const isOpen = openIds.includes(item.id);
              const isHelpful = Boolean(helpfulIds[item.id]);
              const panelId = `faq-panel-${item.id}`;
              const triggerId = `faq-trigger-${item.id}`;
              const indexLabel = String(idx + 1).padStart(2, '0');

              return (
                <div
                  key={item.id}
                  itemScope
                  itemProp="mainEntity"
                  itemType="https://schema.org/Question"
                  data-testid={`faq-item-${idx}`}
                  className="transition-colors"
                >
                  <h3 className="m-0">
                    <button
                      id={triggerId}
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      data-testid={`faq-trigger-${idx}`}
                      onClick={() => toggleItem(item.id, item.question)}
                      className="flex w-full items-start justify-between gap-4 px-5 py-5 text-right transition-colors hover:bg-slate-50/90 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#029CE2] sm:px-7 dark:hover:bg-slate-800/50"
                    >
                      <div className="flex items-start gap-3.5 min-w-0">
                        <span
                          dir="ltr"
                          className={`font-mono-num mt-0.5 shrink-0 text-xs font-bold ${
                            isOpen
                              ? 'text-[#029CE2]'
                              : 'text-slate-400 dark:text-slate-500'
                          }`}
                        >
                          {indexLabel}
                        </span>
                        <div className="min-w-0">
                          <span
                            itemProp="name"
                            className="block text-sm font-bold leading-snug text-[#0F172A] sm:text-base dark:text-[#F8FAFC]"
                          >
                            {item.question}
                          </span>
                          <span className="mt-1 block text-[11px] font-medium text-[#64748B] dark:text-slate-400">
                            {item.topicLabelAr}
                          </span>
                        </div>
                      </div>
                      <span
                        aria-hidden="true"
                        className={`mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition-colors ${
                          isOpen
                            ? 'border-[#029CE2]/40 bg-[#029CE2]/10 text-[#029CE2]'
                            : 'border-slate-200 text-[#475569] dark:border-slate-700 dark:text-slate-400'
                        }`}
                      >
                        <ChevronDown
                          className={`h-4 w-4 transition-transform duration-200 ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </span>
                    </button>
                  </h3>

                  {isOpen && (
                    <div
                      id={panelId}
                      role="region"
                      aria-labelledby={triggerId}
                      itemScope
                      itemProp="acceptedAnswer"
                      itemType="https://schema.org/Answer"
                      data-testid={`faq-answer-${idx}`}
                      className="border-t border-slate-100 bg-slate-50/60 px-5 py-5 pr-12 sm:px-7 sm:pr-16 dark:border-slate-800/80 dark:bg-slate-900/55"
                    >
                      <p
                        itemProp="text"
                        className="text-sm leading-relaxed text-[#334155] dark:text-slate-300"
                      >
                        {item.answer}
                      </p>

                      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/70 pt-3 dark:border-slate-800">
                        <span className="text-[11px] text-[#64748B] dark:text-slate-400">
                          هل أجاب هذا على استفسارك؟
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setHelpfulIds((prev) => ({ ...prev, [item.id]: true }));
                            trackEvent('ViewContent', { action: 'faq_helpful', faq_id: item.id });
                          }}
                          disabled={isHelpful}
                          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-bold transition-colors cursor-pointer ${
                            isHelpful
                              ? 'bg-[#10B981]/15 text-[#059669] dark:text-[#34D399]'
                              : 'border border-slate-200 bg-white text-[#475569] hover:border-[#029CE2] hover:text-[#029CE2] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                          }`}
                        >
                          <ThumbsUp className="h-3 w-3" aria-hidden="true" />
                          <span>{isHelpful ? 'شكراً لتقييمك' : 'نعم، إجابة واضحة'}</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          ) : (
            <div data-testid="faq-empty-state" className="px-6 py-12 text-center">
              <p className="text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                لم نجد سؤالاً مطابقاً لـ «{query.trim()}»
              </p>
              <p className="mt-1.5 text-xs text-[#475569] dark:text-slate-400">
                جرّب كلمة بحث أخرى مثل: الدفع، الشهادة، البث المباشر، الأدوات، المبتدئين، أو PMO.
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="rounded-full border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-[#0F172A] transition-colors hover:border-[#029CE2] hover:text-[#029CE2] cursor-pointer dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                >
                  عرض جميع الأسئلة
                </button>
                {onOpenConsult && (
                  <button
                    type="button"
                    onClick={() => onOpenConsult('تدقيق تسويقي')}
                    className="rounded-full bg-[#029CE2] px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-[#0284C7] cursor-pointer"
                  >
                    اسأل فريق القيشاوي مباشرة
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Quiet Direct Inquiry Footer Strip */}
        <div className="mt-5 flex flex-col items-start justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white/80 px-5 py-4 text-xs text-[#475569] sm:flex-row sm:items-center dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-300">
          <p>
            لديك سؤال خاص بمشروعك أو دفعة شركتك؟ تواصل مباشرة مع فريق{' '}
            <span className="font-bold text-[#029CE2]">م. أحمد القيشاوي</span>.
          </p>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-[#029CE2] px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-[#0284C7]"
            >
              <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
              <span>استفسار فوري عبر واتساب</span>
            </a>
            {onOpenConsult && (
              <button
                type="button"
                onClick={() => onOpenConsult('استشارة اختيار المسار')}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-[#0F172A] transition-colors hover:border-[#029CE2] hover:text-[#029CE2] cursor-pointer dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              >
                <span>احجز مكالمة إرشادية</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
