import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  type Unsubscribe,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import { auth, db, handleFirestoreError, OperationType } from './firebase';
import {
  convertPrice,
  formatPrice,
  type CheckoutPlan,
  type CurrencyCode,
  type PaymentMethodId,
} from './pricing';
import type { UtmParams } from './tracking';

export const FIRESTORE_CRM_DATABASE_ID = firebaseConfig.firestoreDatabaseId;

export type OrderStatus = 'new' | 'contacted' | 'paid' | 'archived';
export type ConsultStatus = 'new' | 'contacted' | 'qualified' | 'closed' | 'archived';
export type CityCode = 'cairo' | 'riyadh' | 'dubai' | 'other';
export type ConsultCityArabic = 'القاهرة' | 'الرياض' | 'دبي' | 'أخرى';

export const ORDER_STATUS_LIST: OrderStatus[] = ['new', 'contacted', 'paid', 'archived'];
export const CONSULT_STATUS_LIST: ConsultStatus[] = [
  'new',
  'contacted',
  'qualified',
  'closed',
  'archived',
];

export const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; badgeClass: string }
> = {
  new: {
    label: 'New',
    badgeClass:
      'bg-amber-500/15 text-amber-700 border-amber-500/30 dark:text-amber-300',
  },
  contacted: {
    label: 'Contacted',
    badgeClass: 'bg-sky-500/15 text-sky-700 border-sky-500/30 dark:text-sky-300',
  },
  paid: {
    label: 'Paid',
    badgeClass:
      'bg-emerald-500/15 text-emerald-700 border-emerald-500/30 dark:text-emerald-300',
  },
  archived: {
    label: 'Archived',
    badgeClass:
      'bg-slate-500/15 text-slate-600 border-slate-500/25 dark:text-slate-300',
  },
};

export const CONSULT_STATUS_META: Record<
  ConsultStatus,
  { label: string; badgeClass: string }
> = {
  new: {
    label: 'New',
    badgeClass:
      'bg-amber-500/15 text-amber-700 border-amber-500/30 dark:text-amber-300',
  },
  contacted: {
    label: 'Contacted',
    badgeClass: 'bg-sky-500/15 text-sky-700 border-sky-500/30 dark:text-sky-300',
  },
  qualified: {
    label: 'Qualified',
    badgeClass:
      'bg-violet-500/15 text-violet-700 border-violet-500/30 dark:text-violet-300',
  },
  closed: {
    label: 'Closed Won',
    badgeClass:
      'bg-emerald-500/15 text-emerald-700 border-emerald-500/30 dark:text-emerald-300',
  },
  archived: {
    label: 'Archived',
    badgeClass:
      'bg-slate-500/15 text-slate-600 border-slate-500/25 dark:text-slate-300',
  },
};

const ALLOWED_PLANS: CheckoutPlan['id'][] = [
  'starter-toolkit',
  'advanced-self',
  'advanced-cohort',
];
const ALLOWED_CURRENCIES: CurrencyCode[] = ['USD', 'EGP', 'SAR', 'AED'];
const ALLOWED_PAYMENTS: PaymentMethodId[] = [
  'card',
  'applepay',
  'mada',
  'tabby',
  'instapay',
  'vodafone',
  'fawry',
];

export interface OrderLeadRecord {
  orderId: string;
  fullName: string;
  email: string;
  phone: string;
  planId: CheckoutPlan['id'];
  planName: string;
  priceUsd: number;
  currency: CurrencyCode;
  amountLocal: number;
  paymentMethod: PaymentMethodId;
  paymentMethodLabel: string;
  utmSource: string;
  utmMedium: string;
  utmCampaign: string;
  status: OrderStatus;
  adminNotes: string;
  issuedAt: string;
  createdAtMs: number;
  updatedAtMs: number;
  updatedBy: string;
  originalPriceUsd?: number;
  discountCode?: string;
  discountPercent?: number;
  discountAmountUsd?: number;
  affiliateId?: string;
  affiliateName?: string;
  affiliateSlug?: string;
  buyerLocation?: string;
  purchasedAtIso?: string;
  trafficSource?: 'google_ads' | 'seo' | 'affiliate' | 'social' | 'direct';
}

export interface ConsultLeadRecord {
  refId: string;
  fullName: string;
  company: string;
  cityCode: CityCode;
  city: ConsultCityArabic;
  serviceType: string;
  phone: string;
  notes: string;
  utmSource: string;
  utmMedium: string;
  utmCampaign: string;
  status: ConsultStatus;
  adminNotes: string;
  issuedAt: string;
  createdAtMs: number;
  updatedAtMs: number;
  updatedBy: string;
}

export interface CreateOrderLeadInput {
  orderId: string;
  fullName: string;
  email: string;
  phone: string;
  planId: CheckoutPlan['id'];
  planName: string;
  priceUsd: number;
  currency: CurrencyCode;
  amountLocal?: number;
  paymentMethod: PaymentMethodId;
  paymentMethodLabel: string;
  issuedAt: string;
  utm?: UtmParams;
  originalPriceUsd?: number;
  discountCode?: string;
  discountPercent?: number;
  discountAmountUsd?: number;
  affiliateId?: string;
  affiliateName?: string;
  affiliateSlug?: string;
  buyerLocation?: string;
  purchasedAtIso?: string;
  trafficSource?: 'google_ads' | 'seo' | 'affiliate' | 'social' | 'direct';
}

export interface CreateConsultLeadInput {
  refId: string;
  fullName: string;
  company: string;
  city: ConsultCityArabic;
  serviceType: string;
  phone: string;
  notes: string;
  issuedAt: string;
  utm?: UtmParams;
}

export interface CrmKpiSummary {
  totalOrders: number;
  newOrders: number;
  paidOrders: number;
  paidRevenueUsd: number;
  pipelineRevenueUsd: number;
  totalConsults: number;
  newConsults: number;
  qualifiedConsults: number;
  totalNewItems: number;
}

function clampStr(value: string | undefined | null, maxLen: number, fallback = ''): string {
  const safe = typeof value === 'string' ? value.trim() : '';
  return (safe || fallback).slice(0, maxLen);
}

function sanitizeId(raw: string, prefix: string): string {
  const cleaned = raw.trim().replace(/[^a-zA-Z0-9_-]/g, '');
  if (cleaned.startsWith(prefix) && cleaned.length >= 4 && cleaned.length <= 64) {
    return cleaned;
  }
  return `${prefix}${Date.now().toString(36).toUpperCase()}`;
}

export function mapCityToCode(city: string): CityCode {
  switch (city.trim()) {
    case 'القاهرة':
      return 'cairo';
    case 'الرياض':
      return 'riyadh';
    case 'دبي':
      return 'dubai';
    default:
      return 'other';
  }
}

export function sanitizeOrderLeadPayload(input: CreateOrderLeadInput) {
  const orderId = sanitizeId(input.orderId, 'QSH-');
  const currency: CurrencyCode = ALLOWED_CURRENCIES.includes(input.currency)
    ? input.currency
    : 'USD';
  const planId: CheckoutPlan['id'] = ALLOWED_PLANS.includes(input.planId)
    ? input.planId
    : 'starter-toolkit';
  const paymentMethod: PaymentMethodId = ALLOWED_PAYMENTS.includes(input.paymentMethod)
    ? input.paymentMethod
    : 'card';
  const safePriceUsd = Math.max(1, Math.min(50000, Math.round(Number(input.priceUsd) || 0)));
  const computedLocal =
    typeof input.amountLocal === 'number' && Number.isFinite(input.amountLocal) && input.amountLocal > 0
      ? Math.round(input.amountLocal)
      : convertPrice(safePriceUsd, currency);
  const amountLocal = Math.max(1, Math.min(5000000, computedLocal));

  const allowedSources = ['google_ads', 'seo', 'affiliate', 'social', 'direct'] as const;
  const rawTraffic = input.trafficSource;
  const trafficSource =
    rawTraffic && allowedSources.includes(rawTraffic)
      ? rawTraffic
      : input.affiliateId || input.affiliateSlug || input.discountCode
        ? 'affiliate'
        : input.utm?.utm_source?.toLowerCase().includes('google') &&
            (input.utm?.utm_medium?.toLowerCase().includes('cpc') ||
              input.utm?.utm_medium?.toLowerCase().includes('paid'))
          ? 'google_ads'
          : input.utm?.utm_medium?.toLowerCase() === 'organic'
            ? 'seo'
            : 'direct';

  const originalPriceUsd = Math.max(
    safePriceUsd,
    Math.min(50000, Math.round(Number(input.originalPriceUsd) || safePriceUsd))
  );
  const discountPercent = Math.max(
    0,
    Math.min(95, Math.round(Number(input.discountPercent) || 0))
  );
  const discountAmountUsd = Math.max(
    0,
    Math.min(50000, Math.round(Number(input.discountAmountUsd) || 0))
  );

  return {
    orderId,
    fullName: clampStr(input.fullName, 120, 'Customer'),
    email: clampStr(input.email, 254, 'unknown@example.com').toLowerCase(),
    phone: clampStr(input.phone, 32, '+00000000'),
    planId,
    planName: clampStr(input.planName, 180, planId),
    priceUsd: safePriceUsd,
    currency,
    amountLocal,
    paymentMethod,
    paymentMethodLabel: clampStr(input.paymentMethodLabel, 64, paymentMethod),
    utmSource: clampStr(input.utm?.utm_source, 80, ''),
    utmMedium: clampStr(input.utm?.utm_medium, 80, ''),
    utmCampaign: clampStr(input.utm?.utm_campaign, 120, ''),
    status: 'new' as const,
    adminNotes: '',
    issuedAt: clampStr(input.issuedAt, 32, new Date().toISOString().slice(0, 10)),
    updatedBy: '',
    originalPriceUsd,
    discountCode: clampStr(input.discountCode, 32, '').toUpperCase(),
    discountPercent,
    discountAmountUsd,
    affiliateId: clampStr(input.affiliateId, 80, ''),
    affiliateName: clampStr(input.affiliateName, 120, ''),
    affiliateSlug: clampStr(input.affiliateSlug, 64, ''),
    buyerLocation: clampStr(input.buyerLocation, 120, ''),
    purchasedAtIso: clampStr(input.purchasedAtIso, 40, new Date().toISOString()),
    trafficSource,
  };
}

export function sanitizeConsultLeadPayload(input: CreateConsultLeadInput) {
  const refId = sanitizeId(input.refId, 'QSH-CNS-');
  const cityCode = mapCityToCode(input.city);
  const cityLabel: ConsultCityArabic =
    cityCode === 'cairo'
      ? 'القاهرة'
      : cityCode === 'riyadh'
        ? 'الرياض'
        : cityCode === 'dubai'
          ? 'دبي'
          : 'أخرى';

  return {
    refId,
    fullName: clampStr(input.fullName, 120, 'Lead'),
    company: clampStr(input.company, 160, ''),
    cityCode,
    city: cityLabel,
    serviceType: clampStr(input.serviceType, 120, 'تأسيس PMO'),
    phone: clampStr(input.phone, 32, '+00000000'),
    notes: clampStr(input.notes, 1500, ''),
    utmSource: clampStr(input.utm?.utm_source, 80, ''),
    utmMedium: clampStr(input.utm?.utm_medium, 80, ''),
    utmCampaign: clampStr(input.utm?.utm_campaign, 120, ''),
    status: 'new' as const,
    adminNotes: '',
    issuedAt: clampStr(input.issuedAt, 32, new Date().toISOString().slice(0, 10)),
    updatedBy: '',
  };
}

function timestampToMs(val: unknown): number {
  if (!val) return 0;
  if (typeof val === 'number' && Number.isFinite(val)) return val;
  if (typeof val === 'object' && val !== null) {
    if ('toMillis' in val && typeof (val as { toMillis: unknown }).toMillis === 'function') {
      return (val as { toMillis: () => number }).toMillis();
    }
    if ('seconds' in val && typeof (val as { seconds: unknown }).seconds === 'number') {
      return (val as { seconds: number }).seconds * 1000;
    }
  }
  return 0;
}

export function filterOrderLeads(
  orders: OrderLeadRecord[],
  statusFilter: OrderStatus | 'all',
  searchQuery: string
): OrderLeadRecord[] {
  const q = searchQuery.trim().toLowerCase();
  return orders.filter((item) => {
    if (statusFilter !== 'all' && item.status !== statusFilter) return false;
    if (!q) return true;
    return (
      item.orderId.toLowerCase().includes(q) ||
      item.fullName.toLowerCase().includes(q) ||
      item.email.toLowerCase().includes(q) ||
      item.phone.toLowerCase().includes(q) ||
      item.planName.toLowerCase().includes(q) ||
      item.paymentMethodLabel.toLowerCase().includes(q) ||
      item.utmSource.toLowerCase().includes(q) ||
      item.utmCampaign.toLowerCase().includes(q)
    );
  });
}

export function filterConsultLeads(
  leads: ConsultLeadRecord[],
  statusFilter: ConsultStatus | 'all',
  searchQuery: string
): ConsultLeadRecord[] {
  const q = searchQuery.trim().toLowerCase();
  return leads.filter((item) => {
    if (statusFilter !== 'all' && item.status !== statusFilter) return false;
    if (!q) return true;
    return (
      item.refId.toLowerCase().includes(q) ||
      item.fullName.toLowerCase().includes(q) ||
      item.company.toLowerCase().includes(q) ||
      item.city.toLowerCase().includes(q) ||
      item.serviceType.toLowerCase().includes(q) ||
      item.phone.toLowerCase().includes(q) ||
      item.notes.toLowerCase().includes(q) ||
      item.utmSource.toLowerCase().includes(q)
    );
  });
}

export function computeCrmKpis(
  orders: OrderLeadRecord[],
  consults: ConsultLeadRecord[]
): CrmKpiSummary {
  const newOrders = orders.filter((o) => o.status === 'new').length;
  const paidOrdersList = orders.filter((o) => o.status === 'paid');
  const paidRevenueUsd = paidOrdersList.reduce((sum, o) => sum + (Number(o.priceUsd) || 0), 0);
  const pipelineRevenueUsd = orders
    .filter((o) => o.status === 'new' || o.status === 'contacted')
    .reduce((sum, o) => sum + (Number(o.priceUsd) || 0), 0);

  const newConsults = consults.filter((c) => c.status === 'new').length;
  const qualifiedConsults = consults.filter((c) => c.status === 'qualified').length;

  return {
    totalOrders: orders.length,
    newOrders,
    paidOrders: paidOrdersList.length,
    paidRevenueUsd,
    pipelineRevenueUsd,
    totalConsults: consults.length,
    newConsults,
    qualifiedConsults,
    totalNewItems: newOrders + newConsults,
  };
}

function normalizePhoneForWhatsApp(rawPhone: string): string {
  const digits = rawPhone.replace(/\D/g, '');
  if (digits.startsWith('00')) return digits.slice(2);
  if (digits.startsWith('01') && digits.length === 11) return `2${digits}`;
  if (digits.startsWith('05') && digits.length === 10) return `966${digits.slice(1)}`;
  return digits;
}

export function buildOrderFollowUpWhatsAppUrl(order: OrderLeadRecord): string {
  const phone = normalizePhoneForWhatsApp(order.phone);
  const msg = [
    `مرحباً ${order.fullName}، معك فريق م. أحمد القيشاوي (Special Course Academy).`,
    `بخصوص طلبك رقم ${order.orderId} لبرنامج "${order.planName}" بمبلغ ${formatPrice(order.priceUsd, order.currency)}.`,
    `هل تحتاج أي مساعدة في إتمام الدفع أو تفعيل الوصول للمنصة؟`,
  ].join('\n');
  return `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`;
}

export function buildConsultFollowUpWhatsAppUrl(lead: ConsultLeadRecord): string {
  const phone = normalizePhoneForWhatsApp(lead.phone);
  const msg = [
    `مرحباً ${lead.fullName}، معك المكتب التنفيذي لم. أحمد عمر القيشاوي.`,
    `بخصوص طلب الاستشارة رقم ${lead.refId} لخدمة "${lead.serviceType}" (${lead.city}).`,
    `يسعدنا تنسيق موعد مكالمة تمهيدية قصيرة لمناقشة التفاصيل والأهداف.`,
  ].join('\n');
  return `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`;
}

function csvCell(value: unknown): string {
  let str = String(value ?? '');
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  return `"${str.replace(/"/g, '""')}"`;
}

export function buildCrmOrdersCsv(orders: OrderLeadRecord[]): string {
  const headers = [
    'Order ID',
    'Issued At',
    'Status',
    'Full Name',
    'Email',
    'Phone',
    'Plan',
    'Price USD',
    'Currency',
    'Amount Local',
    'Payment Method',
    'UTM Source',
    'UTM Campaign',
    'Admin Notes',
  ];
  const rows = orders.map((o) => [
    o.orderId,
    o.issuedAt,
    o.status,
    o.fullName,
    o.email,
    o.phone,
    o.planName,
    o.priceUsd,
    o.currency,
    o.amountLocal,
    o.paymentMethodLabel,
    o.utmSource,
    o.utmCampaign,
    o.adminNotes,
  ]);
  return `\uFEFF${[headers, ...rows].map((row) => row.map(csvCell).join(',')).join('\n')}`;
}

export function buildCrmConsultLeadsCsv(leads: ConsultLeadRecord[]): string {
  const headers = [
    'Ref ID',
    'Issued At',
    'Status',
    'Full Name',
    'Company',
    'City',
    'Service Type',
    'Phone',
    'Notes',
    'UTM Source',
    'UTM Campaign',
    'Admin Notes',
  ];
  const rows = leads.map((l) => [
    l.refId,
    l.issuedAt,
    l.status,
    l.fullName,
    l.company,
    l.city,
    l.serviceType,
    l.phone,
    l.notes,
    l.utmSource,
    l.utmCampaign,
    l.adminNotes,
  ]);
  return `\uFEFF${[headers, ...rows].map((row) => row.map(csvCell).join(',')).join('\n')}`;
}

/* ── Firestore Mutations & Live Admin Subscriptions ─────────────────────── */

export function generateOrderId(): string {
  const num = Math.floor(100000 + Math.random() * 900000);
  return `QSH-${num}`;
}

export function generateConsultRefId(): string {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `QSH-CNS-${num}`;
}

export interface AdminCreateOrderInput extends CreateOrderLeadInput {
  status: OrderStatus;
  adminNotes?: string;
}

export interface AdminCreateConsultInput extends CreateConsultLeadInput {
  status: ConsultStatus;
  adminNotes?: string;
}

export function sanitizeAdminOrderPayload(
  input: AdminCreateOrderInput,
  adminUid: string
) {
  const base = sanitizeOrderLeadPayload(input);
  const status: OrderStatus = ORDER_STATUS_LIST.includes(input.status)
    ? input.status
    : 'new';
  return {
    ...base,
    status,
    adminNotes: clampStr(input.adminNotes, 1500, ''),
    updatedBy: clampStr(adminUid, 128, ''),
  };
}

export function sanitizeAdminConsultPayload(
  input: AdminCreateConsultInput,
  adminUid: string
) {
  const base = sanitizeConsultLeadPayload(input);
  const status: ConsultStatus = CONSULT_STATUS_LIST.includes(input.status)
    ? input.status
    : 'new';
  return {
    ...base,
    status,
    adminNotes: clampStr(input.adminNotes, 1500, ''),
    updatedBy: clampStr(adminUid, 128, ''),
  };
}

export async function createOrderLeadInFirestore(
  input: CreateOrderLeadInput
): Promise<{ saved: boolean; orderId: string; error?: string }> {
  const payload = sanitizeOrderLeadPayload(input);
  const path = `orders/${payload.orderId}`;
  try {
    await setDoc(doc(db, 'orders', payload.orderId), {
      ...payload,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return { saved: true, orderId: payload.orderId };
  } catch (err) {
    console.error(`Failed to persist order lead at ${path}:`, err);
    return {
      saved: false,
      orderId: payload.orderId,
      error: err instanceof Error ? err.message : String(err),
    };
  }
}

export async function createConsultLeadInFirestore(
  input: CreateConsultLeadInput
): Promise<{ saved: boolean; refId: string; error?: string }> {
  const payload = sanitizeConsultLeadPayload(input);
  const path = `consultLeads/${payload.refId}`;
  try {
    await setDoc(doc(db, 'consultLeads', payload.refId), {
      ...payload,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return { saved: true, refId: payload.refId };
  } catch (err) {
    console.error(`Failed to persist consult lead at ${path}:`, err);
    return {
      saved: false,
      refId: payload.refId,
      error: err instanceof Error ? err.message : String(err),
    };
  }
}

export async function createOrderLeadByAdminInFirestore(
  input: AdminCreateOrderInput
): Promise<string> {
  const uid = auth.currentUser?.uid || '';
  const payload = sanitizeAdminOrderPayload(input, uid);
  const path = `orders/${payload.orderId}`;
  try {
    await setDoc(doc(db, 'orders', payload.orderId), {
      ...payload,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return payload.orderId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function createConsultLeadByAdminInFirestore(
  input: AdminCreateConsultInput
): Promise<string> {
  const uid = auth.currentUser?.uid || '';
  const payload = sanitizeAdminConsultPayload(input, uid);
  const path = `consultLeads/${payload.refId}`;
  try {
    await setDoc(doc(db, 'consultLeads', payload.refId), {
      ...payload,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return payload.refId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

function mapDocToOrderLead(id: string, data: Record<string, unknown>): OrderLeadRecord {
  return {
    orderId: String(data.orderId || id),
    fullName: String(data.fullName || ''),
    email: String(data.email || ''),
    phone: String(data.phone || ''),
    planId: (ALLOWED_PLANS.includes(data.planId as CheckoutPlan['id'])
      ? data.planId
      : 'starter-toolkit') as CheckoutPlan['id'],
    planName: String(data.planName || ''),
    priceUsd: Number(data.priceUsd || 0),
    currency: (ALLOWED_CURRENCIES.includes(data.currency as CurrencyCode)
      ? data.currency
      : 'USD') as CurrencyCode,
    amountLocal: Number(data.amountLocal || 0),
    paymentMethod: (ALLOWED_PAYMENTS.includes(data.paymentMethod as PaymentMethodId)
      ? data.paymentMethod
      : 'card') as PaymentMethodId,
    paymentMethodLabel: String(data.paymentMethodLabel || ''),
    utmSource: String(data.utmSource || ''),
    utmMedium: String(data.utmMedium || ''),
    utmCampaign: String(data.utmCampaign || ''),
    status: (ORDER_STATUS_LIST.includes(data.status as OrderStatus)
      ? data.status
      : 'new') as OrderStatus,
    adminNotes: String(data.adminNotes || ''),
    issuedAt: String(data.issuedAt || ''),
    createdAtMs: timestampToMs(data.createdAt),
    updatedAtMs: timestampToMs(data.updatedAt),
    updatedBy: String(data.updatedBy || ''),
    originalPriceUsd: Number(data.originalPriceUsd || data.priceUsd || 0),
    discountCode: String(data.discountCode || ''),
    discountPercent: Number(data.discountPercent || 0),
    discountAmountUsd: Number(data.discountAmountUsd || 0),
    affiliateId: String(data.affiliateId || ''),
    affiliateName: String(data.affiliateName || ''),
    affiliateSlug: String(data.affiliateSlug || ''),
    buyerLocation: String(data.buyerLocation || ''),
    purchasedAtIso: String(data.purchasedAtIso || ''),
    trafficSource: (['google_ads', 'seo', 'affiliate', 'social', 'direct'].includes(
      String(data.trafficSource || '')
    )
      ? String(data.trafficSource)
      : undefined) as OrderLeadRecord['trafficSource'],
  };
}

function mapDocToConsultLead(id: string, data: Record<string, unknown>): ConsultLeadRecord {
  const cityCode: CityCode =
    data.cityCode === 'cairo' ||
    data.cityCode === 'riyadh' ||
    data.cityCode === 'dubai' ||
    data.cityCode === 'other'
      ? data.cityCode
      : mapCityToCode(String(data.city || ''));
  return {
    refId: String(data.refId || id),
    fullName: String(data.fullName || ''),
    company: String(data.company || ''),
    cityCode,
    city: String(data.city || 'أخرى') as ConsultCityArabic,
    serviceType: String(data.serviceType || ''),
    phone: String(data.phone || ''),
    notes: String(data.notes || ''),
    utmSource: String(data.utmSource || ''),
    utmMedium: String(data.utmMedium || ''),
    utmCampaign: String(data.utmCampaign || ''),
    status: (CONSULT_STATUS_LIST.includes(data.status as ConsultStatus)
      ? data.status
      : 'new') as ConsultStatus,
    adminNotes: String(data.adminNotes || ''),
    issuedAt: String(data.issuedAt || ''),
    createdAtMs: timestampToMs(data.createdAt),
    updatedAtMs: timestampToMs(data.updatedAt),
    updatedBy: String(data.updatedBy || ''),
  };
}

export async function fetchCrmSnapshotFromFirestore(): Promise<{
  orders: OrderLeadRecord[];
  consults: ConsultLeadRecord[];
}> {
  try {
    const [ordersSnap, consultsSnap] = await Promise.all([
      getDocs(query(collection(db, 'orders'), orderBy('createdAt', 'desc'), limit(100))),
      getDocs(query(collection(db, 'consultLeads'), orderBy('createdAt', 'desc'), limit(100))),
    ]);
    return {
      orders: ordersSnap.docs.map((d) => mapDocToOrderLead(d.id, d.data())),
      consults: consultsSnap.docs.map((d) => mapDocToConsultLead(d.id, d.data())),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'orders,consultLeads');
  }
}

export function subscribeOrderLeads(
  onData: (orders: OrderLeadRecord[]) => void,
  onError?: (message: string) => void
): Unsubscribe {
  const q = query(
    collection(db, 'orders'),
    orderBy('createdAt', 'desc'),
    limit(100)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const items: OrderLeadRecord[] = snapshot.docs.map((d) =>
        mapDocToOrderLead(d.id, d.data())
      );
      onData(items);
    },
    (error) => {
      onError?.(error.message || 'Failed to sync orders from Firestore.');
      try {
        handleFirestoreError(error, OperationType.LIST, 'orders');
      } catch {
        // Already logged with structured context
      }
    }
  );
}

export function subscribeConsultLeads(
  onData: (leads: ConsultLeadRecord[]) => void,
  onError?: (message: string) => void
): Unsubscribe {
  const q = query(
    collection(db, 'consultLeads'),
    orderBy('createdAt', 'desc'),
    limit(100)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const items: ConsultLeadRecord[] = snapshot.docs.map((d) => {
        const data = d.data();
        const cityCode: CityCode =
          data.cityCode === 'cairo' ||
          data.cityCode === 'riyadh' ||
          data.cityCode === 'dubai' ||
          data.cityCode === 'other'
            ? data.cityCode
            : mapCityToCode(String(data.city || ''));
        return {
          refId: String(data.refId || d.id),
          fullName: String(data.fullName || ''),
          company: String(data.company || ''),
          cityCode,
          city: String(data.city || 'أخرى') as ConsultCityArabic,
          serviceType: String(data.serviceType || ''),
          phone: String(data.phone || ''),
          notes: String(data.notes || ''),
          utmSource: String(data.utmSource || ''),
          utmMedium: String(data.utmMedium || ''),
          utmCampaign: String(data.utmCampaign || ''),
          status: (CONSULT_STATUS_LIST.includes(data.status)
            ? data.status
            : 'new') as ConsultStatus,
          adminNotes: String(data.adminNotes || ''),
          issuedAt: String(data.issuedAt || ''),
          createdAtMs: timestampToMs(data.createdAt),
          updatedAtMs: timestampToMs(data.updatedAt),
          updatedBy: String(data.updatedBy || ''),
        };
      });
      onData(items);
    },
    (error) => {
      onError?.(error.message || 'Failed to sync consulting leads from Firestore.');
      try {
        handleFirestoreError(error, OperationType.LIST, 'consultLeads');
      } catch {
        // Already logged with structured context
      }
    }
  );
}

export async function updateOrderLeadInFirestore(
  orderId: string,
  updates: { status: OrderStatus; adminNotes: string }
): Promise<void> {
  const uid = auth.currentUser?.uid || '';
  const path = `orders/${orderId}`;
  try {
    await updateDoc(doc(db, 'orders', orderId), {
      status: updates.status,
      adminNotes: clampStr(updates.adminNotes, 1500, ''),
      updatedAt: serverTimestamp(),
      updatedBy: uid,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteOrderLeadInFirestore(orderId: string): Promise<void> {
  const path = `orders/${orderId}`;
  try {
    await deleteDoc(doc(db, 'orders', orderId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function updateConsultLeadInFirestore(
  refId: string,
  updates: { status: ConsultStatus; adminNotes: string }
): Promise<void> {
  const uid = auth.currentUser?.uid || '';
  const path = `consultLeads/${refId}`;
  try {
    await updateDoc(doc(db, 'consultLeads', refId), {
      status: updates.status,
      adminNotes: clampStr(updates.adminNotes, 1500, ''),
      updatedAt: serverTimestamp(),
      updatedBy: uid,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteConsultLeadInFirestore(refId: string): Promise<void> {
  const path = `consultLeads/${refId}`;
  try {
    await deleteDoc(doc(db, 'consultLeads', refId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
