import React, { useMemo } from 'react';
import {
  Activity,
  ExternalLink,
  Eye,
  Heart,
  Link2,
  MessageSquare,
  PlayCircle,
  RefreshCw,
  TrendingUp,
  UserPlus,
  Users,
  Video,
  Youtube,
} from 'lucide-react';
import {
  formatYouTubeDuration,
  type YouTubeDeltaSummary,
  type YouTubeLivePayload,
} from '../lib/youtubeLive';
import { isSafeUrl } from '../lib/siteContent';

interface YouTubeLivePanelProps {
  variant?: 'compact' | 'full';
  data: YouTubeLivePayload | null;
  deltas: YouTubeDeltaSummary;
  loading: boolean;
  autoRefresh: boolean;
  channelInput: string;
  onChannelInputChange?: (next: string) => void;
  onApplyChannel?: () => void;
  onRefresh: () => void;
  onToggleAutoRefresh: () => void;
  onConnectOAuth?: () => void;
  onOpenSocialTab?: () => void;
  connectingOAuth?: boolean;
}

const fmtNum = (n: number) => Math.round(n).toLocaleString('en-US');
const fmtCompact = (n: number) => {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return Math.round(n).toLocaleString('en-US');
};
const fmtSigned = (n: number) => `${n >= 0 ? '+' : ''}${fmtNum(n)}`;

export function YouTubeLivePanel({
  variant = 'full',
  data,
  deltas,
  loading,
  autoRefresh,
  channelInput,
  onChannelInputChange,
  onApplyChannel,
  onRefresh,
  onToggleAutoRefresh,
  onConnectOAuth,
  onOpenSocialTab,
  connectingOAuth = false,
}: YouTubeLivePanelProps) {
  const isConnected = Boolean(data?.connected);
  const isConfigured = Boolean(data?.configured);

  const syncedTimeLabel = useMemo(() => {
    if (!data?.syncedAt) return '';
    try {
      return new Date(data.syncedAt).toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });
    } catch {
      return '';
    }
  }, [data?.syncedAt]);

  if (variant === 'compact') {
    return (
      <section
        aria-label="YouTube Data API live metrics"
        data-testid="dashboard-youtube-strip"
        className="cb-pane col-span-12 flex flex-col gap-3 p-4 sm:p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-red-500/15 text-red-600 dark:text-red-400">
              <Youtube size={20} aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-[14.5px] font-semibold">
                  YouTube Live Channel API
                </h2>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold ${
                    isConnected
                      ? 'bg-[var(--cb-up-soft)] text-[var(--cb-up)]'
                      : isConfigured
                        ? 'bg-[var(--cb-sea-soft)] text-[var(--cb-sea)]'
                        : 'bg-[var(--cb-warn-soft)] text-[var(--cb-warn)]'
                  }`}
                >
                  {isConnected ? (
                    <>
                      <span className="size-1.5 rounded-full bg-current" />
                      <span>
                        {data?.authMode === 'oauth' ? 'Live OAuth' : 'Live API v3'}
                      </span>
                    </>
                  ) : isConfigured ? (
                    'Ready'
                  ) : (
                    'Setup Needed'
                  )}
                </span>
                {syncedTimeLabel && isConnected && (
                  <span className="cb-faint text-[11px]">
                    Synced {syncedTimeLabel}
                  </span>
                )}
              </div>
              <p className="cb-muted truncate text-[12px]">
                {isConnected
                  ? `${data?.channelTitle || 'YouTube'} (${data?.handle || '@qeshawy'}) · Real-time views, subscribers & recent uploads`
                  : data?.error
                    ? data.error
                    : `Connect YOUTUBE_API_KEY in Secrets or sign in with Google OAuth to stream live stats for ${data?.handle || '@qeshawy'}.`}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2">
            {isConnected && (
              <button
                type="button"
                data-testid="yt-autorefresh-toggle"
                onClick={onToggleAutoRefresh}
                className={`cb-btn cb-btn-sm ${autoRefresh ? 'cb-btn-emerald' : ''}`}
              >
                <Activity size={13} aria-hidden="true" />
                <span>{autoRefresh ? 'Auto 60s: ON' : 'Auto 60s'}</span>
              </button>
            )}
            <button
              type="button"
              data-testid="yt-compact-refresh-btn"
              disabled={loading}
              onClick={onRefresh}
              className="cb-btn cb-btn-sm"
            >
              <RefreshCw
                size={13}
                className={loading ? 'animate-spin' : ''}
                aria-hidden="true"
              />
              <span>Refresh</span>
            </button>
            {onOpenSocialTab && (
              <button
                type="button"
                data-testid="yt-open-studio-btn"
                onClick={onOpenSocialTab}
                className="cb-btn cb-btn-ink cb-btn-sm"
              >
                <PlayCircle size={13} aria-hidden="true" />
                <span>YouTube Studio</span>
              </button>
            )}
          </div>
        </div>

        {isConnected && data && (
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            <div className="rounded-2xl bg-[var(--cb-surface-2)] px-3.5 py-2.5 shadow-[inset_0_0_0_1px_var(--cb-line)]">
              <span className="cb-faint flex items-center gap-1.5 text-[11px] font-semibold">
                <Users size={12} aria-hidden="true" />
                Subscribers
              </span>
              <b className="mt-0.5 block text-[17px] font-bold">
                {fmtNum(data.subscribers)}
              </b>
            </div>
            <div className="rounded-2xl bg-[var(--cb-surface-2)] px-3.5 py-2.5 shadow-[inset_0_0_0_1px_var(--cb-line)]">
              <span className="cb-faint flex items-center gap-1.5 text-[11px] font-semibold">
                <UserPlus size={12} aria-hidden="true" />
                {data.windowSummary
                  ? `New Subs (${data.windowSummary.days}d)`
                  : 'New Subscribers'}
              </span>
              <b
                className={`mt-0.5 block text-[17px] font-bold ${
                  data.windowSummary
                    ? data.windowSummary.netSubscribers >= 0
                      ? 'text-[var(--cb-up)]'
                      : 'text-[var(--cb-down)]'
                    : deltas.hasBaseline
                      ? deltas.newSubscribers >= 0
                        ? 'text-[var(--cb-up)]'
                        : 'text-[var(--cb-down)]'
                      : ''
                }`}
              >
                {data.windowSummary
                  ? fmtSigned(data.windowSummary.netSubscribers)
                  : deltas.hasBaseline
                    ? fmtSigned(deltas.newSubscribers)
                    : 'Baseline saved'}
              </b>
            </div>
            <div className="rounded-2xl bg-[var(--cb-surface-2)] px-3.5 py-2.5 shadow-[inset_0_0_0_1px_var(--cb-line)]">
              <span className="cb-faint flex items-center gap-1.5 text-[11px] font-semibold">
                <Eye size={12} aria-hidden="true" />
                Total Views
              </span>
              <b className="mt-0.5 block text-[17px] font-bold">
                {fmtCompact(data.views)}
                {deltas.hasBaseline && deltas.newViews !== 0 && (
                  <span className="ms-1.5 text-[11px] font-semibold text-[var(--cb-up)]">
                    ({fmtSigned(deltas.newViews)})
                  </span>
                )}
              </b>
            </div>
            <div className="rounded-2xl bg-[var(--cb-surface-2)] px-3.5 py-2.5 shadow-[inset_0_0_0_1px_var(--cb-line)]">
              <span className="cb-faint flex items-center gap-1.5 text-[11px] font-semibold">
                <TrendingUp size={12} aria-hidden="true" />
                Engagement
              </span>
              <b className="mt-0.5 block text-[17px] font-bold">
                {data.engagementRate}%
              </b>
            </div>
          </div>
        )}
      </section>
    );
  }

  return (
    <section
      aria-label="YouTube Data API v3 Live Studio"
      data-testid="youtube-live-studio-panel"
      className="cb-pane p-5"
    >
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-red-500/15 text-red-600 dark:text-red-400">
            <Youtube size={22} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-[16px] font-bold">
                YouTube Live API &amp; Videos Analytics
              </h2>
              <span
                data-testid="yt-status-badge"
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                  isConnected
                    ? 'bg-[var(--cb-up-soft)] text-[var(--cb-up)]'
                    : isConfigured
                      ? 'bg-[var(--cb-sea-soft)] text-[var(--cb-sea)]'
                      : 'bg-[var(--cb-warn-soft)] text-[var(--cb-warn)]'
                }`}
              >
                {isConnected
                  ? data?.authMode === 'oauth'
                    ? 'Live · Google OAuth'
                    : 'Live · YouTube API v3'
                  : isConfigured
                    ? 'Credentials Ready'
                    : 'Setup Required'}
              </span>
            </div>
            <p dir="rtl" className="cb-muted mt-0.5 text-left text-xs">
              جلب مشاهدات الفيديوهات والمشتركين والمشتركين الجدد مباشرة عبر{' '}
              <bdi>YouTube Data API v3</bdi> مع حفظ لقطات المقارنة في{' '}
              <bdi>Firestore</bdi>.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isConnected && (
            <button
              type="button"
              onClick={onToggleAutoRefresh}
              className={`cb-btn cb-btn-sm ${autoRefresh ? 'cb-btn-emerald' : ''}`}
            >
              <Activity size={13} aria-hidden="true" />
              <span>{autoRefresh ? 'Auto-Refresh: 60s ON' : 'Auto-Refresh 60s'}</span>
            </button>
          )}
          <button
            type="button"
            data-testid="yt-full-refresh-btn"
            disabled={loading}
            onClick={onRefresh}
            className="cb-btn cb-btn-ink cb-btn-sm"
          >
            <RefreshCw
              size={13}
              className={loading ? 'animate-spin' : ''}
              aria-hidden="true"
            />
            <span>{loading ? 'Syncing…' : 'Sync YouTube Now'}</span>
          </button>
        </div>
      </div>

      {/* Channel Handle Bar */}
      {onChannelInputChange && onApplyChannel && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onApplyChannel();
          }}
          className="mb-4 flex flex-wrap items-center gap-2 rounded-2xl bg-[var(--cb-well)] p-2.5"
        >
          <span className="cb-muted px-2 text-xs font-semibold">
            Channel Handle / ID:
          </span>
          <input
            type="text"
            value={channelInput}
            onChange={(e) => onChannelInputChange(e.target.value)}
            placeholder="@qeshawy or UC..."
            className="cb-input h-9 min-w-[200px] flex-1 font-mono text-xs"
            aria-label="YouTube channel handle or ID"
          />
          <button
            type="submit"
            disabled={loading}
            className="cb-btn cb-btn-sm"
          >
            Load Channel
          </button>
        </form>
      )}

      {data?.error && (
        <div className="mb-4 rounded-2xl bg-[var(--cb-down-soft)] px-4 py-3 text-xs font-semibold text-[var(--cb-down)]">
          {data.error}
        </div>
      )}

      {!isConnected || !data ? (
        <div
          data-testid="yt-setup-card"
          className="space-y-4 rounded-2xl bg-[var(--cb-surface-2)] p-5 shadow-[inset_0_0_0_1px_var(--cb-line)]"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1.5">
              <h3 className="text-[14.5px] font-bold">
                Connect Real-Time YouTube Data API v3
              </h3>
              <p className="cb-muted max-w-2xl text-xs leading-relaxed">
                Configure either{' '}
                <code className="rounded bg-[var(--cb-well)] px-1.5 py-0.5 font-mono text-[11px] font-semibold">
                  YOUTUBE_API_KEY
                </code>{' '}
                (for live public channel stats &amp; video views on{' '}
                <code className="rounded bg-[var(--cb-well)] px-1.5 py-0.5 font-mono text-[11px] font-semibold">
                  @qeshawy
                </code>
                ) or Google OAuth secrets (
                <code className="rounded bg-[var(--cb-well)] px-1.5 py-0.5 font-mono text-[11px] font-semibold">
                  YOUTUBE_CLIENT_ID
                </code>{' '}
                /{' '}
                <code className="rounded bg-[var(--cb-well)] px-1.5 py-0.5 font-mono text-[11px] font-semibold">
                  YOUTUBE_CLIENT_SECRET
                </code>
                ) for daily new subscribers &amp; watch hours via YouTube Analytics v2.
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-2">
              <a
                href="https://console.cloud.google.com/apis/library/youtube.googleapis.com"
                target="_blank"
                rel="noopener noreferrer"
                className="cb-btn cb-btn-sm"
              >
                <span>Enable YouTube API</span>
                <ExternalLink size={12} aria-hidden="true" />
              </a>
              {onConnectOAuth && (
                <button
                  type="button"
                  disabled={connectingOAuth}
                  onClick={onConnectOAuth}
                  className="cb-btn cb-btn-emerald cb-btn-sm"
                >
                  <Link2 size={13} aria-hidden="true" />
                  <span>{connectingOAuth ? 'Opening…' : 'Login with Google'}</span>
                </button>
              )}
            </div>
          </div>

          <div
            dir="rtl"
            className="grid grid-cols-1 gap-2.5 border-t border-[var(--cb-line)] pt-4 text-right text-xs md:grid-cols-3"
          >
            <div className="rounded-xl bg-[var(--cb-well)] p-3">
              <b className="mb-1 block text-[12px] font-bold">
                1. فعّل YouTube Data API v3
              </b>
              <p className="cb-muted leading-relaxed">
                افتح Google Cloud Console وفعّل{' '}
                <bdi>YouTube Data API v3</bdi> (و<bdi>YouTube Analytics API</bdi>{' '}
                لمؤشر المشتركين الجدد اليومي).
              </p>
            </div>
            <div className="rounded-xl bg-[var(--cb-well)] p-3">
              <b className="mb-1 block text-[12px] font-bold">
                2. أضف المفتاح في Settings → Secrets
              </b>
              <p className="cb-muted leading-relaxed">
                أضف <bdi className="font-mono font-semibold">YOUTUBE_API_KEY</bdi>{' '}
                للقراءة المباشرة من الخادم (يبقى سرياً ولا يظهر في المتصفح).
              </p>
            </div>
            <div className="rounded-xl bg-[var(--cb-well)] p-3">
              <b className="mb-1 block text-[12px] font-bold">
                3. اضغط Sync YouTube Now
              </b>
              <p className="cb-muted leading-relaxed">
                تظهر فوراً مشاهدات أحدث الفيديوهات والمشتركين وتُحفظ لقطات المقارنة
                في <bdi>Firestore</bdi> لحساب المشتركين الجدد.
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Live Channel KPI Strip */}
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
            <div className="rounded-2xl bg-[var(--cb-surface-2)] p-4 shadow-[inset_0_0_0_1px_var(--cb-line)]">
              <span className="cb-faint flex items-center gap-1.5 text-[11px] font-semibold">
                <Users size={13} aria-hidden="true" />
                Total Subscribers
              </span>
              <b className="mt-1 block text-[22px] font-bold tracking-tight">
                {fmtNum(data.subscribers)}
              </b>
              <span className="cb-muted text-[11px]">{data.handle}</span>
            </div>

            <div className="rounded-2xl bg-[var(--cb-surface-2)] p-4 shadow-[inset_0_0_0_1px_var(--cb-line)]">
              <span className="cb-faint flex items-center gap-1.5 text-[11px] font-semibold">
                <UserPlus size={13} aria-hidden="true" />
                {data.windowSummary
                  ? `New Subs (${data.windowSummary.days}d)`
                  : 'New Subscribers (Δ)'}
              </span>
              <b
                className={`mt-1 block text-[22px] font-bold tracking-tight ${
                  data.windowSummary
                    ? data.windowSummary.netSubscribers >= 0
                      ? 'text-[var(--cb-up)]'
                      : 'text-[var(--cb-down)]'
                    : deltas.hasBaseline
                      ? deltas.newSubscribers >= 0
                        ? 'text-[var(--cb-up)]'
                        : 'text-[var(--cb-down)]'
                      : ''
                }`}
              >
                {data.windowSummary
                  ? fmtSigned(data.windowSummary.netSubscribers)
                  : deltas.hasBaseline
                    ? fmtSigned(deltas.newSubscribers)
                    : '—'}
              </b>
              <span className="cb-muted text-[11px]">
                {data.windowSummary
                  ? `+${fmtNum(data.windowSummary.subscribersGained)} / -${fmtNum(data.windowSummary.subscribersLost)} · ${data.windowSummary.watchHours}h watch`
                  : deltas.hasBaseline
                    ? 'vs saved Firestore snapshot'
                    : 'Saving first baseline'}
              </span>
            </div>

            <div className="rounded-2xl bg-[var(--cb-surface-2)] p-4 shadow-[inset_0_0_0_1px_var(--cb-line)]">
              <span className="cb-faint flex items-center gap-1.5 text-[11px] font-semibold">
                <Eye size={13} aria-hidden="true" />
                Channel Views
              </span>
              <b className="mt-1 block text-[22px] font-bold tracking-tight">
                {fmtCompact(data.views)}
              </b>
              <span className="cb-muted text-[11px]">
                {deltas.hasBaseline
                  ? `${fmtSigned(deltas.newViews)} since last sync`
                  : `${fmtNum(data.views)} total views`}
              </span>
            </div>

            <div className="rounded-2xl bg-[var(--cb-surface-2)] p-4 shadow-[inset_0_0_0_1px_var(--cb-line)]">
              <span className="cb-faint flex items-center gap-1.5 text-[11px] font-semibold">
                <Video size={13} aria-hidden="true" />
                Published Videos
              </span>
              <b className="mt-1 block text-[22px] font-bold tracking-tight">
                {fmtNum(data.videosCount)}
              </b>
              <span className="cb-muted text-[11px]">
                Avg {fmtCompact(data.avgViewsPerVideo)} views/video
              </span>
            </div>

            <div className="rounded-2xl bg-[var(--cb-surface-2)] p-4 shadow-[inset_0_0_0_1px_var(--cb-line)]">
              <span className="cb-faint flex items-center gap-1.5 text-[11px] font-semibold">
                <TrendingUp size={13} aria-hidden="true" />
                Engagement Rate
              </span>
              <b className="mt-1 block text-[22px] font-bold tracking-tight">
                {data.engagementRate}%
              </b>
              <span className="cb-muted text-[11px]">
                {syncedTimeLabel ? `Updated ${syncedTimeLabel}` : 'Live'}
              </span>
            </div>
          </div>

          {data.analyticsNote && (
            <p className="cb-muted rounded-xl bg-[var(--cb-well)] px-3.5 py-2 text-[11.5px]">
              {data.analyticsNote}
            </p>
          )}

          {/* Live Video Views Distribution Chart */}
          {data.recentVideos.length > 0 && (() => {
            const maxViews = Math.max(
              1,
              ...data.recentVideos.map((v) => v.views)
            );
            return (
              <div className="rounded-2xl bg-[var(--cb-surface-2)] p-4 shadow-[inset_0_0_0_1px_var(--cb-line)]">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <h3 className="text-[13px] font-bold">
                    Live Views Comparison (Recent Uploads)
                  </h3>
                  <span className="cb-faint text-[11px]">
                    Peak: {fmtCompact(maxViews)} views
                  </span>
                </div>
                <div className="space-y-2.5">
                  {data.recentVideos.slice(0, 6).map((vid) => {
                    const widthPct = Math.max(
                      4,
                      Math.round((vid.views / maxViews) * 100)
                    );
                    return (
                      <div key={`bar-${vid.id}`} className="space-y-1">
                        <div className="flex items-center justify-between gap-3 text-[11.5px]">
                          <span dir="auto" className="truncate font-semibold">
                            {vid.title}
                          </span>
                          <span className="cb-muted shrink-0 font-mono font-bold">
                            {fmtNum(vid.views)}
                          </span>
                        </div>
                        <div className="h-2 overflow-hidden rounded-full bg-[var(--cb-well)]">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-red-500 to-emerald-500 transition-all duration-500"
                            style={{ width: `${widthPct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })()}

          {/* Live Recent Videos Grid */}
          <div>
            <div className="mb-2.5 flex items-center justify-between gap-2">
              <h3 className="text-[13.5px] font-bold">
                Latest Videos Performance ({data.recentVideos.length})
              </h3>
              {data.channelTitle && (
                <span className="cb-faint text-xs font-medium">
                  Channel: {data.channelTitle}
                </span>
              )}
            </div>

            {data.recentVideos.length === 0 ? (
              <p className="cb-muted rounded-2xl bg-[var(--cb-surface-2)] p-4 text-xs">
                No recent public uploads were returned for this channel.
              </p>
            ) : (
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
                {data.recentVideos.map((vid) => {
                  const safeHref = isSafeUrl(vid.url)
                    ? vid.url
                    : 'https://youtube.com/@qeshawy';
                  return (
                    <a
                      key={vid.id}
                      href={safeHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex flex-col overflow-hidden rounded-2xl bg-[var(--cb-surface-2)] shadow-[inset_0_0_0_1px_var(--cb-line)] transition hover:shadow-[inset_0_0_0_1px_var(--cb-primary)]"
                    >
                      <div className="relative aspect-video w-full overflow-hidden bg-[var(--cb-well)]">
                        {vid.thumbnailUrl ? (
                          <img
                            src={vid.thumbnailUrl}
                            alt={vid.title}
                            loading="lazy"
                            className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                          />
                        ) : (
                          <div className="grid h-full w-full place-items-center">
                            <Youtube size={28} className="cb-faint" aria-hidden="true" />
                          </div>
                        )}
                        {vid.durationSec > 0 && (
                          <span className="absolute bottom-2 right-2 rounded-md bg-black/75 px-1.5 py-0.5 font-mono text-[10.5px] font-semibold text-white">
                            {formatYouTubeDuration(vid.durationSec)}
                          </span>
                        )}
                      </div>
                      <div className="flex flex-1 flex-col justify-between gap-2 p-3">
                        <p
                          dir="auto"
                          className="line-clamp-2 text-[12.5px] font-semibold leading-snug group-hover:text-[var(--cb-primary-ink)]"
                        >
                          {vid.title}
                        </p>
                        <div className="space-y-1">
                          <div className="cb-muted flex items-center justify-between gap-2 text-[11px]">
                            <span className="inline-flex items-center gap-1 font-semibold">
                              <Eye size={11} aria-hidden="true" />
                              {fmtCompact(vid.views)}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <Heart size={11} aria-hidden="true" />
                              {fmtCompact(vid.likes)}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <MessageSquare size={11} aria-hidden="true" />
                              {fmtCompact(vid.comments)}
                            </span>
                          </div>
                          {vid.publishedAt && (
                            <span className="cb-faint block text-[10.5px]">
                              Published {vid.publishedAt}
                            </span>
                          )}
                        </div>
                      </div>
                    </a>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
