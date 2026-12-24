import React, { useEffect } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Compass,
  Sparkles,
  X,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import {
  ADMIN_TOUR_STEPS,
  getTourStepCopy,
  type AdminTourStep,
} from '../lib/adminTour';

interface AdminOnboardingTourProps {
  open: boolean;
  stepIndex: number;
  onStepChange: (nextIndex: number) => void;
  onSkip: () => void;
  onFinish: () => void;
  onNavigateView?: (viewId: string) => void;
}

export function AdminOnboardingTour({
  open,
  stepIndex,
  onStepChange,
  onSkip,
  onFinish,
  onNavigateView,
}: AdminOnboardingTourProps) {
  const { lang, dir, isEn } = useLanguage();
  const safeIndex = Math.max(0, Math.min(ADMIN_TOUR_STEPS.length - 1, stepIndex));
  const step: AdminTourStep = ADMIN_TOUR_STEPS[safeIndex];
  const copy = getTourStepCopy(step, lang);
  const isFirst = safeIndex === 0;
  const isLast = safeIndex === ADMIN_TOUR_STEPS.length - 1;
  const progressPct = Math.round(((safeIndex + 1) / ADMIN_TOUR_STEPS.length) * 100);

  useEffect(() => {
    if (!open) return;
    if (onNavigateView && step.targetView) {
      onNavigateView(step.targetView);
    }
  }, [open, step.targetView, onNavigateView]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onSkip();
      } else if (e.key === 'ArrowRight') {
        if (isEn) {
          if (isLast) onFinish();
          else onStepChange(safeIndex + 1);
        } else if (!isFirst) {
          onStepChange(safeIndex - 1);
        }
      } else if (e.key === 'ArrowLeft') {
        if (isEn) {
          if (!isFirst) onStepChange(safeIndex - 1);
        } else {
          if (isLast) onFinish();
          else onStepChange(safeIndex + 1);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, safeIndex, isFirst, isLast, isEn, onSkip, onFinish, onStepChange]);

  if (!open) return null;

  const NextIcon = isEn ? ArrowRight : ArrowLeft;
  const PrevIcon = isEn ? ArrowLeft : ArrowRight;

  return (
    <div
      dir={dir}
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-tour-title"
      data-testid="admin-onboarding-tour"
      className="fixed inset-0 z-[140] flex items-end justify-center bg-slate-950/55 p-4 backdrop-blur-sm sm:items-center"
    >
      <div className="w-full max-w-lg overflow-hidden rounded-3xl border border-emerald-400/35 bg-[#0F172A] text-white shadow-2xl">
        {/* Progress bar */}
        <div className="h-1.5 w-full bg-slate-800">
          <div
            className="h-full bg-gradient-to-r from-[#10B981] to-[#0EA5E9] transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <div className="p-6">
          {/* Header */}
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-emerald-500/15 text-[#34D399] border border-emerald-400/30">
                <Compass className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-[11px] font-bold text-[#38BDF8]">
                  {isEn
                    ? `Admin Guided Tour · Step ${safeIndex + 1} of ${ADMIN_TOUR_STEPS.length}`
                    : `الجولة التعريفية للوحة التحكم · الخطوة ${safeIndex + 1} من ${ADMIN_TOUR_STEPS.length}`}
                </p>
                <h2
                  id="admin-tour-title"
                  className="mt-0.5 text-lg font-extrabold leading-snug text-white"
                >
                  {copy.title}
                </h2>
              </div>
            </div>

            <button
              type="button"
              data-testid="admin-tour-close-btn"
              onClick={onSkip}
              aria-label={isEn ? 'Skip tour' : 'تخطي الجولة'}
              className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-slate-700 text-slate-300 transition hover:border-emerald-400 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Body */}
          <p className="mt-4 text-sm leading-relaxed text-slate-200">
            {copy.description}
          </p>

          <div className="mt-4 flex items-start gap-2 rounded-2xl border border-sky-400/25 bg-sky-500/10 px-3.5 py-2.5 text-xs text-sky-200">
            <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#38BDF8]" aria-hidden="true" />
            <span>{copy.tip}</span>
          </div>

          {/* Step dots */}
          <div className="mt-5 flex items-center justify-center gap-1.5">
            {ADMIN_TOUR_STEPS.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                aria-label={
                  isEn ? `Go to step ${idx + 1}` : `الانتقال إلى الخطوة ${idx + 1}`
                }
                onClick={() => onStepChange(idx)}
                className={`h-2 cursor-pointer rounded-full transition-all ${
                  idx === safeIndex
                    ? 'w-6 bg-[#10B981]'
                    : idx < safeIndex
                      ? 'w-2 bg-[#0EA5E9]'
                      : 'w-2 bg-slate-700 hover:bg-slate-500'
                }`}
              />
            ))}
          </div>

          {/* Controls */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 pt-4">
            <button
              type="button"
              data-testid="admin-tour-skip-btn"
              onClick={onSkip}
              className="cursor-pointer rounded-full px-3 py-1.5 text-xs font-semibold text-slate-400 transition hover:text-white"
            >
              {isEn ? 'Skip Tour' : 'تخطي الجولة'}
            </button>

            <div className="flex items-center gap-2">
              {!isFirst && (
                <button
                  type="button"
                  data-testid="admin-tour-prev-btn"
                  onClick={() => onStepChange(safeIndex - 1)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-slate-700 bg-slate-800/80 px-4 py-2 text-xs font-bold text-white transition hover:border-slate-500"
                >
                  <PrevIcon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{isEn ? 'Previous' : 'السابق'}</span>
                </button>
              )}

              {isLast ? (
                <button
                  type="button"
                  data-testid="admin-tour-finish-btn"
                  onClick={onFinish}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#10B981] px-5 py-2 text-xs font-extrabold text-[#041310] transition hover:bg-[#34D399]"
                >
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  <span>{isEn ? 'Finish Tour' : 'إنهاء الجولة'}</span>
                </button>
              ) : (
                <button
                  type="button"
                  data-testid="admin-tour-next-btn"
                  onClick={() => onStepChange(safeIndex + 1)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#10B981] px-5 py-2 text-xs font-extrabold text-[#041310] transition hover:bg-[#34D399]"
                >
                  <span>{isEn ? 'Next' : 'التالي'}</span>
                  <NextIcon className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
