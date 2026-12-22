export interface YouTubeVideoMetric {
  id: string;
  title: string;
  url: string;
  thumbnailUrl: string;
  publishedAt: string;
  views: number;
  likes: number;
  comments: number;
  durationSec: number;
}

export type YouTubeLiveSource = 'oauth_live' | 'api_key_live';

export interface YouTubeDailyAnalyticsPoint {
  date: string;
  views: number;
  subscribersGained: number;
  subscribersLost: number;
  netSubscribers: number;
  estimatedMinutesWatched: number;
}

export interface YouTubeWindowSummary {
  days: number;
  views: number;
  subscribersGained: number;
  subscribersLost: number;
  netSubscribers: number;
  watchHours: number;
}

export interface YouTubeLiveResponse {
  configured: boolean;
  connected: boolean;
  source: YouTubeLiveSource | null;
  authMode: 'oauth' | 'api_key' | 'none';
  missingVars: string[];
  channelId?: string;
  channelTitle?: string;
  handle: string;
  avatarUrl?: string;
  subscribers: number;
  views: number;
  videosCount: number;
  engagementRate: number;
  avgViewsPerVideo: number;
  recentVideos: YouTubeVideoMetric[];
  dailyAnalytics?: YouTubeDailyAnalyticsPoint[];
  windowSummary?: YouTubeWindowSummary;
  analyticsNote?: string;
  syncedAt: string;
  error?: string;
}

export const DEFAULT_YOUTUBE_HANDLE = '@qeshawy';

/**
 * Normalizes a YouTube handle (`@qeshawy`), channel ID (`UC...`), or YouTube URL
 * into a safe query target for the YouTube Data API v3.
 */
export function normalizeYouTubeChannelTarget(
  rawInput?: string | null
): { type: 'id'; value: string } | { type: 'handle'; value: string } | null {
  const trimmed = (rawInput ?? '').trim();
  if (!trimmed) {
    return { type: 'handle', value: DEFAULT_YOUTUBE_HANDLE };
  }

  // Extract from full YouTube URL if provided
  let candidate = trimmed;
  if (/^https?:\/\//i.test(trimmed)) {
    try {
      const parsed = new URL(trimmed);
      const host = parsed.hostname.replace(/^www\./i, '').toLowerCase();
      if (host !== 'youtube.com' && host !== 'm.youtube.com') {
        return null;
      }
      const pathParts = parsed.pathname.split('/').filter(Boolean);
      if (pathParts[0]?.startsWith('@')) {
        candidate = pathParts[0];
      } else if (pathParts[0] === 'channel' && pathParts[1]) {
        candidate = pathParts[1];
      } else {
        return null;
      }
    } catch {
      return null;
    }
  }

  // Channel ID format: UC + 22 chars [A-Za-z0-9_-]
  if (/^UC[a-zA-Z0-9_-]{20,24}$/.test(candidate)) {
    return { type: 'id', value: candidate };
  }

  // Handle format: @name (3..30 chars allowed by YouTube)
  const withAt = candidate.startsWith('@') ? candidate : `@${candidate}`;
  if (/^@[a-zA-Z0-9._-]{3,30}$/.test(withAt)) {
    return { type: 'handle', value: withAt };
  }

  return null;
}

/**
 * Parses an ISO-8601 YouTube video duration string (e.g. `PT12M34S`) into seconds.
 */
export function parseIsoDurationToSeconds(iso?: string | null): number {
  if (!iso || typeof iso !== 'string') return 0;
  const match = iso.match(/^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/i);
  if (!match) return 0;
  const hours = Number(match[1] || 0);
  const minutes = Number(match[2] || 0);
  const seconds = Number(match[3] || 0);
  return hours * 3600 + minutes * 60 + seconds;
}

/**
 * Formats duration in seconds into `MM:SS` or `H:MM:SS`.
 */
export function formatVideoDuration(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(Number(totalSeconds) || 0));
  const h = Math.floor(safe / 3600);
  const m = Math.floor((safe % 3600) / 60);
  const s = safe % 60;
  if (h > 0) {
    return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }
  return `${m}:${String(s).padStart(2, '0')}`;
}

/**
 * Computes engagement rate ((likes + comments) / views * 100) bounded safely to [0, 100].
 */
export function computeYouTubeEngagementRate(videos: YouTubeVideoMetric[]): number {
  const totalViews = videos.reduce((sum, v) => sum + Math.max(0, v.views), 0);
  if (totalViews <= 0) return 0;
  const totalInteractions = videos.reduce(
    (sum, v) => sum + Math.max(0, v.likes) + Math.max(0, v.comments),
    0
  );
  const rate = (totalInteractions / totalViews) * 100;
  return Number(Math.max(0, Math.min(100, rate)).toFixed(2));
}

/**
 * Summarizes daily YouTube Analytics v2 report rows into net new subscribers,
 * window views, and watch hours.
 */
export function summarizeYouTubeDailyAnalytics(
  points: YouTubeDailyAnalyticsPoint[],
  days: number
): YouTubeWindowSummary {
  const safeDays = Math.max(1, Math.min(365, Math.floor(Number(days) || 30)));
  const views = points.reduce((sum, p) => sum + Math.max(0, p.views), 0);
  const subscribersGained = points.reduce(
    (sum, p) => sum + Math.max(0, p.subscribersGained),
    0
  );
  const subscribersLost = points.reduce(
    (sum, p) => sum + Math.max(0, p.subscribersLost),
    0
  );
  const totalMinutes = points.reduce(
    (sum, p) => sum + Math.max(0, p.estimatedMinutesWatched),
    0
  );
  return {
    days: safeDays,
    views: Math.round(views),
    subscribersGained: Math.round(subscribersGained),
    subscribersLost: Math.round(subscribersLost),
    netSubscribers: Math.round(subscribersGained - subscribersLost),
    watchHours: Number((totalMinutes / 60).toFixed(1)),
  };
}

/**
 * Fetches daily views & new subscribers from YouTube Analytics API v2
 * (requires OAuth 2.0 scope `yt-analytics.readonly`).
 */
export async function fetchYouTubeDailyAnalytics(
  accessToken: string,
  days = 30
): Promise<{
  dailyAnalytics: YouTubeDailyAnalyticsPoint[];
  windowSummary: YouTubeWindowSummary;
} | null> {
  const safeDays = Math.max(1, Math.min(90, Math.floor(Number(days) || 30)));
  const end = new Date();
  const start = new Date(end.getTime() - (safeDays - 1) * 24 * 60 * 60 * 1000);
  const startDate = start.toISOString().slice(0, 10);
  const endDate = end.toISOString().slice(0, 10);

  const params = new URLSearchParams({
    ids: 'channel==MINE',
    startDate,
    endDate,
    metrics: 'views,subscribersGained,subscribersLost,estimatedMinutesWatched',
    dimensions: 'day',
    sort: 'day',
  });

  const resp = await fetch(
    `https://youtubeanalytics.googleapis.com/v2/reports?${params.toString()}`,
    {
      headers: { Authorization: `Bearer ${accessToken}`, Accept: 'application/json' },
      signal: AbortSignal.timeout(10000),
    }
  );
  if (!resp.ok) return null;

  const json = (await resp.json().catch(() => ({}))) as {
    rows?: Array<Array<string | number>>;
  };
  const rows = Array.isArray(json.rows) ? json.rows : [];
  const dailyAnalytics: YouTubeDailyAnalyticsPoint[] = rows.map((row) => {
    const date = String(row[0] ?? '');
    const views = Math.max(0, Number(row[1] ?? 0));
    const subscribersGained = Math.max(0, Number(row[2] ?? 0));
    const subscribersLost = Math.max(0, Number(row[3] ?? 0));
    const estimatedMinutesWatched = Math.max(0, Number(row[4] ?? 0));
    return {
      date,
      views,
      subscribersGained,
      subscribersLost,
      netSubscribers: subscribersGained - subscribersLost,
      estimatedMinutesWatched,
    };
  });

  return {
    dailyAnalytics,
    windowSummary: summarizeYouTubeDailyAnalytics(dailyAnalytics, safeDays),
  };
}

function getSafeThumbnailUrl(
  thumbnails?: Record<string, { url?: string } | undefined>
): string {
  const candidate =
    thumbnails?.medium?.url ||
    thumbnails?.high?.url ||
    thumbnails?.default?.url ||
    '';
  if (!candidate) return '';
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol === 'https:') return candidate;
    return '';
  } catch {
    return '';
  }
}

interface YouTubeChannelApiItem {
  id: string;
  snippet?: {
    title?: string;
    customUrl?: string;
    thumbnails?: Record<string, { url?: string } | undefined>;
  };
  statistics?: {
    subscriberCount?: string;
    viewCount?: string;
    videoCount?: string;
    hiddenSubscriberCount?: boolean;
  };
  contentDetails?: {
    relatedPlaylists?: {
      uploads?: string;
    };
  };
}

interface YouTubePlaylistItem {
  contentDetails?: {
    videoId?: string;
  };
  snippet?: {
    resourceId?: {
      videoId?: string;
    };
  };
}

interface YouTubeVideoApiItem {
  id: string;
  snippet?: {
    title?: string;
    publishedAt?: string;
    thumbnails?: Record<string, { url?: string } | undefined>;
  };
  statistics?: {
    viewCount?: string;
    likeCount?: string;
    commentCount?: string;
  };
  contentDetails?: {
    duration?: string;
  };
}

function extractYouTubeErrorMessage(payload: unknown, fallback: string): string {
  if (typeof payload === 'object' && payload !== null && 'error' in payload) {
    const err = (payload as { error?: { message?: unknown } }).error;
    if (err && typeof err.message === 'string' && err.message.trim()) {
      return err.message.trim();
    }
  }
  return fallback;
}

/**
 * Fetches live YouTube channel statistics and recent video metrics using either
 * an OAuth 2.0 Bearer access token (preferred when signed in) or a server-side
 * YouTube Data API v3 key (`YOUTUBE_API_KEY`). Uses `uploads` playlist lookup
 * (1 quota unit) rather than `search` (100 quota units).
 */
export async function fetchYouTubeLiveData(options: {
  accessToken?: string;
  apiKey?: string;
  channelTarget?: string | null;
  maxVideos?: number;
  analyticsDays?: number;
}): Promise<YouTubeLiveResponse> {
  const syncedAt = new Date().toISOString();
  const accessToken = options.accessToken?.trim() || '';
  const apiKey = options.apiKey?.trim() || '';
  const maxVideos = Math.max(1, Math.min(20, Math.floor(options.maxVideos ?? 8)));
  const normalizedTarget = normalizeYouTubeChannelTarget(options.channelTarget);

  if (!normalizedTarget) {
    throw new Error('Invalid YouTube handle or channel ID format.');
  }

  if (!accessToken && !apiKey) {
    return {
      configured: false,
      connected: false,
      source: null,
      authMode: 'none',
      missingVars: ['YOUTUBE_API_KEY'],
      handle: normalizedTarget.value,
      subscribers: 0,
      views: 0,
      videosCount: 0,
      engagementRate: 0,
      avgViewsPerVideo: 0,
      recentVideos: [],
      syncedAt,
    };
  }

  const useOAuth = Boolean(accessToken);
  const headers: HeadersInit = useOAuth
    ? { Authorization: `Bearer ${accessToken}`, Accept: 'application/json' }
    : { Accept: 'application/json' };

  const channelParams = new URLSearchParams({
    part: 'snippet,statistics,contentDetails',
  });
  if (useOAuth) {
    channelParams.set('mine', 'true');
  } else {
    channelParams.set('key', apiKey);
    if (normalizedTarget.type === 'id') {
      channelParams.set('id', normalizedTarget.value);
    } else {
      channelParams.set('forHandle', normalizedTarget.value);
    }
  }

  const chResp = await fetch(
    `https://www.googleapis.com/youtube/v3/channels?${channelParams.toString()}`,
    { headers, signal: AbortSignal.timeout(10000) }
  );
  const chJson = (await chResp.json().catch(() => ({}))) as {
    items?: YouTubeChannelApiItem[];
  };
  if (!chResp.ok || !chJson.items?.length) {
    throw new Error(
      extractYouTubeErrorMessage(
        chJson,
        useOAuth
          ? 'No YouTube channel found for the connected Google account.'
          : `YouTube channel "${normalizedTarget.value}" was not found or API key is restricted.`
      )
    );
  }

  const ch = chJson.items[0];
  const subscribers = ch.statistics?.hiddenSubscriberCount
    ? 0
    : Math.max(0, Number(ch.statistics?.subscriberCount || 0));
  const views = Math.max(0, Number(ch.statistics?.viewCount || 0));
  const videosCount = Math.max(0, Number(ch.statistics?.videoCount || 0));
  const uploadsPlaylistId = ch.contentDetails?.relatedPlaylists?.uploads || '';

  let recentVideos: YouTubeVideoMetric[] = [];
  if (uploadsPlaylistId) {
    try {
      const plParams = new URLSearchParams({
        part: 'snippet,contentDetails',
        playlistId: uploadsPlaylistId,
        maxResults: String(maxVideos),
      });
      if (!useOAuth) plParams.set('key', apiKey);

      const plResp = await fetch(
        `https://www.googleapis.com/youtube/v3/playlistItems?${plParams.toString()}`,
        { headers, signal: AbortSignal.timeout(10000) }
      );
      if (plResp.ok) {
        const plJson = (await plResp.json()) as { items?: YouTubePlaylistItem[] };
        const videoIds = (plJson.items ?? [])
          .map((it) => it.contentDetails?.videoId || it.snippet?.resourceId?.videoId || '')
          .filter((id) => /^[a-zA-Z0-9_-]{6,20}$/.test(id));

        if (videoIds.length > 0) {
          const vParams = new URLSearchParams({
            part: 'snippet,statistics,contentDetails',
            id: videoIds.join(','),
          });
          if (!useOAuth) vParams.set('key', apiKey);

          const vResp = await fetch(
            `https://www.googleapis.com/youtube/v3/videos?${vParams.toString()}`,
            { headers, signal: AbortSignal.timeout(10000) }
          );
          if (vResp.ok) {
            const vJson = (await vResp.json()) as { items?: YouTubeVideoApiItem[] };
            recentVideos = (vJson.items ?? []).map((v) => ({
              id: v.id,
              title: v.snippet?.title || 'فيديو يوتيوب',
              url: `https://www.youtube.com/watch?v=${encodeURIComponent(v.id)}`,
              thumbnailUrl: getSafeThumbnailUrl(v.snippet?.thumbnails),
              publishedAt: v.snippet?.publishedAt?.slice(0, 10) || '',
              views: Math.max(0, Number(v.statistics?.viewCount || 0)),
              likes: Math.max(0, Number(v.statistics?.likeCount || 0)),
              comments: Math.max(0, Number(v.statistics?.commentCount || 0)),
              durationSec: parseIsoDurationToSeconds(v.contentDetails?.duration),
            }));
          }
        }
      }
    } catch {
      // Keep core live channel stats even if playlist/videos call fails temporarily
    }
  }

  const engagementRate = computeYouTubeEngagementRate(recentVideos);
  const avgViewsPerVideo =
    recentVideos.length > 0
      ? Math.round(
          recentVideos.reduce((sum, v) => sum + v.views, 0) / recentVideos.length
        )
      : videosCount > 0
        ? Math.round(views / videosCount)
        : 0;

  let dailyAnalytics: YouTubeDailyAnalyticsPoint[] | undefined;
  let windowSummary: YouTubeWindowSummary | undefined;
  let analyticsNote: string | undefined;

  if (useOAuth) {
    try {
      const report = await fetchYouTubeDailyAnalytics(
        accessToken,
        options.analyticsDays ?? 30
      );
      if (report) {
        dailyAnalytics = report.dailyAnalytics;
        windowSummary = report.windowSummary;
      } else {
        analyticsNote =
          'New subscribers & daily views will appear once YouTube Analytics API is enabled in Google Cloud.';
      }
    } catch {
      analyticsNote =
        'Using Firestore snapshot baseline for new-subscriber deltas.';
    }
  }

  return {
    configured: true,
    connected: true,
    source: useOAuth ? 'oauth_live' : 'api_key_live',
    authMode: useOAuth ? 'oauth' : 'api_key',
    missingVars: [],
    channelId: ch.id,
    channelTitle: ch.snippet?.title || 'YouTube Channel',
    handle: ch.snippet?.customUrl || normalizedTarget.value,
    avatarUrl: getSafeThumbnailUrl(ch.snippet?.thumbnails),
    subscribers,
    views,
    videosCount,
    engagementRate,
    avgViewsPerVideo,
    recentVideos,
    dailyAnalytics,
    windowSummary,
    analyticsNote,
    syncedAt,
  };
}
