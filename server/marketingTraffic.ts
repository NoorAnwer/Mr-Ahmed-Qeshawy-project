import fs from 'node:fs/promises';
import path from 'node:path';

export type ServerTrafficChannel = 'google_ads' | 'seo' | 'affiliate' | 'social' | 'direct';

export interface DailyTrafficBucket {
  date: string;
  google_ads: number;
  seo: number;
  affiliate: number;
  social: number;
  direct: number;
}

export interface PersistedTrafficStore {
  totals: Record<ServerTrafficChannel, number>;
  marketerClicks: Record<string, number>;
  daily: Record<string, Omit<DailyTrafficBucket, 'date'>>;
  updatedAt: string;
}

const VALID_CHANNELS = new Set<ServerTrafficChannel>([
  'google_ads',
  'seo',
  'affiliate',
  'social',
  'direct',
]);

const DATA_DIR = path.resolve('.data');
const DATA_FILE = path.join(DATA_DIR, 'marketing-traffic.json');

const EMPTY_STORE = (): PersistedTrafficStore => ({
  totals: {
    google_ads: 0,
    seo: 0,
    affiliate: 0,
    social: 0,
    direct: 0,
  },
  marketerClicks: {},
  daily: {},
  updatedAt: new Date().toISOString(),
});

let memoryStore: PersistedTrafficStore | null = null;
let flushTimer: ReturnType<typeof setTimeout> | null = null;

function sanitizeSlug(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '')
    .slice(0, 64);
}

export function isValidTrafficChannel(value: unknown): value is ServerTrafficChannel {
  return typeof value === 'string' && VALID_CHANNELS.has(value as ServerTrafficChannel);
}

async function ensureLoaded(): Promise<PersistedTrafficStore> {
  if (memoryStore) return memoryStore;
  try {
    const raw = await fs.readFile(DATA_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<PersistedTrafficStore>;
    const base = EMPTY_STORE();
    if (parsed.totals && typeof parsed.totals === 'object') {
      for (const ch of VALID_CHANNELS) {
        const v = Number(parsed.totals[ch]);
        if (Number.isFinite(v) && v >= 0) base.totals[ch] = Math.floor(v);
      }
    }
    if (parsed.marketerClicks && typeof parsed.marketerClicks === 'object') {
      for (const [k, v] of Object.entries(parsed.marketerClicks)) {
        const slug = sanitizeSlug(k);
        const count = Number(v);
        if (slug && Number.isFinite(count) && count >= 0) {
          base.marketerClicks[slug] = Math.floor(count);
        }
      }
    }
    if (parsed.daily && typeof parsed.daily === 'object') {
      for (const [dateKey, counts] of Object.entries(parsed.daily)) {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey) || !counts || typeof counts !== 'object') continue;
        base.daily[dateKey] = {
          google_ads: Math.max(0, Math.floor(Number(counts.google_ads) || 0)),
          seo: Math.max(0, Math.floor(Number(counts.seo) || 0)),
          affiliate: Math.max(0, Math.floor(Number(counts.affiliate) || 0)),
          social: Math.max(0, Math.floor(Number(counts.social) || 0)),
          direct: Math.max(0, Math.floor(Number(counts.direct) || 0)),
        };
      }
    }
    base.updatedAt =
      typeof parsed.updatedAt === 'string' ? parsed.updatedAt : new Date().toISOString();
    memoryStore = base;
    return base;
  } catch {
    memoryStore = EMPTY_STORE();
    return memoryStore;
  }
}

function scheduleFlush(): void {
  if (flushTimer) return;
  flushTimer = setTimeout(async () => {
    flushTimer = null;
    if (!memoryStore) return;
    try {
      await fs.mkdir(DATA_DIR, { recursive: true });
      await fs.writeFile(DATA_FILE, JSON.stringify(memoryStore, null, 2), 'utf8');
    } catch (err) {
      console.error('Failed to persist marketing traffic store:', err);
    }
  }, 500);
}

export async function recordWebsiteVisit(
  channel: ServerTrafficChannel,
  marketerSlug?: unknown
): Promise<PersistedTrafficStore> {
  const store = await ensureLoaded();
  const today = new Date().toISOString().slice(0, 10);

  store.totals[channel] = (store.totals[channel] || 0) + 1;
  if (!store.daily[today]) {
    store.daily[today] = {
      google_ads: 0,
      seo: 0,
      affiliate: 0,
      social: 0,
      direct: 0,
    };
  }
  store.daily[today][channel] = (store.daily[today][channel] || 0) + 1;

  const cleanSlug = sanitizeSlug(marketerSlug);
  if (cleanSlug) {
    store.marketerClicks[cleanSlug] = (store.marketerClicks[cleanSlug] || 0) + 1;
  }

  // Keep max 90 days of daily buckets
  const sortedDates = Object.keys(store.daily).sort();
  if (sortedDates.length > 90) {
    for (const oldDate of sortedDates.slice(0, sortedDates.length - 90)) {
      delete store.daily[oldDate];
    }
  }

  store.updatedAt = new Date().toISOString();
  scheduleFlush();
  return store;
}

export async function getMarketingTrafficSnapshot(days = 30) {
  const store = await ensureLoaded();
  const safeDays = Math.max(7, Math.min(90, Math.floor(Number(days) || 30)));
  const daily: DailyTrafficBucket[] = [];
  const now = new Date();
  for (let i = safeDays - 1; i >= 0; i -= 1) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    const iso = d.toISOString().slice(0, 10);
    const bucket = store.daily[iso];
    daily.push({
      date: iso,
      google_ads: bucket?.google_ads ?? 0,
      seo: bucket?.seo ?? 0,
      affiliate: bucket?.affiliate ?? 0,
      social: bucket?.social ?? 0,
      direct: bucket?.direct ?? 0,
    });
  }
  return {
    totals: { ...store.totals },
    marketerClicks: { ...store.marketerClicks },
    daily,
    updatedAt: store.updatedAt,
  };
}
