import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  ExternalLink,
  Pause,
  Play,
  RotateCcw,
  Star,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  formatVideoTime,
  type GraduateTestimonial,
} from '../lib/graduateTestimonials';
import { sanitizeUrl } from '../lib/siteContent';
import { trackEvent } from '../lib/tracking';

interface GraduateVideoReviewModalProps {
  graduate: GraduateTestimonial | null;
  allVideoGraduates: GraduateTestimonial[];
  onClose: () => void;
  onSelectGraduate: (grad: GraduateTestimonial) => void;
}

const SPEED_OPTIONS = [1, 1.25, 1.5] as const;

export function GraduateVideoReviewModal({
  graduate,
  allVideoGraduates,
  onClose,
  onSelectGraduate,
}: GraduateVideoReviewModalProps) {
  const [playing, setPlaying] = useState(true);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [muted, setMuted] = useState(false);
  const [speedIdx, setSpeedIdx] = useState(0);

  const review = graduate?.videoReview;
  const totalSec = review?.durationSec ?? 120;
  const playbackRate = SPEED_OPTIONS[speedIdx];

  useEffect(() => {
    if (!graduate) return;
    setElapsedSec(0);
    setPlaying(true);
  }, [graduate?.id]);

  useEffect(() => {
    if (!graduate) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [graduate, onClose]);

  useEffect(() => {
    if (!graduate || !playing) return;
    const intervalMs = Math.max(250, Math.round(1000 / playbackRate));
    const timer = window.setInterval(() => {
      setElapsedSec((prev) => {
        if (prev + 1 >= totalSec) {
          setPlaying(false);
          return totalSec;
        }
        return prev + 1;
      });
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [graduate, playing, totalSec, playbackRate]);

  const activeChapter = useMemo(() => {
    if (!review || review.chapters.length === 0) return null;
    let matched = review.chapters[0];
    for (const ch of review.chapters) {
      if (elapsedSec >= ch.timeSec) {
        matched = ch;
      }
    }
    return matched;
  }, [review, elapsedSec]);

  if (!graduate || !review) return null;

  const progressPct = Math.min(100, Math.round((elapsedSec / Math.max(1, totalSec)) * 100));
  const safeYoutubeUrl = review.youtubeWatchUrl
    ? sanitizeUrl(review.youtubeWatchUrl, 'https://youtube.com/@qeshawy')
    : null;

  const handleJumpChapter = (timeSec: number) => {
    setElapsedSec(timeSec);
    setPlaying(true);
    trackEvent('ViewContent', {
      video_review_id: graduate.id,
      chapter_sec: timeSec,
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="video-review-modal-title"
      data-testid="graduate-video-modal"
      dir="rtl"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/88 p-4 sm:p-6 overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative my-auto w-full max-w-4xl overflow-hidden rounded-[26px] border border-slate-700/80 bg-[#0F172A] text-white shadow-2xl">
        {/* Top Modal Header */}
        <div className="flex items-start justify-between gap-4 border-b border-white/10 px-5 py-4 sm:px-7">
          <div className="min-w-0">
            <p className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#029CE2]">
              <BadgeCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{review.recordedAt}</span>
              <span aria-hidden="true" className="text-slate-600">·</span>
              <span className="text-slate-300">{review.verifiedBy}</span>
            </p>
            <h3
              id="video-review-modal-title"
              className="mt-1 text-base font-bold leading-snug text-white sm:text-xl"
            >
              {review.headline}
            </h3>
          </div>
          <button
            type="button"
            data-testid="video-modal-close"
            onClick={onClose}
            aria-label="إغلاق نافذة مراجعة الفيديو"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/5 text-slate-300 transition-colors hover:bg-white/15 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Main 2-Column Cinema Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Interactive Storyboard Video Stage */}
          <div className="lg:col-span-7 border-b border-white/10 lg:border-b-0 lg:border-l lg:border-white/10 bg-[#070D19] p-5 sm:p-6 flex flex-col justify-between">
            <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-[#0F172A] via-[#111C31] to-[#08121E] p-5 sm:p-6 min-h-[270px] flex flex-col justify-between">
              {/* Top Stage Bar */}
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#029CE2]/40 bg-[#029CE2]/15 text-xs font-bold text-[#38BDF8]">
                    {graduate.initials}
                  </span>
                  <div>
                    <p className="text-sm font-bold text-white">{graduate.name}</p>
                    <p className="text-[11px] text-slate-400">
                      {graduate.role} · {graduate.cityLabel}
                    </p>
                  </div>
                </div>
                <div className="text-left">
                  <span
                    dir="ltr"
                    className="block font-mono-num text-xl font-bold text-[#029CE2]"
                  >
                    {graduate.verifiedMetric}
                  </span>
                  <span className="text-[11px] text-slate-400">
                    {graduate.timeframe}
                  </span>
                </div>
              </div>

              {/* Active Chapter Live Caption Card */}
              <div className="my-6 rounded-xl border border-white/10 bg-white/[0.04] p-4">
                <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-[#029CE2]">
                  <span>
                    الفصل الحالي: {activeChapter?.title ?? 'ملخص التجربة'}
                  </span>
                  <span dir="ltr" className="font-mono-num text-slate-300">
                    {activeChapter?.timeLabel ?? '00:00'}
                  </span>
                </div>
                <p
                  data-testid="video-modal-active-caption"
                  className="mt-2 text-sm leading-relaxed text-white sm:text-base"
                >
                  «{activeChapter?.highlight ?? graduate.quote}»
                </p>
                {/* Live Audio Spectrum Bars (visual cue when playing) */}
                <div
                  aria-hidden="true"
                  className="mt-4 flex h-5 items-end gap-1"
                >
                  {[42, 78, 55, 92, 64, 85, 48, 72, 95, 60, 44, 82, 58, 70, 38, 66].map(
                    (h, idx) => (
                      <span
                        key={idx}
                        style={{
                          height: playing && !muted ? `${Math.max(22, ((h + elapsedSec * 13 + idx * 7) % 88) + 12)}%` : '22%',
                        }}
                        className="w-1 rounded-full bg-[#029CE2]/85 transition-all duration-300"
                      />
                    )
                  )}
                </div>
              </div>

              {/* Scrubber & Playback Controls */}
              <div>
                <div className="flex items-center gap-3">
                  <span
                    dir="ltr"
                    className="font-mono-num tabular-nums text-[11px] text-slate-300 w-10"
                  >
                    {formatVideoTime(elapsedSec)}
                  </span>
                  <input
                    type="range"
                    aria-label="تقديم أو تأخير مراجعة الفيديو"
                    min={0}
                    max={totalSec}
                    value={elapsedSec}
                    onChange={(e) => setElapsedSec(Number(e.target.value))}
                    className="h-1.5 flex-1 cursor-pointer accent-[#029CE2]"
                  />
                  <span
                    dir="ltr"
                    className="font-mono-num tabular-nums text-[11px] text-slate-400 w-10 text-left"
                  >
                    {review.duration}
                  </span>
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      data-testid="video-modal-play-toggle"
                      onClick={() => {
                        if (elapsedSec >= totalSec) setElapsedSec(0);
                        setPlaying((p) => !p);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#029CE2] px-4 py-1.5 text-xs font-bold text-white transition-colors hover:bg-[#0284C7] cursor-pointer"
                    >
                      {playing ? (
                        <>
                          <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>إيقاف مؤقت</span>
                        </>
                      ) : (
                        <>
                          <Play className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{elapsedSec >= totalSec ? 'إعادة التشغيل' : 'تشغيل'}</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setElapsedSec(0);
                        setPlaying(true);
                      }}
                      aria-label="إعادة من البداية"
                      className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/5 text-slate-300 hover:bg-white/15 hover:text-white cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setMuted((m) => !m)}
                      aria-label={muted ? 'تشغيل الصوت' : 'كتم الصوت'}
                      className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/5 text-slate-300 hover:bg-white/15 hover:text-white cursor-pointer"
                    >
                      {muted ? (
                        <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => setSpeedIdx((s) => (s + 1) % SPEED_OPTIONS.length)}
                      dir="ltr"
                      className="font-mono-num rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] font-semibold text-slate-200 hover:bg-white/15 cursor-pointer"
                    >
                      {playbackRate}x
                    </button>
                  </div>

                  {safeYoutubeUrl && (
                    <a
                      href={safeYoutubeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-300 hover:text-[#029CE2] transition-colors"
                    >
                      <span>قناة يوتيوب</span>
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  )}
                </div>
              </div>
            </div>

            {/* Verified Transcript Summary */}
            <div className="mt-4 rounded-xl border border-white/10 bg-white/[0.03] p-4">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-300">
                  ملخص النص المفرّغ للمراجعة
                </span>
                <span className="inline-flex items-center gap-1 text-[#029CE2]">
                  <Star className="h-3.5 w-3.5 fill-[#029CE2]" aria-hidden="true" />
                  <span dir="ltr" className="font-mono-num font-bold">
                    {graduate.rating}.0 / 5
                  </span>
                </span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-300">
                {review.transcriptSummary}
              </p>
              <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full bg-[#029CE2] transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>
          </div>

          {/* Right Panel: Interactive Chapters + Other Video Reviews */}
          <div className="lg:col-span-5 p-5 sm:p-6 flex flex-col justify-between gap-5">
            <div>
              <p className="text-xs font-semibold text-slate-400">
                فصول المراجعة (اضغط للانتقال الفوري)
              </p>
              <div className="mt-3 space-y-2">
                {review.chapters.map((chapter) => {
                  const isActive = activeChapter?.timeSec === chapter.timeSec;
                  return (
                    <button
                      key={chapter.timeSec}
                      type="button"
                      data-testid={`video-chapter-${chapter.timeSec}`}
                      onClick={() => handleJumpChapter(chapter.timeSec)}
                      className={`w-full rounded-xl border p-3 text-right transition-colors cursor-pointer ${
                        isActive
                          ? 'border-[#029CE2]/80 bg-[#029CE2]/15'
                          : 'border-white/10 bg-white/[0.03] hover:border-white/25'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-white">
                          {chapter.title}
                        </span>
                        <span
                          dir="ltr"
                          className={`font-mono-num text-[11px] font-semibold ${
                            isActive ? 'text-[#029CE2]' : 'text-slate-400'
                          }`}
                        >
                          {chapter.timeLabel}
                        </span>
                      </div>
                      <p className="mt-1 text-[11.5px] leading-relaxed text-slate-300">
                        {chapter.highlight}
                      </p>
                    </button>
                  );
                })}
              </div>

              {/* Quick Switcher for Other Video Reviews */}
              {allVideoGraduates.length > 1 && (
                <div className="mt-5 border-t border-white/10 pt-4">
                  <p className="text-xs font-semibold text-slate-400">
                    مراجعات فيديو موثقة أخرى ({allVideoGraduates.length})
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {allVideoGraduates.map((item) => {
                      const isCurrent = item.id === graduate.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => onSelectGraduate(item)}
                          className={`rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition-colors cursor-pointer ${
                            isCurrent
                              ? 'border-[#029CE2] bg-[#029CE2]/20 text-[#38BDF8]'
                              : 'border-white/10 bg-white/[0.03] text-slate-300 hover:border-white/25 hover:text-white'
                          }`}
                        >
                          {item.name} · {item.cityLabel}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Enrollment Action */}
            <div className="border-t border-white/10 pt-4 flex items-center justify-between gap-3">
              <div className="text-[11px] text-slate-400">
                <span className="block font-semibold text-slate-200">
                  {graduate.program}
                </span>
                <span>{graduate.appliedTool}</span>
              </div>
              <a
                href="#pricing"
                onClick={onClose}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#029CE2] px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-[#0284C7]"
              >
                <span>انضم للدفعة</span>
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
