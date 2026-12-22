import React from 'react';
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Check, X as XIcon } from 'lucide-react';
import {
  COMPARISON_ROWS,
  MEDIA_ASSETS,
  PLATFORM_CHARTS,
  PROCESS_STEPS,
} from '../lib/data';
import { BlurFadeIn } from './MotionPrimitives';
import { FullScreenScrollFX, FullScreenSection } from './FullScreenScrollFX';

const PROCESS_BACKGROUNDS = [
  MEDIA_ASSETS.editorialBanner,
  MEDIA_ASSETS.ytMarketingPlan,
  MEDIA_ASSETS.ytAttribution,
  MEDIA_ASSETS.heroStudio,
];

const PROCESS_RIGHT_TAGS = [
  'Track Selection · 01',
  'Execution Sheets · 02',
  'Rubric Capstone · 03',
  'Verified Portfolio · 04',
];

export function AnalyticsAndProcess() {
  const processSections: FullScreenSection[] = PROCESS_STEPS.map((step, idx) => ({
    id: `process-${step.number}`,
    background: PROCESS_BACKGROUNDS[idx % PROCESS_BACKGROUNDS.length],
    leftLabel: (
      <span className="inline-flex items-center gap-2">
        <span dir="ltr" className="font-mono-num text-emerald-400">
          {step.number}
        </span>
        <span>{step.title}</span>
      </span>
    ),
    meta: `المرحلة ${step.number} من 0${PROCESS_STEPS.length} · مختبر النمو الحديث`,
    title: step.title,
    description: step.description,
    rightLabel: (
      <span dir="ltr" className="font-mono-num">
        {PROCESS_RIGHT_TAGS[idx] ?? `Step ${step.number}`}
      </span>
    ),
  }));

  return (
    <>
      {/* H. PLATFORM PERFORMANCE GRID (2x2 RECHARTS) */}
      <section className="border-t border-slate-200/80 bg-white py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <BlurFadeIn>
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold text-[#0284C7]">
                  لوحات تحليل الأداء متعددة القنوات
                </p>
                <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
                  هكذا تقرأ الأرقام داخل مختبر النمو
                </h2>
              </div>
              <p className="text-xs font-medium text-[#475569]">
                نموذج لوحة متابعة تعليمية · بيانات تدريبية توضيحية لمنهجية التحسين الأسبوعي
              </p>
            </div>
          </BlurFadeIn>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
            {PLATFORM_CHARTS.map((item, idx) => (
              <BlurFadeIn key={item.id} delay={idx * 0.06}>
                <div className="rounded-[22px] border border-slate-200 bg-[#F8FAFC] p-6">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 text-xs text-[#475569]">
                        <span
                          dir="ltr"
                          className="font-mono-num font-semibold text-[#0F172A]"
                        >
                          {item.platform}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>نموذج لوحة متابعة تعليمية</span>
                      </div>
                      <p className="mt-1.5 text-sm font-medium text-[#475569]">
                        {item.arabicFocus}
                      </p>
                    </div>
                    <div className="text-left shrink-0">
                      <div
                        dir="ltr"
                        className="font-mono-num text-2xl font-bold text-[#0F172A]"
                      >
                        {item.metricValue}
                      </div>
                      <div className="text-[11px] font-medium text-[#059669]">
                        {item.deltaLabel}
                      </div>
                    </div>
                  </div>

                  {/* Compact Recharts Area Chart */}
                  <div className="mt-5 h-40 w-full" dir="ltr">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart
                        data={item.data}
                        margin={{ top: 8, right: 8, left: -24, bottom: 0 }}
                      >
                        <defs>
                          <linearGradient
                            id={`grad-${item.id}`}
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="1"
                          >
                            <stop
                              offset="5%"
                              stopColor={item.fillColor}
                              stopOpacity={0.28}
                            />
                            <stop
                              offset="95%"
                              stopColor={item.fillColor}
                              stopOpacity={0.02}
                            />
                          </linearGradient>
                        </defs>
                        <XAxis
                          dataKey="week"
                          axisLine={false}
                          tickLine={false}
                          tick={{ fill: '#64748B', fontSize: 11 }}
                        />
                        <YAxis
                          axisLine={false}
                          tickLine={false}
                          tick={{ fill: '#94A3B8', fontSize: 11 }}
                        />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: '#0F172A',
                            border: 'none',
                            borderRadius: '10px',
                            color: '#FFFFFF',
                            fontSize: '12px',
                          }}
                          formatter={(val) => [val ?? '', item.metricLabel]}
                        />
                        <Area
                          type="monotone"
                          dataKey="value"
                          stroke={item.strokeColor}
                          strokeWidth={2.5}
                          fill={`url(#grad-${item.id})`}
                          isAnimationActive={false}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </BlurFadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* I. FULL-SCREEN SCROLL FX: رحلة التطبيق المنهجي خطوة بخطوة */}
      <FullScreenScrollFX
        id="process-journey"
        testId="fx-process-journey"
        ariaLabel="رحلة التطبيق المنهجي خطوة بخطوة — كيف يعمل مختبر النمو"
        eyebrow="رحلة التطبيق المنهجي خطوة بخطوة"
        header="كيف يعمل مختبر النمو؟"
        footer="نظام واضح من 4 مراحل ينقلك من التعلم العشوائي إلى تنفيذ احترافي موثق بأدوات وتقييم حقيقي"
        sections={processSections}
        showProgress
        bgTransition="fade"
        vhPerSection={72}
        colors={{
          accent: '#10B981',
          stageBg: '#0F172A',
          pageBg: '#0F172A',
          overlay:
            'linear-gradient(180deg, rgba(15,23,42,0.86) 0%, rgba(15,23,42,0.72) 48%, rgba(6,78,59,0.74) 100%)',
        }}
      />

      {/* J. COMPARISON MATRIX */}
      <section className="bg-[#F8FAFC] pb-20 lg:pb-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <BlurFadeIn>
            <div className="max-w-2xl">
              <p className="text-xs font-semibold text-[#059669]">مقارنة صريحة قبل القرار</p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
                كورسات فيديو تقليدية أم مختبر القيشاوي؟
              </h2>
            </div>
          </BlurFadeIn>

          <BlurFadeIn delay={0.1}>
            <div className="mt-8 overflow-x-auto rounded-[24px] border border-slate-200 bg-white">
              <table className="w-full min-w-[640px] border-collapse text-right">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-semibold">
                    <th className="w-1/5 px-6 py-4 text-[#475569]">معيار المقارنة</th>
                    <th className="w-2/5 px-6 py-4 text-[#475569]">
                      كورسات فيديو تقليدية
                    </th>
                    <th className="w-2/5 bg-emerald-50/80 px-6 py-4 text-[#059669]">
                      مختبر القيشاوي (Special Course)
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {COMPARISON_ROWS.map((row) => (
                    <tr key={row.criterion}>
                      <th
                        scope="row"
                        className="px-6 py-4 font-semibold text-[#0F172A] align-top"
                      >
                        {row.criterion}
                      </th>
                      <td className="px-6 py-4 text-[#475569] align-top">
                        <div className="flex items-start gap-2">
                          <XIcon
                            className="mt-0.5 h-4 w-4 shrink-0 text-slate-400"
                            aria-hidden="true"
                          />
                          <span>{row.traditional}</span>
                        </div>
                      </td>
                      <td className="bg-emerald-50/50 px-6 py-4 font-medium text-[#0F172A] align-top">
                        <div className="flex items-start gap-2">
                          <Check
                            className="mt-0.5 h-4 w-4 shrink-0 text-[#059669]"
                            aria-hidden="true"
                          />
                          <span>{row.qeshawy}</span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </BlurFadeIn>
        </div>
      </section>
    </>
  );
}
