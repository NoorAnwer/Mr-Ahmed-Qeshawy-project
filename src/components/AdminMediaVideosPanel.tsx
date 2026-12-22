import React, { useMemo, useState } from 'react';
import {
  ExternalLink,
  Film,
  Link2,
  Lock,
  Plus,
  Save,
  Trash2,
  Unlock,
  UploadCloud,
  Video,
} from 'lucide-react';
import { MEDIA_ASSETS } from '../lib/data';
import {
  REEL_PLATFORM_META,
  detectReelPlatform,
  isValidExternalHttpsUrl,
  normalizeLegacyMediaThumb,
  partitionVideosByTier,
  type PaidCourseItem,
  type ReelItem,
  type VideoAccessTier,
} from '../lib/mediaLibrary';
import {
  sanitizeUrl,
  type VideoLessonItem,
  type VideosSectionData,
} from '../lib/siteContent';

interface AdminMediaVideosPanelProps {
  videosDraft: VideosSectionData;
  paidCourses: PaidCourseItem[];
  onChange: (updater: (prev: VideosSectionData) => VideosSectionData) => void;
  onEditLesson: (idx: number) => void;
  onPublishVideos: () => void;
  saving: boolean;
  onToast: (msg: string) => void;
}

export function AdminMediaVideosPanel({
  videosDraft,
  paidCourses,
  onChange,
  onEditLesson,
  onPublishVideos,
  saving,
  onToast,
}: AdminMediaVideosPanelProps) {
  const [tierFilter, setTierFilter] = useState<'all' | 'free' | 'paid'>('all');
  const [uploadingVideo, setUploadingVideo] = useState(false);

  // Quick Upload Video State
  const [uploadTitle, setUploadTitle] = useState('');
  const [uploadCategory, setUploadCategory] = useState('Growth Media Buying');
  const [uploadDuration, setUploadDuration] = useState('12:00');
  const [uploadTier, setUploadTier] = useState<VideoAccessTier>('free');
  const [uploadLinkedCourseId, setUploadLinkedCourseId] = useState<string>(
    paidCourses[0]?.id ?? ''
  );

  // Quick Add Reel by Link State
  const [reelUrl, setReelUrl] = useState('');
  const [reelTitle, setReelTitle] = useState('');
  const [reelDuration, setReelDuration] = useState('0:45');
  const [reelViews, setReelViews] = useState('12.5K');
  const [reelCaption, setReelCaption] = useState('');

  const { free: freeVideos, paid: paidVideos } = useMemo(
    () => partitionVideosByTier(videosDraft.lessons),
    [videosDraft.lessons]
  );

  const visibleLessons = useMemo(() => {
    return videosDraft.lessons
      .map((lesson, originalIdx) => ({ lesson, originalIdx }))
      .filter(({ lesson }) => {
        const tier: VideoAccessTier = lesson.accessTier === 'paid' ? 'paid' : 'free';
        if (tierFilter === 'free') return tier === 'free';
        if (tierFilter === 'paid') return tier === 'paid';
        return true;
      });
  }, [videosDraft.lessons, tierFilter]);

  const detectedReelPlatform = useMemo(
    () => detectReelPlatform(reelUrl),
    [reelUrl]
  );

  const handleUploadVideoFile = async (file: File) => {
    setUploadingVideo(true);
    try {
      const res = await fetch('/api/media/upload', {
        method: 'POST',
        headers: {
          'Content-Type': file.type || 'video/mp4',
        },
        body: file,
      });
      const json = (await res.json()) as {
        ok?: boolean;
        url?: string;
        error?: string;
      };
      if (!res.ok || !json.url) {
        throw new Error(json.error || 'Failed to upload video file');
      }

      const fallbackTitle = file.name.replace(/\.[^.]+$/, '');
      const newVideo: VideoLessonItem = {
        id: `vid-upload-${Date.now()}`,
        title: uploadTitle.trim() || fallbackTitle || 'فيديو مرفوع جديد',
        category:
          uploadTier === 'paid'
            ? `VIP · ${uploadCategory.trim() || 'كورس مدفوع'}`
            : uploadCategory.trim() || 'درس مجاني',
        duration: uploadDuration.trim() || '10:00',
        summary:
          uploadTier === 'paid'
            ? 'فيديو تدريبي مدفوع مرفوع مباشرة من لوحة تحكم القيشاوي.'
            : 'فيديو تعليمي مجاني مرفوع مباشرة للتشغيل الفوري على الموقع.',
        image: MEDIA_ASSETS.ytAttribution,
        url: json.url,
        accessTier: uploadTier,
        sourceType: 'upload',
        linkedCourseId: uploadTier === 'paid' ? uploadLinkedCourseId || undefined : undefined,
      };

      onChange((prev) => ({
        ...prev,
        lessons: [newVideo, ...prev.lessons],
      }));
      setUploadTitle('');
      onToast(
        `Video uploaded (${uploadTier === 'paid' ? 'Paid VIP' : 'Free'})! Click "Publish Videos & Reels" to apply live.`
      );
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Video upload failed.');
    } finally {
      setUploadingVideo(false);
    }
  };

  const handleToggleTier = (originalIdx: number) => {
    onChange((prev) => ({
      ...prev,
      lessons: prev.lessons.map((item, i) => {
        if (i !== originalIdx) return item;
        const nextTier: VideoAccessTier = item.accessTier === 'paid' ? 'free' : 'paid';
        return {
          ...item,
          accessTier: nextTier,
          linkedCourseId:
            nextTier === 'paid'
              ? item.linkedCourseId || paidCourses[0]?.id
              : undefined,
        };
      }),
    }));
  };

  const handleAddReel = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedUrl = reelUrl.trim();
    if (!isValidExternalHttpsUrl(cleanedUrl)) {
      onToast('Please paste a valid https:// Reel link (Instagram, TikTok, YouTube Shorts, or Facebook).');
      return;
    }
    const platform = detectReelPlatform(cleanedUrl);
    const nextReel: ReelItem = {
      id: `reel-${Date.now()}`,
      title:
        reelTitle.trim() ||
        `ريل جديد على ${REEL_PLATFORM_META[platform].arabicLabel}`,
      url: cleanedUrl,
      platform,
      duration: reelDuration.trim() || '0:45',
      viewsLabel: reelViews.trim() || 'New',
      thumbnail: MEDIA_ASSETS.ytCpmCpa,
      caption:
        reelCaption.trim() ||
        'نصيحة عملية مركزة من مختبر القيشاوي لتسويق النمو.',
      addedAt: new Date().toISOString().slice(0, 10),
    };

    onChange((prev) => ({
      ...prev,
      reels: [nextReel, ...(prev.reels ?? [])],
    }));
    setReelUrl('');
    setReelTitle('');
    setReelCaption('');
    onToast(`Added ${REEL_PLATFORM_META[platform].label} reel! Click "Publish Videos & Reels" to show it live.`);
  };

  const reels = videosDraft.reels ?? [];

  return (
    <div
      data-testid="admin-media-videos-panel"
      className="flex flex-col gap-4"
    >
      {/* 1. UPLOAD VIDEO + FREE/PAID CLASSIFICATION */}
      <div className="cb-pane p-5 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 text-[15px] font-bold">
              <UploadCloud size={16} className="text-[var(--cb-primary)]" aria-hidden="true" />
              <span>Upload Videos &amp; Separate Free vs. Paid (VIP)</span>
            </h2>
            <p className="cb-muted text-xs">
              Upload MP4 / WebM / MOV files directly to your website media library and classify every lesson as Free or Paid VIP.
            </p>
          </div>
          <button
            type="button"
            disabled={saving}
            data-testid="admin-publish-videos-reels-btn"
            onClick={onPublishVideos}
            className="cb-btn cb-btn-sm cb-btn-emerald"
          >
            <Save size={14} aria-hidden="true" />
            <span>{saving ? 'Publishing…' : 'Publish Videos & Reels'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 rounded-2xl bg-[var(--cb-surface-2)] p-4 shadow-[inset_0_0_0_1px_var(--cb-line)] md:grid-cols-12">
          <label className="grid gap-1 md:col-span-4">
            <span className="cb-faint text-[11px] font-semibold">
              Video Title (Arabic / English)
            </span>
            <input
              dir="rtl"
              data-testid="admin-upload-video-title"
              className="cb-input h-9 text-xs"
              placeholder="مثال: شرح مضاعفة الميزانية بدون ارتفاع CPA"
              value={uploadTitle}
              onChange={(e) => setUploadTitle(e.target.value)}
            />
          </label>

          <label className="grid gap-1 md:col-span-3">
            <span className="cb-faint text-[11px] font-semibold">
              Access Tier (Free / Paid)
            </span>
            <select
              data-testid="admin-upload-video-tier"
              className="cb-input h-9 text-xs font-semibold"
              value={uploadTier}
              onChange={(e) => setUploadTier(e.target.value as VideoAccessTier)}
            >
              <option value="free">Free Video (Public)</option>
              <option value="paid">Paid Video (VIP Locked)</option>
            </select>
          </label>

          <label className="grid gap-1 md:col-span-2">
            <span className="cb-faint text-[11px] font-semibold">Duration</span>
            <input
              className="cb-input h-9 text-xs"
              value={uploadDuration}
              onChange={(e) => setUploadDuration(e.target.value)}
              placeholder="12:30"
            />
          </label>

          <div className="flex items-end md:col-span-3">
            <label
              data-testid="admin-upload-video-trigger"
              className={`cb-btn w-full justify-center cursor-pointer ${
                uploadingVideo ? 'opacity-60 pointer-events-none' : 'cb-btn-ink'
              }`}
            >
              <UploadCloud size={15} aria-hidden="true" />
              <span>{uploadingVideo ? 'Uploading…' : 'Upload MP4 / WebM'}</span>
              <input
                type="file"
                data-testid="admin-upload-video-input"
                accept="video/mp4,video/webm,video/quicktime"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void handleUploadVideoFile(file);
                  e.target.value = '';
                }}
              />
            </label>
          </div>

          {uploadTier === 'paid' && (
            <label className="grid gap-1 md:col-span-6">
              <span className="cb-faint text-[11px] font-semibold">
                Link Paid Video to Course / Payment Gateway
              </span>
              <select
                className="cb-input h-9 text-xs"
                value={uploadLinkedCourseId}
                onChange={(e) => setUploadLinkedCourseId(e.target.value)}
              >
                <option value="">General Paid Course Storefront</option>
                {paidCourses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title} (${c.priceUsd})
                  </option>
                ))}
              </select>
            </label>
          )}

          <label className="grid gap-1 md:col-span-6">
            <span className="cb-faint text-[11px] font-semibold">Category Tag</span>
            <input
              className="cb-input h-9 text-xs"
              value={uploadCategory}
              onChange={(e) => setUploadCategory(e.target.value)}
            />
          </label>
        </div>

        {/* Filter Bar: All / Free Videos / Paid Videos */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5" role="tablist">
            <button
              type="button"
              data-testid="admin-filter-videos-all"
              onClick={() => setTierFilter('all')}
              className={`cb-btn cb-btn-sm ${tierFilter === 'all' ? 'cb-btn-ink' : ''}`}
            >
              <Video size={13} aria-hidden="true" />
              <span>All Videos ({videosDraft.lessons.length})</span>
            </button>
            <button
              type="button"
              data-testid="admin-filter-videos-free"
              onClick={() => setTierFilter('free')}
              className={`cb-btn cb-btn-sm ${tierFilter === 'free' ? 'cb-btn-ink' : ''}`}
            >
              <Unlock size={13} aria-hidden="true" />
              <span>Free Videos ({freeVideos.length})</span>
            </button>
            <button
              type="button"
              data-testid="admin-filter-videos-paid"
              onClick={() => setTierFilter('paid')}
              className={`cb-btn cb-btn-sm ${tierFilter === 'paid' ? 'cb-btn-ink' : ''}`}
            >
              <Lock size={13} aria-hidden="true" />
              <span>Paid VIP Videos ({paidVideos.length})</span>
            </button>
          </div>
        </div>

        {/* Separated Video Cards Grid */}
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
          {visibleLessons.map(({ lesson, originalIdx }) => {
            const isPaid = lesson.accessTier === 'paid';
            return (
              <div
                key={lesson.id}
                data-testid={`admin-video-card-${lesson.id}`}
                className="flex flex-col justify-between overflow-hidden rounded-[18px] bg-[var(--cb-surface-2)] shadow-[inset_0_0_0_1px_var(--cb-line)]"
              >
                <div>
                  <div className="relative aspect-video bg-slate-200">
                    <img
                      src={sanitizeUrl(
                        normalizeLegacyMediaThumb(lesson.image, MEDIA_ASSETS.ytAttribution),
                        MEDIA_ASSETS.ytAttribution
                      )}
                      alt={lesson.title}
                      className="h-full w-full object-cover"
                    />
                    <span
                      className={`absolute top-2 right-2 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                        isPaid
                          ? 'bg-amber-400 text-slate-950'
                          : 'bg-emerald-500 text-slate-950'
                      }`}
                    >
                      {isPaid ? <Lock size={10} /> : <Unlock size={10} />}
                      <span>{isPaid ? 'PAID VIP' : 'FREE'}</span>
                    </span>
                    {lesson.sourceType === 'upload' && (
                      <span className="absolute top-2 left-2 rounded-full bg-slate-950/80 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                        Uploaded File
                      </span>
                    )}
                    <span className="absolute bottom-2 left-2 rounded-md bg-slate-950/80 px-2 py-0.5 text-[11px] font-bold text-white">
                      {lesson.duration}
                    </span>
                  </div>
                  <div className="p-3.5">
                    <span className="text-[11px] font-semibold text-[var(--cb-primary)]">
                      {lesson.category}
                    </span>
                    <h3 dir="rtl" className="mt-1 text-sm font-bold leading-snug">
                      {lesson.title}
                    </h3>
                    <p dir="rtl" className="cb-muted mt-1 line-clamp-2 text-xs">
                      {lesson.summary}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-1.5 border-t border-[var(--cb-line)] px-3.5 py-2.5">
                  <button
                    type="button"
                    data-testid={`admin-toggle-tier-${lesson.id}`}
                    onClick={() => handleToggleTier(originalIdx)}
                    className="cb-btn cb-btn-sm text-[11px]"
                  >
                    {isPaid ? (
                      <>
                        <Unlock size={12} /> Move to Free
                      </>
                    ) : (
                      <>
                        <Lock size={12} /> Move to Paid
                      </>
                    )}
                  </button>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onEditLesson(originalIdx)}
                      className="cb-btn cb-btn-sm"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      aria-label="Delete video"
                      onClick={() =>
                        onChange((prev) => ({
                          ...prev,
                          lessons: prev.lessons.filter((_, i) => i !== originalIdx),
                        }))
                      }
                      className="cb-btn cb-btn-sm text-[var(--cb-down)]"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 2. ADD NEW REEL BY LINK MANAGER */}
      <div className="cb-pane p-5 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="flex items-center gap-2 text-[15px] font-bold">
              <Film size={16} className="text-[var(--cb-primary)]" aria-hidden="true" />
              <span>Reels Manager — Add New Reel by Link ({reels.length})</span>
            </h2>
            <p className="cb-muted text-xs">
              Paste an Instagram Reel, TikTok, YouTube Shorts, or Facebook Reel URL to publish it immediately to the website Media Hub.
            </p>
          </div>
          {reelUrl.trim().length > 0 && (
            <span
              className="rounded-full px-3 py-1 text-[11px] font-bold text-white"
              style={{
                backgroundColor: REEL_PLATFORM_META[detectedReelPlatform].accent,
              }}
            >
              Detected: {REEL_PLATFORM_META[detectedReelPlatform].label}
            </span>
          )}
        </div>

        <form
          onSubmit={handleAddReel}
          className="grid grid-cols-1 gap-3 rounded-2xl bg-[var(--cb-surface-2)] p-4 shadow-[inset_0_0_0_1px_var(--cb-line)] md:grid-cols-12"
        >
          <label className="grid gap-1 md:col-span-5">
            <span className="cb-faint flex items-center gap-1 text-[11px] font-semibold">
              <Link2 size={12} /> Reel Link (Instagram / TikTok / YouTube Shorts / Facebook)
            </span>
            <input
              data-testid="admin-reel-url-input"
              className="cb-input h-9 text-xs"
              placeholder="https://www.instagram.com/reel/... or https://www.tiktok.com/..."
              value={reelUrl}
              onChange={(e) => setReelUrl(e.target.value)}
            />
          </label>

          <label className="grid gap-1 md:col-span-4">
            <span className="cb-faint text-[11px] font-semibold">Reel Title (Arabic)</span>
            <input
              dir="rtl"
              data-testid="admin-reel-title-input"
              className="cb-input h-9 text-xs"
              placeholder="مثال: سر تقليل تكلفة الاستحواذ في إعلانات Meta"
              value={reelTitle}
              onChange={(e) => setReelTitle(e.target.value)}
            />
          </label>

          <label className="grid gap-1 md:col-span-1">
            <span className="cb-faint text-[11px] font-semibold">Time</span>
            <input
              className="cb-input h-9 text-xs"
              value={reelDuration}
              onChange={(e) => setReelDuration(e.target.value)}
            />
          </label>

          <div className="flex items-end md:col-span-2">
            <button
              type="submit"
              data-testid="admin-add-reel-btn"
              className="cb-btn cb-btn-emerald w-full justify-center"
            >
              <Plus size={14} aria-hidden="true" />
              <span>Add Reel</span>
            </button>
          </div>

          <label className="grid gap-1 md:col-span-9">
            <span className="cb-faint text-[11px] font-semibold">Caption / Takeaway</span>
            <input
              dir="rtl"
              className="cb-input h-9 text-xs"
              placeholder="وصف مختصر يظهر أسفل الريل في الموقع"
              value={reelCaption}
              onChange={(e) => setReelCaption(e.target.value)}
            />
          </label>

          <label className="grid gap-1 md:col-span-3">
            <span className="cb-faint text-[11px] font-semibold">Views Label</span>
            <input
              className="cb-input h-9 text-xs"
              value={reelViews}
              onChange={(e) => setReelViews(e.target.value)}
              placeholder="24.5K"
            />
          </label>
        </form>

        {/* Active Reels List */}
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
          {reels.map((reel, idx) => {
            const meta = REEL_PLATFORM_META[reel.platform] ?? REEL_PLATFORM_META.other;
            return (
              <div
                key={reel.id}
                data-testid={`admin-reel-item-${reel.id}`}
                className="flex flex-col justify-between gap-2.5 rounded-[18px] bg-[var(--cb-surface-2)] p-3.5 shadow-[inset_0_0_0_1px_var(--cb-line)]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="rounded-full px-2.5 py-0.5 text-[10px] font-bold text-white"
                      style={{ backgroundColor: meta.accent }}
                    >
                      {meta.label}
                    </span>
                    <span className="text-[11px] font-semibold opacity-70">
                      {reel.duration} · {reel.viewsLabel}
                    </span>
                  </div>
                  <p dir="rtl" className="mt-2 text-sm font-bold leading-snug">
                    {reel.title}
                  </p>
                  <p dir="rtl" className="cb-muted mt-1 line-clamp-2 text-xs">
                    {reel.caption}
                  </p>
                  <p className="mt-1.5 truncate text-[11px] font-mono opacity-65">
                    {reel.url}
                  </p>
                </div>

                <div className="flex items-center justify-between border-t border-[var(--cb-line)] pt-2.5">
                  <a
                    href={sanitizeUrl(reel.url, 'https://youtube.com/@qeshawy')}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="cb-btn cb-btn-sm"
                  >
                    <ExternalLink size={12} /> Open Link
                  </a>
                  <button
                    type="button"
                    aria-label="Delete reel"
                    onClick={() =>
                      onChange((prev) => ({
                        ...prev,
                        reels: (prev.reels ?? []).filter((_, i) => i !== idx),
                      }))
                    }
                    className="cb-btn cb-btn-sm text-[var(--cb-down)]"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
