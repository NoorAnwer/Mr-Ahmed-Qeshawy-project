import React from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  Sparkles,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import type {
  CustomSectionAccent,
  CustomSiteSection,
} from '../lib/siteStudio';
import { CoursesRiseUp } from './CoursesMotionPrimitives';

export interface CustomStudioSectionRendererProps {
  sections: CustomSiteSection[];
  onNavigate?: (href: string) => void;
}

const ACCENT_MAP: Record<
  CustomSectionAccent,
  {
    badge: string;
    eyebrow: string;
    border: string;
    cta: string;
    metricText: string;
    check: string;
  }
> = {
  emerald: {
    badge: 'border-[#10B981]/35 bg-[#10B981]/12 text-[#059669] dark:text-[#34D399]',
    eyebrow: 'text-[#059669] dark:text-[#10B981]',
    border: 'border-[#10B981]/25 hover:border-[#10B981]/50',
    cta: 'bg-[#10B981] text-[#041310] hover:brightness-105',
    metricText: 'text-[#059669] dark:text-[#34D399]',
    check: 'text-[#10B981]',
  },
  sky: {
    badge: 'border-[#0EA5E9]/35 bg-[#0EA5E9]/12 text-[#0284C7] dark:text-[#38BDF8]',
    eyebrow: 'text-[#0284C7] dark:text-[#38BDF8]',
    border: 'border-[#0EA5E9]/25 hover:border-[#0EA5E9]/50',
    cta: 'bg-[#0EA5E9] text-white hover:brightness-105',
    metricText: 'text-[#0284C7] dark:text-[#38BDF8]',
    check: 'text-[#0EA5E9]',
  },
  amber: {
    badge: 'border-amber-500/35 bg-amber-500/12 text-amber-700 dark:text-amber-300',
    eyebrow: 'text-amber-600 dark:text-amber-400',
    border: 'border-amber-500/25 hover:border-amber-500/50',
    cta: 'bg-amber-500 text-slate-950 hover:brightness-105',
    metricText: 'text-amber-600 dark:text-amber-300',
    check: 'text-amber-500',
  },
  slate: {
    badge: 'border-slate-300 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200',
    eyebrow: 'text-slate-600 dark:text-slate-300',
    border: 'border-slate-200/90 hover:border-slate-400 dark:border-slate-700/80',
    cta: 'bg-[#0F172A] text-white hover:bg-[#10B981] hover:text-[#041310] dark:bg-white dark:text-[#0F172A]',
    metricText: 'text-[#0F172A] dark:text-white',
    check: 'text-[#10B981]',
  },
};

export function CustomStudioSectionRenderer({
  sections,
  onNavigate,
}: CustomStudioSectionRendererProps) {
  const { isEn, dir } = useLanguage();
  const DirectionalArrow = isEn ? ArrowRight : ArrowLeft;

  if (!sections.length) return null;

  const handleCta = (e: React.MouseEvent<HTMLAnchorElement>, url: string) => {
    const trimmed = url.trim();
    if (!trimmed) {
      e.preventDefault();
      return;
    }
    if (trimmed.startsWith('#')) {
      e.preventDefault();
      const target = document.getElementById(trimmed.slice(1));
      target?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    if (trimmed.startsWith('/') && onNavigate) {
      e.preventDefault();
      onNavigate(trimmed);
    }
  };

  return (
    <>
      {sections.map((section) => {
        const accent = ACCENT_MAP[section.accent] ?? ACCENT_MAP.emerald;
        const eyebrow = isEn
          ? section.eyebrowEn || section.eyebrowAr
          : section.eyebrowAr || section.eyebrowEn;
        const title = isEn
          ? section.titleEn || section.titleAr
          : section.titleAr || section.titleEn;
        const description = isEn
          ? section.descriptionEn || section.descriptionAr
          : section.descriptionAr || section.descriptionEn;
        const badge = isEn
          ? section.badgeEn || section.badgeAr
          : section.badgeAr || section.badgeEn;
        const ctaLabel = isEn
          ? section.ctaLabelEn || section.ctaLabelAr
          : section.ctaLabelAr || section.ctaLabelEn;
        const highlights = isEn
          ? section.highlightsEn.length > 0
            ? section.highlightsEn
            : section.highlightsAr
          : section.highlightsAr.length > 0
            ? section.highlightsAr
            : section.highlightsEn;

        const isExternal = /^https?:\/\//i.test(section.ctaUrl);

        return (
          <section
            key={section.id}
            id={section.id}
            dir={dir}
            data-testid={`custom-studio-section-${section.id}`}
            data-section-layout={section.layout}
            className="relative z-10 border-t border-slate-200/80 bg-[#F8FAFC]/85 py-16 lg:py-20 dark:border-slate-800/80 dark:bg-[#090F1D]/85"
          >
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <CoursesRiseUp>
                <div
                  className={`qeshawy-liquid-glass relative overflow-hidden rounded-[28px] border p-6 shadow-sm transition-all duration-300 sm:p-8 lg:p-10 ${accent.border}`}
                >
                  <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
                    <div
                      className={
                        section.imageUrl || section.metrics.length > 0
                          ? 'lg:col-span-7'
                          : 'lg:col-span-12'
                      }
                    >
                      <div className="flex flex-wrap items-center gap-2.5">
                        {badge && (
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-bold ${accent.badge}`}
                          >
                            <Sparkles className="h-3 w-3" aria-hidden="true" />
                            <span>{badge}</span>
                          </span>
                        )}
                        {eyebrow && (
                          <span
                            className={`font-mono-num text-xs font-bold tracking-wider uppercase ${accent.eyebrow}`}
                          >
                            {eyebrow}
                          </span>
                        )}
                      </div>

                      <h2 className="mt-4 text-2xl font-extrabold leading-tight tracking-tight text-[#0F172A] sm:text-3xl lg:text-4xl dark:text-[#F8FAFC]">
                        {title}
                      </h2>

                      {description && (
                        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#475569] sm:text-base dark:text-slate-300">
                          {description}
                        </p>
                      )}

                      {highlights.length > 0 && (
                        <ul
                          className={`mt-5 grid gap-2.5 ${
                            section.layout === 'feature-grid'
                              ? 'grid-cols-1 sm:grid-cols-2'
                              : 'grid-cols-1'
                          }`}
                        >
                          {highlights.map((item, idx) => (
                            <li
                              key={`${section.id}-hl-${idx}`}
                              className="flex items-start gap-2.5 text-sm font-medium text-[#0F172A] dark:text-slate-200"
                            >
                              <CheckCircle2
                                className={`mt-0.5 h-4 w-4 shrink-0 ${accent.check}`}
                                aria-hidden="true"
                              />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      )}

                      {ctaLabel && section.ctaUrl && (
                        <div className="mt-7 flex flex-wrap items-center gap-3">
                          <a
                            href={section.ctaUrl}
                            target={isExternal ? '_blank' : undefined}
                            rel={isExternal ? 'noopener noreferrer' : undefined}
                            onClick={(e) => handleCta(e, section.ctaUrl)}
                            className={`inline-flex h-11 items-center gap-2.5 rounded-full px-6 text-xs font-bold shadow-sm transition-all ${accent.cta}`}
                          >
                            <span>{ctaLabel}</span>
                            {isExternal ? (
                              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                            ) : (
                              <DirectionalArrow className="h-3.5 w-3.5" aria-hidden="true" />
                            )}
                          </a>
                        </div>
                      )}
                    </div>

                    {(section.imageUrl || section.metrics.length > 0) && (
                      <div className="space-y-4 lg:col-span-5">
                        {section.imageUrl && (
                          <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-slate-100 dark:border-slate-700/70 dark:bg-slate-900">
                            <img
                              src={section.imageUrl}
                              alt={title}
                              loading="lazy"
                              className="aspect-video w-full object-cover"
                            />
                          </div>
                        )}

                        {section.metrics.length > 0 && (
                          <div
                            className={`grid gap-3 ${
                              section.metrics.length === 2
                                ? 'grid-cols-2'
                                : 'grid-cols-2 sm:grid-cols-3'
                            }`}
                          >
                            {section.metrics.map((metric, idx) => (
                              <div
                                key={`${section.id}-m-${idx}`}
                                className="rounded-2xl border border-slate-200/80 bg-white/80 p-4 text-center backdrop-blur-md dark:border-slate-700/70 dark:bg-slate-900/80"
                              >
                                <p
                                  dir="ltr"
                                  className={`font-mono-num text-xl font-extrabold ${accent.metricText}`}
                                >
                                  {metric.value}
                                </p>
                                <p className="mt-1 text-[11px] font-semibold text-[#475569] dark:text-slate-300">
                                  {isEn
                                    ? metric.labelEn || metric.labelAr
                                    : metric.labelAr || metric.labelEn}
                                </p>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </CoursesRiseUp>
            </div>
          </section>
        );
      })}
    </>
  );
}
