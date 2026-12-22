import React from 'react';
import {
  MapPin,
  Mic,
  GraduationCap,
  ShieldCheck,
  ArrowLeft,
} from 'lucide-react';
import { STACKING_VOICES } from '../lib/data';
import { useSiteContent } from '../context/SiteContentContext';
import type { CheckoutPlan } from '../lib/pricing';
import { BlurFadeIn } from './MotionPrimitives';
import { AhmedBiographyTimeline } from './AhmedBiographyTimeline';
import { MediaVideosReelsSection } from './MediaVideosReelsSection';

export function ProofAndTimeline({
  onOpenCheckout,
  onOpenVerifyCertificate,
}: {
  onOpenCheckout?: (planId: CheckoutPlan['id']) => void;
  onOpenVerifyCertificate?: () => void;
}) {
  const { content } = useSiteContent();

  return (
    <>
      {/* K. RESULTS & VERIFIED CASE STUDIES (Sticky-Right / Scrolling-Left) */}
      <section
        id="results"
        className="scroll-mt-24 border-t border-slate-200/80 bg-white py-20 lg:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Sticky Right Header */}
            <div className="lg:col-span-4">
              <div className="lg:sticky lg:top-24">
                <p className="text-xs font-semibold text-[#059669]">
                  نتائج موثقة من أسواق مصر والخليج
                </p>
                <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
                  أثر ملموس في القاهرة والرياض ودبي
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#475569]">
                  حالات حقيقية من رواد أعمال ورؤساء تنفيذيين ومستشارين طبّقوا منهجية
                  مختبر القيشاوي في التسويق الرقمي وحوكمة الـ PMO والتوجيه الفردي.
                </p>

                <div className="mt-6 grid grid-cols-2 gap-4 rounded-2xl border border-slate-200 bg-[#F8FAFC] p-4">
                  <div className="text-right">
                    <p
                      dir="ltr"
                      className="font-mono-num inline-block text-xl font-bold leading-none text-[#0F172A]"
                    >
                      -35%
                    </p>
                    <p className="mt-1.5 text-xs text-[#475569]">خفض تكلفة CAC</p>
                  </div>
                  <div className="border-r border-slate-200 pr-4 text-right">
                    <p
                      dir="ltr"
                      className="font-mono-num inline-block text-xl font-bold leading-none text-[#059669]"
                    >
                      30%
                    </p>
                    <p className="mt-1.5 text-xs text-[#475569]">متوسط خفض التكاليف</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Scrolling Left Verified Case Study Cards */}
            <div className="space-y-6 lg:col-span-8">
              {content.proof.caseStudies.map((cs, idx) => {
                const isArabicMetric = /[\u0600-\u06FF]/.test(cs.metric);
                return (
                <BlurFadeIn key={cs.id} delay={idx * 0.08}>
                  <article className="rounded-[24px] border border-slate-200 bg-[#F8FAFC] p-6 sm:p-8">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
                      <div>
                        <h3 className="text-lg font-bold text-[#0F172A]">{cs.name}</h3>
                        <p className="mt-0.5 flex items-center gap-1.5 text-xs text-[#475569]">
                          <span>{cs.role}</span>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1 font-medium text-[#0284C7]">
                            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                            {cs.city}
                          </span>
                        </p>
                      </div>
                      <div className="text-left">
                        <span
                          dir={isArabicMetric ? 'rtl' : 'ltr'}
                          className={
                            isArabicMetric
                              ? 'block text-lg font-bold tracking-normal text-[#059669]'
                              : 'font-mono-num block text-lg font-bold text-[#059669]'
                          }
                        >
                          {cs.metric}
                        </span>
                        <span className="text-xs text-[#475569]">{cs.timeframe}</span>
                      </div>
                    </div>

                    <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <p className="text-xs font-semibold text-[#475569]">التحدي قبل العمل</p>
                        <p className="mt-1.5 text-sm leading-relaxed text-[#475569]">
                          {cs.before}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-[#059669]">النتيجة بعد التطبيق</p>
                        <p className="mt-1.5 text-sm leading-relaxed text-[#0F172A]">
                          {cs.outcome}
                        </p>
                      </div>
                    </div>
                  </article>
                </BlurFadeIn>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* L. STICKY-STACKING EXECUTIVE VOICES */}
      <section
        id="testimonials"
        className="scroll-mt-24 border-t border-slate-200/80 bg-[#F8FAFC] py-20 lg:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Sticky-Stacking Executive Voices */}
          <div>
            <p className="text-xs font-semibold text-[#475569]">
              شهادات تنفيذية مختارة
            </p>
            <div className="relative mt-4 space-y-4">
              {STACKING_VOICES.map((voice, idx) => (
                <div
                  key={voice.id}
                  style={{ top: `${96 + idx * 18}px` }}
                  className="md:sticky rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
                >
                  <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                    <div>
                      <span className="text-sm font-bold text-[#0F172A]">
                        {voice.author}
                      </span>
                      <span className="mx-2 text-slate-300" aria-hidden="true">
                        ·
                      </span>
                      <span className="text-xs text-[#475569]">{voice.context}</span>
                    </div>
                    <span className="text-xs font-semibold text-[#059669]">
                      {voice.highlight}
                    </span>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-[#475569]">
                    «{voice.quote}»
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* M. CREDENTIALS, SPEAKING & 2010–2026 CAREER TIMELINE */}
      <section
        id="about"
        className="scroll-mt-24 border-t border-slate-200/80 bg-white py-20 lg:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <BlurFadeIn>
            <div className="max-w-3xl">
              <p className="text-xs font-semibold text-[#0284C7]">
                عن م. أحمد عمر القيشاوي · القيادة. والأثر
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl lg:text-4xl">
                {content.general.aboutHeadline}
              </h2>
              <p className="mt-3 text-base leading-relaxed text-[#475569]">
                {content.general.aboutBio}
              </p>
            </div>
          </BlurFadeIn>

          {/* Academic & Certifications Grid */}
          <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {content.general.credentials.map((cred, idx) => (
              <BlurFadeIn key={cred.institution + idx} delay={idx * 0.05}>
                <div className="flex h-full flex-col justify-between rounded-2xl border border-slate-200 bg-[#F8FAFC] p-5">
                  <div>
                    <div className="flex items-center justify-between">
                      <GraduationCap
                        className="h-4 w-4 text-[#0284C7]"
                        aria-hidden="true"
                      />
                      <span
                        dir="ltr"
                        className="font-mono-num text-xs font-semibold text-[#475569]"
                      >
                        {cred.code}
                      </span>
                    </div>
                    <h3 className="mt-3 text-base font-bold text-[#0F172A]">
                      {cred.institution}
                    </h3>
                    <p className="mt-1 text-xs font-semibold text-[#059669]">
                      {cred.title}
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-[#475569]">
                      {cred.detail}
                    </p>
                  </div>
                </div>
              </BlurFadeIn>
            ))}
          </div>

          {/* Speaking Highlights */}
          <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-3">
            {content.general.speaking.map((item) => (
              <div
                key={item.stage}
                className="rounded-2xl border border-slate-200 bg-white p-5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F172A]">
                    <Mic className="h-3.5 w-3.5 text-[#059669]" aria-hidden="true" />
                    {item.stage}
                  </span>
                  <span className="text-xs font-medium text-[#0284C7]">
                    {item.metric}
                  </span>
                </div>
                <p className="mt-2.5 text-sm leading-relaxed text-[#475569]">
                  {item.topic}
                </p>
              </div>
            ))}
          </div>

          {/* Student Completion Certificate Verification Portal CTA */}
          {onOpenVerifyCertificate && (
            <div className="qeshawy-glass-panel mt-10 flex flex-col items-start justify-between gap-5 rounded-[26px] p-6 sm:flex-row sm:items-center sm:p-7">
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#029CE2]/15 text-[#029CE2] ring-1 ring-[#029CE2]/30">
                  <ShieldCheck className="h-6 w-6" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-xs font-bold text-[#029CE2]">
                    سجل الاعتماد الإلكتروني · Verified Graduate Credentials
                  </p>
                  <h3 className="mt-1 text-lg font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                    التحقق من شهادة إتمام متدرب
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#475569] dark:text-slate-300">
                    أدخل الرقم التسلسلي للشهادة (مثل{' '}
                    <span dir="ltr" className="font-mono-num font-semibold">
                      QSH-2026-GMM-9412
                    </span>
                    ) للتحقق الفوري من اعتمادها وتقييم Rubric الرسمي.
                  </p>
                </div>
              </div>
              <button
                type="button"
                data-testid="open-cert-verify-modal-btn"
                onClick={onOpenVerifyCertificate}
                className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full bg-[#029CE2] px-6 py-3 text-sm font-bold text-white shadow-lg shadow-[#029CE2]/25 transition-all hover:bg-[#0284C7] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#029CE2]"
              >
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                <span>تحقق من شهادة الآن</span>
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      </section>

      {/* M2. ENHANCED BIOGRAPHY TIMELINE WITH SCROLL FADE-IN & GLOWING NODES */}
      <AhmedBiographyTimeline />

      {/* N. SEPARATED FREE / PAID VIP VIDEOS & REELS HUB */}
      <MediaVideosReelsSection onOpenCheckout={onOpenCheckout} />
    </>
  );
}
