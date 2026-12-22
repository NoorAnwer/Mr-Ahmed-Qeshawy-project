import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  CreditCard,
  Droplets,
  ExternalLink,
  Image as ImageIcon,
  Plus,
  RotateCcw,
  Save,
  Sliders,
  Sparkles,
  Star,
  Trash2,
} from 'lucide-react';
import type { PricingSectionData } from '../lib/siteContent';
import {
  cloneDefaultPricingConfig,
  computeMaxSavePercent,
  computePlanSavePercent,
  formatPlanPriceDisplay,
  reorderPlanFeatures,
  sanitizePricingConfig,
  setPopularPlan,
  type PricingConfig,
  type QeshawyPlan,
} from '../types/pricing';

export interface AdminPricingPanelProps {
  isAdmin: boolean;
  pricingData: PricingSectionData;
  onApplyLocalPricing: (next: PricingSectionData) => void;
  onSavePricing: (next: PricingSectionData) => Promise<void>;
  onToast: (message: string) => void;
}

const CURRENCY_OPTIONS = [
  { value: '$', label: '$ — USD (دولار أمريكي)' },
  { value: 'EGP', label: 'EGP — جنيه مصري' },
  { value: 'SAR', label: 'SAR — ريال سعودي' },
  { value: 'AED', label: 'AED — درهم إماراتي' },
];
const CURRENCY_PRESETS = ['$', 'EGP', 'SAR', 'AED'];

export function AdminPricingPanel({
  isAdmin,
  pricingData,
  onApplyLocalPricing,
  onSavePricing,
  onToast,
}: AdminPricingPanelProps) {
  const [draft, setDraft] = useState<PricingSectionData>(pricingData);
  const [saving, setSaving] = useState(false);
  const [previewMode, setPreviewMode] = useState<'onetime' | 'installment'>(
    pricingData.glassPricing.defaultOneTime ? 'onetime' : 'installment'
  );
  const [newFeatureByPlan, setNewFeatureByPlan] = useState<Record<string, string>>(
    {}
  );

  useEffect(() => {
    setDraft(pricingData);
    setPreviewMode(
      pricingData.glassPricing.defaultOneTime ? 'onetime' : 'installment'
    );
  }, [pricingData]);

  const config: PricingConfig = draft.glassPricing;
  const maxSavePercent = useMemo(
    () => computeMaxSavePercent(config.plans),
    [config.plans]
  );

  const updateConfig = (updater: (prev: PricingConfig) => PricingConfig) => {
    setDraft((prev) => ({
      ...prev,
      glassPricing: updater(prev.glassPricing),
    }));
  };

  const updatePlan = (
    planId: string,
    updater: (plan: QeshawyPlan) => QeshawyPlan
  ) => {
    updateConfig((prev) => ({
      ...prev,
      plans: prev.plans.map((p) => (p.id === planId ? updater(p) : p)),
    }));
  };

  const handleTogglePopular = (planId: string) => {
    updateConfig((prev) => ({
      ...prev,
      plans: setPopularPlan(prev.plans, planId),
    }));
  };

  const handleAddPlan = () => {
    const idx = config.plans.length + 1;
    const newPlan: QeshawyPlan = {
      id: `plan-${Date.now().toString(36)}`,
      name: `باقة جديدة ${idx}`,
      subtitle: 'Custom Growth Track · مسار مخصص',
      badge: '',
      oneTimePrice: 199,
      installmentPrice: 79,
      installmentsCount: 3,
      popular: false,
      ctaLabel: 'اشترك الآن',
      checkoutUrl: '',
      features: [
        'وصول كامل لمحتوى الباقة والتحديثات',
        'قوالب وأدوات تشغيل عملية جاهزة',
      ],
    };
    updateConfig((prev) => ({
      ...prev,
      plans: [...prev.plans, newPlan],
    }));
    onToast('تمت إضافة باقة جديدة — اضغط "حفظ التغييرات" لتفعيلها على الموقع');
  };

  const handleDeletePlan = (planId: string) => {
    if (config.plans.length <= 1) {
      onToast('يجب الإبقاء على باقة واحدة على الأقل');
      return;
    }
    updateConfig((prev) => ({
      ...prev,
      plans: prev.plans.filter((p) => p.id !== planId),
    }));
  };

  const handleAddFeature = (planId: string) => {
    const raw = (newFeatureByPlan[planId] ?? '').trim();
    if (!raw) return;
    updatePlan(planId, (plan) => ({
      ...plan,
      features: [...plan.features, raw],
    }));
    setNewFeatureByPlan((prev) => ({ ...prev, [planId]: '' }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const cleanedGlass = sanitizePricingConfig(draft.glassPricing);
      // Sync checkout legacy base USD prices when matching default IDs
      const starterFound = cleanedGlass.plans.find((p) => p.id === 'starter');
      const diplomaFound = cleanedGlass.plans.find((p) => p.id === 'diploma');
      const liveFound = cleanedGlass.plans.find((p) => p.id === 'live');

      const nextPayload: PricingSectionData = {
        ...draft,
        plans: {
          'starter-toolkit': {
            ...draft.plans['starter-toolkit'],
            ...(starterFound
              ? {
                  name: starterFound.name,
                  subtitle: starterFound.subtitle,
                  priceUsd: starterFound.oneTimePrice,
                  includes: [...starterFound.features],
                }
              : {}),
          },
          'advanced-self': {
            ...draft.plans['advanced-self'],
            ...(diplomaFound
              ? {
                  name: diplomaFound.name,
                  subtitle: diplomaFound.subtitle,
                  priceUsd: diplomaFound.oneTimePrice,
                  includes: [...diplomaFound.features],
                }
              : {}),
          },
          'advanced-cohort': {
            ...draft.plans['advanced-cohort'],
            ...(liveFound
              ? {
                  name: liveFound.name,
                  subtitle: liveFound.subtitle,
                  priceUsd: liveFound.oneTimePrice,
                  includes: [...liveFound.features],
                }
              : {}),
          },
        },
        glassPricing: cleanedGlass,
      };

      setDraft(nextPayload);
      onApplyLocalPricing(nextPayload);

      if (isAdmin) {
        await onSavePricing(nextPayload);
        onToast('تم حفظ ونشر إعدادات الأسعار والباقات على الموقع بنجاح');
      } else {
        onToast('تم حفظ التغييرات محلياً وتحديث قسم الأسعار على الموقع فوراً');
      }
    } catch (error) {
      console.error('Failed saving pricing config:', error);
      onToast('تم الحفظ محلياً (تعذر المزامنة السحابية حالياً)');
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    const freshGlass = cloneDefaultPricingConfig();
    const nextPayload: PricingSectionData = {
      ...draft,
      glassPricing: freshGlass,
    };
    setDraft(nextPayload);
    onApplyLocalPricing(nextPayload);
    if (isAdmin) {
      try {
        await onSavePricing(nextPayload);
      } catch {
        // Local reset already applied
      }
    }
    onToast('تمت استعادة الإعدادات الافتراضية لقسم الأسعار والباقات');
  };

  return (
    <div
      dir="rtl"
      data-testid="admin-pricing-panel"
      className="flex flex-col gap-5 text-right"
      style={{ fontFamily: "'IBM Plex Sans Arabic', system-ui, sans-serif" }}
    >
      {/* Top Action Header */}
      <div className="cb-pane flex flex-wrap items-center justify-between gap-4 p-5">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-500/15 text-[#10B981]">
              <CreditCard size={17} aria-hidden="true" />
            </span>
            <h2 className="text-lg font-bold">الأسعار والباقات (Pricing & Plans)</h2>
            <span
              dir="ltr"
              className="font-mono-num rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-xs font-bold text-[#10B981] tabular-nums"
            >
              {config.plans.length} Plans · Save up to {maxSavePercent}%
            </span>
          </div>
          <p className="cb-muted mt-1.5 text-xs sm:text-[13px]">
            تحكم كامل في قسم التسعير الزجاجي، الأسعار (كاش / تقسيط)، الباقة المميزة،
            تأثير انكسار الماء، والمميزات مع تحديث فوري للموقع.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            data-testid="pricing-reset-btn"
            onClick={() => void handleReset()}
            className="cb-btn cb-btn-ghost cursor-pointer"
          >
            <RotateCcw size={15} aria-hidden="true" />
            <span>استعادة الإعدادات الافتراضية</span>
          </button>

          <button
            type="button"
            data-testid="pricing-save-btn"
            disabled={saving}
            onClick={() => void handleSave()}
            className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-full bg-[#10B981] px-5 text-sm font-bold text-[#041310] shadow-[0_10px_24px_-8px_rgba(16,185,129,0.7)] transition hover:bg-[#34D399] disabled:opacity-60"
          >
            <Save size={15} aria-hidden="true" />
            <span>{saving ? 'جارٍ الحفظ…' : 'حفظ التغييرات'}</span>
          </button>
        </div>
      </div>

      {/* Live Pricing Preview Strip (One-Time vs Installment + Currency) */}
      <section
        data-testid="admin-pricing-live-preview"
        className="cb-pane flex flex-col gap-3.5 p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold">معاينة فورية للباقات والعملة</h3>
            <p className="cb-faint text-xs">
              شاهد الأسعار النشطة قبل النشر ({config.defaultOneTime ? 'الافتراضي: دفع مرة واحدة' : 'الافتراضي: تقسيط'})
            </p>
          </div>
          <div
            role="group"
            aria-label="تبديل معاينة نظام الدفع"
            className="inline-flex items-center gap-1 rounded-full border border-[var(--cb-line)] bg-[var(--cb-well)] p-1"
          >
            <button
              type="button"
              onClick={() => setPreviewMode('onetime')}
              className={`cursor-pointer rounded-full px-3.5 py-1 text-xs font-bold transition ${
                previewMode === 'onetime'
                  ? 'bg-[#10B981] text-[#041310]'
                  : 'cb-muted hover:text-[var(--cb-ink)]'
              }`}
            >
              دفع مرة واحدة
            </button>
            <button
              type="button"
              onClick={() => setPreviewMode('installment')}
              className={`cursor-pointer rounded-full px-3.5 py-1 text-xs font-bold transition ${
                previewMode === 'installment'
                  ? 'bg-[#0EA5E9] text-[#041310]'
                  : 'cb-muted hover:text-[var(--cb-ink)]'
              }`}
            >
              تقسيط
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {config.plans.map((plan) => {
            const amount =
              previewMode === 'onetime' ? plan.oneTimePrice : plan.installmentPrice;
            const formatted = formatPlanPriceDisplay(amount, config.currency).full;
            const savePct = computePlanSavePercent(plan);
            return (
              <div
                key={`preview-${plan.id}`}
                className={`flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 ${
                  plan.popular
                    ? 'border-[#10B981]/60 bg-[#10B981]/10'
                    : 'border-[var(--cb-line)] bg-[var(--cb-well)]'
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="truncate text-xs font-bold">{plan.name}</span>
                    {plan.popular && (
                      <span className="shrink-0 rounded-full bg-[#10B981] px-2 py-0.5 text-[10px] font-bold text-[#041310]">
                        {plan.badge || 'الأكثر طلباً'}
                      </span>
                    )}
                  </div>
                  <p className="cb-faint mt-0.5 text-[11px]">
                    {previewMode === 'onetime'
                      ? savePct > 0
                        ? `وفر ${savePct}% كاش`
                        : 'دفع مرة واحدة'
                      : `${plan.installmentsCount} دفعات شهرية`}
                  </p>
                </div>
                <span
                  dir="ltr"
                  className="font-mono-num shrink-0 text-base font-bold tabular-nums"
                >
                  {formatted}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* 1. Section Settings Card */}
      <section
        data-testid="pricing-settings-card"
        className="cb-pane flex flex-col gap-5 p-5 sm:p-6"
      >
        <div className="flex items-center justify-between gap-2 border-b border-[var(--cb-line)] pb-3.5">
          <div className="flex items-center gap-2">
            <Sliders size={16} className="text-[#0EA5E9]" aria-hidden="true" />
            <h3 className="text-[15px] font-bold">إعدادات القسم والمظهر التفاعلي</h3>
          </div>
          <span
            dir="ltr"
            className="cb-faint font-mono-num text-xs font-semibold tabular-nums"
          >
            Tilt {config.tilt}° · Water {config.water ? 'ON' : 'OFF'}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <label className="grid gap-1.5">
            <span className="cb-muted text-xs font-semibold">
              العنوان العلوي (Eyebrow)
            </span>
            <input
              data-testid="pricing-input-eyebrow"
              className="cb-input"
              value={config.eyebrow}
              onChange={(e) =>
                updateConfig((p) => ({ ...p, eyebrow: e.target.value }))
              }
            />
          </label>

          <label className="grid gap-1.5">
            <span className="cb-muted text-xs font-semibold">
              عنوان القسم الرئيسي (Title)
            </span>
            <input
              data-testid="pricing-input-title"
              className="cb-input font-semibold"
              value={config.title}
              onChange={(e) =>
                updateConfig((p) => ({ ...p, title: e.target.value }))
              }
            />
          </label>

          <label className="grid gap-1.5 lg:col-span-2">
            <span className="cb-muted text-xs font-semibold">
              الوصف التعريفي (Description)
            </span>
            <textarea
              data-testid="pricing-input-description"
              rows={2}
              className="cb-input min-h-[70px] py-2.5"
              value={config.description}
              onChange={(e) =>
                updateConfig((p) => ({ ...p, description: e.target.value }))
              }
            />
          </label>

          {/* Currency selector dropdown + quick chips + custom input */}
          <div className="grid gap-1.5">
            <span className="cb-muted text-xs font-semibold">
              إعدادات العملة (Currency)
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label="اختيار العملة من القائمة"
                data-testid="pricing-select-currency"
                value={
                  CURRENCY_PRESETS.includes(config.currency)
                    ? config.currency
                    : 'CUSTOM'
                }
                onChange={(e) => {
                  if (e.target.value !== 'CUSTOM') {
                    updateConfig((p) => ({ ...p, currency: e.target.value }));
                  }
                }}
                className="cb-input h-9 min-w-[165px] cursor-pointer text-xs font-semibold"
              >
                {CURRENCY_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
                <option value="CUSTOM">عملة مخصصة…</option>
              </select>
              {CURRENCY_PRESETS.map((sym) => {
                const active = config.currency === sym;
                return (
                  <button
                    key={sym}
                    type="button"
                    onClick={() => updateConfig((p) => ({ ...p, currency: sym }))}
                    className={`h-9 cursor-pointer rounded-xl border px-3 font-mono-num text-xs font-bold transition ${
                      active
                        ? 'border-[#10B981] bg-[#10B981]/15 text-[#10B981]'
                        : 'border-[var(--cb-line)] bg-[var(--cb-well)] cb-muted hover:border-[#0EA5E9]'
                    }`}
                  >
                    {sym}
                  </button>
                );
              })}
              <input
                dir="ltr"
                aria-label="رمز عملة مخصص"
                data-testid="pricing-input-currency"
                className="cb-input h-9 w-20 font-mono-num text-center font-bold"
                value={config.currency}
                onChange={(e) =>
                  updateConfig((p) => ({
                    ...p,
                    currency: e.target.value.slice(0, 8),
                  }))
                }
              />
            </div>
          </div>

          {/* Enterprise WhatsApp URL */}
          <label className="grid gap-1.5">
            <span className="cb-muted text-xs font-semibold">
              رابط واتساب الشركات / 1:1 (Enterprise URL)
            </span>
            <input
              dir="ltr"
              type="url"
              data-testid="pricing-input-enterprise-url"
              className="cb-input font-mono-num text-left text-xs"
              placeholder="https://wa.me/201060623482"
              value={config.enterpriseUrl}
              onChange={(e) =>
                updateConfig((p) => ({ ...p, enterpriseUrl: e.target.value }))
              }
            />
          </label>

          {/* Optional Studio Backdrop Image URL */}
          <label className="grid gap-1.5 lg:col-span-2">
            <span className="cb-muted flex items-center gap-1.5 text-xs font-semibold">
              <ImageIcon size={13} aria-hidden="true" />
              <span>
                رابط صورة خلفية اختيارية (اتركه فارغاً لاستخدام خلفية الأضواء الزمردية
                والزرقاء الزجاجية)
              </span>
            </span>
            <input
              dir="ltr"
              type="url"
              data-testid="pricing-input-backdrop"
              className="cb-input font-mono-num text-left text-xs"
              placeholder="https://... (اختياري — فارغ = خلفية Modern Growth Lab الزجاجية)"
              value={config.backdropImage}
              onChange={(e) =>
                updateConfig((p) => ({ ...p, backdropImage: e.target.value }))
              }
            />
          </label>
        </div>

        {/* Interactive switches & tilt slider */}
        <div className="grid grid-cols-1 gap-4 border-t border-[var(--cb-line)] pt-4 md:grid-cols-3">
          {/* Default Payment Mode Switch */}
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--cb-line)] bg-[var(--cb-well)] px-4 py-3">
            <div>
              <p className="text-xs font-bold">نظام الدفع الافتراضي</p>
              <p className="cb-faint mt-0.5 text-[11px]">
                {config.defaultOneTime ? 'دفع مرة واحدة (كاش)' : 'تقسيط 3 دفعات'}
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={config.defaultOneTime}
              data-testid="pricing-toggle-default-onetime"
              onClick={() =>
                updateConfig((p) => ({ ...p, defaultOneTime: !p.defaultOneTime }))
              }
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
                config.defaultOneTime ? 'bg-[#10B981]' : 'bg-[#0EA5E9]'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                  config.defaultOneTime ? '-translate-x-1' : '-translate-x-6'
                }`}
              />
            </button>
          </div>

          {/* Water Refraction Toggle */}
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--cb-line)] bg-[var(--cb-well)] px-4 py-3">
            <div className="flex items-center gap-2">
              <Droplets size={15} className="text-[#0EA5E9]" aria-hidden="true" />
              <div>
                <p className="text-xs font-bold">تأثير انكسار الماء (Water Glass)</p>
                <p className="cb-faint mt-0.5 text-[11px]">
                  {config.water ? 'مفعّل (SVG Refraction)' : 'زجاج ضبابي قياسي'}
                </p>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={config.water}
              data-testid="pricing-toggle-water"
              onClick={() => updateConfig((p) => ({ ...p, water: !p.water }))}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
                config.water ? 'bg-[#10B981]' : 'bg-slate-400/50'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                  config.water ? '-translate-x-1' : '-translate-x-6'
                }`}
              />
            </button>
          </div>

          {/* 3D Tilt Strength Slider */}
          <label className="flex flex-col justify-center gap-2 rounded-2xl border border-[var(--cb-line)] bg-[var(--cb-well)] px-4 py-3">
            <div className="flex items-center justify-between text-xs font-bold">
              <span>زاوية الميل ثلاثي الأبعاد (Tilt)</span>
              <span
                dir="ltr"
                className="font-mono-num text-[#10B981] tabular-nums"
              >
                {config.tilt}°
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={24}
              step={1}
              data-testid="pricing-slider-tilt"
              value={config.tilt}
              onChange={(e) =>
                updateConfig((p) => ({ ...p, tilt: Number(e.target.value) }))
              }
              className="w-full cursor-pointer accent-[#10B981]"
            />
          </label>
        </div>
      </section>

      {/* 2. Plan Cards Editor Header + Add Plan Button */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-bold">محرر الباقات ({config.plans.length})</h3>
          <p className="cb-faint text-xs">
            عدّل الأسعار، الشارات، روابط الدفع، وقائمة المميزات لكل باقة.
          </p>
        </div>
        <button
          type="button"
          data-testid="pricing-add-plan-btn"
          onClick={handleAddPlan}
          className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-[#0EA5E9]/40 bg-[#0EA5E9]/12 px-4 text-xs font-bold text-[#0EA5E9] transition hover:bg-[#0EA5E9] hover:text-white"
        >
          <Plus size={14} aria-hidden="true" />
          <span>إضافة باقة جديدة</span>
        </button>
      </div>

      {/* Plan Cards Grid */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        {config.plans.map((plan, pIdx) => {
          const savePct = computePlanSavePercent(plan);
          const formattedOneTime = formatPlanPriceDisplay(
            plan.oneTimePrice,
            config.currency
          ).full;
          const formattedInst = formatPlanPriceDisplay(
            plan.installmentPrice,
            config.currency
          ).full;

          return (
            <article
              key={plan.id}
              data-testid={`admin-plan-card-${plan.id}`}
              className={`cb-pane flex flex-col gap-4 p-5 ${
                plan.popular
                  ? 'ring-2 ring-[#10B981]/55'
                  : ''
              }`}
            >
              {/* Card Top Bar */}
              <div className="flex items-start justify-between gap-2 border-b border-[var(--cb-line)] pb-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    dir="ltr"
                    className="font-mono-num rounded-lg bg-[var(--cb-well)] px-2 py-0.5 text-[11px] font-bold"
                  >
                    #{pIdx + 1} · {plan.id}
                  </span>
                  {savePct > 0 && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-[#10B981]">
                      <Sparkles size={11} aria-hidden="true" />
                      <span>وفر حتى {savePct}%</span>
                    </span>
                  )}
                </div>

                {config.plans.length > 1 && (
                  <button
                    type="button"
                    aria-label={`حذف باقة ${plan.name}`}
                    onClick={() => handleDeletePlan(plan.id)}
                    className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl text-rose-500 transition hover:bg-rose-500/12"
                  >
                    <Trash2 size={14} aria-hidden="true" />
                  </button>
                )}
              </div>

              {/* Radio-style Popular Toggle */}
              <button
                type="button"
                data-testid={`admin-plan-popular-${plan.id}`}
                aria-pressed={Boolean(plan.popular)}
                onClick={() => handleTogglePopular(plan.id)}
                className={`flex w-full cursor-pointer items-center justify-between rounded-2xl border px-3.5 py-2.5 text-xs font-bold transition ${
                  plan.popular
                    ? 'border-[#10B981] bg-[#10B981]/15 text-[#10B981]'
                    : 'border-[var(--cb-line)] bg-[var(--cb-well)] cb-muted hover:border-[#10B981]/50'
                }`}
              >
                <span className="inline-flex items-center gap-2">
                  <Star
                    size={14}
                    className={plan.popular ? 'fill-[#10B981] text-[#10B981]' : ''}
                    aria-hidden="true"
                  />
                  <span>تمييز كـ الأكثر طلباً (Popular)</span>
                </span>
                <span
                  className={`inline-flex h-5 w-5 items-center justify-center rounded-full border ${
                    plan.popular
                      ? 'border-[#10B981] bg-[#10B981] text-[#041310]'
                      : 'border-slate-400/50'
                  }`}
                >
                  {plan.popular && <Check size={12} strokeWidth={3} />}
                </span>
              </button>

              {/* Basic Text Inputs */}
              <div className="grid gap-3">
                <label className="grid gap-1">
                  <span className="cb-faint text-xs font-semibold">
                    اسم الباقة (Arabic Name)
                  </span>
                  <input
                    data-testid={`admin-plan-name-${plan.id}`}
                    className="cb-input font-bold"
                    value={plan.name}
                    onChange={(e) =>
                      updatePlan(plan.id, (p) => ({ ...p, name: e.target.value }))
                    }
                  />
                </label>

                <label className="grid gap-1">
                  <span className="cb-faint text-xs font-semibold">
                    الوصف المختصر (Subtitle)
                  </span>
                  <input
                    className="cb-input text-xs"
                    value={plan.subtitle}
                    onChange={(e) =>
                      updatePlan(plan.id, (p) => ({
                        ...p,
                        subtitle: e.target.value,
                      }))
                    }
                  />
                </label>

                <div className="grid grid-cols-2 gap-2.5">
                  <label className="grid gap-1">
                    <span className="cb-faint text-xs font-semibold">
                      الشارة (Badge)
                    </span>
                    <input
                      className="cb-input text-xs"
                      placeholder="الأكثر طلباً"
                      value={plan.badge ?? ''}
                      onChange={(e) =>
                        updatePlan(plan.id, (p) => ({
                          ...p,
                          badge: e.target.value,
                        }))
                      }
                    />
                  </label>

                  <label className="grid gap-1">
                    <span className="cb-faint text-xs font-semibold">
                      نص الزر (CTA Label)
                    </span>
                    <input
                      className="cb-input text-xs font-semibold"
                      value={plan.ctaLabel}
                      onChange={(e) =>
                        updatePlan(plan.id, (p) => ({
                          ...p,
                          ctaLabel: e.target.value,
                        }))
                      }
                    />
                  </label>
                </div>
              </div>

              {/* Pricing Inputs + Live Discount Preview */}
              <div className="rounded-2xl border border-[var(--cb-line)] bg-[var(--cb-well)] p-3.5">
                <div className="grid grid-cols-3 gap-2">
                  <label className="grid gap-1">
                    <span className="cb-faint text-[11px] font-semibold">
                      كاش ({config.currency})
                    </span>
                    <input
                      dir="ltr"
                      type="number"
                      min={1}
                      data-testid={`admin-plan-onetime-${plan.id}`}
                      className="cb-input font-mono-num text-center font-bold tabular-nums"
                      value={plan.oneTimePrice}
                      onChange={(e) =>
                        updatePlan(plan.id, (p) => ({
                          ...p,
                          oneTimePrice: Math.max(1, Number(e.target.value) || 1),
                        }))
                      }
                    />
                  </label>

                  <label className="grid gap-1">
                    <span className="cb-faint text-[11px] font-semibold">
                      القسط ({config.currency})
                    </span>
                    <input
                      dir="ltr"
                      type="number"
                      min={1}
                      data-testid={`admin-plan-installment-${plan.id}`}
                      className="cb-input font-mono-num text-center font-bold tabular-nums"
                      value={plan.installmentPrice}
                      onChange={(e) =>
                        updatePlan(plan.id, (p) => ({
                          ...p,
                          installmentPrice: Math.max(
                            1,
                            Number(e.target.value) || 1
                          ),
                        }))
                      }
                    />
                  </label>

                  <label className="grid gap-1">
                    <span className="cb-faint text-[11px] font-semibold">
                      عدد الدفعات
                    </span>
                    <input
                      dir="ltr"
                      type="number"
                      min={2}
                      max={24}
                      className="cb-input font-mono-num text-center font-bold tabular-nums"
                      value={plan.installmentsCount}
                      onChange={(e) =>
                        updatePlan(plan.id, (p) => ({
                          ...p,
                          installmentsCount: Math.max(
                            2,
                            Math.min(24, Number(e.target.value) || 3)
                          ),
                        }))
                      }
                    />
                  </label>
                </div>

                <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[11.5px]">
                  <span className="cb-muted">
                    معاينة:{' '}
                    <b dir="ltr" className="font-mono-num text-[var(--cb-ink)]">
                      {formattedOneTime}
                    </b>{' '}
                    أو{' '}
                    <b dir="ltr" className="font-mono-num text-[#0EA5E9]">
                      {formattedInst} × {plan.installmentsCount}
                    </b>
                  </span>
                  <span className="font-bold text-[#10B981]">
                    {savePct > 0 ? `وفر حتى ${savePct}%` : 'بدون فرق'}
                  </span>
                </div>
              </div>

              {/* Checkout / WhatsApp URL */}
              <label className="grid gap-1">
                <span className="cb-faint flex items-center gap-1 text-xs font-semibold">
                  <ExternalLink size={12} aria-hidden="true" />
                  <span>رابط الدفع المباشر (اختياري — فارغ = رسالة واتساب تلقائية)</span>
                </span>
                <input
                  dir="ltr"
                  type="text"
                  className="cb-input font-mono-num text-left text-xs"
                  placeholder="https://... أو #checkout (اختياري)"
                  value={plan.checkoutUrl ?? ''}
                  onChange={(e) =>
                    updatePlan(plan.id, (p) => ({
                      ...p,
                      checkoutUrl: e.target.value,
                    }))
                  }
                />
              </label>

              {/* Editable Features List */}
              <div className="flex flex-col gap-2 border-t border-[var(--cb-line)] pt-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold">
                    مميزات الباقة ({plan.features.length})
                  </span>
                </div>

                <div className="flex flex-col gap-2">
                  {plan.features.map((feat, fIdx) => (
                    <div
                      key={`${plan.id}-feat-${fIdx}`}
                      className="flex items-center gap-1.5"
                    >
                      <input
                        aria-label={`ميزة ${fIdx + 1} في ${plan.name}`}
                        className="cb-input h-9 flex-1 text-xs"
                        value={feat}
                        onChange={(e) =>
                          updatePlan(plan.id, (p) => ({
                            ...p,
                            features: p.features.map((item, idx) =>
                              idx === fIdx ? e.target.value : item
                            ),
                          }))
                        }
                      />
                      <button
                        type="button"
                        disabled={fIdx === 0}
                        aria-label="تحريك للأعلى"
                        onClick={() =>
                          updatePlan(plan.id, (p) => ({
                            ...p,
                            features: reorderPlanFeatures(
                              p.features,
                              fIdx,
                              fIdx - 1
                            ),
                          }))
                        }
                        className="inline-flex h-8 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[var(--cb-line)] bg-[var(--cb-well)] disabled:opacity-35"
                      >
                        <ArrowUp size={12} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        disabled={fIdx === plan.features.length - 1}
                        aria-label="تحريك للأسفل"
                        onClick={() =>
                          updatePlan(plan.id, (p) => ({
                            ...p,
                            features: reorderPlanFeatures(
                              p.features,
                              fIdx,
                              fIdx + 1
                            ),
                          }))
                        }
                        className="inline-flex h-8 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[var(--cb-line)] bg-[var(--cb-well)] disabled:opacity-35"
                      >
                        <ArrowDown size={12} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        aria-label="حذف الميزة"
                        onClick={() =>
                          updatePlan(plan.id, (p) => ({
                            ...p,
                            features: p.features.filter((_, idx) => idx !== fIdx),
                          }))
                        }
                        className="inline-flex h-8 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg text-rose-500 transition hover:bg-rose-500/12"
                      >
                        <Trash2 size={12} aria-hidden="true" />
                      </button>
                    </div>
                  ))}
                </div>

                {/* Add New Feature Input */}
                <div className="mt-1 flex items-center gap-1.5">
                  <input
                    data-testid={`admin-plan-add-feat-input-${plan.id}`}
                    className="cb-input h-9 flex-1 text-xs"
                    placeholder="أضف ميزة جديدة للباقة…"
                    value={newFeatureByPlan[plan.id] ?? ''}
                    onChange={(e) =>
                      setNewFeatureByPlan((prev) => ({
                        ...prev,
                        [plan.id]: e.target.value,
                      }))
                    }
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddFeature(plan.id);
                      }
                    }}
                  />
                  <button
                    type="button"
                    data-testid={`admin-plan-add-feat-btn-${plan.id}`}
                    onClick={() => handleAddFeature(plan.id)}
                    className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1 rounded-xl bg-emerald-500/15 px-3 text-xs font-bold text-[#10B981] transition hover:bg-[#10B981] hover:text-[#041310]"
                  >
                    <Plus size={13} aria-hidden="true" />
                    <span>إضافة</span>
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* 3. Regional Exchange Rates (Preserved for Multi-Currency Tools & Checkout) */}
      <section className="cb-pane p-5">
        <h3 className="text-sm font-bold">
          أسعار الصرف الإقليمية (مقابل 1 دولار أمريكي — للأدوات وبوابة الدفع)
        </h3>
        <div className="mt-3.5 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {(['EGP', 'SAR', 'AED'] as const).map((code) => (
            <label key={code} className="grid gap-1.5">
              <span dir="ltr" className="cb-muted font-mono-num text-right text-xs font-semibold">
                1 USD → {code}
              </span>
              <input
                dir="ltr"
                type="number"
                step="0.05"
                min="0.1"
                value={draft.rates[code]}
                onChange={(e) => {
                  const val = Math.max(0.1, Number(e.target.value) || 1);
                  setDraft((prev) => ({
                    ...prev,
                    rates: { ...prev.rates, [code]: val },
                  }));
                }}
                className="cb-input font-mono-num text-left font-semibold tabular-nums"
              />
            </label>
          ))}
        </div>
      </section>
    </div>
  );
}

export default AdminPricingPanel;
