import {
  detectTrafficChannelFromVisit,
  parseReferralFromSearch,
  type StoredReferralAttribution,
  type TrafficChannel,
} from './marketingAffiliate';

export type TrackingEventName =
  | 'ViewContent'
  | 'InitiateCheckout'
  | 'Purchase'
  | 'ContactWhatsApp'
  | 'PlayVideo'
  | 'CurrencySwitch'
  | 'SegmentSelect'
  | 'LeadConsult'
  | 'NewsletterSignup'
  | 'ToolCalculate'
  | 'SampleGraderSubmit'
  | 'LeadToolUnlock'
  | 'DownloadInvoice'
  | 'ThemeSwitch'
  | 'PricingPlanSelect'
  | 'PricingPaymentModeSwitch';

export interface UtmParams {
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_content?: string;
  utm_term?: string;
}

export interface TrackingPayload {
  event: TrackingEventName;
  timestamp: string;
  utm: UtmParams;
  data: Record<string, unknown>;
}

const UTM_STORAGE_KEY = 'qeshawy_utm_attribution_v1';
const REFERRAL_STORAGE_KEY = 'qeshawy_affiliate_ref_v1';
const VISIT_TRACKED_KEY = 'qeshawy_visit_tracked_v1';
const EVENT_LOG_KEY = 'qeshawy_tracking_events_v1';
const WHATSAPP_NUMBER = '201060623482';

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
    ttq?: { track?: (event: string, payload?: Record<string, unknown>) => void };
    gtag?: (...args: unknown[]) => void;
    dataLayer?: Array<Record<string, unknown>>;
  }
}

export function parseUtmParams(search: string): UtmParams {
  const params = new URLSearchParams(search);
  const keys: Array<keyof UtmParams> = [
    'utm_source',
    'utm_medium',
    'utm_campaign',
    'utm_content',
    'utm_term',
  ];

  const result: UtmParams = {};
  for (const key of keys) {
    const val = params.get(key)?.trim();
    if (val) {
      result[key] = val;
    }
  }
  return result;
}

export function captureUtmParams(): UtmParams {
  if (typeof window === 'undefined') return {};
  try {
    const fromUrl = parseUtmParams(window.location.search);
    if (Object.keys(fromUrl).length > 0) {
      window.sessionStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(fromUrl));
      return fromUrl;
    }
    const stored = window.sessionStorage.getItem(UTM_STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored) as UtmParams;
    }
  } catch {
    // Ignore storage access errors in restricted frames
  }
  return {};
}

export function getStoredUtmParams(): UtmParams {
  if (typeof window === 'undefined') return {};
  try {
    const stored = window.sessionStorage.getItem(UTM_STORAGE_KEY);
    return stored ? (JSON.parse(stored) as UtmParams) : {};
  } catch {
    return {};
  }
}

export function captureAffiliateAndTraffic(): {
  referral: StoredReferralAttribution | null;
  channel: TrafficChannel;
} {
  if (typeof window === 'undefined') {
    return { referral: null, channel: 'direct' };
  }
  const search = window.location.search || '';
  const referrer = typeof document !== 'undefined' ? document.referrer || '' : '';
  const channel = detectTrafficChannelFromVisit(search, referrer);
  const parsed = parseReferralFromSearch(search, referrer);

  let activeReferral: StoredReferralAttribution | null = null;
  try {
    if (parsed && (parsed.marketerSlug || parsed.discountCode || parsed.channel !== 'direct')) {
      window.localStorage.setItem(REFERRAL_STORAGE_KEY, JSON.stringify(parsed));
      activeReferral = parsed;
    } else {
      const saved = window.localStorage.getItem(REFERRAL_STORAGE_KEY);
      if (saved) {
        activeReferral = JSON.parse(saved) as StoredReferralAttribution;
      }
    }
  } catch {
    // Ignore storage quota issues
  }

  // Record one visit per tab session (or whenever an affiliate/paid campaign link is explicitly opened)
  try {
    const signature = `${channel}|${parsed?.marketerSlug || ''}|${search}`;
    const prevSig = window.sessionStorage.getItem(VISIT_TRACKED_KEY);
    if (prevSig !== signature && !window.location.pathname.startsWith('/admin')) {
      window.sessionStorage.setItem(VISIT_TRACKED_KEY, signature);
      void fetch('/api/marketing/track-visit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          channel,
          marketerSlug: parsed?.marketerSlug || activeReferral?.marketerSlug || '',
        }),
        keepalive: true,
      }).catch(() => {
        // Ignore offline/network tracking failures
      });
    }
  } catch {
    // Ignore tracking storage errors
  }

  return { referral: activeReferral, channel };
}

export function getStoredReferralAttribution(): StoredReferralAttribution | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(REFERRAL_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as StoredReferralAttribution) : null;
  } catch {
    return null;
  }
}

export function createTrackingPayload(
  event: TrackingEventName,
  data: Record<string, unknown> = {},
  utm: UtmParams = {}
): TrackingPayload {
  return {
    event,
    timestamp: new Date().toISOString(),
    utm,
    data,
  };
}

export function trackEvent(
  event: TrackingEventName,
  data: Record<string, unknown> = {}
): TrackingPayload {
  const utm = getStoredUtmParams();
  const payload = createTrackingPayload(event, data, utm);

  if (typeof window !== 'undefined') {
    const mergedData = { ...utm, ...data };

    // Meta Pixel dispatch
    if (typeof window.fbq === 'function') {
      window.fbq('track', event, mergedData);
    }

    // TikTok Pixel dispatch
    if (window.ttq && typeof window.ttq.track === 'function') {
      window.ttq.track(event, mergedData);
    }

    // Google Analytics 4 dispatch
    if (typeof window.gtag === 'function') {
      window.gtag('event', event, mergedData);
    } else if (Array.isArray(window.dataLayer)) {
      window.dataLayer.push({ event, ...mergedData });
    }

    // Store lightweight attribution trail in sessionStorage for QA / funnel continuity
    try {
      const existingRaw = window.sessionStorage.getItem(EVENT_LOG_KEY);
      const existing: TrackingPayload[] = existingRaw ? JSON.parse(existingRaw) : [];
      existing.push(payload);
      window.sessionStorage.setItem(EVENT_LOG_KEY, JSON.stringify(existing.slice(-30)));
    } catch {
      // Ignore storage quota issues
    }
  }

  return payload;
}

export function buildWhatsAppUrl(message: string, utm: UtmParams = {}): string {
  const utmTag = utm.utm_source ? `\n[المصدر: ${utm.utm_source}${utm.utm_campaign ? ` / ${utm.utm_campaign}` : ''}]` : '';
  const fullText = `${message.trim()}${utmTag}`;
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(fullText)}`;
}
