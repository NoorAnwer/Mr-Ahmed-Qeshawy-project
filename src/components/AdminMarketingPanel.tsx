import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  BarChart3,
  Calendar,
  Check,
  Copy,
  Download,
  Edit3,
  ExternalLink,
  FileSpreadsheet,
  FileText,
  Globe,
  Link2,
  MapPin,
  Megaphone,
  MousePointerClick,
  Plus,
  RefreshCw,
  Save,
  Search,
  Sparkles,
  Tag,
  Trash2,
  TrendingUp,
  UserCheck,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  COURSE_SCOPE_OPTIONS,
  TRAFFIC_CHANNEL_META,
  buildAffiliateLink,
  buildMarketerProfileCsv,
  buildMarketerProfilePdfDoc,
  buildMarketingCsv,
  buildMarketingReportPdfBytes,
  buildSalesTrendSeries,
  computeChannelBreakdown,
  computeMarketerProfiles,
  generateDiscountCode,
  mergeLiveAndLocalOrders,
  normalizePromoCode,
  resolveSafeBaseSiteUrl,
  sanitizeAffiliateMarketer,
  sanitizeDiscountCodeItem,
  slugifyMarketerName,
  type AffiliateMarketer,
  type CourseDiscountScope,
  type DiscountCodeItem,
  type LiveTrafficApiPayload,
  type MarketerProfileSummary,
  type MarketingSectionData,
  type TrafficSourceMetrics,
} from '../lib/marketingAffiliate';
import {
  createOrderLeadByAdminInFirestore,
  type OrderLeadRecord,
} from '../lib/crmLeads';
import {
  CHECKOUT_PLANS,
  PAYMENT_METHODS,
  convertPrice,
  type CheckoutPlan,
  type CurrencyCode,
  type OrderInvoiceRecord,
  type PaymentMethodId,
} from '../lib/pricing';
import { triggerBrowserDownload } from '../lib/growthLabTools';

type MarketingSubTab = 'overview' | 'affiliates' | 'codes' | 'traffic';

interface AdminMarketingPanelProps {
  isAdmin: boolean;
  marketingData: MarketingSectionData;
  firestoreOrders: OrderLeadRecord[];
  onSaveMarketing: (next: MarketingSectionData) => Promise<void>;
  onApplyLocalMarketing: (next: MarketingSectionData) => void;
  onRefreshOrders?: () => void;
  onRequestSignIn: () => void;
  onToast: (message: string, tone?: 'ok' | 'err') => void;
}

function loadLocalPreviewOrders(): OrderLeadRecord[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem('qeshawy_orders_v1');
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Array<
      OrderInvoiceRecord & {
        originalPriceUsd?: number;
        discountCode?: string;
        discountPercent?: number;
        discountAmountUsd?: number;
        affiliateId?: string;
        affiliateName?: string;
        affiliateSlug?: string;
        buyerLocation?: string;
        purchasedAtIso?: string;
        trafficSource?: OrderLeadRecord['trafficSource'];
      }
    >;
    if (!Array.isArray(parsed)) return [];
    return parsed.map((o) => ({
      orderId: o.orderId,
      fullName: o.fullName,
      email: o.email,
      phone: o.phone,
      planId: o.planId,
      planName: o.planName,
      priceUsd: Number(o.priceUsd) || 0,
      currency: o.currency,
      amountLocal: convertPrice(Number(o.priceUsd) || 0, o.currency),
      paymentMethod: 'card' as PaymentMethodId,
      paymentMethodLabel: o.paymentMethodLabel || 'Visa / Mastercard',
      utmSource: o.affiliateSlug ? 'affiliate' : 'direct',
      utmMedium: o.affiliateSlug ? 'referral' : '',
      utmCampaign: o.affiliateSlug || '',
      status: 'paid' as const,
      adminNotes: 'Local preview order',
      issuedAt: o.issuedAt,
      createdAtMs: Date.parse(o.purchasedAtIso || o.issuedAt) || Date.now(),
      updatedAtMs: Date.now(),
      updatedBy: 'local-preview',
      originalPriceUsd: o.originalPriceUsd ?? o.priceUsd,
      discountCode: o.discountCode ?? '',
      discountPercent: o.discountPercent ?? 0,
      discountAmountUsd: o.discountAmountUsd ?? 0,
      affiliateId: o.affiliateId ?? '',
      affiliateName: o.affiliateName ?? '',
      affiliateSlug: o.affiliateSlug ?? '',
      buyerLocation: o.buyerLocation ?? '',
      purchasedAtIso: o.purchasedAtIso ?? `${o.issuedAt}T12:00:00.000Z`,
      trafficSource: o.trafficSource ?? (o.discountCode ? 'affiliate' : 'direct'),
    }));
  } catch {
    return [];
  }
}

export function AdminMarketingPanel({
  isAdmin,
  marketingData,
  firestoreOrders,
  onSaveMarketing,
  onApplyLocalMarketing,
  onRefreshOrders,
  onRequestSignIn,
  onToast,
}: AdminMarketingPanelProps) {
  const [subTab, setSubTab] = useState<MarketingSubTab>('overview');
  const [draft, setDraft] = useState<MarketingSectionData>(marketingData);
  const [saving, setSaving] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [liveTraffic, setLiveTraffic] = useState<LiveTrafficApiPayload | null>(null);
  const [trafficLoading, setTrafficLoading] = useState(false);
  const [rangeDays, setRangeDays] = useState<7 | 14 | 30>(14);
  const [localOrders, setLocalOrders] = useState<OrderLeadRecord[]>(() =>
    loadLocalPreviewOrders()
  );
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [selectedProfileId, setSelectedProfileId] = useState<string | null>(null);
  const [recordSaleOpen, setRecordSaleOpen] = useState(false);

  // Marketer create / edit modal state
  const [marketerModalOpen, setMarketerModalOpen] = useState(false);
  const [editingMarketerId, setEditingMarketerId] = useState<string | null>(null);
  const [mName, setMName] = useState('');
  const [mSlug, setMSlug] = useState('');
  const [mEmail, setMEmail] = useState('');
  const [mPhone, setMPhone] = useState('');
  const [mCode, setMCode] = useState('');
  const [mDiscountPct, setMDiscountPct] = useState(15);
  const [mCommissionPct, setMCommissionPct] = useState(20);
  const [mScope, setMScope] = useState<CourseDiscountScope>('all');
  const [mExpiresAt, setMExpiresAt] = useState('');
  const [mMaxUses, setMMaxUses] = useState(200);
  const [mNotes, setMNotes] = useState('');
  const [mActive, setMActive] = useState(true);

  // Standalone discount code form state
  const [newCodeText, setNewCodeText] = useState('');
  const [newCodeLabel, setNewCodeLabel] = useState('');
  const [newCodePct, setNewCodePct] = useState(15);
  const [newCodeScope, setNewCodeScope] = useState<CourseDiscountScope>('all');
  const [newCodeExpires, setNewCodeExpires] = useState('');
  const [newCodeMaxUses, setNewCodeMaxUses] = useState(100);
  const [editingCodeId, setEditingCodeId] = useState<string | null>(null);

  // Manual gateway sale entry state
  const [saleBuyerName, setSaleBuyerName] = useState('');
  const [saleBuyerEmail, setSaleBuyerEmail] = useState('');
  const [saleBuyerPhone, setSaleBuyerPhone] = useState('+2010');
  const [saleLocation, setSaleLocation] = useState('Cairo, Egypt');
  const [salePlanId, setSalePlanId] = useState<CheckoutPlan['id']>('advanced-cohort');
  const [saleCurrency, setSaleCurrency] = useState<CurrencyCode>('USD');
  const [salePaymentMethod, setSalePaymentMethod] = useState<PaymentMethodId>('card');
  const [saleCode, setSaleCode] = useState('');
  const [saleChannel, setSaleChannel] = useState<'affiliate' | 'google_ads' | 'seo' | 'social' | 'direct'>('affiliate');
  const [recordingSale, setRecordingSale] = useState(false);

  // Sync draft when external CMS marketing updates arrive
  useEffect(() => {
    setDraft(marketingData);
  }, [marketingData]);

  // Listen to live local checkout updates (same-browser preview sync)
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === 'qeshawy_orders_v1') {
        setLocalOrders(loadLocalPreviewOrders());
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const fetchLiveTraffic = useCallback(async () => {
    setTrafficLoading(true);
    try {
      const res = await fetch(`/api/marketing/traffic?days=${rangeDays}`);
      if (res.ok) {
        const json = (await res.json()) as LiveTrafficApiPayload;
        setLiveTraffic(json);
      }
    } catch {
      // Offline/preview fallback
    } finally {
      setTrafficLoading(false);
    }
  }, [rangeDays]);

  useEffect(() => {
    void fetchLiveTraffic();
    const interval = setInterval(() => {
      void fetchLiveTraffic();
    }, 15000);
    return () => clearInterval(interval);
  }, [fetchLiveTraffic]);

  const effectiveBaseUrl = useMemo(() => {
    if (draft.baseSiteUrl && draft.baseSiteUrl !== 'https://qeshawy.com') {
      return resolveSafeBaseSiteUrl(draft.baseSiteUrl);
    }
    return typeof window !== 'undefined' ? window.location.origin : draft.baseSiteUrl;
  }, [draft.baseSiteUrl]);

  const allOrders = useMemo(
    () => mergeLiveAndLocalOrders(firestoreOrders, localOrders),
    [firestoreOrders, localOrders]
  );

  const profiles = useMemo(
    () =>
      computeMarketerProfiles(
        draft.marketers,
        allOrders,
        effectiveBaseUrl,
        liveTraffic?.marketerClicks ?? {}
      ),
    [draft.marketers, allOrders, effectiveBaseUrl, liveTraffic]
  );

  const filteredProfiles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return profiles;
    return profiles.filter(
      (p) =>
        p.marketer.name.toLowerCase().includes(q) ||
        p.marketer.slug.toLowerCase().includes(q) ||
        p.marketer.discountCode.toLowerCase().includes(q) ||
        p.marketer.email.toLowerCase().includes(q)
    );
  }, [profiles, searchQuery]);

  const activeProfile: MarketerProfileSummary | null = useMemo(
    () => profiles.find((p) => p.marketer.id === selectedProfileId) ?? null,
    [profiles, selectedProfileId]
  );

  const channelBreakdown = useMemo(
    () => computeChannelBreakdown(allOrders, draft.trafficStats, liveTraffic),
    [allOrders, draft.trafficStats, liveTraffic]
  );

  const salesTrend = useMemo(
    () => buildSalesTrendSeries(allOrders, liveTraffic, rangeDays),
    [allOrders, liveTraffic, rangeDays]
  );

  const leaderboardData = useMemo(
    () =>
      profiles
        .map((p) => ({
          name: p.marketer.name.length > 14 ? `${p.marketer.name.slice(0, 14)}…` : p.marketer.name,
          fullName: p.marketer.name,
          salesUsd: Math.round(p.netRevenueUsd),
          buyers: p.ordersCount,
          commissionUsd: Math.round(p.commissionUsd),
        }))
        .sort((a, b) => b.salesUsd - a.salesUsd)
        .slice(0, 8),
    [profiles]
  );

  const totals = useMemo(() => {
    const activeOrders = allOrders.filter((o) => o.status !== 'archived');
    const totalSalesUsd = activeOrders.reduce((s, o) => s + (Number(o.priceUsd) || 0), 0);
    const totalDiscountsUsd = activeOrders.reduce(
      (s, o) => s + (Number(o.discountAmountUsd) || 0),
      0
    );
    const affiliateBuyers = profiles.reduce((s, p) => s + p.ordersCount, 0);
    const totalCommissionsUsd = profiles.reduce((s, p) => s + p.commissionUsd, 0);
    const totalVisitors = channelBreakdown.reduce((s, c) => s + c.visitors, 0);
    const googleAdsVisitors =
      channelBreakdown.find((c) => c.channel === 'google_ads')?.visitors ?? 0;
    const seoVisitors =
      channelBreakdown.find((c) => c.channel === 'seo')?.visitors ?? 0;
    const activeCodesCount =
      draft.discountCodes.filter((c) => c.active).length +
      draft.marketers.filter((m) => m.active && m.discountCode).length;
    return {
      totalSalesUsd,
      totalDiscountsUsd,
      totalOrders: activeOrders.length,
      affiliateBuyers,
      totalCommissionsUsd,
      totalVisitors,
      googleAdsVisitors,
      seoVisitors,
      activeCodesCount,
    };
  }, [allOrders, profiles, channelBreakdown, draft.discountCodes, draft.marketers]);

  const persistMarketingChanges = async (next: MarketingSectionData, message: string) => {
    setDraft(next);
    onApplyLocalMarketing(next);
    if (!isAdmin) {
      onToast(`${message} (Saved locally — sign in as Admin to sync Firestore)`);
      return;
    }
    setSaving(true);
    try {
      await onSaveMarketing(next);
      onToast(message);
    } catch (err) {
      onToast(
        err instanceof Error ? err.message : 'Failed to save marketing changes to Firestore.',
        'err'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleCopy = async (key: string, text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      onToast(`Copied ${label}`);
      setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 1800);
    } catch {
      onToast('Clipboard unavailable — please select and copy manually.', 'err');
    }
  };

  const openNewMarketerModal = () => {
    setEditingMarketerId(null);
    setMName('');
    setMSlug('');
    setMEmail('');
    setMPhone('');
    setMDiscountPct(15);
    setMCommissionPct(20);
    setMCode('');
    setMScope('all');
    setMExpiresAt('');
    setMMaxUses(200);
    setMNotes('');
    setMActive(true);
    setMarketerModalOpen(true);
  };

  const openEditMarketerModal = (marketer: AffiliateMarketer) => {
    setEditingMarketerId(marketer.id);
    setMName(marketer.name);
    setMSlug(marketer.slug);
    setMEmail(marketer.email);
    setMPhone(marketer.phone);
    setMDiscountPct(marketer.discountPercent);
    setMCommissionPct(marketer.commissionPercent);
    setMCode(marketer.discountCode);
    setMScope(marketer.courseScope);
    setMExpiresAt(marketer.expiresAt);
    setMMaxUses(marketer.maxUses);
    setMNotes(marketer.notes);
    setMActive(marketer.active);
    setMarketerModalOpen(true);
  };

  const handleGenerateMarketerCode = () => {
    const existingCodes = [
      ...draft.marketers
        .filter((m) => m.id !== editingMarketerId)
        .map((m) => m.discountCode),
      ...draft.discountCodes.map((c) => c.code),
    ];
    const generated = generateDiscountCode(mName || mSlug || 'PARTNER', mDiscountPct, existingCodes);
    setMCode(generated);
  };

  const handleSaveMarketer = async (e: React.FormEvent) => {
    e.preventDefault();
    const safeName = mName.trim();
    if (!safeName) {
      onToast('Please enter the marketer name.', 'err');
      return;
    }
    const slug = slugifyMarketerName(mSlug || safeName);
    const code = normalizePromoCode(
      mCode || generateDiscountCode(safeName, mDiscountPct, draft.marketers.map((m) => m.discountCode))
    );
    const sanitized = sanitizeAffiliateMarketer({
      id: editingMarketerId || `mkt-${slug}-${Date.now().toString(36).slice(-4)}`,
      name: safeName,
      slug,
      email: mEmail,
      phone: mPhone,
      discountCode: code,
      discountPercent: mDiscountPct,
      commissionPercent: mCommissionPct,
      active: mActive,
      courseScope: mScope,
      expiresAt: mExpiresAt,
      maxUses: mMaxUses,
      notes: mNotes,
      clicks:
        editingMarketerId
          ? draft.marketers.find((m) => m.id === editingMarketerId)?.clicks ?? 0
          : 0,
      createdAt:
        editingMarketerId
          ? draft.marketers.find((m) => m.id === editingMarketerId)?.createdAt ??
            new Date().toISOString().slice(0, 10)
          : new Date().toISOString().slice(0, 10),
    });

    if (!sanitized) return;

    const nextMarketers = editingMarketerId
      ? draft.marketers.map((m) => (m.id === editingMarketerId ? sanitized : m))
      : [sanitized, ...draft.marketers];

    await persistMarketingChanges(
      { ...draft, marketers: nextMarketers },
      editingMarketerId
        ? `Updated marketer "${sanitized.name}" (${sanitized.discountCode})`
        : `Created affiliate link & code ${sanitized.discountCode} for ${sanitized.name}`
    );
    setMarketerModalOpen(false);
  };

  const handleToggleMarketerActive = async (id: string) => {
    const target = draft.marketers.find((m) => m.id === id);
    if (!target) return;
    const nextMarketers = draft.marketers.map((m) =>
      m.id === id ? { ...m, active: !m.active } : m
    );
    await persistMarketingChanges(
      { ...draft, marketers: nextMarketers },
      `${target.name} ${!target.active ? 'activated' : 'paused'}`
    );
  };

  const handleDeleteMarketer = async (id: string) => {
    const target = draft.marketers.find((m) => m.id === id);
    if (!target) return;
    const nextMarketers = draft.marketers.filter((m) => m.id !== id);
    await persistMarketingChanges(
      { ...draft, marketers: nextMarketers },
      `Removed marketer "${target.name}"`
    );
    if (selectedProfileId === id) setSelectedProfileId(null);
  };

  const handleGenerateStandaloneCode = () => {
    const allCodes = [
      ...draft.marketers.map((m) => m.discountCode),
      ...draft.discountCodes.filter((c) => c.id !== editingCodeId).map((c) => c.code),
    ];
    setNewCodeText(generateDiscountCode(newCodeLabel || 'PROMO', newCodePct, allCodes));
  };

  const handleSaveDiscountCode = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = normalizePromoCode(newCodeText);
    if (code.length < 2) {
      onToast('Enter or generate a valid discount code (min 2 chars).', 'err');
      return;
    }
    const sanitized = sanitizeDiscountCodeItem({
      id: editingCodeId || `code-${code.toLowerCase()}-${Date.now().toString(36).slice(-3)}`,
      code,
      label: newCodeLabel.trim() || `${code} Promo`,
      discountPercent: newCodePct,
      active: true,
      courseScope: newCodeScope,
      expiresAt: newCodeExpires,
      maxUses: newCodeMaxUses,
      affiliateId: '',
      affiliateName: '',
      createdAt: new Date().toISOString().slice(0, 10),
    });
    if (!sanitized) return;

    const existsOther = draft.discountCodes.some(
      (c) => c.code === sanitized.code && c.id !== editingCodeId
    );
    if (existsOther) {
      onToast(`Code ${sanitized.code} already exists.`, 'err');
      return;
    }

    const nextCodes = editingCodeId
      ? draft.discountCodes.map((c) => (c.id === editingCodeId ? sanitized : c))
      : [sanitized, ...draft.discountCodes];

    await persistMarketingChanges(
      { ...draft, discountCodes: nextCodes },
      editingCodeId ? `Updated discount code ${sanitized.code}` : `Added discount code ${sanitized.code} (-${sanitized.discountPercent}%)`
    );
    setEditingCodeId(null);
    setNewCodeText('');
    setNewCodeLabel('');
    setNewCodePct(15);
    setNewCodeScope('all');
    setNewCodeExpires('');
    setNewCodeMaxUses(100);
  };

  const handleToggleCodeActive = async (id: string) => {
    const target = draft.discountCodes.find((c) => c.id === id);
    if (!target) return;
    const nextCodes = draft.discountCodes.map((c) =>
      c.id === id ? { ...c, active: !c.active } : c
    );
    await persistMarketingChanges(
      { ...draft, discountCodes: nextCodes },
      `Discount code ${target.code} ${!target.active ? 'activated' : 'disabled'}`
    );
  };

  const handleDeleteDiscountCode = async (id: string) => {
    const target = draft.discountCodes.find((c) => c.id === id);
    if (!target) return;
    const nextCodes = draft.discountCodes.filter((c) => c.id !== id);
    await persistMarketingChanges(
      { ...draft, discountCodes: nextCodes },
      `Deleted discount code ${target.code}`
    );
  };

  const handleTrafficFieldChange = (
    field: keyof TrafficSourceMetrics,
    value: string | number
  ) => {
    setDraft((prev) => ({
      ...prev,
      trafficStats: {
        ...prev.trafficStats,
        [field]: value,
      },
    }));
  };

  const handleSaveTrafficStats = async (e: React.FormEvent) => {
    e.preventDefault();
    await persistMarketingChanges(
      {
        ...draft,
        trafficStats: {
          ...draft.trafficStats,
          updatedAt: new Date().toISOString(),
        },
      },
      'Updated Google Ads, SEO & website traffic figures'
    );
  };

  const handleRecordGatewaySale = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!saleBuyerName.trim() || !saleBuyerEmail.trim()) {
      onToast('Buyer name and email are required.', 'err');
      return;
    }
    setRecordingSale(true);
    try {
      const plan = CHECKOUT_PLANS[salePlanId];
      const origUsd = plan.priceUsd;
      const codeClean = normalizePromoCode(saleCode);
      const linkedMarketer = draft.marketers.find(
        (m) => normalizePromoCode(m.discountCode) === codeClean
      );
      const linkedCode = draft.discountCodes.find(
        (c) => normalizePromoCode(c.code) === codeClean
      );
      const pct = linkedMarketer?.discountPercent ?? linkedCode?.discountPercent ?? 0;
      const discountAmt = pct > 0 ? Math.min(origUsd - 1, Math.round((origUsd * pct) / 100)) : 0;
      const paidUsd = Math.max(1, origUsd - discountAmt);
      const pm = PAYMENT_METHODS.find((m) => m.id === salePaymentMethod) ?? PAYMENT_METHODS[0];
      const orderId = `QSH-${Math.floor(100000 + Math.random() * 900000)}`;
      const nowIso = new Date().toISOString();
      const issuedAt = nowIso.slice(0, 10);

      if (isAdmin) {
        await createOrderLeadByAdminInFirestore({
          orderId,
          fullName: saleBuyerName.trim(),
          email: saleBuyerEmail.trim(),
          phone: saleBuyerPhone.trim() || '+201000000000',
          planId: plan.id,
          planName: plan.name,
          priceUsd: paidUsd,
          currency: saleCurrency,
          amountLocal: convertPrice(paidUsd, saleCurrency),
          paymentMethod: pm.id,
          paymentMethodLabel: pm.label,
          issuedAt,
          status: 'paid',
          adminNotes: 'Recorded via Marketing Gateway Sync',
          originalPriceUsd: origUsd,
          discountCode: codeClean,
          discountPercent: pct,
          discountAmountUsd: discountAmt,
          affiliateId: linkedMarketer?.id || '',
          affiliateName: linkedMarketer?.name || '',
          affiliateSlug: linkedMarketer?.slug || '',
          buyerLocation: saleLocation.trim() || 'Cairo, Egypt',
          purchasedAtIso: nowIso,
          trafficSource: saleChannel,
          utm: {
            utm_source: saleChannel === 'affiliate' ? 'affiliate' : saleChannel,
            utm_medium: saleChannel === 'google_ads' ? 'cpc' : saleChannel === 'seo' ? 'organic' : 'referral',
            utm_campaign: linkedMarketer?.slug || codeClean || '',
          },
        });
        onRefreshOrders?.();
      } else {
        const localRec: OrderLeadRecord = {
          orderId,
          fullName: saleBuyerName.trim(),
          email: saleBuyerEmail.trim(),
          phone: saleBuyerPhone.trim() || '+201000000000',
          planId: plan.id,
          planName: plan.name,
          priceUsd: paidUsd,
          currency: saleCurrency,
          amountLocal: convertPrice(paidUsd, saleCurrency),
          paymentMethod: pm.id,
          paymentMethodLabel: pm.label,
          utmSource: saleChannel,
          utmMedium: 'referral',
          utmCampaign: linkedMarketer?.slug || '',
          status: 'paid',
          adminNotes: 'Local preview gateway sale',
          issuedAt,
          createdAtMs: Date.now(),
          updatedAtMs: Date.now(),
          updatedBy: 'local-preview',
          originalPriceUsd: origUsd,
          discountCode: codeClean,
          discountPercent: pct,
          discountAmountUsd: discountAmt,
          affiliateId: linkedMarketer?.id || '',
          affiliateName: linkedMarketer?.name || '',
          affiliateSlug: linkedMarketer?.slug || '',
          buyerLocation: saleLocation.trim() || 'Cairo, Egypt',
          purchasedAtIso: nowIso,
          trafficSource: saleChannel,
        };
        setLocalOrders((prev) => [localRec, ...prev]);
        try {
          const raw = window.localStorage.getItem('qeshawy_orders_v1');
          const arr = raw ? JSON.parse(raw) : [];
          arr.unshift({
            orderId: localRec.orderId,
            issuedAt: localRec.issuedAt,
            fullName: localRec.fullName,
            email: localRec.email,
            phone: localRec.phone,
            planId: localRec.planId,
            planName: localRec.planName,
            billingNote: plan.billingNote,
            includes: plan.includes,
            priceUsd: localRec.priceUsd,
            currency: localRec.currency,
            paymentMethodLabel: localRec.paymentMethodLabel,
            originalPriceUsd: origUsd,
            discountCode: codeClean,
            discountPercent: pct,
            discountAmountUsd: discountAmt,
            affiliateId: localRec.affiliateId,
            affiliateName: localRec.affiliateName,
            affiliateSlug: localRec.affiliateSlug,
            buyerLocation: localRec.buyerLocation,
            purchasedAtIso: nowIso,
            trafficSource: saleChannel,
          });
          window.localStorage.setItem('qeshawy_orders_v1', JSON.stringify(arr.slice(0, 30)));
        } catch {
          // Ignore storage quota issues
        }
      }

      onToast(`Recorded live sale ${orderId} ($${paidUsd})`);
      setRecordSaleOpen(false);
      setSaleBuyerName('');
      setSaleBuyerEmail('');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Failed to record sale.', 'err');
    } finally {
      setRecordingSale(false);
    }
  };

  const handleExportAllCsv = () => {
    const csv = buildMarketingCsv(profiles, channelBreakdown);
    triggerBrowserDownload(
      `qeshawy-marketing-report-${new Date().toISOString().slice(0, 10)}.csv`,
      csv,
      'text/csv;charset=utf-8'
    );
    onToast('Exported complete Marketing & Affiliates CSV');
  };

  const handleExportAllPdf = () => {
    const doc = buildMarketingReportPdfBytes(profiles, channelBreakdown);
    doc.save(`qeshawy-marketing-report-${new Date().toISOString().slice(0, 10)}.pdf`);
    onToast('Exported complete Marketing & Affiliates PDF');
  };

  const handleExportProfileCsv = (profile: MarketerProfileSummary) => {
    const csv = buildMarketerProfileCsv(profile);
    triggerBrowserDownload(
      `qeshawy-affiliate-${profile.marketer.slug}.csv`,
      csv,
      'text/csv;charset=utf-8'
    );
    onToast(`Exported ${profile.marketer.name}'s buyers CSV`);
  };

  const handleExportProfilePdf = (profile: MarketerProfileSummary) => {
    const doc = buildMarketerProfilePdfDoc(profile);
    doc.save(`qeshawy-affiliate-${profile.marketer.slug}.pdf`);
    onToast(`Exported ${profile.marketer.name}'s profile PDF`);
  };

  const previewGeneratedLink = buildAffiliateLink(effectiveBaseUrl, {
    name: mName || 'Partner Name',
    slug: mSlug || mName || 'partner',
    discountCode: mCode || 'CODE15',
  });

  const subTabs: Array<{ id: MarketingSubTab; label: string; icon: React.ComponentType<{ size?: number; className?: string }> }> = [
    { id: 'overview', label: 'Analytics & Live Sales', icon: BarChart3 },
    { id: 'affiliates', label: `Affiliates & Links (${draft.marketers.length})`, icon: Users },
    { id: 'codes', label: `Discount Codes (${draft.discountCodes.length})`, icon: Tag },
    { id: 'traffic', label: 'Google Ads & SEO', icon: Globe },
  ];

  return (
    <div className="flex flex-col gap-4" data-testid="admin-marketing-panel">
      {/* Header Toolbar */}
      <div className="cb-card flex flex-wrap items-center justify-between gap-3 rounded-[26px] p-4 sm:p-5">
        <div className="flex items-center gap-3">
          <div className="grid h-11 w-11 place-items-center rounded-2xl bg-[#029CE2]/15 text-[#029CE2]">
            <Megaphone size={20} aria-hidden="true" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold tracking-tight">Marketing &amp; Affiliate Hub</h2>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Live Sync
              </span>
            </div>
            <p className="cb-muted text-xs">
              Generate affiliate links &amp; discount codes, track buyers by location &amp; time, and monitor Google Ads / SEO traffic.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setRecordSaleOpen(true)}
            className="cb-btn cb-btn-sm"
            data-testid="marketing-record-sale-btn"
          >
            <Plus size={14} aria-hidden="true" />
            Record Sale
          </button>
          <button
            type="button"
            onClick={openNewMarketerModal}
            className="cb-btn cb-btn-ink cb-btn-sm"
            data-testid="marketing-new-marketer-btn"
          >
            <Link2 size={14} aria-hidden="true" />
            New Affiliate Link
          </button>
          <button
            type="button"
            onClick={handleExportAllCsv}
            className="cb-btn cb-btn-sm"
            data-testid="marketing-export-csv-btn"
          >
            <FileSpreadsheet size={14} aria-hidden="true" />
            CSV
          </button>
          <button
            type="button"
            onClick={handleExportAllPdf}
            className="cb-btn cb-btn-sm"
            data-testid="marketing-export-pdf-btn"
          >
            <FileText size={14} aria-hidden="true" />
            PDF
          </button>
          <button
            type="button"
            onClick={() => {
              void fetchLiveTraffic();
              setLocalOrders(loadLocalPreviewOrders());
              onRefreshOrders?.();
              onToast('Refreshed live sales & visitor analytics');
            }}
            className="cb-btn cb-btn-sm"
            aria-label="Refresh marketing analytics"
          >
            <RefreshCw size={14} className={trafficLoading ? 'animate-spin' : ''} aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Base Website URL Setting + Sub-Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Marketing sections"
          className="cb-well flex flex-wrap gap-1 rounded-full p-1"
        >
          {subTabs.map((tab) => {
            const Icon = tab.icon;
            const active = subTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                data-testid={`marketing-tab-${tab.id}`}
                onClick={() => setSubTab(tab.id)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition-all cursor-pointer ${
                  active
                    ? 'bg-[var(--cb-pill)] text-[var(--cb-on-pill)] shadow-sm'
                    : 'cb-muted hover:text-[var(--cb-text)]'
                }`}
              >
                <Icon size={13} />
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="cb-faint font-semibold">Range:</span>
          {([7, 14, 30] as const).map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setRangeDays(d)}
              className={`rounded-full px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                rangeDays === d
                  ? 'bg-[#029CE2] text-white'
                  : 'cb-well cb-muted hover:text-[var(--cb-text)]'
              }`}
            >
              {d}d
            </button>
          ))}
        </div>
      </div>

      {/* Top KPI Strip */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <div className="cb-card rounded-[22px] p-4">
          <div className="flex items-center justify-between">
            <span className="cb-faint text-[11px] font-semibold">Course Sales</span>
            <TrendingUp size={15} className="text-[#059669]" aria-hidden="true" />
          </div>
          <p className="mt-1.5 text-2xl font-bold tabular-nums">${Math.round(totals.totalSalesUsd).toLocaleString('en-US')}</p>
          <p className="cb-muted mt-0.5 text-[11px]">{totals.totalOrders} total order(s)</p>
        </div>

        <div className="cb-card rounded-[22px] p-4">
          <div className="flex items-center justify-between">
            <span className="cb-faint text-[11px] font-semibold">Affiliate Buyers</span>
            <UserCheck size={15} className="text-[#7C3AED]" aria-hidden="true" />
          </div>
          <p className="mt-1.5 text-2xl font-bold tabular-nums">{totals.affiliateBuyers}</p>
          <p className="cb-muted mt-0.5 text-[11px]">${totals.totalCommissionsUsd.toFixed(0)} commission</p>
        </div>

        <div className="cb-card rounded-[22px] p-4">
          <div className="flex items-center justify-between">
            <span className="cb-faint text-[11px] font-semibold">Google Ads Visitors</span>
            <MousePointerClick size={15} className="text-[#029CE2]" aria-hidden="true" />
          </div>
          <p className="mt-1.5 text-2xl font-bold tabular-nums">{totals.googleAdsVisitors.toLocaleString('en-US')}</p>
          <p className="cb-muted mt-0.5 text-[11px]">Live CPC &amp; gclid tracking</p>
        </div>

        <div className="cb-card rounded-[22px] p-4">
          <div className="flex items-center justify-between">
            <span className="cb-faint text-[11px] font-semibold">SEO Visitors</span>
            <Search size={15} className="text-[#059669]" aria-hidden="true" />
          </div>
          <p className="mt-1.5 text-2xl font-bold tabular-nums">{totals.seoVisitors.toLocaleString('en-US')}</p>
          <p className="cb-muted mt-0.5 text-[11px]">Organic search traffic</p>
        </div>

        <div className="cb-card col-span-2 rounded-[22px] p-4 lg:col-span-1">
          <div className="flex items-center justify-between">
            <span className="cb-faint text-[11px] font-semibold">Active Codes</span>
            <Tag size={15} className="text-amber-500" aria-hidden="true" />
          </div>
          <p className="mt-1.5 text-2xl font-bold tabular-nums">{totals.activeCodesCount}</p>
          <p className="cb-muted mt-0.5 text-[11px]">${Math.round(totals.totalDiscountsUsd).toLocaleString('en-US')} discounted</p>
        </div>
      </div>

      {/* =====================================================================
          SUB-TAB 1: ANALYTICS & LIVE SALES CHARTS
         ===================================================================== */}
      {subTab === 'overview' && (
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
          {/* Animated Sales & Traffic Trend */}
          <div className="cb-card rounded-[26px] p-5 xl:col-span-8">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold">Live Course Sales &amp; Visitor Trend</h3>
                <p className="cb-muted text-xs">
                  Animated revenue from checkout orders paired with Google Ads &amp; SEO visitors ({rangeDays} days)
                </p>
              </div>
              <span className="rounded-full bg-[#029CE2]/12 px-2.5 py-1 text-[11px] font-semibold text-[#029CE2]">
                {totals.totalVisitors.toLocaleString('en-US')} Total Visitors
              </span>
            </div>
            <div className="h-[290px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={salesTrend} margin={{ top: 10, right: 6, left: -6, bottom: 0 }}>
                  <defs>
                    <linearGradient id="mktSalesGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#029CE2" stopOpacity={0.38} />
                      <stop offset="95%" stopColor="#029CE2" stopOpacity={0.02} />
                    </linearGradient>
                    <linearGradient id="mktSeoGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#059669" stopOpacity={0.28} />
                      <stop offset="95%" stopColor="#059669" stopOpacity={0.02} />
                    </linearGradient>
                    <linearGradient id="mktGadsGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#7C3AED" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="#7C3AED" stopOpacity={0.01} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.22)" />
                  <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748B' }} />
                  <YAxis
                    yAxisId="sales"
                    tick={{ fontSize: 11, fill: '#029CE2' }}
                    tickFormatter={(v) => `$${v}`}
                  />
                  <YAxis
                    yAxisId="visitors"
                    orientation="right"
                    allowDecimals={false}
                    tick={{ fontSize: 11, fill: '#64748B' }}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: 14,
                      border: '1px solid rgba(148,163,184,0.25)',
                      backgroundColor: 'rgba(15,23,42,0.94)',
                      color: '#F8FAFC',
                      fontSize: 12,
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Area
                    yAxisId="sales"
                    type="monotone"
                    dataKey="salesUsd"
                    name="Sales ($)"
                    stroke="#029CE2"
                    strokeWidth={2.5}
                    fill="url(#mktSalesGrad)"
                    isAnimationActive
                    animationDuration={750}
                  />
                  <Area
                    yAxisId="visitors"
                    type="monotone"
                    dataKey="googleAdsVisitors"
                    name="Google Ads Visitors"
                    stroke="#7C3AED"
                    strokeWidth={2}
                    fill="url(#mktGadsGrad)"
                    isAnimationActive
                    animationDuration={750}
                  />
                  <Area
                    yAxisId="visitors"
                    type="monotone"
                    dataKey="seoVisitors"
                    name="SEO Visitors"
                    stroke="#059669"
                    strokeWidth={2}
                    fill="url(#mktSeoGrad)"
                    isAnimationActive
                    animationDuration={750}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Acquisition Channels Pie Chart */}
          <div className="cb-card rounded-[26px] p-5 xl:col-span-4">
            <h3 className="text-sm font-bold">Visitors by Channel</h3>
            <p className="cb-muted mb-3 text-xs">Google Ads vs. SEO vs. Affiliate links</p>
            <div className="h-[220px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={channelBreakdown.map((c) => ({
                      ...c,
                      chartVal: Math.max(c.visitors, c.orders > 0 ? c.orders : 0),
                    }))}
                    dataKey="chartVal"
                    nameKey="label"
                    innerRadius={52}
                    outerRadius={84}
                    paddingAngle={3}
                    isAnimationActive
                    animationDuration={700}
                  >
                    {channelBreakdown.map((entry) => (
                      <Cell key={entry.channel} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      borderRadius: 12,
                      border: 'none',
                      backgroundColor: 'rgba(15,23,42,0.94)',
                      color: '#F8FAFC',
                      fontSize: 12,
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="grid gap-1.5 text-xs">
              {channelBreakdown.map((c) => (
                <div key={c.channel} className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: c.color }}
                    />
                    <span>{c.label}</span>
                  </span>
                  <span className="font-semibold tabular-nums">
                    {c.visitors.toLocaleString('en-US')} <span className="cb-faint font-normal">({c.orders} sales)</span>
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Marketer Revenue Leaderboard */}
          <div className="cb-card rounded-[26px] p-5 xl:col-span-6">
            <h3 className="text-sm font-bold">Affiliate Sales Leaderboard</h3>
            <p className="cb-muted mb-3 text-xs">Revenue attributed per marketer link &amp; discount code</p>
            <div className="h-[250px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={leaderboardData} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748B' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748B' }} />
                  <Tooltip
                    contentStyle={{
                      borderRadius: 12,
                      border: 'none',
                      backgroundColor: 'rgba(15,23,42,0.94)',
                      color: '#F8FAFC',
                      fontSize: 12,
                    }}
                  />
                  <Bar
                    dataKey="salesUsd"
                    name="Sales ($)"
                    fill="#029CE2"
                    radius={[8, 8, 0, 0]}
                    isAnimationActive
                    animationDuration={650}
                  />
                  <Bar
                    dataKey="commissionUsd"
                    name="Commission ($)"
                    fill="#059669"
                    radius={[8, 8, 0, 0]}
                    isAnimationActive
                    animationDuration={650}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Live Gateway Sales Feed */}
          <div className="cb-card rounded-[26px] p-5 xl:col-span-6">
            <div className="mb-3 flex items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold">Live Payment Gateway Sales</h3>
                <p className="cb-muted text-xs">Latest buyers, locations, exact timestamps &amp; referral codes</p>
              </div>
              <span className="text-[11px] font-semibold cb-faint">
                {allOrders.length} record(s)
              </span>
            </div>

            {allOrders.length === 0 ? (
              <div className="cb-well flex h-[220px] flex-col items-center justify-center rounded-2xl p-6 text-center">
                <Wallet size={28} className="cb-faint mb-2" />
                <p className="text-sm font-semibold">No course orders recorded yet</p>
                <p className="cb-muted mt-1 text-xs">
                  Complete a checkout on the website or click &ldquo;Record Sale&rdquo; to see live charts animate.
                </p>
              </div>
            ) : (
              <div className="max-h-[250px] overflow-y-auto divide-y divide-[var(--cb-line)] pr-1">
                {allOrders.slice(0, 12).map((o) => (
                  <div key={o.orderId} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-xs">
                    <div className="min-w-0">
                      <p className="font-semibold truncate">
                        {o.fullName}{' '}
                        <span className="cb-faint font-normal">· {o.orderId}</span>
                      </p>
                      <p className="cb-muted flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px]">
                        <span className="inline-flex items-center gap-1">
                          <MapPin size={11} />
                          {o.buyerLocation || 'International'}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Calendar size={11} />
                          {(o.purchasedAtIso || o.issuedAt).slice(0, 16).replace('T', ' ')}
                        </span>
                        {o.discountCode && (
                          <span className="rounded bg-[#029CE2]/15 px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#029CE2]">
                            {o.discountCode}
                          </span>
                        )}
                        {o.affiliateName && (
                          <span className="text-[#7C3AED] font-medium">
                            via {o.affiliateName}
                          </span>
                        )}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold tabular-nums text-[#059669]">${Math.round(o.priceUsd)}</p>
                      <p className="cb-faint text-[10px]">{o.paymentMethodLabel}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* =====================================================================
          SUB-TAB 2: AFFILIATE MARKETERS, LINK GENERATOR & BUYER PROFILES
         ===================================================================== */}
      {subTab === 'affiliates' && (
        <div className="flex flex-col gap-4">
          <div className="cb-card flex flex-wrap items-center justify-between gap-3 rounded-[24px] p-4">
            <label className="relative flex-1 min-w-[220px]">
              <Search size={14} className="cb-faint pointer-events-none absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search marketers by name, slug, email, or discount code…"
                className="cb-input pl-9 text-xs"
              />
            </label>
            <div className="flex items-center gap-2">
              <input
                type="url"
                value={draft.baseSiteUrl}
                onChange={(e) => setDraft((prev) => ({ ...prev, baseSiteUrl: e.target.value }))}
                placeholder="https://qeshawy.com"
                className="cb-input w-[220px] text-xs"
                aria-label="Website base URL for affiliate links"
              />
              <button
                type="button"
                disabled={saving}
                onClick={() =>
                  void persistMarketingChanges(draft, 'Saved affiliate base website URL')
                }
                className="cb-btn cb-btn-sm"
              >
                <Save size={13} />
                Save URL
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {filteredProfiles.map((profile) => {
              const m = profile.marketer;
              return (
                <article
                  key={m.id}
                  data-testid={`marketer-card-${m.slug}`}
                  className="cb-card flex flex-col justify-between gap-4 rounded-[26px] p-5"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="grid h-11 w-11 flex-none place-items-center rounded-2xl bg-[var(--cb-pill)] text-sm font-bold text-[var(--cb-on-pill)]">
                          {m.name
                            .split(/\s+/)
                            .slice(0, 2)
                            .map((w) => w[0]?.toUpperCase() || '')
                            .join('') || 'MK'}
                        </div>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-sm font-bold truncate">{m.name}</h3>
                            <span
                              className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                m.active
                                  ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                                  : 'bg-slate-500/15 text-slate-600 dark:text-slate-300'
                              }`}
                            >
                              {m.active ? 'Active' : 'Paused'}
                            </span>
                          </div>
                          <p className="cb-muted text-[11px] truncate">
                            @{m.slug} · Code: <strong className="font-mono text-[#029CE2]">{m.discountCode}</strong> (-{m.discountPercent}%) · Comm: {m.commissionPercent}%
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEditMarketerModal(m)}
                          className="cb-btn cb-btn-sm"
                          aria-label={`Edit ${m.name}`}
                        >
                          <Edit3 size={13} />
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleToggleMarketerActive(m.id)}
                          className="cb-btn cb-btn-sm"
                        >
                          {m.active ? 'Pause' : 'Enable'}
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDeleteMarketer(m.id)}
                          className="cb-btn cb-btn-sm text-red-500"
                          aria-label={`Delete ${m.name}`}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>

                    {/* Affiliate Link Copy Bar */}
                    <div className="cb-well mt-3.5 flex items-center justify-between gap-2 rounded-2xl px-3 py-2">
                      <code className="text-[11px] cb-muted truncate" dir="ltr">
                        {profile.affiliateLink}
                      </code>
                      <div className="flex flex-none items-center gap-1">
                        <button
                          type="button"
                          onClick={() =>
                            void handleCopy(`link-${m.id}`, profile.affiliateLink, 'affiliate link')
                          }
                          className="cb-btn cb-btn-sm"
                        >
                          {copiedKey === `link-${m.id}` ? <Check size={12} /> : <Copy size={12} />}
                          Link
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            void handleCopy(`code-${m.id}`, m.discountCode, 'discount code')
                          }
                          className="cb-btn cb-btn-sm"
                        >
                          {copiedKey === `code-${m.id}` ? <Check size={12} /> : <Tag size={12} />}
                          Code
                        </button>
                      </div>
                    </div>

                    {/* Metrics */}
                    <div className="mt-3.5 grid grid-cols-4 gap-2 text-center">
                      <div className="cb-well rounded-2xl p-2.5">
                        <p className="cb-faint text-[10px] font-semibold">Clicks</p>
                        <p className="text-sm font-bold tabular-nums">{profile.clicksTotal}</p>
                      </div>
                      <div className="cb-well rounded-2xl p-2.5">
                        <p className="cb-faint text-[10px] font-semibold">Buyers</p>
                        <p className="text-sm font-bold tabular-nums text-[#7C3AED]">{profile.ordersCount}</p>
                      </div>
                      <div className="cb-well rounded-2xl p-2.5">
                        <p className="cb-faint text-[10px] font-semibold">Sales</p>
                        <p className="text-sm font-bold tabular-nums text-[#059669]">${Math.round(profile.netRevenueUsd)}</p>
                      </div>
                      <div className="cb-well rounded-2xl p-2.5">
                        <p className="cb-faint text-[10px] font-semibold">Comm.</p>
                        <p className="text-sm font-bold tabular-nums text-[#029CE2]">${profile.commissionUsd.toFixed(0)}</p>
                      </div>
                    </div>
                  </div>

                  {/* Profile & Export Actions */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--cb-line)] pt-3">
                    <span className="cb-muted text-[11px]">
                      {profile.topLocations.length > 0
                        ? `Top: ${profile.topLocations
                            .slice(0, 2)
                            .map((l) => `${l.location} (${l.count})`)
                            .join(', ')}`
                        : 'No buyer locations recorded yet'}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleExportProfileCsv(profile)}
                        className="cb-btn cb-btn-sm"
                      >
                        <Download size={12} />
                        CSV
                      </button>
                      <button
                        type="button"
                        onClick={() => handleExportProfilePdf(profile)}
                        className="cb-btn cb-btn-sm"
                      >
                        <FileText size={12} />
                        PDF
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedProfileId(m.id)}
                        className="cb-btn cb-btn-ink cb-btn-sm"
                        data-testid={`view-profile-${m.slug}`}
                      >
                        View Profile ({profile.ordersCount})
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* =====================================================================
          SUB-TAB 3: DISCOUNT CODE GENERATOR & ADMIN CONTROL
         ===================================================================== */}
      {subTab === 'codes' && (
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
          <form
            onSubmit={handleSaveDiscountCode}
            className="cb-card rounded-[26px] p-5 xl:col-span-4 space-y-3"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold">
                {editingCodeId ? 'Edit Discount Code' : 'Discount Code Generator'}
              </h3>
              {editingCodeId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingCodeId(null);
                    setNewCodeText('');
                    setNewCodeLabel('');
                  }}
                  className="text-xs cb-muted hover:underline cursor-pointer"
                >
                  Cancel
                </button>
              )}
            </div>
            <p className="cb-muted text-xs">
              Codes created here work immediately inside the website Checkout Modal.
            </p>

            <label className="grid gap-1">
              <span className="cb-faint text-[11px] font-semibold">Campaign Label</span>
              <input
                className="cb-input text-xs"
                placeholder="e.g. Ramadan Flash Promo"
                value={newCodeLabel}
                onChange={(e) => setNewCodeLabel(e.target.value)}
              />
            </label>

            <div className="flex items-end gap-2">
              <label className="grid flex-1 gap-1">
                <span className="cb-faint text-[11px] font-semibold">Discount Code</span>
                <input
                  className="cb-input font-mono text-xs uppercase"
                  placeholder="PROMO15"
                  value={newCodeText}
                  onChange={(e) => setNewCodeText(normalizePromoCode(e.target.value))}
                  data-testid="new-discount-code-input"
                />
              </label>
              <button
                type="button"
                onClick={handleGenerateStandaloneCode}
                className="cb-btn cb-btn-sm h-[42px]"
                data-testid="generate-discount-code-btn"
              >
                <Sparkles size={13} />
                Generate
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <label className="grid gap-1">
                <span className="cb-faint text-[11px] font-semibold">Discount %</span>
                <input
                  type="number"
                  min={1}
                  max={95}
                  className="cb-input text-xs"
                  value={newCodePct}
                  onChange={(e) => setNewCodePct(Number(e.target.value) || 0)}
                />
              </label>
              <label className="grid gap-1">
                <span className="cb-faint text-[11px] font-semibold">Max Uses (0 = ∞)</span>
                <input
                  type="number"
                  min={0}
                  max={100000}
                  className="cb-input text-xs"
                  value={newCodeMaxUses}
                  onChange={(e) => setNewCodeMaxUses(Number(e.target.value) || 0)}
                />
              </label>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <label className="grid gap-1">
                <span className="cb-faint text-[11px] font-semibold">Course Scope</span>
                <select
                  className="cb-input text-xs"
                  value={newCodeScope}
                  onChange={(e) => setNewCodeScope(e.target.value as CourseDiscountScope)}
                >
                  {COURSE_SCOPE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="grid gap-1">
                <span className="cb-faint text-[11px] font-semibold">Expiry Date</span>
                <input
                  type="date"
                  className="cb-input text-xs"
                  value={newCodeExpires}
                  onChange={(e) => setNewCodeExpires(e.target.value)}
                />
              </label>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="cb-btn cb-btn-ink w-full justify-center"
              data-testid="save-discount-code-btn"
            >
              <Plus size={14} />
              {editingCodeId ? 'Update Discount Code' : 'Add Code to Website'}
            </button>
          </form>

          <div className="cb-card rounded-[26px] p-5 xl:col-span-8">
            <h3 className="text-sm font-bold mb-1">Active &amp; Paused Promo Codes</h3>
            <p className="cb-muted text-xs mb-4">
              Add, edit, disable, or delete codes with instant sync to the Buy Course checkout form.
            </p>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[var(--cb-line)] cb-faint text-[11px]">
                    <th className="py-2 pr-3">Code</th>
                    <th className="py-2 pr-3">Label</th>
                    <th className="py-2 pr-3">Discount</th>
                    <th className="py-2 pr-3">Scope</th>
                    <th className="py-2 pr-3">Used</th>
                    <th className="py-2 pr-3">Status</th>
                    <th className="py-2 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--cb-line)]">
                  {draft.discountCodes.map((c) => {
                    const used = allOrders.filter(
                      (o) => normalizePromoCode(o.discountCode || '') === c.code
                    ).length;
                    return (
                      <tr key={c.id} data-testid={`discount-code-row-${c.code}`}>
                        <td className="py-3 pr-3 font-mono font-bold text-[#029CE2]">{c.code}</td>
                        <td className="py-3 pr-3">{c.label}</td>
                        <td className="py-3 pr-3 font-bold">-{c.discountPercent}%</td>
                        <td className="py-3 pr-3 cb-muted">{c.courseScope}</td>
                        <td className="py-3 pr-3 tabular-nums">
                          {used} / {c.maxUses > 0 ? c.maxUses : '∞'}
                        </td>
                        <td className="py-3 pr-3">
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                              c.active
                                ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                                : 'bg-slate-500/15 text-slate-600 dark:text-slate-300'
                            }`}
                          >
                            {c.active ? 'Active' : 'Disabled'}
                          </span>
                        </td>
                        <td className="py-3 text-right">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => void handleCopy(`standalone-${c.id}`, c.code, 'code')}
                              className="cb-btn cb-btn-sm"
                              aria-label={`Copy ${c.code}`}
                            >
                              <Copy size={12} />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingCodeId(c.id);
                                setNewCodeText(c.code);
                                setNewCodeLabel(c.label);
                                setNewCodePct(c.discountPercent);
                                setNewCodeScope(c.courseScope);
                                setNewCodeExpires(c.expiresAt);
                                setNewCodeMaxUses(c.maxUses);
                              }}
                              className="cb-btn cb-btn-sm"
                              aria-label={`Edit ${c.code}`}
                            >
                              <Edit3 size={12} />
                            </button>
                            <button
                              type="button"
                              onClick={() => void handleToggleCodeActive(c.id)}
                              className="cb-btn cb-btn-sm"
                            >
                              {c.active ? 'Disable' : 'Enable'}
                            </button>
                            <button
                              type="button"
                              onClick={() => void handleDeleteDiscountCode(c.id)}
                              className="cb-btn cb-btn-sm text-red-500"
                              aria-label={`Delete ${c.code}`}
                            >
                              <Trash2 size={12} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          SUB-TAB 4: GOOGLE ADS & SEO VISITORS
         ===================================================================== */}
      {subTab === 'traffic' && (
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
          <div className="cb-card rounded-[26px] p-5 xl:col-span-7">
            <h3 className="text-sm font-bold mb-1">Google Ads vs. SEO Live Visitors</h3>
            <p className="cb-muted text-xs mb-4">
              Automatically detects <code className="text-[#029CE2]">?gclid=</code> / CPC tags (Google Ads), organic search referrers (SEO), and <code className="text-[#7C3AED]">?ref=</code> affiliate links.
            </p>
            <div className="h-[260px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={channelBreakdown}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" />
                  <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748B' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748B' }} />
                  <Tooltip
                    contentStyle={{
                      borderRadius: 12,
                      border: 'none',
                      backgroundColor: 'rgba(15,23,42,0.94)',
                      color: '#F8FAFC',
                      fontSize: 12,
                    }}
                  />
                  <Bar dataKey="visitors" name="Visitors" radius={[8, 8, 0, 0]} isAnimationActive>
                    {channelBreakdown.map((ch) => (
                      <Cell key={ch.channel} fill={ch.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-5">
              {channelBreakdown.map((ch) => (
                <div key={ch.channel} className="cb-well rounded-2xl p-3">
                  <p className="cb-faint text-[10px] font-semibold truncate">{ch.label}</p>
                  <p className="mt-1 text-base font-bold tabular-nums" style={{ color: ch.color }}>
                    {ch.visitors.toLocaleString('en-US')}
                  </p>
                  <p className="cb-muted text-[10px]">{ch.conversionRatePct}% CVR</p>
                </div>
              ))}
            </div>
          </div>

          <form
            onSubmit={handleSaveTrafficStats}
            className="cb-card rounded-[26px] p-5 xl:col-span-5 space-y-3"
          >
            <h3 className="text-sm font-bold">Connect &amp; Sync Google Ads / SEO Baseline</h3>
            <p className="cb-muted text-xs">
              Combined with live visits tracked on the server (auto-added to charts).
            </p>

            <div className="grid grid-cols-2 gap-2.5">
              <label className="grid gap-1">
                <span className="cb-faint text-[11px] font-semibold">Google Ads Visitors</span>
                <input
                  type="number"
                  min={0}
                  className="cb-input text-xs"
                  value={draft.trafficStats.googleAdsVisitors}
                  onChange={(e) => handleTrafficFieldChange('googleAdsVisitors', Number(e.target.value) || 0)}
                />
              </label>
              <label className="grid gap-1">
                <span className="cb-faint text-[11px] font-semibold">Google Ads Spend ($)</span>
                <input
                  type="number"
                  min={0}
                  className="cb-input text-xs"
                  value={draft.trafficStats.googleAdsSpendUsd}
                  onChange={(e) => handleTrafficFieldChange('googleAdsSpendUsd', Number(e.target.value) || 0)}
                />
              </label>
              <label className="grid gap-1">
                <span className="cb-faint text-[11px] font-semibold">SEO Organic Visitors</span>
                <input
                  type="number"
                  min={0}
                  className="cb-input text-xs"
                  value={draft.trafficStats.seoVisitors}
                  onChange={(e) => handleTrafficFieldChange('seoVisitors', Number(e.target.value) || 0)}
                />
              </label>
              <label className="grid gap-1">
                <span className="cb-faint text-[11px] font-semibold">SEO Impressions</span>
                <input
                  type="number"
                  min={0}
                  className="cb-input text-xs"
                  value={draft.trafficStats.seoImpressions}
                  onChange={(e) => handleTrafficFieldChange('seoImpressions', Number(e.target.value) || 0)}
                />
              </label>
              <label className="grid gap-1">
                <span className="cb-faint text-[11px] font-semibold">Social Visitors</span>
                <input
                  type="number"
                  min={0}
                  className="cb-input text-xs"
                  value={draft.trafficStats.socialVisitors}
                  onChange={(e) => handleTrafficFieldChange('socialVisitors', Number(e.target.value) || 0)}
                />
              </label>
              <label className="grid gap-1">
                <span className="cb-faint text-[11px] font-semibold">Direct Visitors</span>
                <input
                  type="number"
                  min={0}
                  className="cb-input text-xs"
                  value={draft.trafficStats.directVisitors}
                  onChange={(e) => handleTrafficFieldChange('directVisitors', Number(e.target.value) || 0)}
                />
              </label>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <label className="grid gap-1">
                <span className="cb-faint text-[11px] font-semibold">Google Ads Tag ID</span>
                <input
                  className="cb-input font-mono text-xs"
                  placeholder="AW-XXXXXXXXX"
                  value={draft.trafficStats.googleAdsTagId}
                  onChange={(e) => handleTrafficFieldChange('googleAdsTagId', e.target.value)}
                />
              </label>
              <label className="grid gap-1">
                <span className="cb-faint text-[11px] font-semibold">GA4 Measurement ID</span>
                <input
                  className="cb-input font-mono text-xs"
                  placeholder="G-XXXXXXXXXX"
                  value={draft.trafficStats.ga4MeasurementId}
                  onChange={(e) => handleTrafficFieldChange('ga4MeasurementId', e.target.value)}
                />
              </label>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="cb-btn cb-btn-ink w-full justify-center"
            >
              <Save size={14} />
              Save Traffic &amp; Tracking IDs
            </button>
          </form>
        </div>
      )}

      {/* =====================================================================
          MODAL: CREATE / EDIT MARKETER & AFFILIATE LINK GENERATOR
         ===================================================================== */}
      <AnimatePresence>
        {marketerModalOpen && (
          <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
            <motion.form
              onSubmit={handleSaveMarketer}
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              className="cb-float w-full max-w-xl rounded-[28px] p-6 space-y-3.5 max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold">
                    {editingMarketerId ? 'Edit Affiliate Marketer' : 'Generate New Affiliate Link'}
                  </h3>
                  <p className="cb-muted text-xs">Website link + marketer name + linked discount code</p>
                </div>
                <button
                  type="button"
                  onClick={() => setMarketerModalOpen(false)}
                  className="cb-btn cb-btn-sm"
                  aria-label="Close marketer modal"
                >
                  <X size={15} />
                </button>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="grid gap-1">
                  <span className="cb-faint text-[11px] font-semibold">Marketer Name *</span>
                  <input
                    className="cb-input text-xs"
                    required
                    placeholder="e.g. Mohamed Tarek"
                    value={mName}
                    onChange={(e) => {
                      setMName(e.target.value);
                      if (!editingMarketerId) setMSlug(slugifyMarketerName(e.target.value));
                    }}
                    data-testid="marketer-name-input"
                  />
                </label>
                <label className="grid gap-1">
                  <span className="cb-faint text-[11px] font-semibold">Link Slug</span>
                  <input
                    className="cb-input font-mono text-xs"
                    placeholder="mohamed-tarek"
                    value={mSlug}
                    onChange={(e) => setMSlug(slugifyMarketerName(e.target.value))}
                  />
                </label>
                <label className="grid gap-1">
                  <span className="cb-faint text-[11px] font-semibold">Email</span>
                  <input
                    type="email"
                    className="cb-input text-xs"
                    placeholder="partner@domain.com"
                    value={mEmail}
                    onChange={(e) => setMEmail(e.target.value)}
                  />
                </label>
                <label className="grid gap-1">
                  <span className="cb-faint text-[11px] font-semibold">WhatsApp Phone</span>
                  <input
                    className="cb-input text-xs"
                    placeholder="+2010..."
                    value={mPhone}
                    onChange={(e) => setMPhone(e.target.value)}
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <label className="grid gap-1">
                  <span className="cb-faint text-[11px] font-semibold">Buyer Discount %</span>
                  <input
                    type="number"
                    min={0}
                    max={95}
                    className="cb-input text-xs"
                    value={mDiscountPct}
                    onChange={(e) => setMDiscountPct(Number(e.target.value) || 0)}
                    data-testid="marketer-discount-input"
                  />
                </label>
                <label className="grid gap-1">
                  <span className="cb-faint text-[11px] font-semibold">Commission %</span>
                  <input
                    type="number"
                    min={0}
                    max={80}
                    className="cb-input text-xs"
                    value={mCommissionPct}
                    onChange={(e) => setMCommissionPct(Number(e.target.value) || 0)}
                  />
                </label>
                <label className="grid gap-1">
                  <span className="cb-faint text-[11px] font-semibold">Max Uses (0=∞)</span>
                  <input
                    type="number"
                    min={0}
                    max={100000}
                    className="cb-input text-xs"
                    value={mMaxUses}
                    onChange={(e) => setMMaxUses(Number(e.target.value) || 0)}
                  />
                </label>
              </div>

              <div className="flex items-end gap-2">
                <label className="grid flex-1 gap-1">
                  <span className="cb-faint text-[11px] font-semibold">Linked Discount Code</span>
                  <input
                    className="cb-input font-mono text-xs uppercase"
                    placeholder="TAREK15"
                    value={mCode}
                    onChange={(e) => setMCode(normalizePromoCode(e.target.value))}
                    data-testid="marketer-code-input"
                  />
                </label>
                <button
                  type="button"
                  onClick={handleGenerateMarketerCode}
                  className="cb-btn cb-btn-sm h-[42px]"
                  data-testid="marketer-generate-code-btn"
                >
                  <Sparkles size={13} />
                  Generate Code
                </button>
              </div>

              {/* Live Generated Affiliate Link Preview */}
              <div className="cb-well rounded-2xl p-3">
                <p className="cb-faint text-[10px] font-semibold mb-1">
                  Live Generated Affiliate Link (Website + Marketer Name + Code)
                </p>
                <code className="block break-all text-[11px] text-[#029CE2]" dir="ltr">
                  {previewGeneratedLink}
                </code>
              </div>

              <div className="flex items-center justify-between gap-3 pt-2">
                <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={mActive}
                    onChange={(e) => setMActive(e.target.checked)}
                    className="h-4 w-4 rounded accent-[#029CE2]"
                  />
                  Active immediately on website checkout
                </label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setMarketerModalOpen(false)}
                    className="cb-btn cb-btn-sm"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="cb-btn cb-btn-ink cb-btn-sm"
                    data-testid="marketer-save-btn"
                  >
                    <Check size={14} />
                    {editingMarketerId ? 'Save Changes' : 'Create Link & Code'}
                  </button>
                </div>
              </div>
            </motion.form>
          </div>
        )}
      </AnimatePresence>

      {/* =====================================================================
          MODAL: MARKETER PROFILE & REFERRED BUYERS DETAIL
         ===================================================================== */}
      <AnimatePresence>
        {activeProfile && (
          <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, y: 16, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.97 }}
              className="cb-float w-full max-w-4xl rounded-[28px] p-6 max-h-[88vh] overflow-y-auto"
              data-testid="marketer-profile-modal"
            >
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--cb-line)] pb-4">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#029CE2]">
                    Affiliate Marketer Profile
                  </p>
                  <h3 className="text-xl font-bold mt-0.5">{activeProfile.marketer.name}</h3>
                  <p className="cb-muted text-xs mt-1">
                    Code: <strong className="font-mono text-[#029CE2]">{activeProfile.marketer.discountCode}</strong> (-{activeProfile.marketer.discountPercent}%) · Commission: {activeProfile.marketer.commissionPercent}% · Buyers: <strong>{activeProfile.ordersCount}</strong>
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleExportProfileCsv(activeProfile)}
                    className="cb-btn cb-btn-sm"
                  >
                    <Download size={13} />
                    Export CSV
                  </button>
                  <button
                    type="button"
                    onClick={() => handleExportProfilePdf(activeProfile)}
                    className="cb-btn cb-btn-ink cb-btn-sm"
                  >
                    <FileText size={13} />
                    Export PDF
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedProfileId(null)}
                    className="cb-btn cb-btn-sm"
                    aria-label="Close marketer profile"
                  >
                    <X size={15} />
                  </button>
                </div>
              </div>

              <div className="cb-well mt-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl px-4 py-2.5">
                <code className="text-xs text-[#029CE2] break-all" dir="ltr">
                  {activeProfile.affiliateLink}
                </code>
                <button
                  type="button"
                  onClick={() => void handleCopy('profile-link', activeProfile.affiliateLink, 'affiliate link')}
                  className="cb-btn cb-btn-sm"
                >
                  <Copy size={12} />
                  Copy Link
                </button>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="cb-well rounded-2xl p-3">
                  <span className="cb-faint text-[11px] font-semibold">Buyers</span>
                  <p className="text-xl font-bold mt-0.5">{activeProfile.ordersCount}</p>
                </div>
                <div className="cb-well rounded-2xl p-3">
                  <span className="cb-faint text-[11px] font-semibold">Net Sales</span>
                  <p className="text-xl font-bold mt-0.5 text-[#059669]">${Math.round(activeProfile.netRevenueUsd)}</p>
                </div>
                <div className="cb-well rounded-2xl p-3">
                  <span className="cb-faint text-[11px] font-semibold">Discounts Given</span>
                  <p className="text-xl font-bold mt-0.5 text-amber-500">${Math.round(activeProfile.discountGivenUsd)}</p>
                </div>
                <div className="cb-well rounded-2xl p-3">
                  <span className="cb-faint text-[11px] font-semibold">Commission Due</span>
                  <p className="text-xl font-bold mt-0.5 text-[#029CE2]">${activeProfile.commissionUsd.toFixed(2)}</p>
                </div>
              </div>

              <h4 className="mt-5 mb-2.5 text-sm font-bold">
                People Who Bought From {activeProfile.marketer.name}
              </h4>
              {activeProfile.buyers.length === 0 ? (
                <div className="cb-well rounded-2xl p-8 text-center text-xs cb-muted">
                  No buyers attributed to this marketer yet. Share the affiliate link or discount code above to track live purchases with location &amp; timestamp.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-[var(--cb-line)] cb-faint text-[11px]">
                        <th className="py-2 pr-3">Order</th>
                        <th className="py-2 pr-3">Buyer</th>
                        <th className="py-2 pr-3">Location</th>
                        <th className="py-2 pr-3">Date &amp; Time</th>
                        <th className="py-2 pr-3">Course</th>
                        <th className="py-2 pr-3">Paid</th>
                        <th className="py-2 text-right">Commission</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--cb-line)]">
                      {activeProfile.buyers.map((b) => (
                        <tr key={b.orderId}>
                          <td className="py-2.5 pr-3 font-mono font-semibold">{b.orderId}</td>
                          <td className="py-2.5 pr-3">
                            <p className="font-semibold">{b.buyerName}</p>
                            <p className="cb-faint text-[10px]">{b.email}</p>
                          </td>
                          <td className="py-2.5 pr-3">
                            <span className="inline-flex items-center gap-1">
                              <MapPin size={11} className="text-[#029CE2]" />
                              {b.location}
                            </span>
                          </td>
                          <td className="py-2.5 pr-3 font-mono text-[11px]">
                            {(b.purchasedAtIso || b.issuedAt).slice(0, 16).replace('T', ' ')}
                          </td>
                          <td className="py-2.5 pr-3 max-w-[160px] truncate">{b.planName}</td>
                          <td className="py-2.5 pr-3 font-bold text-[#059669]">${Math.round(b.paidUsd)}</td>
                          <td className="py-2.5 text-right font-bold text-[#029CE2]">${b.commissionUsd.toFixed(2)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* =====================================================================
          MODAL: RECORD GATEWAY SALE (Instant Live Test / Manual Sync)
         ===================================================================== */}
      <AnimatePresence>
        {recordSaleOpen && (
          <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
            <motion.form
              onSubmit={handleRecordGatewaySale}
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              className="cb-float w-full max-w-lg rounded-[28px] p-6 space-y-3"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold">Record Payment Gateway Sale</h3>
                <button
                  type="button"
                  onClick={() => setRecordSaleOpen(false)}
                  className="cb-btn cb-btn-sm"
                  aria-label="Close record sale modal"
                >
                  <X size={15} />
                </button>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <input
                  required
                  className="cb-input text-xs"
                  placeholder="Buyer Full Name *"
                  value={saleBuyerName}
                  onChange={(e) => setSaleBuyerName(e.target.value)}
                />
                <input
                  required
                  type="email"
                  className="cb-input text-xs"
                  placeholder="Buyer Email *"
                  value={saleBuyerEmail}
                  onChange={(e) => setSaleBuyerEmail(e.target.value)}
                />
                <input
                  className="cb-input text-xs"
                  placeholder="Phone / WhatsApp"
                  value={saleBuyerPhone}
                  onChange={(e) => setSaleBuyerPhone(e.target.value)}
                />
                <input
                  className="cb-input text-xs"
                  placeholder="Location (e.g. Riyadh, Saudi Arabia)"
                  value={saleLocation}
                  onChange={(e) => setSaleLocation(e.target.value)}
                />
                <select
                  className="cb-input text-xs"
                  value={salePlanId}
                  onChange={(e) => setSalePlanId(e.target.value as CheckoutPlan['id'])}
                >
                  {Object.values(CHECKOUT_PLANS).map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} (${p.priceUsd})
                    </option>
                  ))}
                </select>
                <select
                  className="cb-input text-xs"
                  value={saleCode}
                  onChange={(e) => setSaleCode(e.target.value)}
                >
                  <option value="">No discount code</option>
                  {draft.marketers.map((m) => (
                    <option key={m.id} value={m.discountCode}>
                      {m.discountCode} — {m.name} (-{m.discountPercent}%)
                    </option>
                  ))}
                  {draft.discountCodes.map((c) => (
                    <option key={c.id} value={c.code}>
                      {c.code} — {c.label} (-{c.discountPercent}%)
                    </option>
                  ))}
                </select>
                <select
                  className="cb-input text-xs"
                  value={saleChannel}
                  onChange={(e) =>
                    setSaleChannel(
                      e.target.value as 'affiliate' | 'google_ads' | 'seo' | 'social' | 'direct'
                    )
                  }
                >
                  {Object.entries(TRAFFIC_CHANNEL_META).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v.label}
                    </option>
                  ))}
                </select>
                <select
                  className="cb-input text-xs"
                  value={salePaymentMethod}
                  onChange={(e) => setSalePaymentMethod(e.target.value as PaymentMethodId)}
                >
                  {PAYMENT_METHODS.map((pm) => (
                    <option key={pm.id} value={pm.id}>
                      {pm.label}
                    </option>
                  ))}
                </select>
                <select
                  className="cb-input text-xs sm:col-span-2"
                  aria-label="Sale currency"
                  value={saleCurrency}
                  onChange={(e) => setSaleCurrency(e.target.value as CurrencyCode)}
                >
                  <option value="USD">USD ($) — International</option>
                  <option value="EGP">EGP (ج.م) — Egypt</option>
                  <option value="SAR">SAR (ر.س) — Saudi Arabia</option>
                  <option value="AED">AED (د.إ) — UAE</option>
                </select>
              </div>
              {!isAdmin && (
                <p className="text-[11px] text-amber-600 dark:text-amber-300">
                  Tip: Sign in with Google Admin to persist sales in Firestore, or continue to preview locally.
                </p>
              )}
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setRecordSaleOpen(false)}
                  className="cb-btn cb-btn-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={recordingSale}
                  className="cb-btn cb-btn-ink cb-btn-sm"
                >
                  <Check size={14} />
                  {recordingSale ? 'Saving…' : 'Save Live Sale'}
                </button>
              </div>
            </motion.form>
          </div>
        )}
      </AnimatePresence>

      {/* Sign-in nudge */}
      {!isAdmin && (
        <div className="cb-well flex flex-wrap items-center justify-between gap-2 rounded-2xl px-4 py-2.5 text-xs">
          <span className="cb-muted">
            Preview changes apply locally immediately. Sign in with your verified Admin account to publish affiliate links &amp; discount codes globally via Firestore.
          </span>
          <button
            type="button"
            onClick={onRequestSignIn}
            className="cb-btn cb-btn-ink cb-btn-sm"
          >
            <ExternalLink size={12} />
            Admin Sign In
          </button>
        </div>
      )}
    </div>
  );
}
