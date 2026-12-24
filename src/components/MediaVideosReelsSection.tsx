import React, { useMemo, useState } from 'react';
import {
  CreditCard,
  ExternalLink,
  Film,
  Lock,
  Play,
  Sparkles,
  UploadCloud,
  Video,
  X,
} from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';
import { MEDIA_ASSETS } from '../lib/data';
import {
  REEL_PLATFORM_META,
  buildSafePaymentGatewayUrl,
  extractSafeVideoEmbedUrl,
  isDirectPlayableVideoUrl,
  normalizeLegacyMediaThumb,
  partitionVideosByTier,
  type ReelItem,
} from '../lib/mediaLibrary';
import {
  resolveVideoThumbnail,
} from '../lib/videoThumbnail';
import {
  sanitizeUrl,
  type VideoLessonItem,
} from '../lib/siteContent';
import type { CheckoutPlan } from '../lib/pricing';
import { trackEvent } from '../lib/tracking';
import { BlurFadeIn, SafeImage } from './MotionPrimitives';

type MediaHubTab = 'free' | 'paid' | 'reels';

interface MediaVideosReelsSectionProps {
  onOpenCheckout?: (planId: CheckoutPlan['id']) => void;
}

export function MediaVideosReelsSection({
  onOpenCheckout,
}: MediaVideosReelsSectionProps) {
  const { content } = useSiteContent();
  const [activeTab, setActiveTab] = useState<MediaHubTab>('free');
  const [playingVideo, setPlayingVideo] = useState<{
    title: string;
    url: string;
    isDirect: boolean;
    embedUrl: string | null;
    summary?: string;
  } | null>(null);

  const { free: freeVideos, paid: paidVideos } = useMemo(
    () => partitionVideosByTier(content.videos.lessons),
    [content.videos.lessons]
  );

  const reels = content.videos.reels ?? [];

  const handleOpenVideo = (video: VideoLessonItem) => {
    trackEvent('PlayVideo', {
      video_id: video.id,
      title: video.title,
      tier: video.accessTier ?? 'free',
    });
    const safeUrl = sanitizeUrl(video.url, 'https://youtube.com/@qeshawy');
    const isDirect = isDirectPlayableVideoUrl(safeUrl);
    const embedUrl = isDirect ? null : extractSafeVideoEmbedUrl(safeUrl);
    if (isDirect || embedUrl) {
      setPlayingVideo({
        title: video.title,
        url: safeUrl,
        isDirect,
        embedUrl,
        summary: video.summary,
      });
    }
  };

  const handleOpenReelEmbed = (reel: ReelItem) => {
    const safeUrl = sanitizeUrl(reel.url, 'https://youtube.com/@qeshawy');
    const embedUrl = extractSafeVideoEmbedUrl(safeUrl);
    if (embedUrl) {
      setPlayingVideo({
        title: reel.title,
        url: safeUrl,
        isDirect: false,
        embedUrl,
        summary: reel.caption,
      });
    }
  };

  const handleUnlockPaidVideo = (video: VideoLessonItem) => {
    const linkedCourse = content.courses.paidCourses.find(
      (c) => c.id === video.linkedCourseId
    );
    trackEvent('InitiateCheckout', {
      source: 'paid_video_card',
      video_id: video.id,
      linked_course: linkedCourse?.id ?? 'none',
    });
    if (onOpenCheckout) {
      onOpenCheckout(linkedCourse?.linkedCheckoutPlanId ?? 'advanced-cohort');
    } else {
      const target = document.getElementById('paid-courses');
      target?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const renderVideoMediaStage = (
    video: VideoLessonItem,
    safeUrl: string,
    isPaid: boolean
  ) => {
    const normalizedCustomImage = video.image?.trim()
      ? sanitizeUrl(
          normalizeLegacyMediaThumb(video.image, MEDIA_ASSETS.ytAttribution),
          MEDIA_ASSETS.ytAttribution
        )
      : '';
    const resolved = resolveVideoThumbnail({
      videoUrl: safeUrl,
      thumbnailUrl: normalizedCustomImage,
      thumbnailMode: video.thumbnailMode,
      thumbnailPosition: video.thumbnailPosition,
    });

    if (resolved.mode === 'none') {
      return (
        <div
          data-thumbnail-mode="none"
          className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#0F172A] via-[#132238] to-[#0B172A] px-4 text-center text-white"
        >
          <span className="flex h-12 w-12 items-center justify-center rounded-full border border-emerald-400/35 bg-emerald-500/15 text-[#34D399]">
            {isPaid ? <Lock className="h-5 w-5" /> : <Play className="h-5 w-5 fill-current" />}
          </span>
          <span className="mt-2.5 text-[11px] font-semibold text-slate-300">
            {isPaid ? 'محتوى فيديو مباشر' : 'تشغيل مباشر بدون غلاف'}
          </span>
        </div>
      );
    }

    if (resolved.mode === 'first-frame' && resolved.firstFrameVideoUrl) {
      return (
        <video
          data-thumbnail-mode="first-frame"
          src={resolved.firstFrameVideoUrl}
          preload="metadata"
          muted
          playsInline
          aria-label={video.title}
          style={{ objectPosition: resolved.objectPosition }}
          className={`h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03] ${
            isPaid ? 'opacity-80' : ''
          }`}
        />
      );
    }

    const imgSrc = resolved.imageUrl || MEDIA_ASSETS.ytAttribution;
    return (
      <SafeImage
        src={imgSrc}
        alt={video.title}
        style={{ objectPosition: resolved.objectPosition }}
        className={`h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03] ${
          isPaid ? 'opacity-80' : ''
        }`}
      />
    );
  };

  return (
    <section
      id="media-hub"
      data-testid="media-hub-section"
      className="border-t border-slate-200/80 bg-[#F8FAFC] py-20 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <BlurFadeIn>
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <p className="text-xs font-semibold text-[#0284C7]">
                مكتبة الفيديو والريلز · Free, Paid VIP &amp; Reels Hub
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
                شروحات مجانية، دروس مدفوعة VIP، وأحدث الريلز التطبيقية
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {/* Separated Media Tabs */}
              <div
                role="tablist"
                aria-label="تصنيف مكتبة الفيديوهات والريلز"
                className="inline-flex flex-wrap items-center gap-1 rounded-2xl border border-slate-200 bg-white p-1.5"
              >
                <button
                  type="button"
                  role="tab"
                  data-testid="media-tab-free"
                  aria-selected={activeTab === 'free'}
                  onClick={() => setActiveTab('free')}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-colors cursor-pointer ${
                    activeTab === 'free'
                      ? 'bg-[#0F172A] text-white'
                      : 'text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  <Video className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>فيديوهات مجانية</span>
                  <span dir="ltr" className="font-mono-num text-[10px] opacity-80">
                    ({freeVideos.length})
                  </span>
                </button>

                <button
                  type="button"
                  role="tab"
                  data-testid="media-tab-paid"
                  aria-selected={activeTab === 'paid'}
                  onClick={() => setActiveTab('paid')}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-colors cursor-pointer ${
                    activeTab === 'paid'
                      ? 'bg-[#10B981] text-[#0F172A]'
                      : 'text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>فيديوهات مدفوعة (VIP)</span>
                  <span dir="ltr" className="font-mono-num text-[10px] opacity-80">
                    ({paidVideos.length})
                  </span>
                </button>

                <button
                  type="button"
                  role="tab"
                  data-testid="media-tab-reels"
                  aria-selected={activeTab === 'reels'}
                  onClick={() => setActiveTab('reels')}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-colors cursor-pointer ${
                    activeTab === 'reels'
                      ? 'bg-[#0F172A] text-white'
                      : 'text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  <Film className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>ريلز جديدة</span>
                  <span dir="ltr" className="font-mono-num text-[10px] opacity-80">
                    ({reels.length})
                  </span>
                </button>
              </div>

              <a
                href={sanitizeUrl(
                  content.videos.youtubeChannelUrl,
                  'https://youtube.com/@qeshawy'
                )}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent('ViewContent', { source: 'youtube_hub_cta' })}
                className="inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-[#0F172A] transition-colors hover:border-slate-400 hover:bg-slate-50"
              >
                <span>
                  قناة يوتيوب (
                  <span dir="ltr" className="font-mono-num">
                    {content.videos.youtubeVideoCountLabel}
                  </span>
                  )
                </span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </BlurFadeIn>

        {/* TAB 1: FREE VIDEOS */}
        {activeTab === 'free' && (
          <div
            data-testid="media-panel-free"
            className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3"
          >
            {freeVideos.map((video, idx) => {
              const safeUrl = sanitizeUrl(video.url, 'https://youtube.com/@qeshawy');
              const isUploaded = isDirectPlayableVideoUrl(safeUrl);
              const embedUrl = isUploaded ? null : extractSafeVideoEmbedUrl(safeUrl);
              const canPlayInline = isUploaded || Boolean(embedUrl);

              return (
                <BlurFadeIn key={video.id} delay={idx * 0.06}>
                  <article className="group flex h-full flex-col overflow-hidden rounded-[22px] border border-slate-200 bg-white transition-all hover:border-slate-300 hover:shadow-md">
                    <div className="relative aspect-video w-full overflow-hidden bg-slate-900">
                      {renderVideoMediaStage(video, safeUrl, false)}
                      {video.thumbnailMode !== 'none' && (
                        <div
                          aria-hidden="true"
                          className="absolute inset-0 bg-gradient-to-t from-slate-950/65 via-transparent to-transparent"
                        />
                      )}
                      <span className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-emerald-500/95 px-2.5 py-0.5 text-[10px] font-bold text-[#0F172A]">
                        {isUploaded ? (
                          <>
                            <UploadCloud className="h-3 w-3" aria-hidden="true" />
                            <span>مرفوع مباشرة · مجاني</span>
                          </>
                        ) : (
                          <span>درس مجاني</span>
                        )}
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
                        <h3 className="mt-2 text-base font-bold leading-snug text-[#0F172A]">
                          {video.title}
                        </h3>
                        <p className="mt-2 text-xs leading-relaxed text-[#475569]">
                          {video.summary}
                        </p>
                      </div>

                      <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
                        {canPlayInline ? (
                          <button
                            type="button"
                            onClick={() => handleOpenVideo(video)}
                            className="inline-flex items-center gap-1.5 rounded-full bg-[#0F172A] px-4 py-2 text-xs font-bold text-white hover:bg-[#10B981] hover:text-[#0F172A] transition-colors cursor-pointer"
                          >
                            <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                            <span>تشغيل الفيديو الآن</span>
                          </button>
                        ) : (
                          <a
                            href={safeUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() =>
                              trackEvent('PlayVideo', { video_id: video.id, title: video.title })
                            }
                            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0F172A] hover:text-[#059669]"
                          >
                            <span>مشاهدة الدرس المجاني ←</span>
                          </a>
                        )}
                      </div>
                    </div>
                  </article>
                </BlurFadeIn>
              );
            })}
          </div>
        )}

        {/* TAB 2: PAID VIP VIDEOS */}
        {activeTab === 'paid' && (
          <div
            data-testid="media-panel-paid"
            className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
          >
            {paidVideos.length === 0 ? (
              <div className="col-span-full rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-[#475569]">
                لا توجد فيديوهات مدفوعة مضافة حالياً — يمكنك رفع أو إضافة دروس VIP من لوحة التحكم.
              </div>
            ) : (
              paidVideos.map((video, idx) => {
                const safeUrl = sanitizeUrl(video.url, 'https://youtube.com/@qeshawy');
                const linkedCourse = content.courses.paidCourses.find(
                  (c) => c.id === video.linkedCourseId
                );
                const directPayUrl =
                  video.paymentUrl && video.paymentUrl.startsWith('https://')
                    ? video.paymentUrl
                    : linkedCourse
                      ? buildSafePaymentGatewayUrl(linkedCourse)
                      : null;

                return (
                  <BlurFadeIn key={video.id} delay={idx * 0.06}>
                    <article className="group flex h-full flex-col overflow-hidden rounded-[22px] border border-emerald-200/80 bg-white shadow-sm">
                      <div className="relative aspect-video w-full overflow-hidden bg-slate-900">
                        {renderVideoMediaStage(video, safeUrl, true)}
                        {video.thumbnailMode !== 'none' && (
                          <>
                            <div
                              aria-hidden="true"
                              className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/35 to-slate-950/20"
                            />
                            <span
                              aria-hidden="true"
                              className="absolute inset-0 flex items-center justify-center"
                            >
                              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#10B981]/95 text-[#0F172A] shadow-lg">
                                <Lock className="h-5 w-5" />
                              </span>
                            </span>
                          </>
                        )}
                        <span className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-[#0F172A]/90 px-3 py-1 text-[10px] font-bold text-[#34D399] border border-emerald-400/35">
                          <Lock className="h-3 w-3" aria-hidden="true" />
                          <span>فيديو مدفوع · VIP</span>
                        </span>
                        <span
                          dir="ltr"
                          className="font-mono-num absolute bottom-3 left-3 rounded-md bg-slate-950/85 px-2 py-0.5 text-xs font-medium text-white"
                        >
                          {video.duration}
                        </span>
                      </div>

                      <div className="flex flex-1 flex-col justify-between p-5">
                        <div>
                          <p className="text-xs font-semibold text-[#059669]">
                            {video.category}
                          </p>
                          <h3 className="mt-2 text-base font-bold leading-snug text-[#0F172A]">
                            {video.title}
                          </h3>
                          <p className="mt-2 text-xs leading-relaxed text-[#475569]">
                            {video.summary}
                          </p>
                          {linkedCourse && (
                            <p className="mt-3 rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-[11px] font-semibold text-[#0F172A]">
                              ضمن كورس: <span className="text-[#059669]">{linkedCourse.title}</span>
                            </p>
                          )}
                        </div>

                        <div className="mt-5 border-t border-slate-100 pt-3.5">
                          {directPayUrl ? (
                            <a
                              href={directPayUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex w-full items-center justify-center gap-2 rounded-full bg-[#10B981] px-4 py-2.5 text-xs font-bold text-[#0F172A] hover:bg-[#059669] hover:text-white transition-colors"
                            >
                              <CreditCard className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>افتح الفيديو عبر بوابة الدفع</span>
                              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                            </a>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleUnlockPaidVideo(video)}
                              className="flex w-full items-center justify-center gap-2 rounded-full bg-[#0F172A] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#10B981] hover:text-[#0F172A] transition-colors cursor-pointer"
                            >
                              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>اشترك لفتح الدروس المدفوعة</span>
                            </button>
                          )}
                        </div>
                      </div>
                    </article>
                  </BlurFadeIn>
                );
              })
            )}
          </div>
        )}

        {/* TAB 3: REELS */}
        {activeTab === 'reels' && (
          <div
            data-testid="media-panel-reels"
            className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
          >
            {reels.length === 0 ? (
              <div className="col-span-full rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-[#475569]">
                لم يتم إضافة ريلز بعد — أضف رابط ريلز جديد من لوحة التحكم ليظهر هنا فوراً.
              </div>
            ) : (
              reels.map((reel, idx) => {
                const platformMeta = REEL_PLATFORM_META[reel.platform] ?? REEL_PLATFORM_META.other;
                const safeUrl = sanitizeUrl(reel.url, 'https://youtube.com/@qeshawy');
                const embedUrl = extractSafeVideoEmbedUrl(safeUrl);

                return (
                  <BlurFadeIn key={reel.id} delay={idx * 0.06}>
                    <article
                      data-testid={`reel-card-${reel.id}`}
                      className="group flex h-full flex-col overflow-hidden rounded-[22px] border border-slate-200 bg-white transition-all hover:-translate-y-1 hover:shadow-lg"
                    >
                      <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-900">
                        <SafeImage
                          src={sanitizeUrl(
                            normalizeLegacyMediaThumb(reel.thumbnail, MEDIA_ASSETS.ytCpmCpa),
                            MEDIA_ASSETS.ytCpmCpa
                          )}
                          alt={reel.title}
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                        />
                        <div
                          aria-hidden="true"
                          className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/15 to-transparent"
                        />
                        <span
                          className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold text-white shadow-sm"
                          style={{ backgroundColor: platformMeta.accent }}
                        >
                          <Film className="h-3 w-3" aria-hidden="true" />
                          <span>{platformMeta.label}</span>
                        </span>
                        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-[11px] font-semibold text-white">
                          <span dir="ltr" className="font-mono-num">
                            {reel.viewsLabel} views
                          </span>
                          <span
                            dir="ltr"
                            className="font-mono-num rounded bg-slate-950/80 px-2 py-0.5"
                          >
                            {reel.duration}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-1 flex-col justify-between p-5">
                        <div>
                          <h3 className="text-base font-bold leading-snug text-[#0F172A]">
                            {reel.title}
                          </h3>
                          <p className="mt-2 text-xs leading-relaxed text-[#475569]">
                            {reel.caption}
                          </p>
                        </div>

                        <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
                          {embedUrl && (
                            <button
                              type="button"
                              onClick={() => handleOpenReelEmbed(reel)}
                              className="inline-flex items-center gap-1.5 rounded-full bg-[#0F172A] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#10B981] hover:text-[#0F172A] transition-colors cursor-pointer"
                            >
                              <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                              <span>معاينة سريعة</span>
                            </button>
                          )}
                          <a
                            href={safeUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() =>
                              trackEvent('PlayVideo', {
                                reel_id: reel.id,
                                platform: reel.platform,
                              })
                            }
                            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#059669] hover:underline"
                          >
                            <span>شاهد على {platformMeta.arabicLabel}</span>
                            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                          </a>
                        </div>
                      </div>
                    </article>
                  </BlurFadeIn>
                );
              })
            )}
          </div>
        )}
      </div>

      {/* Inline Video Player Modal (for Uploaded Videos & YouTube Embeds) */}
      {playingVideo && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={playingVideo.title}
        >
          <div className="w-full max-w-3xl overflow-hidden rounded-3xl border border-slate-700 bg-[#0F172A] text-white shadow-2xl">
            <div className="flex items-center justify-between gap-3 border-b border-slate-800 px-5 py-4">
              <h3 className="text-sm font-bold sm:text-base">{playingVideo.title}</h3>
              <button
                type="button"
                onClick={() => setPlayingVideo(null)}
                aria-label="إغلاق مشغل الفيديو"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="aspect-video w-full bg-black">
              {playingVideo.isDirect ? (
                <video
                  src={playingVideo.url}
                  controls
                  autoPlay
                  playsInline
                  className="h-full w-full object-contain"
                />
              ) : playingVideo.embedUrl ? (
                <iframe
                  src={playingVideo.embedUrl}
                  title={playingVideo.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="h-full w-full border-0"
                />
              ) : null}
            </div>
            {playingVideo.summary && (
              <p className="px-5 py-3.5 text-xs leading-relaxed text-slate-300">
                {playingVideo.summary}
              </p>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
