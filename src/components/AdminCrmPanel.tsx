import React, { useMemo, useState } from 'react';
import {
  Briefcase,
  CheckCircle2,
  Database,
  Download,
  ExternalLink,
  Inbox,
  Loader2,
  MessageCircle,
  Plus,
  RefreshCw,
  Save,
  Search,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import {
  CONSULT_STATUS_LIST,
  CONSULT_STATUS_META,
  FIRESTORE_CRM_DATABASE_ID,
  ORDER_STATUS_LIST,
  ORDER_STATUS_META,
  buildConsultFollowUpWhatsAppUrl,
  buildCrmConsultLeadsCsv,
  buildCrmOrdersCsv,
  buildOrderFollowUpWhatsAppUrl,
  computeCrmKpis,
  createConsultLeadByAdminInFirestore,
  createOrderLeadByAdminInFirestore,
  deleteConsultLeadInFirestore,
  deleteOrderLeadInFirestore,
  filterConsultLeads,
  filterOrderLeads,
  generateConsultRefId,
  generateOrderId,
  updateConsultLeadInFirestore,
  updateOrderLeadInFirestore,
  type ConsultCityArabic,
  type ConsultLeadRecord,
  type ConsultStatus,
  type OrderLeadRecord,
  type OrderStatus,
} from '../lib/crmLeads';
import {
  CHECKOUT_PLANS,
  CURRENCY_LIST,
  PAYMENT_METHODS,
  convertPrice,
  formatCurrencyAmount,
  isValidEmail,
  isValidPhone,
  type CheckoutPlan,
  type CurrencyCode,
  type PaymentMethodId,
} from '../lib/pricing';
import { triggerBrowserDownload } from '../lib/growthLabTools';

type CrmSubTab = 'orders' | 'consults';
type CreateModalMode = 'order' | 'consult' | null;

interface AdminCrmPanelProps {
  isAdmin: boolean;
  orders: OrderLeadRecord[];
  consults: ConsultLeadRecord[];
  syncError: string | null;
  loading: boolean;
  refreshing?: boolean;
  onRefresh?: () => void;
  onRequestSignIn: () => void;
  onToast: (message: string, tone?: 'ok' | 'err') => void;
}

export function AdminCrmPanel({
  isAdmin,
  orders,
  consults,
  syncError,
  loading,
  refreshing = false,
  onRefresh,
  onRequestSignIn,
  onToast,
}: AdminCrmPanelProps) {
  const [subTab, setSubTab] = useState<CrmSubTab>('orders');
  const [orderStatusFilter, setOrderStatusFilter] = useState<OrderStatus | 'all'>('all');
  const [consultStatusFilter, setConsultStatusFilter] = useState<ConsultStatus | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [selectedConsultId, setSelectedConsultId] = useState<string | null>(null);

  const [draftOrderStatus, setDraftOrderStatus] = useState<OrderStatus>('new');
  const [draftOrderNotes, setDraftOrderNotes] = useState('');
  const [draftConsultStatus, setDraftConsultStatus] = useState<ConsultStatus>('new');
  const [draftConsultNotes, setDraftConsultNotes] = useState('');

  const [saving, setSaving] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Direct Admin Firestore Create Modal state
  const [createMode, setCreateMode] = useState<CreateModalMode>(null);
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState('');

  // New Order fields
  const [newOrderName, setNewOrderName] = useState('');
  const [newOrderEmail, setNewOrderEmail] = useState('');
  const [newOrderPhone, setNewOrderPhone] = useState('');
  const [newOrderPlanId, setNewOrderPlanId] = useState<CheckoutPlan['id']>('advanced-cohort');
  const [newOrderCurrency, setNewOrderCurrency] = useState<CurrencyCode>('SAR');
  const [newOrderPayment, setNewOrderPayment] = useState<PaymentMethodId>('instapay');
  const [newOrderStatus, setNewOrderStatus] = useState<OrderStatus>('paid');
  const [newOrderSource, setNewOrderSource] = useState('whatsapp');
  const [newOrderNotes, setNewOrderNotes] = useState('');

  // New Consulting Lead fields
  const [newLeadName, setNewLeadName] = useState('');
  const [newLeadCompany, setNewLeadCompany] = useState('');
  const [newLeadCity, setNewLeadCity] = useState<ConsultCityArabic>('الرياض');
  const [newLeadService, setNewLeadService] = useState('تأسيس PMO');
  const [newLeadPhone, setNewLeadPhone] = useState('');
  const [newLeadStatus, setNewLeadStatus] = useState<ConsultStatus>('qualified');
  const [newLeadSource, setNewLeadSource] = useState('whatsapp');
  const [newLeadBrief, setNewLeadBrief] = useState('');
  const [newLeadAdminNotes, setNewLeadAdminNotes] = useState('');

  const kpis = useMemo(() => computeCrmKpis(orders, consults), [orders, consults]);

  const filteredOrders = useMemo(
    () => filterOrderLeads(orders, orderStatusFilter, searchQuery),
    [orders, orderStatusFilter, searchQuery]
  );

  const filteredConsults = useMemo(
    () => filterConsultLeads(consults, consultStatusFilter, searchQuery),
    [consults, consultStatusFilter, searchQuery]
  );

  const activeOrder = useMemo(
    () => orders.find((o) => o.orderId === selectedOrderId) ?? null,
    [orders, selectedOrderId]
  );

  const activeConsult = useMemo(
    () => consults.find((c) => c.refId === selectedConsultId) ?? null,
    [consults, selectedConsultId]
  );

  const handleSelectOrder = (order: OrderLeadRecord) => {
    setSelectedOrderId(order.orderId);
    setDraftOrderStatus(order.status);
    setDraftOrderNotes(order.adminNotes);
    setConfirmDeleteId(null);
  };

  const handleSelectConsult = (lead: ConsultLeadRecord) => {
    setSelectedConsultId(lead.refId);
    setDraftConsultStatus(lead.status);
    setDraftConsultNotes(lead.adminNotes);
    setConfirmDeleteId(null);
  };

  const handleSaveOrder = async () => {
    if (!activeOrder || saving) return;
    setSaving(true);
    try {
      await updateOrderLeadInFirestore(activeOrder.orderId, {
        status: draftOrderStatus,
        adminNotes: draftOrderNotes,
      });
      onToast(`Saved updates for ${activeOrder.orderId}`, 'ok');
    } catch {
      onToast('Could not update order. Check admin permissions.', 'err');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveConsult = async () => {
    if (!activeConsult || saving) return;
    setSaving(true);
    try {
      await updateConsultLeadInFirestore(activeConsult.refId, {
        status: draftConsultStatus,
        adminNotes: draftConsultNotes,
      });
      onToast(`Saved updates for ${activeConsult.refId}`, 'ok');
    } catch {
      onToast('Could not update consulting lead. Check admin permissions.', 'err');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteOrder = async (orderId: string) => {
    if (deleting) return;
    setDeleting(true);
    try {
      await deleteOrderLeadInFirestore(orderId);
      setSelectedOrderId(null);
      setConfirmDeleteId(null);
      onToast(`Deleted order ${orderId}`, 'ok');
    } catch {
      onToast('Could not delete order.', 'err');
    } finally {
      setDeleting(false);
    }
  };

  const handleDeleteConsult = async (refId: string) => {
    if (deleting) return;
    setDeleting(true);
    try {
      await deleteConsultLeadInFirestore(refId);
      setSelectedConsultId(null);
      setConfirmDeleteId(null);
      onToast(`Deleted lead ${refId}`, 'ok');
    } catch {
      onToast('Could not delete consulting lead.', 'err');
    } finally {
      setDeleting(false);
    }
  };

  const handleExportCsv = () => {
    const stamp = new Date().toISOString().slice(0, 10);
    if (subTab === 'orders') {
      const csv = buildCrmOrdersCsv(filteredOrders);
      triggerBrowserDownload(
        `qeshawy-orders-crm-${stamp}.csv`,
        csv,
        'text/csv;charset=utf-8'
      );
      onToast(`Exported ${filteredOrders.length} orders to CSV`, 'ok');
    } else {
      const csv = buildCrmConsultLeadsCsv(filteredConsults);
      triggerBrowserDownload(
        `qeshawy-consult-leads-${stamp}.csv`,
        csv,
        'text/csv;charset=utf-8'
      );
      onToast(`Exported ${filteredConsults.length} consulting leads to CSV`, 'ok');
    }
  };

  const openCreateModal = (mode: 'order' | 'consult') => {
    setCreateError('');
    setCreateMode(mode);
  };

  const handleCreateOrderSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (creating) return;
    if (newOrderName.trim().length < 2) {
      setCreateError('يرجى إدخال اسم العميل الكامل (حرفان على الأقل).');
      return;
    }
    if (!isValidEmail(newOrderEmail)) {
      setCreateError('يرجى إدخال بريد إلكتروني صحيح.');
      return;
    }
    if (!isValidPhone(newOrderPhone)) {
      setCreateError('يرجى إدخال رقم هاتف أو واتساب صحيح.');
      return;
    }
    setCreateError('');
    setCreating(true);
    try {
      const plan = CHECKOUT_PLANS[newOrderPlanId];
      const pm =
        PAYMENT_METHODS.find((m) => m.id === newOrderPayment) ?? PAYMENT_METHODS[0];
      const orderId = generateOrderId();
      const issuedAt = new Date().toISOString().slice(0, 10);
      await createOrderLeadByAdminInFirestore({
        orderId,
        fullName: newOrderName,
        email: newOrderEmail,
        phone: newOrderPhone,
        planId: plan.id,
        planName: plan.name,
        priceUsd: plan.priceUsd,
        currency: newOrderCurrency,
        amountLocal: convertPrice(plan.priceUsd, newOrderCurrency),
        paymentMethod: newOrderPayment,
        paymentMethodLabel: pm.label,
        issuedAt,
        utm: { utm_source: newOrderSource, utm_medium: 'admin_crm' },
        status: newOrderStatus,
        adminNotes: newOrderNotes,
      });
      setSubTab('orders');
      setSelectedOrderId(orderId);
      setDraftOrderStatus(newOrderStatus);
      setDraftOrderNotes(newOrderNotes);
      setNewOrderName('');
      setNewOrderEmail('');
      setNewOrderPhone('');
      setNewOrderNotes('');
      setCreateMode(null);
      onToast(`Saved real order ${orderId} to Firestore`, 'ok');
    } catch {
      setCreateError('تعذّر الحفظ في Firestore — تأكد من صلاحية حساب الأدمن واتصالك.');
    } finally {
      setCreating(false);
    }
  };

  const handleCreateConsultSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (creating) return;
    if (newLeadName.trim().length < 2) {
      setCreateError('يرجى إدخال اسم العميل الكامل.');
      return;
    }
    if (!isValidPhone(newLeadPhone)) {
      setCreateError('يرجى إدخال رقم هاتف أو واتساب صحيح.');
      return;
    }
    setCreateError('');
    setCreating(true);
    try {
      const refId = generateConsultRefId();
      const issuedAt = new Date().toISOString().slice(0, 10);
      await createConsultLeadByAdminInFirestore({
        refId,
        fullName: newLeadName,
        company: newLeadCompany,
        city: newLeadCity,
        serviceType: newLeadService,
        phone: newLeadPhone,
        notes: newLeadBrief,
        issuedAt,
        utm: { utm_source: newLeadSource, utm_medium: 'admin_crm' },
        status: newLeadStatus,
        adminNotes: newLeadAdminNotes,
      });
      setSubTab('consults');
      setSelectedConsultId(refId);
      setDraftConsultStatus(newLeadStatus);
      setDraftConsultNotes(newLeadAdminNotes);
      setNewLeadName('');
      setNewLeadCompany('');
      setNewLeadPhone('');
      setNewLeadBrief('');
      setNewLeadAdminNotes('');
      setCreateMode(null);
      onToast(`Saved real consulting client ${refId} to Firestore`, 'ok');
    } catch {
      setCreateError('تعذّر الحفظ في Firestore — تأكد من صلاحية حساب الأدمن واتصالك.');
    } finally {
      setCreating(false);
    }
  };

  if (!isAdmin) {
    return (
      <div
        data-testid="crm-auth-gate"
        className="cb-pane flex flex-col items-center justify-center gap-3 px-6 py-16 text-center"
      >
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--cb-well)] text-[var(--cb-primary)]">
          <ShieldCheck size={24} aria-hidden="true" />
        </div>
        <h2 className="text-lg font-bold">Protected Leads &amp; Orders CRM</h2>
        <p className="cb-muted max-w-md text-[13px] leading-relaxed">
          Customer checkout orders and consulting leads contain private contact details stored in Firestore ({FIRESTORE_CRM_DATABASE_ID}). Sign in with an authorized Qeshawy admin account to view, add, triage, and follow up.
        </p>
        <button
          type="button"
          onClick={onRequestSignIn}
          className="cb-btn cb-btn-ink mt-2"
        >
          <span>Sign in with Google Admin</span>
        </button>
      </div>
    );
  }

  return (
    <div data-testid="admin-crm-panel" className="flex flex-col gap-4">
      {/* Live Firestore Connection & Direct Save Bar */}
      <div className="cb-pane flex flex-wrap items-center justify-between gap-3 px-4 py-3">
        <div className="flex flex-wrap items-center gap-2.5 text-xs">
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
            <Database size={14} aria-hidden="true" />
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2 font-semibold">
              <span>Firestore Live Sync</span>
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                Connected
              </span>
            </div>
            <p className="cb-muted font-mono text-[10px] break-all">
              {FIRESTORE_CRM_DATABASE_ID} · {orders.length} orders · {consults.length} consult leads
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            data-testid="crm-add-order-btn"
            onClick={() => openCreateModal('order')}
            className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500 px-3.5 py-1.5 text-xs font-bold text-slate-950 transition-colors hover:bg-emerald-400 cursor-pointer"
          >
            <Plus size={14} aria-hidden="true" />
            <span>إضافة طلب دفع</span>
          </button>

          <button
            type="button"
            data-testid="crm-add-consult-btn"
            onClick={() => openCreateModal('consult')}
            className="cb-btn cb-btn-ink cb-btn-sm"
          >
            <Plus size={14} aria-hidden="true" />
            <span>إضافة عميل استشارات</span>
          </button>

          {onRefresh && (
            <button
              type="button"
              data-testid="crm-refresh-btn"
              disabled={refreshing}
              onClick={onRefresh}
              className="cb-btn cb-btn-sm disabled:opacity-50"
              aria-label="Re-sync Firestore records"
            >
              <RefreshCw
                size={13}
                className={refreshing ? 'animate-spin' : ''}
                aria-hidden="true"
              />
              <span>{refreshing ? 'Syncing…' : 'Sync'}</span>
            </button>
          )}
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="cb-pane p-4">
          <p className="cb-muted text-[11px] font-semibold uppercase tracking-wide">
            New Intake Queue
          </p>
          <p className="mt-1 font-mono text-2xl font-bold tabular-nums">
            {kpis.totalNewItems}
          </p>
          <p className="cb-muted mt-0.5 text-xs">
            {kpis.newOrders} orders · {kpis.newConsults} consults
          </p>
        </div>

        <div className="cb-pane p-4">
          <p className="cb-muted text-[11px] font-semibold uppercase tracking-wide">
            Open Order Pipeline
          </p>
          <p className="mt-1 font-mono text-2xl font-bold tabular-nums">
            ${kpis.pipelineRevenueUsd.toLocaleString('en-US')}
          </p>
          <p className="cb-muted mt-0.5 text-xs">
            {kpis.totalOrders} total orders
          </p>
        </div>

        <div className="cb-pane p-4">
          <p className="cb-muted text-[11px] font-semibold uppercase tracking-wide">
            Paid Orders Revenue
          </p>
          <p className="mt-1 font-mono text-2xl font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
            ${kpis.paidRevenueUsd.toLocaleString('en-US')}
          </p>
          <p className="cb-muted mt-0.5 text-xs">
            {kpis.paidOrders} confirmed paid
          </p>
        </div>

        <div className="cb-pane p-4">
          <p className="cb-muted text-[11px] font-semibold uppercase tracking-wide">
            Consulting Leads
          </p>
          <p className="mt-1 font-mono text-2xl font-bold tabular-nums">
            {kpis.totalConsults}
          </p>
          <p className="cb-muted mt-0.5 text-xs">
            {kpis.qualifiedConsults} qualified
          </p>
        </div>
      </div>

      {syncError && (
        <div
          role="alert"
          className="rounded-2xl border border-amber-500/35 bg-amber-500/10 px-4 py-3 text-xs font-medium text-amber-800 dark:text-amber-200"
        >
          Firestore sync warning: {syncError}
        </div>
      )}

      {/* Sub-tabs + Search + CSV Export */}
      <div className="cb-pane flex flex-wrap items-center justify-between gap-3 p-3.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            data-testid="crm-tab-orders"
            onClick={() => {
              setSubTab('orders');
              setConfirmDeleteId(null);
            }}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
              subTab === 'orders'
                ? 'bg-[var(--cb-ink)] text-[var(--cb-surface)]'
                : 'bg-[var(--cb-well)] text-[var(--cb-ink-2)] hover:opacity-85'
            }`}
          >
            <ShoppingBag size={14} aria-hidden="true" />
            <span>Checkout Orders ({orders.length})</span>
            {kpis.newOrders > 0 && (
              <span className="rounded-full bg-emerald-500 px-1.5 py-0.5 text-[10px] font-bold text-slate-950">
                {kpis.newOrders}
              </span>
            )}
          </button>

          <button
            type="button"
            data-testid="crm-tab-consults"
            onClick={() => {
              setSubTab('consults');
              setConfirmDeleteId(null);
            }}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
              subTab === 'consults'
                ? 'bg-[var(--cb-ink)] text-[var(--cb-surface)]'
                : 'bg-[var(--cb-well)] text-[var(--cb-ink-2)] hover:opacity-85'
            }`}
          >
            <Briefcase size={14} aria-hidden="true" />
            <span>Consulting Leads ({consults.length})</span>
            {kpis.newConsults > 0 && (
              <span className="rounded-full bg-emerald-500 px-1.5 py-0.5 text-[10px] font-bold text-slate-950">
                {kpis.newConsults}
              </span>
            )}
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search
              size={14}
              aria-hidden="true"
              className="cb-muted pointer-events-none absolute left-3 top-1/2 -translate-y-1/2"
            />
            <input
              type="search"
              data-testid="crm-search-input"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search name, ID, phone, UTM..."
              className="w-56 rounded-full border border-[var(--cb-line-2)] bg-[var(--cb-surface)] py-1.5 pl-8 pr-3 text-xs outline-none focus:border-[var(--cb-primary)] sm:w-64"
            />
          </div>

          <button
            type="button"
            data-testid="crm-export-csv-btn"
            onClick={handleExportCsv}
            disabled={
              subTab === 'orders'
                ? filteredOrders.length === 0
                : filteredConsults.length === 0
            }
            className="cb-btn cb-btn-sm disabled:opacity-45"
          >
            <Download size={14} aria-hidden="true" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Status Filter Pills */}
      <div className="flex flex-wrap items-center gap-1.5 px-1">
        {subTab === 'orders' ? (
          <>
            <button
              type="button"
              onClick={() => setOrderStatusFilter('all')}
              className={`rounded-full px-3 py-1 text-[11px] font-semibold cursor-pointer ${
                orderStatusFilter === 'all'
                  ? 'bg-[var(--cb-primary)] text-slate-950'
                  : 'bg-[var(--cb-well)] text-[var(--cb-ink-2)]'
              }`}
            >
              All ({orders.length})
            </button>
            {ORDER_STATUS_LIST.map((st) => {
              const count = orders.filter((o) => o.status === st).length;
              return (
                <button
                  key={st}
                  type="button"
                  onClick={() => setOrderStatusFilter(st)}
                  className={`rounded-full px-3 py-1 text-[11px] font-semibold cursor-pointer ${
                    orderStatusFilter === st
                      ? 'bg-[var(--cb-primary)] text-slate-950'
                      : 'bg-[var(--cb-well)] text-[var(--cb-ink-2)]'
                  }`}
                >
                  {ORDER_STATUS_META[st].label} ({count})
                </button>
              );
            })}
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={() => setConsultStatusFilter('all')}
              className={`rounded-full px-3 py-1 text-[11px] font-semibold cursor-pointer ${
                consultStatusFilter === 'all'
                  ? 'bg-[var(--cb-primary)] text-slate-950'
                  : 'bg-[var(--cb-well)] text-[var(--cb-ink-2)]'
              }`}
            >
              All ({consults.length})
            </button>
            {CONSULT_STATUS_LIST.map((st) => {
              const count = consults.filter((c) => c.status === st).length;
              return (
                <button
                  key={st}
                  type="button"
                  onClick={() => setConsultStatusFilter(st)}
                  className={`rounded-full px-3 py-1 text-[11px] font-semibold cursor-pointer ${
                    consultStatusFilter === st
                      ? 'bg-[var(--cb-primary)] text-slate-950'
                      : 'bg-[var(--cb-well)] text-[var(--cb-ink-2)]'
                  }`}
                >
                  {CONSULT_STATUS_META[st].label} ({count})
                </button>
              );
            })}
          </>
        )}
      </div>

      {/* Main Master-Detail Grid */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="cb-pane overflow-hidden">
          {loading ? (
            <div className="flex items-center justify-center gap-2 py-16 text-sm cb-muted">
              <Loader2 size={16} className="animate-spin" aria-hidden="true" />
              <span>Syncing live records from Firestore…</span>
            </div>
          ) : subTab === 'orders' ? (
            filteredOrders.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-2 px-6 py-16 text-center">
                <Inbox size={26} className="cb-muted" aria-hidden="true" />
                <p className="text-sm font-semibold">No checkout orders found</p>
                <p className="cb-muted max-w-sm text-xs">
                  New orders submitted through the website checkout modal will sync here automatically in real time.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[680px] text-left text-xs">
                  <thead className="border-b border-[var(--cb-line)] bg-[var(--cb-well)] text-[11px] uppercase tracking-wide cb-muted">
                    <tr>
                      <th className="px-4 py-3 font-semibold">Order</th>
                      <th className="px-4 py-3 font-semibold">Customer</th>
                      <th className="px-4 py-3 font-semibold">Program</th>
                      <th className="px-4 py-3 font-semibold">Value</th>
                      <th className="px-4 py-3 font-semibold">Source</th>
                      <th className="px-4 py-3 font-semibold">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--cb-line)]">
                    {filteredOrders.map((order) => {
                      const active = selectedOrderId === order.orderId;
                      return (
                        <tr
                          key={order.orderId}
                          onClick={() => handleSelectOrder(order)}
                          className={`cursor-pointer transition-colors ${
                            active
                              ? 'bg-emerald-500/10'
                              : 'hover:bg-[var(--cb-well)]/60'
                          }`}
                        >
                          <td className="px-4 py-3">
                            <div className="font-mono font-bold">{order.orderId}</div>
                            <div className="cb-muted text-[11px]">{order.issuedAt}</div>
                          </td>
                          <td className="px-4 py-3">
                            <div className="font-semibold">{order.fullName}</div>
                            <div className="cb-muted text-[11px]" dir="ltr">
                              {order.phone}
                            </div>
                          </td>
                          <td className="max-w-[200px] px-4 py-3">
                            <div className="truncate font-medium">{order.planName}</div>
                            <div className="cb-muted text-[11px]">
                              {order.paymentMethodLabel}
                            </div>
                          </td>
                          <td className="px-4 py-3 font-mono font-semibold tabular-nums">
                            <div>{formatCurrencyAmount(order.amountLocal, order.currency)}</div>
                            {order.currency !== 'USD' && (
                              <div className="cb-muted text-[10px]">${order.priceUsd} USD</div>
                            )}
                          </td>
                          <td className="px-4 py-3">
                            {order.utmSource ? (
                              <span className="inline-block rounded-md bg-[var(--cb-well)] px-2 py-0.5 text-[10px] font-medium">
                                {order.utmSource}
                              </span>
                            ) : (
                              <span className="cb-muted text-[11px]">Direct</span>
                            )}
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${ORDER_STATUS_META[order.status].badgeClass}`}
                            >
                              {ORDER_STATUS_META[order.status].label}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )
          ) : filteredConsults.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-2 px-6 py-16 text-center">
              <Inbox size={26} className="cb-muted" aria-hidden="true" />
              <p className="text-sm font-semibold">No consulting leads found</p>
              <p className="cb-muted max-w-sm text-xs">
                Requests submitted through the corporate PMO &amp; 1:1 consultation modal will appear here in real time.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-xs">
                <thead className="border-b border-[var(--cb-line)] bg-[var(--cb-well)] text-[11px] uppercase tracking-wide cb-muted">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Ref</th>
                    <th className="px-4 py-3 font-semibold">Lead</th>
                    <th className="px-4 py-3 font-semibold">Service</th>
                    <th className="px-4 py-3 font-semibold">City</th>
                    <th className="px-4 py-3 font-semibold">Source</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--cb-line)]">
                  {filteredConsults.map((lead) => {
                    const active = selectedConsultId === lead.refId;
                    return (
                      <tr
                        key={lead.refId}
                        onClick={() => handleSelectConsult(lead)}
                        className={`cursor-pointer transition-colors ${
                          active
                            ? 'bg-emerald-500/10'
                            : 'hover:bg-[var(--cb-well)]/60'
                        }`}
                      >
                        <td className="px-4 py-3">
                          <div className="font-mono font-bold">{lead.refId}</div>
                          <div className="cb-muted text-[11px]">{lead.issuedAt}</div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="font-semibold">{lead.fullName}</div>
                          <div className="cb-muted text-[11px]">
                            {lead.company || lead.phone}
                          </div>
                        </td>
                        <td className="px-4 py-3 font-medium">{lead.serviceType}</td>
                        <td className="px-4 py-3">{lead.city}</td>
                        <td className="px-4 py-3">
                          {lead.utmSource ? (
                            <span className="inline-block rounded-md bg-[var(--cb-well)] px-2 py-0.5 text-[10px] font-medium">
                              {lead.utmSource}
                            </span>
                          ) : (
                            <span className="cb-muted text-[11px]">Direct</span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${CONSULT_STATUS_META[lead.status].badgeClass}`}
                          >
                            {CONSULT_STATUS_META[lead.status].label}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Right Detail Inspector */}
        <aside className="cb-pane flex flex-col gap-4 p-5">
          {subTab === 'orders' ? (
            activeOrder ? (
              <>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-mono text-xs font-bold text-emerald-600 dark:text-emerald-400">
                      {activeOrder.orderId}
                    </p>
                    <h3 className="mt-0.5 text-base font-bold">{activeOrder.fullName}</h3>
                    <p className="cb-muted text-xs" dir="ltr">
                      {activeOrder.email}
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-label="Close detail"
                    onClick={() => setSelectedOrderId(null)}
                    className="rounded-full p-1.5 hover:bg-[var(--cb-well)] cursor-pointer"
                  >
                    <X size={15} />
                  </button>
                </div>

                <div className="space-y-2 rounded-2xl bg-[var(--cb-well)] p-3.5 text-xs">
                  <div className="flex justify-between gap-2">
                    <span className="cb-muted">Phone</span>
                    <span dir="ltr" className="font-mono font-semibold">
                      {activeOrder.phone}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="cb-muted">Program</span>
                    <span className="text-right font-semibold">{activeOrder.planName}</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="cb-muted">Payment</span>
                    <span className="font-semibold">{activeOrder.paymentMethodLabel}</span>
                  </div>
                  <div className="flex justify-between gap-2 border-t border-[var(--cb-line)] pt-2">
                    <span className="cb-muted">Amount</span>
                    <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                      {formatCurrencyAmount(activeOrder.amountLocal, activeOrder.currency)} (${activeOrder.priceUsd})
                    </span>
                  </div>
                  {(activeOrder.utmSource || activeOrder.utmCampaign) && (
                    <div className="flex justify-between gap-2">
                      <span className="cb-muted">UTM</span>
                      <span className="font-mono text-[11px]">
                        {activeOrder.utmSource || '-'} / {activeOrder.utmCampaign || '-'}
                      </span>
                    </div>
                  )}
                </div>

                <div className="space-y-3">
                  <div>
                    <label
                      htmlFor="crm-order-status"
                      className="block text-[11px] font-semibold uppercase tracking-wide cb-muted"
                    >
                      Pipeline Status
                    </label>
                    <select
                      id="crm-order-status"
                      value={draftOrderStatus}
                      onChange={(e) => setDraftOrderStatus(e.target.value as OrderStatus)}
                      className="mt-1.5 w-full rounded-xl border border-[var(--cb-line-2)] bg-[var(--cb-surface)] px-3 py-2 text-xs font-semibold outline-none focus:border-[var(--cb-primary)]"
                    >
                      {ORDER_STATUS_LIST.map((st) => (
                        <option key={st} value={st}>
                          {ORDER_STATUS_META[st].label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="crm-order-notes"
                      className="block text-[11px] font-semibold uppercase tracking-wide cb-muted"
                    >
                      Internal Follow-Up Notes
                    </label>
                    <textarea
                      id="crm-order-notes"
                      rows={4}
                      maxLength={1500}
                      value={draftOrderNotes}
                      onChange={(e) => setDraftOrderNotes(e.target.value)}
                      placeholder="Payment confirmation, activation status, follow-up date..."
                      className="mt-1.5 w-full rounded-xl border border-[var(--cb-line-2)] bg-[var(--cb-surface)] p-3 text-xs outline-none focus:border-[var(--cb-primary)]"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={handleSaveOrder}
                    className="cb-btn cb-btn-ink w-full justify-center"
                  >
                    {saving ? (
                      <Loader2 size={14} className="animate-spin" aria-hidden="true" />
                    ) : (
                      <Save size={14} aria-hidden="true" />
                    )}
                    <span>{saving ? 'Saving…' : 'Save Order Update'}</span>
                  </button>

                  <a
                    href={buildOrderFollowUpWhatsAppUrl(activeOrder)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950 transition-colors hover:bg-emerald-400"
                  >
                    <MessageCircle size={14} aria-hidden="true" />
                    <span>Follow Up on WhatsApp</span>
                    <ExternalLink size={12} aria-hidden="true" />
                  </a>

                  {confirmDeleteId === activeOrder.orderId ? (
                    <div className="mt-1 flex items-center justify-between gap-2 rounded-xl border border-red-500/35 bg-red-500/10 p-2.5 text-xs">
                      <span className="font-medium text-red-700 dark:text-red-300">
                        Delete permanently?
                      </span>
                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="rounded-lg bg-[var(--cb-surface)] px-2.5 py-1 font-semibold cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          disabled={deleting}
                          onClick={() => handleDeleteOrder(activeOrder.orderId)}
                          className="rounded-lg bg-red-600 px-2.5 py-1 font-semibold text-white cursor-pointer"
                        >
                          {deleting ? '…' : 'Delete'}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(activeOrder.orderId)}
                      className="inline-flex items-center justify-center gap-1.5 rounded-full py-1.5 text-[11px] font-medium text-red-600 hover:bg-red-500/10 dark:text-red-400 cursor-pointer"
                    >
                      <Trash2 size={13} aria-hidden="true" />
                      <span>Delete Order Record</span>
                    </button>
                  )}
                </div>
              </>
            ) : (
              <div className="flex h-full min-h-[240px] flex-col items-center justify-center gap-2 text-center">
                <CheckCircle2 size={24} className="cb-muted" aria-hidden="true" />
                <p className="text-sm font-semibold">Select an order</p>
                <p className="cb-muted max-w-[230px] text-xs">
                  Click any row to update payment status, add internal notes, or message the customer on WhatsApp.
                </p>
              </div>
            )
          ) : activeConsult ? (
            <>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-mono text-xs font-bold text-emerald-600 dark:text-emerald-400">
                    {activeConsult.refId}
                  </p>
                  <h3 className="mt-0.5 text-base font-bold">{activeConsult.fullName}</h3>
                  <p className="cb-muted text-xs">{activeConsult.company || 'Independent'}</p>
                </div>
                <button
                  type="button"
                  aria-label="Close detail"
                  onClick={() => setSelectedConsultId(null)}
                  className="rounded-full p-1.5 hover:bg-[var(--cb-well)] cursor-pointer"
                >
                  <X size={15} />
                </button>
              </div>

              <div className="space-y-2 rounded-2xl bg-[var(--cb-well)] p-3.5 text-xs">
                <div className="flex justify-between gap-2">
                  <span className="cb-muted">Phone</span>
                  <span dir="ltr" className="font-mono font-semibold">
                    {activeConsult.phone}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="cb-muted">Service</span>
                  <span className="font-semibold">{activeConsult.serviceType}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="cb-muted">City</span>
                  <span className="font-semibold">{activeConsult.city}</span>
                </div>
                {(activeConsult.utmSource || activeConsult.utmCampaign) && (
                  <div className="flex justify-between gap-2">
                    <span className="cb-muted">UTM</span>
                    <span className="font-mono text-[11px]">
                      {activeConsult.utmSource || '-'} / {activeConsult.utmCampaign || '-'}
                    </span>
                  </div>
                )}
                {activeConsult.notes && (
                  <div className="border-t border-[var(--cb-line)] pt-2">
                    <p className="cb-muted mb-1 text-[10px] font-semibold uppercase">
                      Client Brief
                    </p>
                    <p dir="auto" className="leading-relaxed">
                      {activeConsult.notes}
                    </p>
                  </div>
                )}
              </div>

              <div className="space-y-3">
                <div>
                  <label
                    htmlFor="crm-consult-status"
                    className="block text-[11px] font-semibold uppercase tracking-wide cb-muted"
                  >
                    Lead Stage
                  </label>
                  <select
                    id="crm-consult-status"
                    value={draftConsultStatus}
                    onChange={(e) => setDraftConsultStatus(e.target.value as ConsultStatus)}
                    className="mt-1.5 w-full rounded-xl border border-[var(--cb-line-2)] bg-[var(--cb-surface)] px-3 py-2 text-xs font-semibold outline-none focus:border-[var(--cb-primary)]"
                  >
                    {CONSULT_STATUS_LIST.map((st) => (
                      <option key={st} value={st}>
                        {CONSULT_STATUS_META[st].label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="crm-consult-notes"
                    className="block text-[11px] font-semibold uppercase tracking-wide cb-muted"
                  >
                    Internal Executive Notes
                  </label>
                  <textarea
                    id="crm-consult-notes"
                    rows={4}
                    maxLength={1500}
                    value={draftConsultNotes}
                    onChange={(e) => setDraftConsultNotes(e.target.value)}
                    placeholder="Discovery call summary, proposal sent, budget fit..."
                    className="mt-1.5 w-full rounded-xl border border-[var(--cb-line-2)] bg-[var(--cb-surface)] p-3 text-xs outline-none focus:border-[var(--cb-primary)]"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  disabled={saving}
                  onClick={handleSaveConsult}
                  className="cb-btn cb-btn-ink w-full justify-center"
                >
                  {saving ? (
                    <Loader2 size={14} className="animate-spin" aria-hidden="true" />
                  ) : (
                    <Save size={14} aria-hidden="true" />
                  )}
                  <span>{saving ? 'Saving…' : 'Save Lead Update'}</span>
                </button>

                <a
                  href={buildConsultFollowUpWhatsAppUrl(activeConsult)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950 transition-colors hover:bg-emerald-400"
                >
                  <MessageCircle size={14} aria-hidden="true" />
                  <span>Schedule via WhatsApp</span>
                  <ExternalLink size={12} aria-hidden="true" />
                </a>

                {confirmDeleteId === activeConsult.refId ? (
                  <div className="mt-1 flex items-center justify-between gap-2 rounded-xl border border-red-500/35 bg-red-500/10 p-2.5 text-xs">
                    <span className="font-medium text-red-700 dark:text-red-300">
                      Delete permanently?
                    </span>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="rounded-lg bg-[var(--cb-surface)] px-2.5 py-1 font-semibold cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        disabled={deleting}
                        onClick={() => handleDeleteConsult(activeConsult.refId)}
                        className="rounded-lg bg-red-600 px-2.5 py-1 font-semibold text-white cursor-pointer"
                      >
                        {deleting ? '…' : 'Delete'}
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(activeConsult.refId)}
                    className="inline-flex items-center justify-center gap-1.5 rounded-full py-1.5 text-[11px] font-medium text-red-600 hover:bg-red-500/10 dark:text-red-400 cursor-pointer"
                  >
                    <Trash2 size={13} aria-hidden="true" />
                    <span>Delete Lead Record</span>
                  </button>
                )}
              </div>
            </>
          ) : (
            <div className="flex h-full min-h-[240px] flex-col items-center justify-center gap-2 text-center">
              <CheckCircle2 size={24} className="cb-muted" aria-hidden="true" />
              <p className="text-sm font-semibold">Select a lead</p>
              <p className="cb-muted max-w-[230px] text-xs">
                Click any row to qualify the request, capture executive notes, or launch a WhatsApp follow-up.
              </p>
            </div>
          )}
        </aside>
      </div>

      {/* Direct Admin Create Modal (Real Orders & Consulting Clients -> Firestore) */}
      {createMode && (
        <div
          role="dialog"
          aria-modal="true"
          data-testid="crm-create-modal"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs overflow-y-auto"
        >
          <div className="relative my-auto w-full max-w-lg rounded-[24px] border border-[var(--cb-line-2)] bg-[var(--cb-surface)] p-6 shadow-2xl">
            <button
              type="button"
              onClick={() => setCreateMode(null)}
              aria-label="Close modal"
              className="absolute right-5 top-5 inline-flex h-8 w-8 items-center justify-center rounded-full bg-[var(--cb-well)] hover:opacity-80 cursor-pointer"
            >
              <X size={15} />
            </button>

            <p className="text-[11px] font-bold uppercase tracking-wide text-emerald-600 dark:text-emerald-400">
              Direct Save to Firestore
            </p>
            <h3 className="mt-1 text-lg font-bold">
              {createMode === 'order'
                ? 'إضافة طلب دفع حقيقي (New Order)'
                : 'إضافة عميل استشارات (New Consult Lead)'}
            </h3>

            {createMode === 'order' ? (
              <form onSubmit={handleCreateOrderSubmit} className="mt-4 space-y-3 text-xs">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label htmlFor="adm-ord-name" className="block font-semibold">
                      الاسم الكامل / Customer Name
                    </label>
                    <input
                      id="adm-ord-name"
                      type="text"
                      value={newOrderName}
                      onChange={(e) => setNewOrderName(e.target.value)}
                      placeholder="مثال: محمود عبدالرحمن"
                      className="mt-1 w-full rounded-xl border border-[var(--cb-line-2)] bg-[var(--cb-surface)] px-3 py-2 outline-none focus:border-[var(--cb-primary)]"
                    />
                  </div>
                  <div>
                    <label htmlFor="adm-ord-phone" className="block font-semibold">
                      رقم الواتساب / Phone
                    </label>
                    <input
                      id="adm-ord-phone"
                      type="tel"
                      dir="ltr"
                      value={newOrderPhone}
                      onChange={(e) => setNewOrderPhone(e.target.value)}
                      placeholder="+9665xxxxxxxx"
                      className="mt-1 w-full rounded-xl border border-[var(--cb-line-2)] bg-[var(--cb-surface)] px-3 py-2 outline-none focus:border-[var(--cb-primary)]"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="adm-ord-email" className="block font-semibold">
                    البريد الإلكتروني / Email
                  </label>
                  <input
                    id="adm-ord-email"
                    type="email"
                    dir="ltr"
                    value={newOrderEmail}
                    onChange={(e) => setNewOrderEmail(e.target.value)}
                    placeholder="client@domain.com"
                    className="mt-1 w-full rounded-xl border border-[var(--cb-line-2)] bg-[var(--cb-surface)] px-3 py-2 outline-none focus:border-[var(--cb-primary)]"
                  />
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label htmlFor="adm-ord-plan" className="block font-semibold">
                      البرنامج / Program
                    </label>
                    <select
                      id="adm-ord-plan"
                      value={newOrderPlanId}
                      onChange={(e) => setNewOrderPlanId(e.target.value as CheckoutPlan['id'])}
                      className="mt-1 w-full rounded-xl border border-[var(--cb-line-2)] bg-[var(--cb-surface)] px-3 py-2 outline-none focus:border-[var(--cb-primary)]"
                    >
                      {Object.values(CHECKOUT_PLANS).map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} (${p.priceUsd})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="adm-ord-currency" className="block font-semibold">
                      العملة / Currency
                    </label>
                    <select
                      id="adm-ord-currency"
                      value={newOrderCurrency}
                      onChange={(e) => setNewOrderCurrency(e.target.value as CurrencyCode)}
                      className="mt-1 w-full rounded-xl border border-[var(--cb-line-2)] bg-[var(--cb-surface)] px-3 py-2 outline-none focus:border-[var(--cb-primary)]"
                    >
                      {CURRENCY_LIST.map((c) => (
                        <option key={c.code} value={c.code}>
                          {c.code} — {c.arabicLabel}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div>
                    <label htmlFor="adm-ord-pay" className="block font-semibold">
                      وسيلة الدفع
                    </label>
                    <select
                      id="adm-ord-pay"
                      value={newOrderPayment}
                      onChange={(e) => setNewOrderPayment(e.target.value as PaymentMethodId)}
                      className="mt-1 w-full rounded-xl border border-[var(--cb-line-2)] bg-[var(--cb-surface)] px-3 py-2 outline-none focus:border-[var(--cb-primary)]"
                    >
                      {PAYMENT_METHODS.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="adm-ord-status" className="block font-semibold">
                      الحالة / Status
                    </label>
                    <select
                      id="adm-ord-status"
                      value={newOrderStatus}
                      onChange={(e) => setNewOrderStatus(e.target.value as OrderStatus)}
                      className="mt-1 w-full rounded-xl border border-[var(--cb-line-2)] bg-[var(--cb-surface)] px-3 py-2 outline-none focus:border-[var(--cb-primary)]"
                    >
                      {ORDER_STATUS_LIST.map((st) => (
                        <option key={st} value={st}>
                          {ORDER_STATUS_META[st].label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="adm-ord-src" className="block font-semibold">
                      المصدر / Source
                    </label>
                    <select
                      id="adm-ord-src"
                      value={newOrderSource}
                      onChange={(e) => setNewOrderSource(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-[var(--cb-line-2)] bg-[var(--cb-surface)] px-3 py-2 outline-none focus:border-[var(--cb-primary)]"
                    >
                      <option value="whatsapp">WhatsApp</option>
                      <option value="phone">Phone</option>
                      <option value="referral">Referral</option>
                      <option value="admin_manual">Direct Admin</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="adm-ord-notes" className="block font-semibold">
                    ملاحظات إدارية / Internal Notes
                  </label>
                  <textarea
                    id="adm-ord-notes"
                    rows={3}
                    maxLength={1500}
                    value={newOrderNotes}
                    onChange={(e) => setNewOrderNotes(e.target.value)}
                    placeholder="تفاصيل التحويل أو تاريخ التفعيل..."
                    className="mt-1 w-full rounded-xl border border-[var(--cb-line-2)] bg-[var(--cb-surface)] p-2.5 outline-none focus:border-[var(--cb-primary)]"
                  />
                </div>

                {createError && (
                  <p role="alert" className="font-semibold text-red-600 dark:text-red-400">
                    {createError}
                  </p>
                )}

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setCreateMode(null)}
                    className="cb-btn cb-btn-sm"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={creating}
                    className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500 px-5 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400 disabled:opacity-60 cursor-pointer"
                  >
                    {creating ? (
                      <Loader2 size={14} className="animate-spin" aria-hidden="true" />
                    ) : (
                      <Save size={14} aria-hidden="true" />
                    )}
                    <span>{creating ? 'Saving…' : 'حفظ الطلب في Firestore'}</span>
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleCreateConsultSubmit} className="mt-4 space-y-3 text-xs">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label htmlFor="adm-cns-name" className="block font-semibold">
                      اسم العميل / Full Name
                    </label>
                    <input
                      id="adm-cns-name"
                      type="text"
                      value={newLeadName}
                      onChange={(e) => setNewLeadName(e.target.value)}
                      placeholder="مثال: خالد الشريف"
                      className="mt-1 w-full rounded-xl border border-[var(--cb-line-2)] bg-[var(--cb-surface)] px-3 py-2 outline-none focus:border-[var(--cb-primary)]"
                    />
                  </div>
                  <div>
                    <label htmlFor="adm-cns-company" className="block font-semibold">
                      الشركة / Company
                    </label>
                    <input
                      id="adm-cns-company"
                      type="text"
                      value={newLeadCompany}
                      onChange={(e) => setNewLeadCompany(e.target.value)}
                      placeholder="مثال: الشريف للمقاولات"
                      className="mt-1 w-full rounded-xl border border-[var(--cb-line-2)] bg-[var(--cb-surface)] px-3 py-2 outline-none focus:border-[var(--cb-primary)]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label htmlFor="adm-cns-phone" className="block font-semibold">
                      رقم الواتساب / Phone
                    </label>
                    <input
                      id="adm-cns-phone"
                      type="tel"
                      dir="ltr"
                      value={newLeadPhone}
                      onChange={(e) => setNewLeadPhone(e.target.value)}
                      placeholder="+9665xxxxxxxx"
                      className="mt-1 w-full rounded-xl border border-[var(--cb-line-2)] bg-[var(--cb-surface)] px-3 py-2 outline-none focus:border-[var(--cb-primary)]"
                    />
                  </div>
                  <div>
                    <label htmlFor="adm-cns-city" className="block font-semibold">
                      المدينة / City
                    </label>
                    <select
                      id="adm-cns-city"
                      value={newLeadCity}
                      onChange={(e) => setNewLeadCity(e.target.value as ConsultCityArabic)}
                      className="mt-1 w-full rounded-xl border border-[var(--cb-line-2)] bg-[var(--cb-surface)] px-3 py-2 outline-none focus:border-[var(--cb-primary)]"
                    >
                      <option value="القاهرة">القاهرة</option>
                      <option value="الرياض">الرياض</option>
                      <option value="دبي">دبي</option>
                      <option value="أخرى">أخرى (عن بُعد)</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div>
                    <label htmlFor="adm-cns-service" className="block font-semibold">
                      الخدمة / Service
                    </label>
                    <select
                      id="adm-cns-service"
                      value={newLeadService}
                      onChange={(e) => setNewLeadService(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-[var(--cb-line-2)] bg-[var(--cb-surface)] px-3 py-2 outline-none focus:border-[var(--cb-primary)]"
                    >
                      <option value="تأسيس PMO">تأسيس PMO</option>
                      <option value="تخطيط استراتيجي">تخطيط استراتيجي</option>
                      <option value="تدقيق تسويقي">تدقيق تسويقي</option>
                      <option value="إرشاد تنفيذي">إرشاد تنفيذي</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="adm-cns-status" className="block font-semibold">
                      المرحلة / Stage
                    </label>
                    <select
                      id="adm-cns-status"
                      value={newLeadStatus}
                      onChange={(e) => setNewLeadStatus(e.target.value as ConsultStatus)}
                      className="mt-1 w-full rounded-xl border border-[var(--cb-line-2)] bg-[var(--cb-surface)] px-3 py-2 outline-none focus:border-[var(--cb-primary)]"
                    >
                      {CONSULT_STATUS_LIST.map((st) => (
                        <option key={st} value={st}>
                          {CONSULT_STATUS_META[st].label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="adm-cns-src" className="block font-semibold">
                      المصدر / Source
                    </label>
                    <select
                      id="adm-cns-src"
                      value={newLeadSource}
                      onChange={(e) => setNewLeadSource(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-[var(--cb-line-2)] bg-[var(--cb-surface)] px-3 py-2 outline-none focus:border-[var(--cb-primary)]"
                    >
                      <option value="whatsapp">WhatsApp</option>
                      <option value="linkedin">LinkedIn</option>
                      <option value="referral">Referral</option>
                      <option value="meeting">Meeting</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="adm-cns-brief" className="block font-semibold">
                    ملخص احتياج العميل / Client Brief
                  </label>
                  <textarea
                    id="adm-cns-brief"
                    rows={2}
                    maxLength={1500}
                    value={newLeadBrief}
                    onChange={(e) => setNewLeadBrief(e.target.value)}
                    placeholder="نطاق المشروع، حجم الفريق، أو الهدف..."
                    className="mt-1 w-full rounded-xl border border-[var(--cb-line-2)] bg-[var(--cb-surface)] p-2.5 outline-none focus:border-[var(--cb-primary)]"
                  />
                </div>

                <div>
                  <label htmlFor="adm-cns-notes" className="block font-semibold">
                    ملاحظات داخلية / Internal Notes
                  </label>
                  <textarea
                    id="adm-cns-notes"
                    rows={2}
                    maxLength={1500}
                    value={newLeadAdminNotes}
                    onChange={(e) => setNewLeadAdminNotes(e.target.value)}
                    placeholder="موعد المكالمة القادمة أو العرض المالي..."
                    className="mt-1 w-full rounded-xl border border-[var(--cb-line-2)] bg-[var(--cb-surface)] p-2.5 outline-none focus:border-[var(--cb-primary)]"
                  />
                </div>

                {createError && (
                  <p role="alert" className="font-semibold text-red-600 dark:text-red-400">
                    {createError}
                  </p>
                )}

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setCreateMode(null)}
                    className="cb-btn cb-btn-sm"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={creating}
                    className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500 px-5 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400 disabled:opacity-60 cursor-pointer"
                  >
                    {creating ? (
                      <Loader2 size={14} className="animate-spin" aria-hidden="true" />
                    ) : (
                      <Save size={14} aria-hidden="true" />
                    )}
                    <span>{creating ? 'Saving…' : 'حفظ العميل في Firestore'}</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
