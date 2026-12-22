import { jsPDF } from 'jspdf';
import type { CheckoutPlan } from './pricing';
import type { OrderLeadRecord } from './crmLeads';
import type { UtmParams } from './tracking';

export type TrafficChannel = 'google_ads' | 'seo' | 'affiliate' | 'social' | 'direct';
export type CourseDiscountScope = 'all' | CheckoutPlan['id'];

export interface AffiliateMarketer {
  id: string;
  name: string;
  slug: string;
  email: string;
  phone: string;
  discountCode: string;
  discountPercent: number;
  commissionPercent: number;
  active: boolean;
  courseScope: CourseDiscountScope;
  expiresAt: string;
  maxUses: number;
  notes: string;
  clicks: number;
  createdAt: string;
}

export interface DiscountCodeItem {
  id: string;
  code: string;
  label: string;
  discountPercent: number;
  active: boolean;
  courseScope: CourseDiscountScope;
  expiresAt: string;
  maxUses: number;
  affiliateId: string;
  affiliateName: string;
  createdAt: string;
}

export interface TrafficSourceMetrics {
  googleAdsVisitors: number;
  googleAdsClicks: number;
  googleAdsSpendUsd: number;
  seoVisitors: number;
  seoImpressions: number;
  seoAvgPosition: number;
  socialVisitors: number;
  affiliateVisitors: number;
  directVisitors: number;
  googleAdsTagId: string;
  ga4MeasurementId: string;
  updatedAt: string;
}

export interface MarketingDailyPoint {
  date: string;
  label: string;
  salesUsd: number;
  ordersCount: number;
  googleAdsVisitors: number;
  seoVisitors: number;
  affiliateVisitors: number;
  socialVisitors: number;
  directVisitors: number;
}

export interface MarketingSectionData {
  baseSiteUrl: string;
  marketers: AffiliateMarketer[];
  discountCodes: DiscountCodeItem[];
  trafficStats: TrafficSourceMetrics;
  dailyTraffic: MarketingDailyPoint[];
}

export interface StoredReferralAttribution {
  marketerId: string;
  marketerSlug: string;
  marketerName: string;
  discountCode: string;
  channel: TrafficChannel;
  utmSource: string;
  utmMedium: string;
  utmCampaign: string;
  capturedAt: string;
}

export interface LiveTrafficApiPayload {
  totals: Record<TrafficChannel, number>;
  marketerClicks: Record<string, number>;
  daily: Array<{
    date: string;
    google_ads: number;
    seo: number;
    affiliate: number;
    social: number;
    direct: number;
  }>;
  updatedAt: string;
}

export interface AppliedDiscountResult {
  valid: boolean;
  code: string;
  discountPercent: number;
  originalPriceUsd: number;
  discountAmountUsd: number;
  finalPriceUsd: number;
  affiliateId: string;
  affiliateName: string;
  affiliateSlug: string;
  label: string;
  error?: string;
}

export interface MarketerBuyerEntry {
  orderId: string;
  buyerName: string;
  email: string;
  phone: string;
  planName: string;
  planId: CheckoutPlan['id'];
  location: string;
  purchasedAtIso: string;
  issuedAt: string;
  paymentMethodLabel: string;
  originalPriceUsd: number;
  discountCode: string;
  discountPercent: number;
  discountAmountUsd: number;
  paidUsd: number;
  currency: string;
  amountLocal: number;
  commissionUsd: number;
  status: string;
}

export interface MarketerProfileSummary {
  marketer: AffiliateMarketer;
  affiliateLink: string;
  buyers: MarketerBuyerEntry[];
  ordersCount: number;
  paidOrdersCount: number;
  grossRevenueUsd: number;
  discountGivenUsd: number;
  netRevenueUsd: number;
  commissionUsd: number;
  clicksTotal: number;
  conversionRatePct: number;
  topLocations: Array<{ location: string; count: number }>;
  lastSaleAt: string;
}

export interface ChannelBreakdownRow {
  channel: TrafficChannel;
  label: string;
  arabicLabel: string;
  color: string;
  visitors: number;
  orders: number;
  revenueUsd: number;
  conversionRatePct: number;
}

export const TRAFFIC_CHANNEL_META: Record<
  TrafficChannel,
  { label: string; arabicLabel: string; color: string }
> = {
  google_ads: {
    label: 'Google Ads',
    arabicLabel: 'إعلانات جوجل (Google Ads)',
    color: '#029CE2',
  },
  seo: {
    label: 'SEO Organic',
    arabicLabel: 'البحث العضوي (SEO)',
    color: '#059669',
  },
  affiliate: {
    label: 'Affiliate Links',
    arabicLabel: 'روابط المسوّقين',
    color: '#7C3AED',
  },
  social: {
    label: 'Social Media',
    arabicLabel: 'السوشيال ميديا',
    color: '#F59E0B',
  },
  direct: {
    label: 'Direct',
    arabicLabel: 'زيارات مباشرة',
    color: '#475569',
  },
};

export const COURSE_SCOPE_OPTIONS: Array<{ value: CourseDiscountScope; label: string }> = [
  { value: 'all', label: 'All Courses & Plans' },
  { value: 'starter-toolkit', label: 'Starter Toolkit ($29)' },
  { value: 'advanced-self', label: 'Advanced Self-Paced ($149)' },
  { value: 'advanced-cohort', label: 'Advanced Cohort ($249)' },
];

export const DEFAULT_MARKETING_DATA: MarketingSectionData = {
  baseSiteUrl: 'https://qeshawy.com',
  marketers: [
    {
      id: 'mkt-cairo-growth',
      name: 'Ahmed Hassan',
      slug: 'ahmed-hassan',
      email: 'ahmed.partner@qeshawy.com',
      phone: '+201012345678',
      discountCode: 'AHMED15',
      discountPercent: 15,
      commissionPercent: 20,
      active: true,
      courseScope: 'all',
      expiresAt: '',
      maxUses: 200,
      notes: 'Cairo performance media buyer partner.',
      clicks: 0,
      createdAt: '2026-10-01',
    },
    {
      id: 'mkt-riyadh-pmo',
      name: 'Sara Al-Qahtani',
      slug: 'sara-alqahtani',
      email: 'sara.partner@qeshawy.com',
      phone: '+966501234567',
      discountCode: 'SARA20',
      discountPercent: 20,
      commissionPercent: 18,
      active: true,
      courseScope: 'all',
      expiresAt: '',
      maxUses: 150,
      notes: 'Riyadh PMO & LinkedIn B2B ambassador.',
      clicks: 0,
      createdAt: '2026-10-05',
    },
    {
      id: 'mkt-dubai-exec',
      name: 'Omar Al-Mansouri',
      slug: 'omar-almansouri',
      email: 'omar.partner@qeshawy.com',
      phone: '+971501234567',
      discountCode: 'OMAR10',
      discountPercent: 10,
      commissionPercent: 15,
      active: true,
      courseScope: 'all',
      expiresAt: '',
      maxUses: 100,
      notes: 'Dubai executive workshops referral link.',
      clicks: 0,
      createdAt: '2026-10-12',
    },
  ],
  discountCodes: [
    {
      id: 'code-qeshawy10',
      code: 'QESHAWY10',
      label: 'Official Welcome Offer',
      discountPercent: 10,
      active: true,
      courseScope: 'all',
      expiresAt: '',
      maxUses: 500,
      affiliateId: '',
      affiliateName: '',
      createdAt: '2026-10-01',
    },
    {
      id: 'code-cairo15',
      code: 'CAIRO15',
      label: 'Cairo Launch Campaign',
      discountPercent: 15,
      active: true,
      courseScope: 'all',
      expiresAt: '',
      maxUses: 200,
      affiliateId: '',
      affiliateName: '',
      createdAt: '2026-10-10',
    },
  ],
  trafficStats: {
    googleAdsVisitors: 0,
    googleAdsClicks: 0,
    googleAdsSpendUsd: 0,
    seoVisitors: 0,
    seoImpressions: 0,
    seoAvgPosition: 0,
    socialVisitors: 0,
    affiliateVisitors: 0,
    directVisitors: 0,
    googleAdsTagId: '',
    ga4MeasurementId: '',
    updatedAt: '',
  },
  dailyTraffic: [],
};

const ARABIC_TRANSLIT_MAP: Record<string, string> = {
  ا: 'a',
  أ: 'a',
  إ: 'e',
  آ: 'a',
  ب: 'b',
  ت: 't',
  ث: 'th',
  ج: 'g',
  ح: 'h',
  خ: 'kh',
  د: 'd',
  ذ: 'dh',
  ر: 'r',
  ز: 'z',
  س: 's',
  ش: 'sh',
  ص: 's',
  ض: 'd',
  ط: 't',
  ظ: 'z',
  ع: 'a',
  غ: 'gh',
  ف: 'f',
  ق: 'q',
  ك: 'k',
  ل: 'l',
  م: 'm',
  ن: 'n',
  ه: 'h',
  ة: 'a',
  و: 'w',
  ي: 'y',
  ى: 'a',
  ئ: 'e',
  ؤ: 'o',
  ء: '',
};

function clampNumber(val: unknown, min: number, max: number, fallback = 0): number {
  const num = Number(val);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(min, Math.min(max, num));
}

function clampString(val: unknown, maxLen: number, fallback = ''): string {
  const str = typeof val === 'string' ? val.trim() : '';
  return (str || fallback).slice(0, maxLen);
}

export function slugifyMarketerName(rawName: string): string {
  const transliterated = Array.from(rawName.trim())
    .map((ch) => ARABIC_TRANSLIT_MAP[ch] ?? ch)
    .join('');
  const slug = transliterated
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return slug || 'partner';
}

export function normalizePromoCode(raw: string): string {
  return raw
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9_-]/g, '')
    .slice(0, 24);
}

export function generateDiscountCode(
  nameOrLabel: string,
  discountPercent: number,
  existingCodes: string[] = []
): string {
  const pct = Math.max(1, Math.min(95, Math.round(discountPercent || 10)));
  const slugBase = slugifyMarketerName(nameOrLabel)
    .replace(/-/g, '')
    .toUpperCase()
    .slice(0, 6);
  const prefix = slugBase.length >= 3 ? slugBase : 'QSH';
  const taken = new Set(existingCodes.map((c) => normalizePromoCode(c)));

  const candidate = `${prefix}${pct}`;
  if (!taken.has(candidate)) return candidate;

  for (let i = 2; i <= 99; i += 1) {
    const next = `${prefix}${pct}-${i}`;
    if (!taken.has(next)) return next;
  }

  return `${prefix}${pct}-${Math.floor(100 + Math.random() * 899)}`;
}

export function resolveSafeBaseSiteUrl(rawUrl?: string): string {
  const candidate = (rawUrl || '').trim();
  if (candidate) {
    try {
      const parsed = new URL(candidate);
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
        return `${parsed.origin}${parsed.pathname.replace(/\/+$/, '')}`;
      }
    } catch {
      // Fallback below
    }
  }
  if (typeof window !== 'undefined' && window.location?.origin) {
    return window.location.origin;
  }
  return 'https://qeshawy.com';
}

export function buildAffiliateLink(
  baseUrl: string,
  marketer: Pick<AffiliateMarketer, 'name' | 'slug' | 'discountCode'>
): string {
  const safeBase = resolveSafeBaseSiteUrl(baseUrl);
  const slug = slugifyMarketerName(marketer.slug || marketer.name);
  const url = new URL(`${safeBase}/`);
  url.searchParams.set('ref', slug);
  url.searchParams.set('marketer', marketer.name.trim() || slug);
  if (marketer.discountCode.trim()) {
    url.searchParams.set('code', normalizePromoCode(marketer.discountCode));
  }
  url.searchParams.set('utm_source', 'affiliate');
  url.searchParams.set('utm_medium', 'referral');
  url.searchParams.set('utm_campaign', slug);
  return url.toString();
}

export function detectTrafficChannelFromVisit(
  search: string,
  referrer = ''
): TrafficChannel {
  const params = new URLSearchParams(search);
  const utmSource = (params.get('utm_source') || '').toLowerCase();
  const utmMedium = (params.get('utm_medium') || '').toLowerCase();
  const hasGclid = Boolean(
    params.get('gclid') || params.get('gbraid') || params.get('wbraid')
  );
  const hasRef = Boolean(params.get('ref') || params.get('aff') || params.get('marketer'));

  if (hasRef || utmSource === 'affiliate' || utmMedium === 'affiliate') {
    return 'affiliate';
  }

  if (
    hasGclid ||
    ((utmSource.includes('google') || utmSource === 'adwords') &&
      (utmMedium.includes('cpc') ||
        utmMedium.includes('ppc') ||
        utmMedium.includes('paid') ||
        utmMedium.includes('ads')))
  ) {
    return 'google_ads';
  }

  if (utmMedium === 'organic' || utmSource === 'seo') {
    return 'seo';
  }

  if (
    utmSource &&
    ['facebook', 'meta', 'instagram', 'tiktok', 'snapchat', 'linkedin', 'youtube', 'twitter', 'x'].some(
      (s) => utmSource.includes(s)
    )
  ) {
    return 'social';
  }

  const refLower = referrer.toLowerCase();
  if (refLower) {
    if (
      /(google\.|bing\.com|yahoo\.com|duckduckgo\.com|yandex\.|baidu\.com)/.test(
        refLower
      )
    ) {
      return 'seo';
    }
    if (
      /(facebook\.com|instagram\.com|tiktok\.com|linkedin\.com|youtube\.com|snapchat\.com|t\.co|x\.com)/.test(
        refLower
      )
    ) {
      return 'social';
    }
  }

  return 'direct';
}

export function parseReferralFromSearch(
  search: string,
  referrer = ''
): StoredReferralAttribution | null {
  const params = new URLSearchParams(search);
  const rawRef = params.get('ref') || params.get('aff') || '';
  const rawMarketer = params.get('marketer') || '';
  const rawCode = params.get('code') || params.get('coupon') || '';
  const utmSource = clampString(params.get('utm_source'), 80);
  const utmMedium = clampString(params.get('utm_medium'), 80);
  const utmCampaign = clampString(params.get('utm_campaign'), 120);
  const channel = detectTrafficChannelFromVisit(search, referrer);

  if (!rawRef && !rawMarketer && !rawCode && channel === 'direct' && !utmSource) {
    return null;
  }

  const marketerSlug = rawRef
    ? slugifyMarketerName(rawRef)
    : rawMarketer
      ? slugifyMarketerName(rawMarketer)
      : '';
  return {
    marketerId: '',
    marketerSlug,
    marketerName: clampString(rawMarketer || rawRef, 120),
    discountCode: normalizePromoCode(rawCode),
    channel,
    utmSource: utmSource || (channel === 'affiliate' ? 'affiliate' : channel),
    utmMedium: utmMedium || (channel === 'google_ads' ? 'cpc' : channel === 'seo' ? 'organic' : 'referral'),
    utmCampaign: utmCampaign || marketerSlug,
    capturedAt: new Date().toISOString(),
  };
}

export function inferBuyerLocationFromCurrency(currency: string): string {
  switch (currency.toUpperCase()) {
    case 'EGP':
      return 'Cairo, Egypt';
    case 'SAR':
      return 'Riyadh, Saudi Arabia';
    case 'AED':
      return 'Dubai, UAE';
    default:
      return 'International';
  }
}

export function inferTrafficChannelFromOrder(order: OrderLeadRecord): TrafficChannel {
  const explicit = (order.trafficSource || '').toLowerCase();
  if (
    explicit === 'google_ads' ||
    explicit === 'seo' ||
    explicit === 'affiliate' ||
    explicit === 'social' ||
    explicit === 'direct'
  ) {
    return explicit;
  }
  if (order.affiliateId || order.affiliateSlug || order.affiliateName || order.discountCode) {
    return 'affiliate';
  }
  const src = (order.utmSource || '').toLowerCase();
  const med = (order.utmMedium || '').toLowerCase();
  if (src.includes('google') && (med.includes('cpc') || med.includes('paid') || med.includes('ppc'))) {
    return 'google_ads';
  }
  if (med === 'organic' || src === 'seo') return 'seo';
  if (src === 'affiliate' || med === 'referral') return 'affiliate';
  if (['facebook', 'meta', 'instagram', 'tiktok', 'linkedin', 'youtube', 'snapchat'].some((s) => src.includes(s))) {
    return 'social';
  }
  return 'direct';
}

export function sanitizeAffiliateMarketer(raw: unknown): AffiliateMarketer | null {
  if (!raw || typeof raw !== 'object') return null;
  const item = raw as Partial<AffiliateMarketer>;
  const name = clampString(item.name, 120);
  if (!name) return null;
  const slug = slugifyMarketerName(item.slug || name);
  const id = clampString(item.id, 80, `mkt-${slug}`);
  const discountPercent = Math.round(clampNumber(item.discountPercent, 0, 95, 10));
  const code = normalizePromoCode(item.discountCode || `${slug.slice(0, 6)}${discountPercent || 10}`);
  const scope: CourseDiscountScope =
    item.courseScope === 'starter-toolkit' ||
    item.courseScope === 'advanced-self' ||
    item.courseScope === 'advanced-cohort'
      ? item.courseScope
      : 'all';

  return {
    id,
    name,
    slug,
    email: clampString(item.email, 254),
    phone: clampString(item.phone, 32),
    discountCode: code,
    discountPercent,
    commissionPercent: Math.round(clampNumber(item.commissionPercent, 0, 80, 15)),
    active: item.active !== false,
    courseScope: scope,
    expiresAt: clampString(item.expiresAt, 32),
    maxUses: Math.round(clampNumber(item.maxUses, 0, 100000, 0)),
    notes: clampString(item.notes, 500),
    clicks: Math.round(clampNumber(item.clicks, 0, 10_000_000, 0)),
    createdAt: clampString(item.createdAt, 32, new Date().toISOString().slice(0, 10)),
  };
}

export function sanitizeDiscountCodeItem(raw: unknown): DiscountCodeItem | null {
  if (!raw || typeof raw !== 'object') return null;
  const item = raw as Partial<DiscountCodeItem>;
  const code = normalizePromoCode(String(item.code || ''));
  if (!code || code.length < 2) return null;
  const scope: CourseDiscountScope =
    item.courseScope === 'starter-toolkit' ||
    item.courseScope === 'advanced-self' ||
    item.courseScope === 'advanced-cohort'
      ? item.courseScope
      : 'all';

  return {
    id: clampString(item.id, 80, `code-${code.toLowerCase()}`),
    code,
    label: clampString(item.label, 120, code),
    discountPercent: Math.round(clampNumber(item.discountPercent, 1, 95, 10)),
    active: item.active !== false,
    courseScope: scope,
    expiresAt: clampString(item.expiresAt, 32),
    maxUses: Math.round(clampNumber(item.maxUses, 0, 100000, 0)),
    affiliateId: clampString(item.affiliateId, 80),
    affiliateName: clampString(item.affiliateName, 120),
    createdAt: clampString(item.createdAt, 32, new Date().toISOString().slice(0, 10)),
  };
}

export function sanitizeMarketingSectionData(raw: unknown): MarketingSectionData {
  if (!raw || typeof raw !== 'object') {
    return {
      ...DEFAULT_MARKETING_DATA,
      marketers: DEFAULT_MARKETING_DATA.marketers.map((m) => ({ ...m })),
      discountCodes: DEFAULT_MARKETING_DATA.discountCodes.map((c) => ({ ...c })),
      trafficStats: { ...DEFAULT_MARKETING_DATA.trafficStats },
      dailyTraffic: [],
    };
  }
  const data = raw as Partial<MarketingSectionData>;
  const marketers = Array.isArray(data.marketers)
    ? data.marketers
        .map(sanitizeAffiliateMarketer)
        .filter((m): m is AffiliateMarketer => m !== null)
    : DEFAULT_MARKETING_DATA.marketers.map((m) => ({ ...m }));

  const discountCodes = Array.isArray(data.discountCodes)
    ? data.discountCodes
        .map(sanitizeDiscountCodeItem)
        .filter((c): c is DiscountCodeItem => c !== null)
    : DEFAULT_MARKETING_DATA.discountCodes.map((c) => ({ ...c }));

  const rawTraffic: Partial<TrafficSourceMetrics> = data.trafficStats ?? {};
  const trafficStats: TrafficSourceMetrics = {
    googleAdsVisitors: Math.round(clampNumber(rawTraffic.googleAdsVisitors, 0, 100_000_000, 0)),
    googleAdsClicks: Math.round(clampNumber(rawTraffic.googleAdsClicks, 0, 100_000_000, 0)),
    googleAdsSpendUsd: Math.round(clampNumber(rawTraffic.googleAdsSpendUsd, 0, 10_000_000, 0)),
    seoVisitors: Math.round(clampNumber(rawTraffic.seoVisitors, 0, 100_000_000, 0)),
    seoImpressions: Math.round(clampNumber(rawTraffic.seoImpressions, 0, 1_000_000_000, 0)),
    seoAvgPosition: Math.round(clampNumber(rawTraffic.seoAvgPosition, 0, 100, 0) * 10) / 10,
    socialVisitors: Math.round(clampNumber(rawTraffic.socialVisitors, 0, 100_000_000, 0)),
    affiliateVisitors: Math.round(clampNumber(rawTraffic.affiliateVisitors, 0, 100_000_000, 0)),
    directVisitors: Math.round(clampNumber(rawTraffic.directVisitors, 0, 100_000_000, 0)),
    googleAdsTagId: clampString(rawTraffic.googleAdsTagId, 64),
    ga4MeasurementId: clampString(rawTraffic.ga4MeasurementId, 64),
    updatedAt: clampString(rawTraffic.updatedAt, 40),
  };

  const dailyTraffic: MarketingDailyPoint[] = Array.isArray(data.dailyTraffic)
    ? data.dailyTraffic
        .filter((p): p is MarketingDailyPoint => Boolean(p && typeof p === 'object' && p.date))
        .slice(-90)
        .map((p) => ({
          date: clampString(p.date, 16),
          label: clampString(p.label, 16, p.date),
          salesUsd: clampNumber(p.salesUsd, 0, 10_000_000, 0),
          ordersCount: Math.round(clampNumber(p.ordersCount, 0, 100_000, 0)),
          googleAdsVisitors: Math.round(clampNumber(p.googleAdsVisitors, 0, 10_000_000, 0)),
          seoVisitors: Math.round(clampNumber(p.seoVisitors, 0, 10_000_000, 0)),
          affiliateVisitors: Math.round(clampNumber(p.affiliateVisitors, 0, 10_000_000, 0)),
          socialVisitors: Math.round(clampNumber(p.socialVisitors, 0, 10_000_000, 0)),
          directVisitors: Math.round(clampNumber(p.directVisitors, 0, 10_000_000, 0)),
        }))
    : [];

  return {
    baseSiteUrl: resolveSafeBaseSiteUrl(data.baseSiteUrl),
    marketers,
    discountCodes,
    trafficStats,
    dailyTraffic,
  };
}

export function validateAndApplyDiscountCode(
  rawCode: string,
  planId: CheckoutPlan['id'],
  originalPriceUsd: number,
  marketing: MarketingSectionData,
  existingUsageByCode: Record<string, number> = {},
  todayIso = new Date().toISOString().slice(0, 10)
): AppliedDiscountResult {
  const safePrice = Math.max(0, Number(originalPriceUsd) || 0);
  const code = normalizePromoCode(rawCode);
  if (!code) {
    return {
      valid: false,
      code: '',
      discountPercent: 0,
      originalPriceUsd: safePrice,
      discountAmountUsd: 0,
      finalPriceUsd: safePrice,
      affiliateId: '',
      affiliateName: '',
      affiliateSlug: '',
      label: '',
      error: 'يرجى إدخال كود الخصم أولاً.',
    };
  }

  const standalone = marketing.discountCodes.find(
    (c) => normalizePromoCode(c.code) === code
  );
  const marketer = marketing.marketers.find(
    (m) => normalizePromoCode(m.discountCode) === code
  );

  // Check standalone codes first; if a marketer owns the code, attach marketer attribution.
  const entry = standalone || (marketer
    ? {
        id: marketer.id,
        code: marketer.discountCode,
        label: `كود الشريك: ${marketer.name}`,
        discountPercent: marketer.discountPercent,
        active: marketer.active,
        courseScope: marketer.courseScope,
        expiresAt: marketer.expiresAt,
        maxUses: marketer.maxUses,
        affiliateId: marketer.id,
        affiliateName: marketer.name,
      }
    : null);

  if (!entry) {
    return {
      valid: false,
      code,
      discountPercent: 0,
      originalPriceUsd: safePrice,
      discountAmountUsd: 0,
      finalPriceUsd: safePrice,
      affiliateId: '',
      affiliateName: '',
      affiliateSlug: '',
      label: '',
      error: 'كود الخصم غير صحيح أو تم إزالته من الإدارة.',
    };
  }

  if (!entry.active) {
    return {
      valid: false,
      code,
      discountPercent: 0,
      originalPriceUsd: safePrice,
      discountAmountUsd: 0,
      finalPriceUsd: safePrice,
      affiliateId: '',
      affiliateName: '',
      affiliateSlug: '',
      label: entry.label,
      error: 'تم إيقاف كود الخصم هذا مؤقتاً من لوحة الإدارة.',
    };
  }

  if (entry.expiresAt && entry.expiresAt < todayIso) {
    return {
      valid: false,
      code,
      discountPercent: 0,
      originalPriceUsd: safePrice,
      discountAmountUsd: 0,
      finalPriceUsd: safePrice,
      affiliateId: '',
      affiliateName: '',
      affiliateSlug: '',
      label: entry.label,
      error: 'انتهت صلاحية كود الخصم هذا.',
    };
  }

  if (entry.courseScope !== 'all' && entry.courseScope !== planId) {
    return {
      valid: false,
      code,
      discountPercent: 0,
      originalPriceUsd: safePrice,
      discountAmountUsd: 0,
      finalPriceUsd: safePrice,
      affiliateId: '',
      affiliateName: '',
      affiliateSlug: '',
      label: entry.label,
      error: 'هذا الكود غير مخصص لهذه الباقة المختارة.',
    };
  }

  const usedCount = existingUsageByCode[code] ?? 0;
  if (entry.maxUses > 0 && usedCount >= entry.maxUses) {
    return {
      valid: false,
      code,
      discountPercent: 0,
      originalPriceUsd: safePrice,
      discountAmountUsd: 0,
      finalPriceUsd: safePrice,
      affiliateId: '',
      affiliateName: '',
      affiliateSlug: '',
      label: entry.label,
      error: 'تم استنفاد الحد الأقصى لاستخدام هذا الكود.',
    };
  }

  const pct = Math.max(0, Math.min(95, Math.round(entry.discountPercent)));
  const rawDiscount = Math.round(((safePrice * pct) / 100) * 100) / 100;
  const discountAmountUsd = Math.min(safePrice > 1 ? safePrice - 1 : 0, Math.round(rawDiscount));
  const finalPriceUsd = Math.max(1, Math.round(safePrice - discountAmountUsd));

  const linkedMarketer =
    marketer ||
    (entry.affiliateId
      ? marketing.marketers.find((m) => m.id === entry.affiliateId)
      : undefined);

  return {
    valid: true,
    code,
    discountPercent: pct,
    originalPriceUsd: safePrice,
    discountAmountUsd,
    finalPriceUsd,
    affiliateId: linkedMarketer?.id || entry.affiliateId || '',
    affiliateName: linkedMarketer?.name || entry.affiliateName || '',
    affiliateSlug: linkedMarketer?.slug || '',
    label: entry.label,
  };
}

export function matchOrderToMarketer(
  order: OrderLeadRecord,
  marketer: AffiliateMarketer
): boolean {
  if (order.affiliateId && order.affiliateId === marketer.id) return true;
  const mSlug = slugifyMarketerName(marketer.slug || marketer.name);
  if (order.affiliateSlug && slugifyMarketerName(order.affiliateSlug) === mSlug) {
    return true;
  }
  if (
    order.discountCode &&
    marketer.discountCode &&
    normalizePromoCode(order.discountCode) === normalizePromoCode(marketer.discountCode)
  ) {
    return true;
  }
  if (order.utmCampaign && slugifyMarketerName(order.utmCampaign) === mSlug) {
    return true;
  }
  return false;
}

export function computeMarketerProfiles(
  marketers: AffiliateMarketer[],
  orders: OrderLeadRecord[],
  baseSiteUrl: string,
  liveMarketerClicks: Record<string, number> = {}
): MarketerProfileSummary[] {
  return marketers.map((marketer) => {
    const matchedOrders = orders.filter(
      (order) => order.status !== 'archived' && matchOrderToMarketer(order, marketer)
    );
    const buyers: MarketerBuyerEntry[] = matchedOrders
      .map((o) => {
        const orig = Number(o.originalPriceUsd) > 0 ? Number(o.originalPriceUsd) : Number(o.priceUsd);
        const paid = Math.max(0, Number(o.priceUsd) || 0);
        const discAmt = Number(o.discountAmountUsd) > 0 ? Number(o.discountAmountUsd) : Math.max(0, orig - paid);
        const comm = Math.round((paid * (marketer.commissionPercent / 100)) * 100) / 100;
        return {
          orderId: o.orderId,
          buyerName: o.fullName,
          email: o.email,
          phone: o.phone,
          planName: o.planName,
          planId: o.planId,
          location: o.buyerLocation || inferBuyerLocationFromCurrency(o.currency),
          purchasedAtIso: o.purchasedAtIso || (o.createdAtMs ? new Date(o.createdAtMs).toISOString() : o.issuedAt),
          issuedAt: o.issuedAt,
          paymentMethodLabel: o.paymentMethodLabel,
          originalPriceUsd: orig,
          discountCode: o.discountCode || '',
          discountPercent: Number(o.discountPercent) || 0,
          discountAmountUsd: discAmt,
          paidUsd: paid,
          currency: o.currency,
          amountLocal: o.amountLocal,
          commissionUsd: comm,
          status: o.status,
        };
      })
      .sort((a, b) => (b.purchasedAtIso || '').localeCompare(a.purchasedAtIso || ''));

    const grossRevenueUsd = buyers.reduce((s, b) => s + b.originalPriceUsd, 0);
    const discountGivenUsd = buyers.reduce((s, b) => s + b.discountAmountUsd, 0);
    const netRevenueUsd = buyers.reduce((s, b) => s + b.paidUsd, 0);
    const commissionUsd = Math.round(buyers.reduce((s, b) => s + b.commissionUsd, 0) * 100) / 100;
    const paidOrdersCount = buyers.filter((b) => b.status === 'paid').length;
    const serverClicks = liveMarketerClicks[marketer.slug] ?? 0;
    const clicksTotal = Math.max(marketer.clicks, serverClicks) + buyers.length * 0;
    const conversionRatePct =
      clicksTotal > 0 ? Math.round((buyers.length / clicksTotal) * 1000) / 10 : 0;

    const locMap = new Map<string, number>();
    for (const b of buyers) {
      const key = b.location || 'Unknown';
      locMap.set(key, (locMap.get(key) ?? 0) + 1);
    }
    const topLocations = Array.from(locMap.entries())
      .map(([location, count]) => ({ location, count }))
      .sort((a, b) => b.count - a.count);

    return {
      marketer,
      affiliateLink: buildAffiliateLink(baseSiteUrl, marketer),
      buyers,
      ordersCount: buyers.length,
      paidOrdersCount,
      grossRevenueUsd,
      discountGivenUsd,
      netRevenueUsd,
      commissionUsd,
      clicksTotal,
      conversionRatePct,
      topLocations,
      lastSaleAt: buyers[0]?.purchasedAtIso || '',
    };
  });
}

export function computeChannelBreakdown(
  orders: OrderLeadRecord[],
  trafficStats: TrafficSourceMetrics,
  liveTraffic?: LiveTrafficApiPayload | null
): ChannelBreakdownRow[] {
  const activeOrders = orders.filter((o) => o.status !== 'archived');
  const visitorsMap: Record<TrafficChannel, number> = {
    google_ads: trafficStats.googleAdsVisitors + (liveTraffic?.totals.google_ads ?? 0),
    seo: trafficStats.seoVisitors + (liveTraffic?.totals.seo ?? 0),
    affiliate: trafficStats.affiliateVisitors + (liveTraffic?.totals.affiliate ?? 0),
    social: trafficStats.socialVisitors + (liveTraffic?.totals.social ?? 0),
    direct: trafficStats.directVisitors + (liveTraffic?.totals.direct ?? 0),
  };

  const ordersCountMap: Record<TrafficChannel, number> = {
    google_ads: 0,
    seo: 0,
    affiliate: 0,
    social: 0,
    direct: 0,
  };
  const revenueMap: Record<TrafficChannel, number> = {
    google_ads: 0,
    seo: 0,
    affiliate: 0,
    social: 0,
    direct: 0,
  };

  for (const order of activeOrders) {
    const ch = inferTrafficChannelFromOrder(order);
    ordersCountMap[ch] += 1;
    revenueMap[ch] += Math.max(0, Number(order.priceUsd) || 0);
  }

  return (['google_ads', 'seo', 'affiliate', 'social', 'direct'] as TrafficChannel[]).map(
    (channel) => {
      const visitors = visitorsMap[channel];
      const ord = ordersCountMap[channel];
      return {
        channel,
        label: TRAFFIC_CHANNEL_META[channel].label,
        arabicLabel: TRAFFIC_CHANNEL_META[channel].arabicLabel,
        color: TRAFFIC_CHANNEL_META[channel].color,
        visitors,
        orders: ord,
        revenueUsd: revenueMap[channel],
        conversionRatePct: visitors > 0 ? Math.round((ord / visitors) * 1000) / 10 : 0,
      };
    }
  );
}

export function buildSalesTrendSeries(
  orders: OrderLeadRecord[],
  liveTraffic?: LiveTrafficApiPayload | null,
  daysCount = 14
): MarketingDailyPoint[] {
  const safeDays = Math.max(7, Math.min(30, Math.round(daysCount)));
  const now = new Date();
  const pointsMap = new Map<string, MarketingDailyPoint>();

  for (let i = safeDays - 1; i >= 0; i -= 1) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    const isoDate = d.toISOString().slice(0, 10);
    const label = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    pointsMap.set(isoDate, {
      date: isoDate,
      label,
      salesUsd: 0,
      ordersCount: 0,
      googleAdsVisitors: 0,
      seoVisitors: 0,
      affiliateVisitors: 0,
      socialVisitors: 0,
      directVisitors: 0,
    });
  }

  if (liveTraffic?.daily) {
    for (const day of liveTraffic.daily) {
      const bucket = pointsMap.get(day.date);
      if (bucket) {
        bucket.googleAdsVisitors += day.google_ads || 0;
        bucket.seoVisitors += day.seo || 0;
        bucket.affiliateVisitors += day.affiliate || 0;
        bucket.socialVisitors += day.social || 0;
        bucket.directVisitors += day.direct || 0;
      }
    }
  }

  for (const order of orders) {
    if (order.status === 'archived') continue;
    const rawDate = (order.purchasedAtIso || order.issuedAt || '').slice(0, 10);
    const bucket = pointsMap.get(rawDate);
    if (bucket) {
      bucket.salesUsd += Math.max(0, Number(order.priceUsd) || 0);
      bucket.ordersCount += 1;
    }
  }

  return Array.from(pointsMap.values());
}

export function mergeLiveAndLocalOrders(
  firestoreOrders: OrderLeadRecord[],
  localOrders: OrderLeadRecord[]
): OrderLeadRecord[] {
  const map = new Map<string, OrderLeadRecord>();
  for (const o of localOrders) {
    map.set(o.orderId, o);
  }
  // Firestore orders always take precedence on conflict
  for (const o of firestoreOrders) {
    map.set(o.orderId, o);
  }
  return Array.from(map.values()).sort((a, b) => {
    const aMs = a.createdAtMs || Date.parse(a.purchasedAtIso || a.issuedAt) || 0;
    const bMs = b.createdAtMs || Date.parse(b.purchasedAtIso || b.issuedAt) || 0;
    return bMs - aMs;
  });
}

/* ── CSV & PDF Exports (Formula-Injection & XSS Safe) ───────────────────── */

function csvSafeCell(value: unknown): string {
  let str = String(value ?? '');
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  return `"${str.replace(/"/g, '""')}"`;
}

function pdfSafeText(value: unknown, fallback = '-'): string {
  const raw = String(value ?? '').replace(/[–—]/g, '-').replace(/[^\x20-\x7E]/g, '').trim();
  return raw || fallback;
}

export function buildMarketingCsv(
  profiles: MarketerProfileSummary[],
  channels: ChannelBreakdownRow[]
): string {
  const rows: unknown[][] = [
    ['Section', 'Marketer / Channel', 'Slug / Code', 'Discount %', 'Commission %', 'Clicks / Visitors', 'Orders / Buyers', 'Net Sales USD', 'Commission USD', 'Buyer Name', 'Buyer Email', 'Buyer Phone', 'Buyer Location', 'Course Plan', 'Purchase Time', 'Payment Method', 'Status'],
  ];

  for (const ch of channels) {
    rows.push([
      'CHANNEL_TRAFFIC',
      ch.label,
      ch.channel,
      '-',
      '-',
      ch.visitors,
      ch.orders,
      ch.revenueUsd,
      '-',
      '-',
      '-',
      '-',
      '-',
      '-',
      '-',
      '-',
      `${ch.conversionRatePct}% CVR`,
    ]);
  }

  for (const profile of profiles) {
    const m = profile.marketer;
    if (profile.buyers.length === 0) {
      rows.push([
        'MARKETER_SUMMARY',
        m.name,
        `${m.slug} / ${m.discountCode}`,
        `${m.discountPercent}%`,
        `${m.commissionPercent}%`,
        profile.clicksTotal,
        0,
        0,
        0,
        '-',
        '-',
        '-',
        '-',
        '-',
        '-',
        '-',
        m.active ? 'active' : 'paused',
      ]);
      continue;
    }

    for (const b of profile.buyers) {
      rows.push([
        'AFFILIATE_SALE',
        m.name,
        b.discountCode || m.discountCode,
        `${b.discountPercent}%`,
        `${m.commissionPercent}%`,
        profile.clicksTotal,
        profile.ordersCount,
        b.paidUsd,
        b.commissionUsd,
        b.buyerName,
        b.email,
        b.phone,
        b.location,
        b.planName,
        b.purchasedAtIso || b.issuedAt,
        b.paymentMethodLabel,
        b.status,
      ]);
    }
  }

  return `\uFEFF${rows.map((r) => r.map(csvSafeCell).join(',')).join('\n')}`;
}

export function buildMarketerProfileCsv(profile: MarketerProfileSummary): string {
  const m = profile.marketer;
  const headers = [
    'Marketer',
    'Affiliate Link',
    'Order ID',
    'Buyer Name',
    'Email',
    'Phone',
    'Location',
    'Date & Time',
    'Course Plan',
    'Original USD',
    'Discount Code',
    'Discount %',
    'Paid USD',
    'Commission USD',
    'Payment Method',
    'Status',
  ];
  const rows = profile.buyers.map((b) => [
    m.name,
    profile.affiliateLink,
    b.orderId,
    b.buyerName,
    b.email,
    b.phone,
    b.location,
    b.purchasedAtIso || b.issuedAt,
    b.planName,
    b.originalPriceUsd,
    b.discountCode,
    `${b.discountPercent}%`,
    b.paidUsd,
    b.commissionUsd,
    b.paymentMethodLabel,
    b.status,
  ]);
  return `\uFEFF${[headers, ...rows].map((r) => r.map(csvSafeCell).join(',')).join('\n')}`;
}

export function buildMarketingReportPdfBytes(
  profiles: MarketerProfileSummary[],
  channels: ChannelBreakdownRow[],
  generatedAtIso = new Date().toISOString()
): jsPDF {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' });
  const pageW = doc.internal.pageSize.getWidth();

  // Header Banner
  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, pageW, 88, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text('QESHAWY MARKETING & AFFILIATE REPORT', 36, 40);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(148, 163, 184);
  doc.text(`Generated: ${pdfSafeText(generatedAtIso.slice(0, 19).replace('T', ' '))} UTC`, 36, 60);
  doc.setTextColor(2, 156, 226);
  doc.text('Special Course Academy', pageW - 155, 60);

  let y = 114;
  // Summary KPIs
  const totalSales = profiles.reduce((s, p) => s + p.netRevenueUsd, 0);
  const totalOrders = profiles.reduce((s, p) => s + p.ordersCount, 0);
  const totalCommissions = profiles.reduce((s, p) => s + p.commissionUsd, 0);
  const totalVisitors = channels.reduce((s, c) => s + c.visitors, 0);

  const kpis = [
    ['Total Visitors', totalVisitors.toLocaleString('en-US')],
    ['Affiliate Buyers', totalOrders.toLocaleString('en-US')],
    ['Affiliate Sales', `$${Math.round(totalSales).toLocaleString('en-US')}`],
    ['Commissions', `$${totalCommissions.toFixed(2)}`],
  ];

  const cardW = (pageW - 72 - 30) / 4;
  kpis.forEach(([label, val], idx) => {
    const x = 36 + idx * (cardW + 10);
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(x, y, cardW, 54, 6, 6, 'FD');
    doc.setTextColor(71, 85, 105);
    doc.setFontSize(8);
    doc.text(label, x + 10, y + 18);
    doc.setTextColor(15, 23, 42);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.text(val, x + 10, y + 40);
    doc.setFont('helvetica', 'normal');
  });

  y += 80;
  // Acquisition Channels Table
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('Acquisition Channels (Google Ads, SEO & Affiliates)', 36, y);
  y += 14;

  doc.setFillColor(241, 245, 249);
  doc.rect(36, y, pageW - 72, 22, 'F');
  doc.setFontSize(8.5);
  doc.setTextColor(51, 65, 85);
  doc.text('Channel', 44, y + 14);
  doc.text('Visitors', 210, y + 14);
  doc.text('Orders', 290, y + 14);
  doc.text('CVR %', 360, y + 14);
  doc.text('Revenue USD', 450, y + 14);
  y += 22;

  doc.setFont('helvetica', 'normal');
  channels.forEach((ch) => {
    doc.setDrawColor(226, 232, 240);
    doc.line(36, y + 20, pageW - 36, y + 20);
    doc.setTextColor(15, 23, 42);
    doc.text(pdfSafeText(ch.label), 44, y + 14);
    doc.text(String(ch.visitors), 210, y + 14);
    doc.text(String(ch.orders), 290, y + 14);
    doc.text(`${ch.conversionRatePct}%`, 360, y + 14);
    doc.text(`$${Math.round(ch.revenueUsd).toLocaleString('en-US')}`, 450, y + 14);
    y += 22;
  });

  y += 22;
  // Affiliate Marketers Summary
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(15, 23, 42);
  doc.text('Affiliate Marketers & Sales Summary', 36, y);
  y += 14;

  doc.setFillColor(241, 245, 249);
  doc.rect(36, y, pageW - 72, 22, 'F');
  doc.setFontSize(8.5);
  doc.setTextColor(51, 65, 85);
  doc.text('Marketer', 44, y + 14);
  doc.text('Code', 180, y + 14);
  doc.text('Disc %', 255, y + 14);
  doc.text('Buyers', 310, y + 14);
  doc.text('Sales USD', 370, y + 14);
  doc.text('Comm. USD', 455, y + 14);
  y += 22;

  doc.setFont('helvetica', 'normal');
  for (const p of profiles) {
    if (y > 760) {
      doc.addPage();
      y = 48;
    }
    doc.setDrawColor(226, 232, 240);
    doc.line(36, y + 20, pageW - 36, y + 20);
    doc.setTextColor(15, 23, 42);
    doc.text(pdfSafeText(p.marketer.name).slice(0, 22), 44, y + 14);
    doc.text(pdfSafeText(p.marketer.discountCode), 180, y + 14);
    doc.text(`${p.marketer.discountPercent}%`, 255, y + 14);
    doc.text(String(p.ordersCount), 310, y + 14);
    doc.text(`$${Math.round(p.netRevenueUsd).toLocaleString('en-US')}`, 370, y + 14);
    doc.text(`$${p.commissionUsd.toFixed(2)}`, 455, y + 14);
    y += 22;
  }

  return doc;
}

export function buildMarketerProfilePdfDoc(
  profile: MarketerProfileSummary,
  generatedAtIso = new Date().toISOString()
): jsPDF {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' });
  const pageW = doc.internal.pageSize.getWidth();
  const m = profile.marketer;

  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, pageW, 92, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(17);
  doc.text(`AFFILIATE PROFILE: ${pdfSafeText(m.name).toUpperCase()}`, 36, 38);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(148, 163, 184);
  doc.text(`Code: ${pdfSafeText(m.discountCode)} (${m.discountPercent}% off)  |  Commission: ${m.commissionPercent}%  |  ${pdfSafeText(generatedAtIso.slice(0, 10))}`, 36, 58);
  doc.setTextColor(2, 156, 226);
  doc.text(pdfSafeText(profile.affiliateLink).slice(0, 88), 36, 76);

  let y = 118;
  const kpis = [
    ['Buyers', String(profile.ordersCount)],
    ['Clicks', String(profile.clicksTotal)],
    ['Net Sales', `$${Math.round(profile.netRevenueUsd).toLocaleString('en-US')}`],
    ['Commission', `$${profile.commissionUsd.toFixed(2)}`],
  ];
  const cardW = (pageW - 72 - 30) / 4;
  kpis.forEach(([label, val], idx) => {
    const x = 36 + idx * (cardW + 10);
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(x, y, cardW, 52, 6, 6, 'FD');
    doc.setTextColor(71, 85, 105);
    doc.setFontSize(8);
    doc.text(label, x + 10, y + 18);
    doc.setTextColor(15, 23, 42);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.text(val, x + 10, y + 38);
    doc.setFont('helvetica', 'normal');
  });

  y += 78;
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('Referred Buyers Log (Location, Timestamp & Payout)', 36, y);
  y += 14;

  doc.setFillColor(241, 245, 249);
  doc.rect(36, y, pageW - 72, 22, 'F');
  doc.setFontSize(8);
  doc.setTextColor(51, 65, 85);
  doc.text('Order', 42, y + 14);
  doc.text('Buyer', 105, y + 14);
  doc.text('Location', 220, y + 14);
  doc.text('Date/Time', 325, y + 14);
  doc.text('Paid USD', 425, y + 14);
  doc.text('Comm.', 490, y + 14);
  y += 22;

  doc.setFont('helvetica', 'normal');
  if (profile.buyers.length === 0) {
    doc.setTextColor(100, 116, 139);
    doc.text('No course buyers attributed to this affiliate yet.', 42, y + 20);
  } else {
    for (const b of profile.buyers) {
      if (y > 760) {
        doc.addPage();
        y = 48;
      }
      doc.setDrawColor(226, 232, 240);
      doc.line(36, y + 20, pageW - 36, y + 20);
      doc.setTextColor(15, 23, 42);
      doc.text(pdfSafeText(b.orderId), 42, y + 14);
      doc.text(pdfSafeText(b.buyerName).slice(0, 18), 105, y + 14);
      doc.text(pdfSafeText(b.location).slice(0, 18), 220, y + 14);
      doc.text(pdfSafeText(b.purchasedAtIso.slice(0, 16).replace('T', ' ')), 325, y + 14);
      doc.text(`$${Math.round(b.paidUsd)}`, 425, y + 14);
      doc.text(`$${b.commissionUsd.toFixed(2)}`, 490, y + 14);
      y += 22;
    }
  }

  return doc;
}
