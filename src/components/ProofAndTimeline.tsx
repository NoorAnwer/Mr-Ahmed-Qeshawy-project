import React, { useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import {
  ChevronRight,
  ChevronLeft,
  Star,
  MapPin,
  Mic,
  GraduationCap,
  Play,
  ExternalLink,
} from 'lucide-react';
import {
  CAREER_TIMELINE,
  CAROUSEL_TESTIMONIALS,
  CREDENTIALS,
  SPEAKING_HIGHLIGHTS,
  STACKING_VOICES,
  VERIFIED_CASE_STUDIES,
  YOUTUBE_LESSONS,
} from '../lib/data';
import { BlurFadeIn, SafeImage } from './MotionPrimitives';
import { trackEvent } from '../lib/tracking';

export function ProofAndTimeline() {
  const [carouselIdx, setCarouselIdx] = useState(0);
  const timelineRef = useRef<HTMLDivElement | null>(null);
  const prefersReduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ['start 75%', 'end 65%'],
  });
  const lineScaleY = useTransform(scrollYProgress, [0, 1], [0, 1]);

  const totalSlides = CAROUSEL_TESTIMONIALS.length;
  const handlePrev = () => {
    setCarouselIdx((prev) => (prev - 1 + totalSlides) % totalSlides);
  };
  const handleNext = () => {
    setCarouselIdx((prev) => (prev + 1) % totalSlides);
  };

  // Show 3 cards on desktop starting at carouselIdx
  const visibleTestimonials = [0, 1, 2].map(
    (offset) => CAROUSEL_TESTIMONIALS[(carouselIdx + offset) % totalSlides]
  );

  return (
    <>
      {/* K. RESULTS & VERIFIED CASE STUDIES (Sticky-Right / Scrolling-Left) */}
      <section
        id="results"
        className="border-t border-slate-200/80 bg-white py-20 lg:py-24"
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

                <div className="mt-6 grid grid-cols-2 gap-3 rounded-2xl border border-slate-200 bg-[#F8FAFC] p-4">
                  <div>
                    <p dir="ltr" className="font-mono-num text-xl font-bold text-[#0F172A]">
                      -35%
                    </p>
                    <p className="mt-0.5 text-xs text-[#475569]">خفض تكلفة CAC</p>
                  </div>
                  <div>
                    <p dir="ltr" className="font-mono-num text-xl font-bold text-[#059669]">
                      30%
                    </p>
                    <p className="mt-0.5 text-xs text-[#475569]">متوسط خفض التكاليف</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Scrolling Left Verified Case Study Cards */}
            <div className="space-y-6 lg:col-span-8">
              {VERIFIED_CASE_STUDIES.map((cs, idx) => (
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
                          dir="ltr"
                          className="font-mono-num block text-lg font-bold text-[#059669]"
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
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* L. INTERACTIVE TESTIMONIAL CAROUSEL + STICKY-STACKING VOICES */}
      <section
        id="testimonials"
        className="border-t border-slate-200/80 bg-[#F8FAFC] py-20 lg:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold text-[#0284C7]">
                تقييم 4.9 / 5 عبر 500+ متدرب ورائد أعمال
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
                ماذا يقول المتدربون والمؤسسون؟
              </h2>
            </div>

            {/* Carousel Controls */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="الشهادة السابقة"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-300 bg-white text-[#0F172A] transition-colors hover:border-slate-400 hover:bg-slate-50 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10B981]"
              >
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="الشهادة التالية"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-300 bg-white text-[#0F172A] transition-colors hover:border-slate-400 hover:bg-slate-50 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10B981]"
              >
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* 3-Card Horizontal Carousel */}
          <div
            className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3"
            aria-live="polite"
          >
            {visibleTestimonials.map((item) => (
              <article
                key={item.id}
                className="flex h-full flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6"
              >
                <div>
                  <div
                    className="flex items-center gap-1 text-[#10B981]"
                    aria-label={`تقييم ${item.rating} من 5 نجوم`}
                  >
                    {Array.from({ length: item.rating }).map((_, i) => (
                      <Star
                        key={i}
                        className="h-4 w-4 fill-[#10B981] text-[#10B981]"
                        aria-hidden="true"
                      />
                    ))}
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-[#0F172A]">
                    «{item.quote}»
                  </p>
                </div>
                <div className="mt-6 border-t border-slate-100 pt-4">
                  <p className="text-sm font-bold text-[#0F172A]">{item.name}</p>
                  <p className="mt-0.5 text-xs text-[#475569]">{item.role}</p>
                </div>
              </article>
            ))}
          </div>

          {/* Sticky-Stacking Executive Voices */}
          <div className="mt-16">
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
        className="border-t border-slate-200/80 bg-white py-20 lg:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <BlurFadeIn>
            <div className="max-w-3xl">
              <p className="text-xs font-semibold text-[#0284C7]">
                عن م. أحمد عمر القيشاوي · القيادة. والأثر
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl lg:text-4xl">
                خلفية هندسية، اعتمادات دولية، و{' '}
                <span dir="ltr" className="font-mono-num">
                  10+
                </span>{' '}
                سنوات من الخبرة التنفيذية
              </h2>
              <p className="mt-3 text-base leading-relaxed text-[#475569]">
                مؤسس والرئيس التنفيذي لأكاديمية Special Course، مهندس مدني (جامعة الأزهر)،
                استشاري معتمد لمكاتب إدارة المشاريع (PMO) وتسويق النمو، ومتحدث دولي على
                منصة TEDx.
              </p>
            </div>
          </BlurFadeIn>

          {/* Academic & Certifications Grid */}
          <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {CREDENTIALS.map((cred, idx) => (
              <BlurFadeIn key={cred.institution} delay={idx * 0.05}>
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
            {SPEAKING_HIGHLIGHTS.map((item) => (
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

          {/* 2010–2026 Career Timeline with Scroll-Linked Progress Line */}
          <div ref={timelineRef} className="relative mt-16 pt-4">
            <div className="mb-10 text-center">
              <p className="text-xs font-semibold text-[#059669]">
                مسار التطور المهني والاستشاري
              </p>
              <h3 className="mt-1 text-xl font-bold text-[#0F172A] sm:text-2xl">
                من الهندسة المدنية (<span dir="ltr" className="font-mono-num">2010</span>)
                إلى مختبر النمو الحديث (<span dir="ltr" className="font-mono-num">2026</span>)
              </h3>
            </div>

            <div className="relative mx-auto max-w-4xl">
              {/* Central vertical track */}
              <div
                aria-hidden="true"
                className="absolute top-0 bottom-0 right-4 w-0.5 bg-[#E2E8F0] md:right-1/2 md:translate-x-1/2"
              />
              {/* Scroll-linked emerald fill */}
              <motion.div
                aria-hidden="true"
                style={{
                  scaleY: prefersReduced ? 1 : lineScaleY,
                  transformOrigin: 'top',
                }}
                className="absolute top-0 bottom-0 right-4 w-0.5 bg-[#10B981] md:right-1/2 md:translate-x-1/2"
              />

              <div className="space-y-8">
                {CAREER_TIMELINE.map((milestone, idx) => {
                  const isEven = idx % 2 === 0;
                  return (
                    <BlurFadeIn key={milestone.period} delay={idx * 0.08}>
                      <div className="relative grid grid-cols-1 items-center md:grid-cols-2">
                        {/* Timeline Node */}
                        <span
                          aria-hidden="true"
                          className="absolute right-4 top-6 h-3.5 w-3.5 translate-x-1/2 rounded-full border-2 border-white bg-[#10B981] shadow-xs md:right-1/2"
                        />

                        <div
                          className={`pr-10 md:pr-0 ${
                            isEven
                              ? 'md:col-start-1 md:pl-10'
                              : 'md:col-start-2 md:pr-10'
                          }`}
                        >
                          <div className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-5">
                            <span
                              dir="ltr"
                              className="font-mono-num inline-block text-xs font-semibold text-[#059669]"
                            >
                              {milestone.period}
                            </span>
                            <h4 className="mt-1.5 text-base font-bold text-[#0F172A]">
                              {milestone.title}
                            </h4>
                            <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                              {milestone.description}
                            </p>
                          </div>
                        </div>
                      </div>
                    </BlurFadeIn>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* N. ACTIVE YOUTUBE CONTENT HUB (Qeshawy Smart Marketing) */}
      <section className="border-t border-slate-200/80 bg-[#F8FAFC] py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <BlurFadeIn>
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div>
                <p className="text-xs font-semibold text-[#0284C7]">
                  مكتبة الشروحات العملية · Qeshawy Smart Marketing
                </p>
                <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
                  أحدث دروس يوتيوب في التسويق الذكي والميديا باينج
                </h2>
              </div>
              <a
                href="https://youtube.com/@qeshawy"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent('ViewContent', { source: 'youtube_hub_cta' })}
                className="inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-[#0F172A] transition-colors hover:border-slate-400 hover:bg-slate-50"
              >
                <span>
                  شاهد <span dir="ltr" className="font-mono-num">108+</span> فيديو على يوتيوب (
                  <span dir="ltr" className="font-mono-num">
                    @qeshawy
                  </span>
                  )
                </span>
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </BlurFadeIn>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {YOUTUBE_LESSONS.map((video, idx) => (
              <BlurFadeIn key={video.id} delay={idx * 0.08}>
                <a
                  href={video.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    trackEvent('PlayVideo', { video_id: video.id, title: video.title })
                  }
                  className="group flex h-full flex-col overflow-hidden rounded-[22px] border border-slate-200 bg-white transition-colors hover:border-slate-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10B981]"
                >
                  <div className="relative aspect-video w-full overflow-hidden bg-slate-100">
                    <SafeImage
                      src={video.image}
                      alt={video.title}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent"
                    />
                    <span
                      aria-hidden="true"
                      className="absolute inset-0 flex items-center justify-center"
                    >
                      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white/95 text-[#0F172A] shadow-md transition-transform group-hover:scale-105">
                        <Play className="h-5 w-5 fill-[#0F172A] text-[#0F172A] -mr-0.5" />
                      </span>
                    </span>
                    <span
                      dir="ltr"
                      className="font-mono-num absolute bottom-3 left-3 rounded-md bg-slate-950/80 px-2 py-0.5 text-xs font-medium text-white"
                    >
                      {video.duration}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <p className="text-xs font-medium text-[#0284C7]">{video.category}</p>
                      <h3 className="mt-2 text-base font-bold leading-snug text-[#0F172A] group-hover:text-[#059669] transition-colors">
                        {video.title}
                      </h3>
                      <p className="mt-2 text-xs leading-relaxed text-[#475569]">
                        {video.summary}
                      </p>
                    </div>
                    <p className="mt-4 text-xs font-semibold text-[#0F172A]">
                      مشاهدة الدرس على يوتيوب ←
                    </p>
                  </div>
                </a>
              </BlurFadeIn>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
