import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from './firebase';

export type YouTubeLiveSource = 'oauth_live' | 'api_key_live';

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

export interface YouTubeLivePayload {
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

export interface YouTubeSnapshotRecord {
  platformId: 'youtube';
  accountName: string;
  handle: string;
  followers: number;
  views: number;
  postsCount: number;
  engagementRate: number;
  source: YouTubeLiveSource;
  updatedAtMs: number;
  updatedBy: string;
}

export interface YouTubeDeltaSummary {
  hasBaseline: boolean;
  newSubscribers: number;
  newViews: number;
  newVideos: number;
  baselineUpdatedAtMs: number;
}

export function formatYouTubeDuration(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(Number(totalSeconds) || 0));
  const h = Math.floor(safe / 3600);
  const m = Math.floor((safe % 3600) / 60);
  const s = safe % 60;
  if (h > 0) {
    return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function computeYouTubeSnapshotDeltas(
  live: Pick<YouTubeLivePayload, 'connected' | 'subscribers' | 'views' | 'videosCount'>,
  baseline: YouTubeSnapshotRecord | null
): YouTubeDeltaSummary {
  if (!baseline || !live.connected) {
    return {
      hasBaseline: false,
      newSubscribers: 0,
      newViews: 0,
      newVideos: 0,
      baselineUpdatedAtMs: 0,
    };
  }

  return {
    hasBaseline: true,
    newSubscribers: Math.round(live.subscribers - baseline.followers),
    newViews: Math.round(live.views - baseline.views),
    newVideos: Math.round(live.videosCount - baseline.postsCount),
    baselineUpdatedAtMs: baseline.updatedAtMs,
  };
}

export async function fetchYouTubeLiveStats(
  handleOrId?: string,
  maxVideos = 8,
  analyticsDays = 30
): Promise<YouTubeLivePayload> {
  const safeDays = Math.max(1, Math.min(90, Math.floor(analyticsDays)));
  const params = new URLSearchParams({
    maxVideos: String(Math.max(1, Math.min(20, Math.floor(maxVideos)))),
    days: String(safeDays),
  });
  if (handleOrId && handleOrId.trim()) {
    params.set('handle', handleOrId.trim());
  }

  const resp = await fetch(`/api/youtube/live?${params.toString()}`, {
    credentials: 'include',
    headers: { Accept: 'application/json' },
  });
  const json = (await resp.json().catch(() => null)) as YouTubeLivePayload | { error?: string } | null;
  if (!json) {
    throw new Error('Empty response from YouTube live analytics server endpoint.');
  }
  if (!resp.ok) {
    if ('configured' in json) {
      return json;
    }
    throw new Error(json.error || 'Failed to fetch YouTube live analytics.');
  }
  return json as YouTubeLivePayload;
}

function toMillis(value: unknown): number {
  if (!value) return 0;
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'object' && value !== null) {
    if ('toMillis' in value && typeof (value as { toMillis: unknown }).toMillis === 'function') {
      return (value as { toMillis: () => number }).toMillis();
    }
    if ('seconds' in value && typeof (value as { seconds: unknown }).seconds === 'number') {
      return (value as { seconds: number }).seconds * 1000;
    }
  }
  return 0;
}

export async function readYouTubeSnapshotFromFirestore(): Promise<YouTubeSnapshotRecord | null> {
  const path = 'socialSnapshots/youtube';
  try {
    const snap = await getDoc(doc(db, 'socialSnapshots', 'youtube'));
    if (!snap.exists()) return null;
    const data = snap.data();
    const source: YouTubeLiveSource =
      data.source === 'api_key_live' ? 'api_key_live' : 'oauth_live';
    return {
      platformId: 'youtube',
      accountName: String(data.accountName || 'YouTube Channel'),
      handle: String(data.handle || '@qeshawy'),
      followers: Math.max(0, Number(data.followers || 0)),
      views: Math.max(0, Number(data.views || 0)),
      postsCount: Math.max(0, Number(data.postsCount || 0)),
      engagementRate: Math.max(0, Math.min(100, Number(data.engagementRate || 0))),
      source,
      updatedAtMs: toMillis(data.updatedAt),
      updatedBy: String(data.updatedBy || ''),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveYouTubeSnapshotToFirestore(
  live: YouTubeLivePayload
): Promise<void> {
  if (!live.connected || !live.source || !auth.currentUser?.uid) return;
  const path = 'socialSnapshots/youtube';
  const accountName = (live.channelTitle || 'YouTube Channel').trim().slice(0, 160) || 'YouTube Channel';
  const handle = (live.handle || '@qeshawy').trim().slice(0, 120);
  const followers = Math.max(0, Math.round(Number(live.subscribers) || 0));
  const views = Math.max(0, Math.round(Number(live.views) || 0));
  const postsCount = Math.max(0, Math.round(Number(live.videosCount) || 0));
  const engagementRate = Math.max(0, Math.min(100, Number(live.engagementRate) || 0));
  const source: YouTubeLiveSource =
    live.source === 'api_key_live' ? 'api_key_live' : 'oauth_live';

  try {
    await setDoc(doc(db, 'socialSnapshots', 'youtube'), {
      platformId: 'youtube',
      accountName,
      handle,
      followers,
      views,
      postsCount,
      engagementRate,
      source,
      updatedAt: serverTimestamp(),
      updatedBy: auth.currentUser.uid,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
