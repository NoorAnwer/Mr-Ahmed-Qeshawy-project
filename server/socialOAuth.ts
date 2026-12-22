import crypto from 'node:crypto';
import { fetchYouTubeLiveData } from './youtubeApi.ts';

export type SocialPlatformId =
  | 'youtube'
  | 'meta'
  | 'linkedin'
  | 'tiktok'
  | 'snapchat';

export interface SocialProviderConfig {
  id: SocialPlatformId;
  displayName: string;
  arabicLabel: string;
  clientIdEnv: string;
  clientSecretEnv: string;
  authorizeUrl: string;
  tokenUrl: string;
  scope: string;
  developerPortalUrl: string;
}

export const SOCIAL_PROVIDERS: Record<SocialPlatformId, SocialProviderConfig> = {
  youtube: {
    id: 'youtube',
    displayName: 'YouTube',
    arabicLabel: 'يوتيوب (YouTube Studio)',
    clientIdEnv: 'YOUTUBE_CLIENT_ID',
    clientSecretEnv: 'YOUTUBE_CLIENT_SECRET',
    authorizeUrl: 'https://accounts.google.com/o/oauth2/v2/auth',
    tokenUrl: 'https://oauth2.googleapis.com/token',
    scope:
      'https://www.googleapis.com/auth/youtube.readonly https://www.googleapis.com/auth/yt-analytics.readonly',
    developerPortalUrl: 'https://console.cloud.google.com/apis/credentials',
  },
  meta: {
    id: 'meta',
    displayName: 'Instagram & Facebook (Meta)',
    arabicLabel: 'إنستغرام وفيسبوك (Meta)',
    clientIdEnv: 'META_CLIENT_ID',
    clientSecretEnv: 'META_CLIENT_SECRET',
    authorizeUrl: 'https://www.facebook.com/v21.0/dialog/oauth',
    tokenUrl: 'https://graph.facebook.com/v21.0/oauth/access_token',
    scope: 'pages_show_list,pages_read_engagement,instagram_basic,instagram_manage_insights',
    developerPortalUrl: 'https://developers.facebook.com/apps/',
  },
  linkedin: {
    id: 'linkedin',
    displayName: 'LinkedIn',
    arabicLabel: 'لينكدإن (LinkedIn)',
    clientIdEnv: 'LINKEDIN_CLIENT_ID',
    clientSecretEnv: 'LINKEDIN_CLIENT_SECRET',
    authorizeUrl: 'https://www.linkedin.com/oauth/v2/authorization',
    tokenUrl: 'https://www.linkedin.com/oauth/v2/accessToken',
    scope: 'openid profile email',
    developerPortalUrl: 'https://www.linkedin.com/developers/apps',
  },
  tiktok: {
    id: 'tiktok',
    displayName: 'TikTok',
    arabicLabel: 'تيك توك (TikTok)',
    clientIdEnv: 'TIKTOK_CLIENT_ID',
    clientSecretEnv: 'TIKTOK_CLIENT_SECRET',
    authorizeUrl: 'https://www.tiktok.com/v2/auth/authorize/',
    tokenUrl: 'https://open.tiktokapis.com/v2/oauth/token/',
    scope: 'user.info.basic,user.info.stats',
    developerPortalUrl: 'https://developers.tiktok.com/apps/',
  },
  snapchat: {
    id: 'snapchat',
    displayName: 'Snapchat',
    arabicLabel: 'سناب شات (Snapchat)',
    clientIdEnv: 'SNAPCHAT_CLIENT_ID',
    clientSecretEnv: 'SNAPCHAT_CLIENT_SECRET',
    authorizeUrl: 'https://accounts.snapchat.com/accounts/oauth2/auth',
    tokenUrl: 'https://accounts.snapchat.com/accounts/oauth2/token',
    scope: 'snapchat-marketing-api',
    developerPortalUrl: 'https://business.snapchat.com/',
  },
};

export const SOCIAL_PROVIDER_LIST: SocialProviderConfig[] = [
  SOCIAL_PROVIDERS.youtube,
  SOCIAL_PROVIDERS.meta,
  SOCIAL_PROVIDERS.linkedin,
  SOCIAL_PROVIDERS.tiktok,
  SOCIAL_PROVIDERS.snapchat,
];

export function isValidSocialPlatform(value: unknown): value is SocialPlatformId {
  return (
    typeof value === 'string' &&
    Object.prototype.hasOwnProperty.call(SOCIAL_PROVIDERS, value)
  );
}

const STATE_TTL_MS = 10 * 60 * 1000;
const MAX_PENDING_STATES = 1000;
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const MAX_SESSIONS = 5000;

interface PendingStateEntry {
  provider: SocialPlatformId;
  nonceHash: string;
  expiresAt: number;
}

export interface ProviderTokenEntry {
  accessToken: string;
  refreshToken?: string;
  connectedAt: string;
}

interface SessionEntry {
  tokens: Partial<Record<SocialPlatformId, ProviderTokenEntry>>;
  expiresAt: number;
}

const globalStore = globalThis as typeof globalThis & {
  __qeshawyPendingStates?: Map<string, PendingStateEntry>;
  __qeshawySocialSessions?: Map<string, SessionEntry>;
};

const pendingStates = (globalStore.__qeshawyPendingStates ??= new Map());
const sessions = (globalStore.__qeshawySocialSessions ??= new Map());

export const STATE_COOKIE_NAME = 'oauth_state_nonce';
export const SESSION_COOKIE_NAME = 'oauth_session';

export function getAppUrl(): string {
  const raw = process.env['APP_URL'] || 'http://localhost:3000';
  return raw.replace(/\/+$/, '');
}

export function getExpectedOrigin(): string {
  return new URL(getAppUrl()).origin;
}

export function isAllowedRequestOrigin(originHeader: string | undefined): boolean {
  if (!originHeader) return false;
  return originHeader === getExpectedOrigin();
}

export function getRedirectUri(callbackPath = '/auth/callback'): string {
  return `${getAppUrl()}${callbackPath}`;
}

function sha256Hex(value: string): string {
  return crypto.createHash('sha256').update(value, 'utf8').digest('hex');
}

export function createOAuthState(provider: SocialPlatformId): {
  state: string;
  nonce: string;
} {
  const now = Date.now();
  for (const [key, entry] of pendingStates.entries()) {
    if (entry.expiresAt <= now) pendingStates.delete(key);
  }
  while (pendingStates.size >= MAX_PENDING_STATES) {
    const oldestKey = pendingStates.keys().next().value;
    if (!oldestKey) break;
    pendingStates.delete(oldestKey);
  }
  const state = crypto.randomBytes(32).toString('hex');
  const nonce = crypto.randomBytes(32).toString('hex');
  pendingStates.set(state, {
    provider,
    nonceHash: sha256Hex(nonce),
    expiresAt: now + STATE_TTL_MS,
  });
  return { state, nonce };
}

export function consumeOAuthState(
  incomingState: string | undefined,
  cookieNonce: string | undefined
): SocialPlatformId | null {
  if (!incomingState || !cookieNonce) return null;
  const entry = pendingStates.get(incomingState);
  if (!entry) return null;
  pendingStates.delete(incomingState);
  if (entry.expiresAt <= Date.now()) return null;

  const expectedBuf = Buffer.from(entry.nonceHash, 'utf8');
  const actualBuf = Buffer.from(sha256Hex(cookieNonce), 'utf8');
  const valid =
    expectedBuf.length === actualBuf.length &&
    crypto.timingSafeEqual(expectedBuf, actualBuf);

  return valid ? entry.provider : null;
}

export function saveProviderToken(
  sessionId: string,
  provider: SocialPlatformId,
  accessToken: string,
  refreshToken?: string
): void {
  const now = Date.now();
  for (const [key, entry] of sessions.entries()) {
    if (entry.expiresAt <= now) sessions.delete(key);
  }
  while (sessions.size >= MAX_SESSIONS) {
    const oldestKey = sessions.keys().next().value;
    if (!oldestKey) break;
    sessions.delete(oldestKey);
  }

  const existing = sessions.get(sessionId);
  const nextTokens: Partial<Record<SocialPlatformId, ProviderTokenEntry>> = {
    ...(existing?.tokens ?? {}),
    [provider]: {
      accessToken,
      refreshToken,
      connectedAt: new Date().toISOString(),
    },
  };
  sessions.set(sessionId, {
    tokens: nextTokens,
    expiresAt: now + SESSION_TTL_MS,
  });
}

export function getSessionTokens(
  sessionId: string | undefined
): Partial<Record<SocialPlatformId, ProviderTokenEntry>> {
  if (!sessionId) return {};
  const entry = sessions.get(sessionId);
  if (!entry) return {};
  if (entry.expiresAt <= Date.now()) {
    sessions.delete(sessionId);
    return {};
  }
  return entry.tokens;
}

export function removeProviderToken(
  sessionId: string | undefined,
  provider: SocialPlatformId
): void {
  if (!sessionId) return;
  const entry = sessions.get(sessionId);
  if (!entry) return;
  delete entry.tokens[provider];
}

export function buildProviderAuthorizeUrl(
  provider: SocialPlatformId,
  state: string
): { url: string } | { error: string; missingVars: string[] } {
  const cfg = SOCIAL_PROVIDERS[provider];
  const clientId = process.env[cfg.clientIdEnv]?.trim();
  const clientSecret = process.env[cfg.clientSecretEnv]?.trim();
  const missingVars: string[] = [];
  if (!clientId) missingVars.push(cfg.clientIdEnv);
  if (!clientSecret) missingVars.push(cfg.clientSecretEnv);

  if (missingVars.length > 0 || !clientId) {
    return {
      error: `Missing OAuth credentials for ${cfg.displayName}. Configure ${missingVars.join(', ')} in Settings > Secrets.`,
      missingVars,
    };
  }

  const redirectUri = getRedirectUri('/auth/callback');
  const params = new URLSearchParams();

  if (provider === 'tiktok') {
    params.set('client_key', clientId);
    params.set('redirect_uri', redirectUri);
    params.set('response_type', 'code');
    params.set('scope', cfg.scope);
    params.set('state', state);
  } else if (provider === 'youtube') {
    params.set('client_id', clientId);
    params.set('redirect_uri', redirectUri);
    params.set('response_type', 'code');
    params.set('scope', cfg.scope);
    params.set('access_type', 'offline');
    params.set('prompt', 'consent');
    params.set('state', state);
  } else {
    params.set('client_id', clientId);
    params.set('redirect_uri', redirectUri);
    params.set('response_type', 'code');
    params.set('scope', cfg.scope);
    params.set('state', state);
  }

  return { url: `${cfg.authorizeUrl}?${params.toString()}` };
}

export async function exchangeCodeForProviderToken(
  provider: SocialPlatformId,
  code: string
): Promise<{ accessToken: string; refreshToken?: string }> {
  const cfg = SOCIAL_PROVIDERS[provider];
  const clientId = process.env[cfg.clientIdEnv]?.trim() || '';
  const clientSecret = process.env[cfg.clientSecretEnv]?.trim() || '';
  const redirectUri = getRedirectUri('/auth/callback');

  const bodyParams = new URLSearchParams({
    grant_type: 'authorization_code',
    code,
    redirect_uri: redirectUri,
  });

  if (provider === 'tiktok') {
    bodyParams.set('client_key', clientId);
    bodyParams.set('client_secret', clientSecret);
  } else {
    bodyParams.set('client_id', clientId);
    bodyParams.set('client_secret', clientSecret);
  }

  const resp = await fetch(cfg.tokenUrl, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: bodyParams,
  });

  const text = await resp.text();
  let data: Record<string, unknown> = {};
  try {
    data = JSON.parse(text) as Record<string, unknown>;
  } catch {
    throw new Error(`Invalid token response from ${cfg.displayName}`);
  }

  const nestedData =
    typeof data['data'] === 'object' && data['data'] !== null
      ? (data['data'] as Record<string, unknown>)
      : null;

  const accessToken =
    (typeof data['access_token'] === 'string' && data['access_token']) ||
    (nestedData && typeof nestedData['access_token'] === 'string'
      ? nestedData['access_token']
      : '');

  const refreshToken =
    (typeof data['refresh_token'] === 'string' && data['refresh_token']) ||
    (nestedData && typeof nestedData['refresh_token'] === 'string'
      ? nestedData['refresh_token']
      : undefined);

  if (!resp.ok || !accessToken) {
    const errMsg =
      (typeof data['error_description'] === 'string' && data['error_description']) ||
      (typeof data['error'] === 'string' && data['error']) ||
      `Token exchange failed for ${cfg.displayName}`;
    throw new Error(errMsg);
  }

  return { accessToken, refreshToken };
}

export interface LiveSocialMetricItem {
  platformId: SocialPlatformId;
  displayName: string;
  arabicLabel: string;
  connected: boolean;
  configured: boolean;
  missingVars: string[];
  developerPortalUrl: string;
  accountName?: string;
  handle?: string;
  avatarUrl?: string;
  followers: number;
  views: number;
  postsCount: number;
  engagementRate: number;
  syncedAt?: string;
  recentPosts?: Array<{
    title: string;
    views: number;
    likes: number;
    publishedAt?: string;
  }>;
  error?: string;
}

export async function fetchLiveProviderAnalytics(
  provider: SocialPlatformId,
  accessToken: string
): Promise<Omit<LiveSocialMetricItem, 'displayName' | 'arabicLabel' | 'configured' | 'missingVars' | 'developerPortalUrl'>> {
  const syncedAt = new Date().toISOString();

  if (provider === 'youtube') {
    const yt = await fetchYouTubeLiveData({
      accessToken,
      maxVideos: 6,
      analyticsDays: 30,
    });
    return {
      platformId: 'youtube',
      connected: yt.connected,
      accountName: yt.channelTitle || 'YouTube Channel',
      handle: yt.handle || '@qeshawy',
      avatarUrl: yt.avatarUrl,
      followers: yt.subscribers,
      views: yt.views,
      postsCount: yt.videosCount,
      engagementRate: yt.engagementRate,
      syncedAt: yt.syncedAt,
      recentPosts: yt.recentVideos.map((v) => ({
        title: v.title,
        views: v.views,
        likes: v.likes,
        publishedAt: v.publishedAt,
      })),
    };
  }

  if (provider === 'meta') {
    const resp = await fetch(
      'https://graph.facebook.com/v21.0/me/accounts?fields=id,name,followers_count,fan_count,instagram_business_account{id,username,name,followers_count,media_count}',
      { headers: { Authorization: `Bearer ${accessToken}` } }
    );
    const json = (await resp.json()) as {
      data?: Array<{
        name?: string;
        followers_count?: number;
        fan_count?: number;
        instagram_business_account?: {
          username?: string;
          name?: string;
          followers_count?: number;
          media_count?: number;
        };
      }>;
      error?: { message?: string };
    };
    if (!resp.ok) {
      throw new Error(json.error?.message || 'Failed to read Meta Pages/Instagram insights');
    }
    const page = json.data?.[0];
    const ig = page?.instagram_business_account;
    const followers = (ig?.followers_count ?? 0) + (page?.followers_count ?? page?.fan_count ?? 0);
    const postsCount = ig?.media_count ?? 0;

    return {
      platformId: 'meta',
      connected: true,
      accountName: ig?.name || page?.name || 'Meta Business Account',
      handle: ig?.username ? `@${ig.username}` : page?.name || 'Meta Page',
      followers,
      views: 0,
      postsCount,
      engagementRate: 0,
      syncedAt,
    };
  }

  if (provider === 'linkedin') {
    const resp = await fetch('https://api.linkedin.com/v2/userinfo', {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    const json = (await resp.json()) as {
      name?: string;
      email?: string;
      picture?: string;
      message?: string;
    };
    if (!resp.ok) {
      throw new Error(json.message || 'Failed to fetch LinkedIn profile');
    }
    return {
      platformId: 'linkedin',
      connected: true,
      accountName: json.name || 'LinkedIn Profile',
      handle: json.email || 'LinkedIn',
      avatarUrl: json.picture,
      followers: 0,
      views: 0,
      postsCount: 0,
      engagementRate: 0,
      syncedAt,
    };
  }

  if (provider === 'tiktok') {
    const resp = await fetch(
      'https://open.tiktokapis.com/v2/user/info/?fields=open_id,display_name,username,avatar_url,follower_count,likes_count,video_count',
      { headers: { Authorization: `Bearer ${accessToken}` } }
    );
    const json = (await resp.json()) as {
      data?: {
        user?: {
          display_name?: string;
          username?: string;
          avatar_url?: string;
          follower_count?: number;
          likes_count?: number;
          video_count?: number;
        };
      };
      error?: { message?: string };
    };
    if (!resp.ok || !json.data?.user) {
      throw new Error(json.error?.message || 'Failed to fetch TikTok creator stats');
    }
    const u = json.data.user;
    const followers = Number(u.follower_count || 0);
    const likes = Number(u.likes_count || 0);
    const postsCount = Number(u.video_count || 0);
    const engagementRate =
      followers > 0 && postsCount > 0
        ? Number(Math.min(100, (likes / (followers * postsCount)) * 100).toFixed(2))
        : 0;

    return {
      platformId: 'tiktok',
      connected: true,
      accountName: u.display_name || 'TikTok Creator',
      handle: u.username ? `@${u.username}` : '@tiktok',
      avatarUrl: u.avatar_url,
      followers,
      views: likes,
      postsCount,
      engagementRate,
      syncedAt,
    };
  }

  // Snapchat
  const resp = await fetch('https://adsapi.snapchat.com/v1/me', {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  const json = (await resp.json()) as {
    me?: { display_name?: string; email?: string };
    request_status?: string;
  };
  if (!resp.ok) {
    throw new Error('Failed to fetch Snapchat account metrics');
  }
  return {
    platformId: 'snapchat',
    connected: true,
    accountName: json.me?.display_name || 'Snapchat Business',
    handle: json.me?.email || 'Snapchat',
    followers: 0,
    views: 0,
    postsCount: 0,
    engagementRate: 0,
    syncedAt,
  };
}

export function renderOAuthCallbackHtml(
  success: boolean,
  provider?: SocialPlatformId,
  errorMessage?: string
): string {
  const payload = success
    ? { type: 'OAUTH_AUTH_SUCCESS', provider }
    : {
        type: 'OAUTH_AUTH_ERROR',
        provider,
        error: errorMessage || 'Authentication failed',
      };
  const safeJson = JSON.stringify(payload).replace(/</g, '\\u003c');
  const statusText = success
    ? 'تم ربط الحساب بنجاح. سيتم إغلاق هذه النافذة تلقائياً...'
    : 'تعذّر إتمام الربط. يمكنك إغلاق هذه النافذة والمحاولة مرة أخرى.';

  return `<!doctype html>
<html lang="ar" dir="rtl">
  <head><meta charset="utf-8" /><title>ربط حساب السوشيال ميديا — Qeshawy</title></head>
  <body style="font-family:system-ui,sans-serif;padding:32px;text-align:center;color:#0F172A;background:#F8FAFC;">
    <script>
      (function () {
        var msg = ${safeJson};
        if (window.opener) {
          window.opener.postMessage(msg, window.location.origin);
          window.close();
        } else {
          window.location.href = '/admin';
        }
      })();
    </script>
    <p>${statusText}</p>
  </body>
</html>`;
}
