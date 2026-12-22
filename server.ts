import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import express from 'express';
import cookieParser from 'cookie-parser';
import { createServer as createViteServer } from 'vite';
import {
  SESSION_COOKIE_NAME,
  SOCIAL_PROVIDERS,
  SOCIAL_PROVIDER_LIST,
  STATE_COOKIE_NAME,
  LiveSocialMetricItem,
  buildProviderAuthorizeUrl,
  consumeOAuthState,
  createOAuthState,
  exchangeCodeForProviderToken,
  fetchLiveProviderAnalytics,
  getRedirectUri,
  getSessionTokens,
  isAllowedRequestOrigin,
  isValidSocialPlatform,
  removeProviderToken,
  renderOAuthCallbackHtml,
  saveProviderToken,
} from './server/socialOAuth.ts';
import {
  DEFAULT_YOUTUBE_HANDLE,
  fetchYouTubeLiveData,
  normalizeYouTubeChannelTarget,
} from './server/youtubeApi.ts';
import {
  getMarketingTrafficSnapshot,
  isValidTrafficChannel,
  recordWebsiteVisit,
} from './server/marketingTraffic.ts';

const app = express();
app.set('trust proxy', 1);
app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());

const UPLOADS_DIR = path.resolve('public', 'uploads');
const ALLOWED_UPLOAD_MIME_EXT: Record<string, { ext: string; kind: 'video' | 'image'; maxBytes: number }> = {
  'video/mp4': { ext: '.mp4', kind: 'video', maxBytes: 25 * 1024 * 1024 },
  'video/webm': { ext: '.webm', kind: 'video', maxBytes: 25 * 1024 * 1024 },
  'video/quicktime': { ext: '.mov', kind: 'video', maxBytes: 25 * 1024 * 1024 },
  'image/png': { ext: '.png', kind: 'image', maxBytes: 6 * 1024 * 1024 },
  'image/jpeg': { ext: '.jpg', kind: 'image', maxBytes: 6 * 1024 * 1024 },
  'image/webp': { ext: '.webp', kind: 'image', maxBytes: 6 * 1024 * 1024 },
};

app.use(
  '/uploads',
  express.static(UPLOADS_DIR, {
    index: false,
    fallthrough: true,
    setHeaders: (res) => {
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    },
  })
);

const BASE_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: true,
  sameSite: 'none' as const,
  path: '/',
};

const STATE_COOKIE_BASE = {
  httpOnly: true,
  secure: true,
  sameSite: 'none' as const,
  path: '/auth/callback',
};

function getProviderMissingVars(providerId: keyof typeof SOCIAL_PROVIDERS): string[] {
  const cfg = SOCIAL_PROVIDERS[providerId];
  const missing: string[] = [];
  if (!process.env[cfg.clientIdEnv]?.trim()) missing.push(cfg.clientIdEnv);
  if (!process.env[cfg.clientSecretEnv]?.trim()) missing.push(cfg.clientSecretEnv);
  return missing;
}

// 1. OAuth config & connection status for all 5 social platforms
app.get('/api/social/status', (req, res) => {
  const sid = req.cookies?.[SESSION_COOKIE_NAME] as string | undefined;
  const sessionTokens = getSessionTokens(sid);

  const youtubeApiKeyConfigured = Boolean(process.env['YOUTUBE_API_KEY']?.trim());
  const youtubeChannelHandle =
    process.env['YOUTUBE_CHANNEL_HANDLE']?.trim() || DEFAULT_YOUTUBE_HANDLE;

  const providers = SOCIAL_PROVIDER_LIST.map((cfg) => {
    const missingVars = getProviderMissingVars(cfg.id);
    const tokenEntry = sessionTokens[cfg.id];
    const configured =
      cfg.id === 'youtube'
        ? missingVars.length === 0 || youtubeApiKeyConfigured
        : missingVars.length === 0;
    return {
      platformId: cfg.id,
      displayName: cfg.displayName,
      arabicLabel: cfg.arabicLabel,
      configured,
      connected: Boolean(tokenEntry?.accessToken),
      connectedAt: tokenEntry?.connectedAt ?? null,
      missingVars,
      developerPortalUrl: cfg.developerPortalUrl,
    };
  });

  res.json({
    redirectUri: getRedirectUri('/auth/callback'),
    youtubeApiKeyConfigured,
    youtubeChannelHandle,
    providers,
  });
});

// 1b. Dedicated real-time YouTube Data API v3 endpoint (supports OAuth OR server-side YOUTUBE_API_KEY)
app.get('/api/youtube/live', async (req, res) => {
  const sid = req.cookies?.[SESSION_COOKIE_NAME] as string | undefined;
  const sessionTokens = getSessionTokens(sid);
  const accessToken = sessionTokens.youtube?.accessToken;
  const apiKey = process.env['YOUTUBE_API_KEY']?.trim();

  const rawHandle =
    typeof req.query['handle'] === 'string' ? req.query['handle'] : undefined;
  const defaultHandle =
    process.env['YOUTUBE_CHANNEL_HANDLE']?.trim() || DEFAULT_YOUTUBE_HANDLE;
  const targetInput = rawHandle && rawHandle.trim() ? rawHandle.trim() : defaultHandle;

  if (!normalizeYouTubeChannelTarget(targetInput)) {
    res.status(400).json({
      error: 'Invalid YouTube channel handle or ID format (use @handle or UC... ID).',
    });
    return;
  }

  const rawMax = Number(req.query['maxVideos'] ?? 8);
  const maxVideos = Number.isFinite(rawMax) ? Math.max(1, Math.min(20, Math.floor(rawMax))) : 8;
  const rawDays = Number(req.query['days'] ?? 30);
  const analyticsDays = Number.isFinite(rawDays) ? Math.max(1, Math.min(90, Math.floor(rawDays))) : 30;

  try {
    const data = await fetchYouTubeLiveData({
      accessToken,
      apiKey,
      channelTarget: targetInput,
      maxVideos,
      analyticsDays,
    });
    res.json(data);
  } catch (err) {
    res.status(502).json({
      configured: Boolean(accessToken || apiKey),
      connected: false,
      source: null,
      authMode: accessToken ? 'oauth' : apiKey ? 'api_key' : 'none',
      missingVars: accessToken || apiKey ? [] : ['YOUTUBE_API_KEY'],
      handle: targetInput,
      subscribers: 0,
      views: 0,
      videosCount: 0,
      engagementRate: 0,
      avgViewsPerVideo: 0,
      recentVideos: [],
      syncedAt: new Date().toISOString(),
      error:
        err instanceof Error
          ? err.message
          : 'Failed to fetch live YouTube Data API v3 metrics.',
    });
  }
});

// 2. Mint provider OAuth authorization URL with browser-bound CSRF nonce
app.get('/api/social/auth-url', (req, res) => {
  const provider = req.query['provider'];
  if (!isValidSocialPlatform(provider)) {
    res.status(400).json({ error: 'Unsupported social platform.' });
    return;
  }

  const { state, nonce } = createOAuthState(provider);
  const built = buildProviderAuthorizeUrl(provider, state);
  if ('error' in built) {
    res.status(400).json({
      error: built.error,
      missingVars: built.missingVars,
      redirectUri: getRedirectUri('/auth/callback'),
    });
    return;
  }

  res.cookie(STATE_COOKIE_NAME, nonce, {
    ...STATE_COOKIE_BASE,
    maxAge: 10 * 60 * 1000,
  });
  res.json({ url: built.url });
});

// 3. Unified OAuth callback (both with and without trailing slash)
app.get(['/auth/callback', '/auth/callback/'], async (req, res) => {
  const error = typeof req.query['error'] === 'string' ? req.query['error'] : undefined;
  const code = typeof req.query['code'] === 'string' ? req.query['code'] : undefined;
  const state = typeof req.query['state'] === 'string' ? req.query['state'] : undefined;
  const stateNonce = req.cookies?.[STATE_COOKIE_NAME] as string | undefined;

  res.clearCookie(STATE_COOKIE_NAME, STATE_COOKIE_BASE);

  const provider = consumeOAuthState(state, stateNonce);
  if (error || !code || !provider) {
    res
      .status(400)
      .type('html')
      .send(renderOAuthCallbackHtml(false, provider ?? undefined, error || 'Invalid or expired OAuth state'));
    return;
  }

  try {
    const { accessToken, refreshToken } = await exchangeCodeForProviderToken(
      provider,
      code
    );
    const existingSid = req.cookies?.[SESSION_COOKIE_NAME] as string | undefined;
    const sessionId =
      existingSid && existingSid.length >= 32
        ? existingSid
        : crypto.randomBytes(32).toString('hex');

    saveProviderToken(sessionId, provider, accessToken, refreshToken);
    res.cookie(SESSION_COOKIE_NAME, sessionId, {
      ...BASE_COOKIE_OPTIONS,
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });
    res.type('html').send(renderOAuthCallbackHtml(true, provider));
  } catch (err) {
    console.error('Social OAuth callback error:', err);
    res
      .status(500)
      .type('html')
      .send(
        renderOAuthCallbackHtml(
          false,
          provider,
          err instanceof Error ? err.message : 'Token exchange failed'
        )
      );
  }
});

// 4. Fetch live analytics across all connected social accounts
app.get('/api/social/analytics', async (req, res) => {
  const sid = req.cookies?.[SESSION_COOKIE_NAME] as string | undefined;
  const sessionTokens = getSessionTokens(sid);

  const youtubeApiKey = process.env['YOUTUBE_API_KEY']?.trim() || '';
  const youtubeChannelHandle =
    process.env['YOUTUBE_CHANNEL_HANDLE']?.trim() || DEFAULT_YOUTUBE_HANDLE;

  const results: LiveSocialMetricItem[] = await Promise.all(
    SOCIAL_PROVIDER_LIST.map(async (cfg): Promise<LiveSocialMetricItem> => {
      const missingVars = getProviderMissingVars(cfg.id);
      const tokenEntry = sessionTokens[cfg.id];
      const base = {
        platformId: cfg.id,
        displayName: cfg.displayName,
        arabicLabel: cfg.arabicLabel,
        configured:
          cfg.id === 'youtube'
            ? missingVars.length === 0 || Boolean(youtubeApiKey)
            : missingVars.length === 0,
        missingVars:
          cfg.id === 'youtube' && youtubeApiKey ? [] : missingVars,
        developerPortalUrl: cfg.developerPortalUrl,
      };

      if (cfg.id === 'youtube' && !tokenEntry?.accessToken && youtubeApiKey) {
        try {
          const yt = await fetchYouTubeLiveData({
            apiKey: youtubeApiKey,
            channelTarget: youtubeChannelHandle,
            maxVideos: 6,
          });
          return {
            ...base,
            connected: yt.connected,
            accountName: yt.channelTitle,
            handle: yt.handle,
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
        } catch (err) {
          return {
            ...base,
            connected: false,
            followers: 0,
            views: 0,
            postsCount: 0,
            engagementRate: 0,
            error:
              err instanceof Error
                ? err.message
                : 'Failed to fetch live YouTube channel stats',
          };
        }
      }

      if (!tokenEntry?.accessToken) {
        return {
          ...base,
          connected: false,
          followers: 0,
          views: 0,
          postsCount: 0,
          engagementRate: 0,
        };
      }

      try {
        const live = await fetchLiveProviderAnalytics(cfg.id, tokenEntry.accessToken);
        return { ...base, ...live };
      } catch (err) {
        return {
          ...base,
          connected: true,
          followers: 0,
          views: 0,
          postsCount: 0,
          engagementRate: 0,
          error: err instanceof Error ? err.message : 'Failed to fetch live analytics',
        };
      }
    })
  );

  res.json({
    redirectUri: getRedirectUri('/auth/callback'),
    fetchedAt: new Date().toISOString(),
    platforms: results,
  });
});

// 5. Disconnect a single social provider (Origin-protected CSRF defense)
app.post('/api/social/disconnect', (req, res) => {
  if (!isAllowedRequestOrigin(req.headers.origin)) {
    res.status(403).json({ error: 'Forbidden origin' });
    return;
  }
  const provider = (req.body as { provider?: unknown })?.provider;
  if (!isValidSocialPlatform(provider)) {
    res.status(400).json({ error: 'Invalid social provider' });
    return;
  }
  const sid = req.cookies?.[SESSION_COOKIE_NAME] as string | undefined;
  removeProviderToken(sid, provider);
  res.json({ ok: true, provider });
});

// 6. Secure admin media upload route (MP4/WebM/MOV videos up to 25MB, PNG/JPG/WebP images up to 6MB)
app.post(
  '/api/media/upload',
  express.raw({
    type: Object.keys(ALLOWED_UPLOAD_MIME_EXT),
    limit: '25mb',
  }),
  async (req, res) => {
    const reqOrigin = req.headers.origin;
    const reqHost = req.headers.host;
    let sameHostOrigin = false;
    if (reqOrigin && reqHost) {
      try {
        sameHostOrigin = new URL(reqOrigin).host === reqHost;
      } catch {
        sameHostOrigin = false;
      }
    }
    if (!isAllowedRequestOrigin(reqOrigin) && !sameHostOrigin) {
      res.status(403).json({ error: 'Forbidden origin' });
      return;
    }

    const rawContentType = (req.headers['content-type'] || '').split(';')[0].trim().toLowerCase();
    const spec = ALLOWED_UPLOAD_MIME_EXT[rawContentType];
    if (!spec) {
      res.status(415).json({
        error: 'Unsupported media format. Allowed: MP4, WebM, MOV videos or PNG, JPG, WebP images.',
      });
      return;
    }

    if (!Buffer.isBuffer(req.body) || req.body.length === 0) {
      res.status(400).json({ error: 'Empty upload payload.' });
      return;
    }

    if (req.body.length > spec.maxBytes) {
      res.status(413).json({
        error: `File exceeds maximum allowed size (${Math.round(spec.maxBytes / (1024 * 1024))}MB).`,
      });
      return;
    }

    try {
      await fs.mkdir(UPLOADS_DIR, { recursive: true });
      const fileName = `${spec.kind}-${crypto.randomBytes(12).toString('hex')}${spec.ext}`;
      const targetPath = path.resolve(UPLOADS_DIR, fileName);
      if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) {
        res.status(400).json({ error: 'Invalid upload destination.' });
        return;
      }

      await fs.writeFile(targetPath, req.body);
      res.status(201).json({
        ok: true,
        url: `/uploads/${fileName}`,
        kind: spec.kind,
        mimeType: rawContentType,
        sizeBytes: req.body.length,
      });
    } catch (err) {
      console.error('Media upload failed:', err);
      res.status(500).json({ error: 'Failed to store uploaded media file.' });
    }
  }
);

// 7. Privacy-safe website visitor & affiliate click tracking (Google Ads, SEO, Affiliate, Social, Direct)
app.post('/api/marketing/track-visit', async (req, res) => {
  const reqOrigin = req.headers.origin;
  const reqHost = req.headers.host;
  let sameHostOrigin = false;
  if (reqOrigin && reqHost) {
    try {
      sameHostOrigin = new URL(reqOrigin).host === reqHost;
    } catch {
      sameHostOrigin = false;
    }
  }
  if (reqOrigin && !isAllowedRequestOrigin(reqOrigin) && !sameHostOrigin) {
    res.status(403).json({ error: 'Forbidden origin' });
    return;
  }

  const body = (req.body ?? {}) as { channel?: unknown; marketerSlug?: unknown };
  if (!isValidTrafficChannel(body.channel)) {
    res.status(400).json({ error: 'Invalid traffic channel.' });
    return;
  }

  try {
    const store = await recordWebsiteVisit(body.channel, body.marketerSlug);
    res.json({
      ok: true,
      totals: store.totals,
      updatedAt: store.updatedAt,
    });
  } catch (err) {
    console.error('Failed to record marketing visit:', err);
    res.status(500).json({ error: 'Failed to record visit.' });
  }
});

app.get('/api/marketing/traffic', async (req, res) => {
  const rawDays = Number(req.query['days'] ?? 30);
  const days = Number.isFinite(rawDays) ? Math.max(7, Math.min(90, Math.floor(rawDays))) : 30;
  try {
    const snapshot = await getMarketingTrafficSnapshot(days);
    res.json(snapshot);
  } catch (err) {
    console.error('Failed to load marketing traffic snapshot:', err);
    res.status(500).json({ error: 'Failed to read traffic metrics.' });
  }
});

async function startServer() {
  const port = Number(process.env['PORT'] || 3000);
  if (process.env['NODE_ENV'] !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve('dist');
    app.use(express.static(distPath));
    app.get(/.*/, (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${port}`);
  });
}

startServer();
