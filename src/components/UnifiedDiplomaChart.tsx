import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import type { UnifiedDiplomaChartModel } from '../lib/lecurveCoursesLayout';

export interface UnifiedDiplomaChartProps {
  chartModel: UnifiedDiplomaChartModel;
  selectedModuleId: number | 'all';
  onSelectModule: (moduleId: number) => void;
}

/**
 * Single Unified Interactive Diploma Duration & Content-Mix Chart.
 * Consolidates all module duration breakdowns (`01`..`10` from `60m` to `240m`),
 * lesson counts (107 total), and the `70% / 20% / 10%` mix into one cohesive showcase graphic.
 */
export function UnifiedDiplomaChart({
  chartModel,
  selectedModuleId,
  onSelectModule,
}: UnifiedDiplomaChartProps) {
  const { isEn } = useLanguage();
  return (
    <div
      data-testid="unified-diploma-chart"
      className="rounded-2xl border border-slate-700/70 bg-[#0B1324]/90 p-5 sm:p-6"
    >
      {/* Top Inline Mix Strip (70% Practical · 20% Fundamentals · 10% Cases & Eval) */}
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-bold text-[#F8FAFC]">
            {isEn
              ? `Content & Hours Mix Across ${chartModel.totalModules} Modules`
              : `توزيع المحتوى والساعات عبر الـ ${chartModel.totalModules} أجزاء`}
          </span>
          <span dir="ltr" className="font-mono-num text-[11px] text-[#10B981]">
            {isEn
              ? `${chartModel.contentMix.practicalPct}% Applied · ${chartModel.contentMix.fundamentalsPct}% Foundations · ${chartModel.contentMix.casesAndEvalPct}% Cases & Eval`
              : `${chartModel.contentMix.practicalPct}% عملي · ${chartModel.contentMix.fundamentalsPct}% أساسيات · ${chartModel.contentMix.casesAndEvalPct}% حالات وتقييم`}
          </span>
        </div>

        <div
          className="mt-2.5 flex h-2 w-full overflow-hidden rounded-full bg-slate-800"
          role="img"
          aria-label={
            isEn
              ? `${chartModel.contentMix.practicalPct}% practical, ${chartModel.contentMix.fundamentalsPct}% fundamentals, ${chartModel.contentMix.casesAndEvalPct}% cases & evaluation`
              : chartModel.contentMix.summaryAr
          }
        >
          <div
            style={{ width: `${chartModel.contentMix.practicalPct}%` }}
            className="bg-[#10B981]"
            title={
              isEn
                ? `Applied execution ${chartModel.contentMix.practicalPct}%`
                : `تطبيق عملي ${chartModel.contentMix.practicalPct}%`
            }
          />
          <div
            style={{ width: `${chartModel.contentMix.fundamentalsPct}%` }}
            className="bg-[#0EA5E9]"
            title={
              isEn
                ? `Foundations & planning ${chartModel.contentMix.fundamentalsPct}%`
                : `أساسيات وتخطيط ${chartModel.contentMix.fundamentalsPct}%`
            }
          />
          <div
            style={{ width: `${chartModel.contentMix.casesAndEvalPct}%` }}
            className="bg-slate-400"
            title={
              isEn
                ? `Cases & grading ${chartModel.contentMix.casesAndEvalPct}%`
                : `حالات وتقييم ${chartModel.contentMix.casesAndEvalPct}%`
            }
          />
        </div>
      </div>

      {/* Unified Interactive 10-Module Vertical Column Chart */}
      <div className="mt-6">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
          <span>
            {isEn
              ? 'Click any bar to jump directly to that module curriculum ↓'
              : 'اضغط على أي عمود لفتح دروس الجزء مباشرة في المنهج ↓'}
          </span>
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#10B981]" />
              <span>
                {isEn
                  ? `Ad Platforms (${chartModel.platformsHours}h)`
                  : `المنصات (${chartModel.platformsHours}h)`}
              </span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#0EA5E9]" />
              <span>
                {isEn ? 'Foundations, Analytics & AI' : 'التأسيس والتحليل والـ AI'}
              </span>
            </span>
          </div>
        </div>

        <div className="grid grid-cols-5 gap-2 sm:grid-cols-10 sm:gap-2.5">
          {chartModel.bars.map((bar) => {
            const isSelected = selectedModuleId === bar.id;
            const defaultColor = bar.isPlatform ? '#10B981' : '#0EA5E9';
            const barTitle = isEn ? bar.titleEn : bar.titleAr;

            return (
              <button
                key={bar.id}
                type="button"
                data-testid={`unified-chart-bar-${bar.code}`}
                onClick={() => onSelectModule(bar.id)}
                title={
                  isEn
                    ? `Module ${bar.code}: ${barTitle} (${bar.durationMin}m · ${bar.lessonCount} lessons)`
                    : `الجزء ${bar.code}: ${barTitle} (${bar.durationMin}m · ${bar.lessonCount} دروس)`
                }
                aria-label={
                  isEn
                    ? `Module ${bar.code}: ${barTitle} — ${bar.durationMin} min and ${bar.lessonCount} lessons`
                    : `الجزء ${bar.code}: ${barTitle} — ${bar.durationMin} دقيقة و ${bar.lessonCount} درس`
                }
                aria-pressed={isSelected}
                className={`group flex cursor-pointer flex-col items-center rounded-xl border px-1.5 py-2.5 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10B981] ${
                  isSelected
                    ? 'border-[#10B981] bg-[#10B981]/12 shadow-[0_0_24px_-6px_rgba(16,185,129,0.55)]'
                    : 'border-slate-800/90 bg-slate-900/55 hover:border-[#0EA5E9]/70 hover:bg-slate-800/70'
                }`}
              >
                <span
                  dir="ltr"
                  className={`font-mono-num mb-1.5 text-[10px] font-bold transition-colors ${
                    isSelected
                      ? 'text-[#10B981]'
                      : 'text-slate-400 group-hover:text-[#0EA5E9]'
                  }`}
                >
                  {bar.durationMin}m
                </span>

                <div className="flex h-24 w-full items-end justify-center px-1">
                  <div
                    data-testid={`unified-chart-bar-fill-${bar.code}`}
                    style={{
                      height: `${bar.heightPct}%`,
                      backgroundColor: isSelected ? '#10B981' : defaultColor,
                      opacity: selectedModuleId !== 'all' && !isSelected ? 0.55 : 1,
                    }}
                    className="w-full max-w-[22px] rounded-t-md transition-all duration-200 group-hover:!bg-[#0EA5E9] group-hover:!opacity-100"
                  />
                </div>

                <span
                  dir="ltr"
                  className={`font-mono-num mt-2 text-[11px] font-extrabold ${
                    isSelected ? 'text-[#F8FAFC]' : 'text-slate-300'
                  }`}
                >
                  {bar.code}
                </span>
                <span
                  dir="ltr"
                  className="font-mono-num text-[9.5px] text-slate-500"
                >
                  {bar.lessonCount}L
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
