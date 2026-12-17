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
  PLATFORM_CHARTS,
  PROCESS_STEPS,
} from '../lib/data';
import { BlurFadeIn } from './MotionPrimitives';

export function AnalyticsAndProcess() {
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

      {/* I. CONTAINED DARK #0F172A PROCESS BAND */}
      <section className="bg-[#F8FAFC] py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="dark-grid-surface relative overflow-hidden rounded-[32px] border border-slate-800 px-6 py-14 sm:px-10 lg:px-14 lg:py-20">
            <BlurFadeIn>
              <div className="mx-auto max-w-2xl text-center">
                <p className="text-xs font-semibold text-[#10B981]">
                  رحلة التطبيق المنهجي خطوة بخطوة
                </p>
                <h2 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl lg:text-4xl">
                  كيف يعمل مختبر النمو؟
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
                  نظام واضح من 4 مراحل ينقلك من التعلم العشوائي إلى تنفيذ احترافي موثق
                  بأدوات وتقييم حقيقي.
                </p>
              </div>
            </BlurFadeIn>

            {/* Curved Emerald Connector Line (Desktop) */}
            <div className="relative mt-12">
              <svg
                aria-hidden="true"
                viewBox="0 0 1100 120"
                fill="none"
                className="pointer-events-none absolute top-1/2 left-0 hidden w-full -translate-y-1/2 lg:block"
              >
                <path
                  d="M 1020 55 Q 840 10, 680 62 T 340 52 T 80 65"
                  stroke="#10B981"
                  strokeOpacity="0.45"
                  strokeWidth="2.5"
                  strokeDasharray="6 6"
                  fill="none"
                />
              </svg>

              <div className="relative z-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {PROCESS_STEPS.map((step, idx) => (
                  <BlurFadeIn key={step.number} delay={idx * 0.08}>
                    <div
                      style={{ transform: `rotate(${step.tilt})` }}
                      className="flex h-full flex-col justify-between rounded-2xl border border-slate-700/90 bg-slate-900/90 p-6 transition-transform duration-200 hover:rotate-0 hover:border-[#10B981]/60"
                    >
                      <div>
                        <span
                          dir="ltr"
                          className="font-mono-num inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#10B981]/15 text-sm font-semibold text-[#10B981]"
                        >
                          {step.number}
                        </span>
                        <h3 className="mt-4 text-lg font-bold text-white">
                          {step.title}
                        </h3>
                        <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
                          {step.description}
                        </p>
                      </div>
                    </div>
                  </BlurFadeIn>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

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
