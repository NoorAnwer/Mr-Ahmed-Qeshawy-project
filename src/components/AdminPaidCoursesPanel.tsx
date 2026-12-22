import React, { useState } from 'react';
import {
  CheckCircle2,
  CreditCard,
  ExternalLink,
  Plus,
  Save,
  ShieldAlert,
  Sparkles,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import { MEDIA_ASSETS } from '../lib/data';
import {
  PAYMENT_GATEWAY_META,
  buildSafePaymentGatewayUrl,
  normalizeLegacyMediaThumb,
  type PaidCourseItem,
  type PaymentGatewayProvider,
} from '../lib/mediaLibrary';
import { sanitizeUrl } from '../lib/siteContent';

interface AdminPaidCoursesPanelProps {
  paidCourses: PaidCourseItem[];
  onChange: (next: PaidCourseItem[]) => void;
  onPublish: () => void;
  saving: boolean;
  onToast: (msg: string) => void;
}

const GATEWAY_OPTIONS: PaymentGatewayProvider[] = [
  'paymob',
  'stripe',
  'tap',
  'moyasar',
  'fawry',
  'custom',
];

export function AdminPaidCoursesPanel({
  paidCourses,
  onChange,
  onPublish,
  saving,
  onToast,
}: AdminPaidCoursesPanelProps) {
  const [uploadingId, setUploadingId] = useState<string | null>(null);

  const handleAddCourse = () => {
    const nextCourse: PaidCourseItem = {
      id: `paid-course-${Date.now()}`,
      title: 'كورس مدفوع جديد في تسويق النمو',
      subtitle: 'تدريب تطبيقي بالأرقام مع أدوات عمل ومراجعة عملية',
      badge: 'جديد 2026',
      level: 'متوسط — متقدم',
      duration: '4 أسابيع · 18 درساً',
      lessonsCount: 18,
      priceUsd: 99,
      compareAtUsd: 149,
      thumbnail: MEDIA_ASSETS.ytAttribution,
      highlights: [
        'دروس فيديو تطبيقية عالية الجودة مع قوالب عمل جاهزة',
        'تفعيل فوري بعد إتمام الدفع عبر البوابة الإلكترونية',
      ],
      paymentGatewayProvider: 'paymob',
      paymentGatewayUrl: '',
      gatewayLabel: PAYMENT_GATEWAY_META.paymob.methods,
      linkedCheckoutPlanId: 'advanced-self',
      featured: false,
      active: true,
    };
    onChange([nextCourse, ...paidCourses]);
    onToast('Added new Paid Course draft. Link a payment gateway URL and publish.');
  };

  const updateCourse = (idx: number, patch: Partial<PaidCourseItem>) => {
    onChange(paidCourses.map((c, i) => (i === idx ? { ...c, ...patch } : c)));
  };

  const handleUploadThumbnail = async (idx: number, file: File) => {
    const course = paidCourses[idx];
    if (!course) return;
    setUploadingId(course.id);
    try {
      const res = await fetch('/api/media/upload', {
        method: 'POST',
        headers: { 'Content-Type': file.type || 'image/png' },
        body: file,
      });
      const json = (await res.json()) as { ok?: boolean; url?: string; error?: string };
      if (!res.ok || !json.url) {
        throw new Error(json.error || 'Image upload failed');
      }
      updateCourse(idx, { thumbnail: json.url });
      onToast('Course thumbnail uploaded!');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Thumbnail upload failed');
    } finally {
      setUploadingId(null);
    }
  };

  return (
    <div
      data-testid="admin-paid-courses-panel"
      className="cb-pane flex flex-col gap-4 p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-[15px] font-bold">
            <CreditCard size={16} className="text-[var(--cb-primary)]" aria-hidden="true" />
            <span>Paid Courses &amp; Payment Gateways ({paidCourses.length})</span>
          </h2>
          <p className="cb-muted text-xs">
            Create paid courses displayed in the public Paid Courses section and link each course directly to Paymob, Stripe, Tap, Moyasar, or Fawry checkout URLs.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            data-testid="admin-add-paid-course-btn"
            onClick={handleAddCourse}
            className="cb-btn cb-btn-sm"
          >
            <Plus size={14} aria-hidden="true" />
            <span>Add Paid Course</span>
          </button>
          <button
            type="button"
            disabled={saving}
            data-testid="admin-publish-paid-courses-btn"
            onClick={onPublish}
            className="cb-btn cb-btn-sm cb-btn-emerald"
          >
            <Save size={14} aria-hidden="true" />
            <span>{saving ? 'Publishing…' : 'Publish Paid Courses'}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        {paidCourses.map((course, idx) => {
          const validGateway = buildSafePaymentGatewayUrl(course);
          const hasInvalidUrl =
            course.paymentGatewayUrl.trim().length > 0 && !validGateway;

          return (
            <div
              key={course.id}
              data-testid={`admin-paid-course-${course.id}`}
              className="flex flex-col gap-3 rounded-[20px] bg-[var(--cb-surface-2)] p-4 shadow-[inset_0_0_0_1px_var(--cb-line)]"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <img
                    src={sanitizeUrl(
                      normalizeLegacyMediaThumb(course.thumbnail, MEDIA_ASSETS.ytAttribution),
                      MEDIA_ASSETS.ytAttribution
                    )}
                    alt={course.title}
                    className="h-14 w-20 shrink-0 rounded-xl object-cover bg-slate-200"
                  />
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded-full bg-[var(--cb-primary-soft)] px-2 py-0.5 text-[10px] font-bold text-[var(--cb-primary)]">
                        ${course.priceUsd} USD
                      </span>
                      <span className="text-[11px] font-semibold opacity-75">
                        {PAYMENT_GATEWAY_META[course.paymentGatewayProvider].label}
                      </span>
                    </div>
                    <p dir="rtl" className="mt-1 text-sm font-bold leading-snug">
                      {course.title}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => updateCourse(idx, { featured: !course.featured })}
                    title="Toggle Featured"
                    className={`cb-btn cb-btn-sm ${
                      course.featured ? 'cb-btn-ink' : ''
                    }`}
                  >
                    <Sparkles size={13} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onChange(paidCourses.filter((_, i) => i !== idx))
                    }
                    aria-label="Delete paid course"
                    className="cb-btn cb-btn-sm text-[var(--cb-down)]"
                  >
                    <Trash2 size={13} aria-hidden="true" />
                  </button>
                </div>
              </div>

              {/* Title & Subtitle */}
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <label className="grid gap-1 sm:col-span-2">
                  <span className="cb-faint text-[11px] font-semibold">
                    Course Title (Arabic)
                  </span>
                  <input
                    dir="rtl"
                    className="cb-input h-9 text-xs font-semibold"
                    value={course.title}
                    onChange={(e) => updateCourse(idx, { title: e.target.value })}
                  />
                </label>

                <label className="grid gap-1 sm:col-span-2">
                  <span className="cb-faint text-[11px] font-semibold">
                    Short Subtitle (Arabic)
                  </span>
                  <input
                    dir="rtl"
                    className="cb-input h-9 text-xs"
                    value={course.subtitle}
                    onChange={(e) => updateCourse(idx, { subtitle: e.target.value })}
                  />
                </label>

                <label className="grid gap-1">
                  <span className="cb-faint text-[11px] font-semibold">
                    Price (USD)
                  </span>
                  <input
                    type="number"
                    min={1}
                    className="cb-input h-9 text-xs font-bold"
                    value={course.priceUsd}
                    onChange={(e) =>
                      updateCourse(idx, {
                        priceUsd: Math.max(1, Number(e.target.value) || 1),
                      })
                    }
                  />
                </label>

                <label className="grid gap-1">
                  <span className="cb-faint text-[11px] font-semibold">
                    Compare-At Price (USD)
                  </span>
                  <input
                    type="number"
                    min={0}
                    className="cb-input h-9 text-xs"
                    value={course.compareAtUsd ?? 0}
                    onChange={(e) =>
                      updateCourse(idx, {
                        compareAtUsd: Math.max(0, Number(e.target.value) || 0),
                      })
                    }
                  />
                </label>

                <label className="grid gap-1">
                  <span className="cb-faint text-[11px] font-semibold">
                    Duration Label
                  </span>
                  <input
                    dir="rtl"
                    className="cb-input h-9 text-xs"
                    value={course.duration}
                    onChange={(e) => updateCourse(idx, { duration: e.target.value })}
                  />
                </label>

                <label className="grid gap-1">
                  <span className="cb-faint text-[11px] font-semibold">
                    Badge Text
                  </span>
                  <input
                    dir="rtl"
                    className="cb-input h-9 text-xs"
                    value={course.badge}
                    onChange={(e) => updateCourse(idx, { badge: e.target.value })}
                  />
                </label>
              </div>

              {/* Payment Gateway Linking */}
              <div className="rounded-2xl border border-[var(--cb-line)] bg-[var(--cb-surface)] p-3 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold">Payment Gateway Integration</span>
                  {validGateway ? (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-600">
                      <CheckCircle2 size={12} /> HTTPS Linked
                    </span>
                  ) : hasInvalidUrl ? (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-rose-500">
                      <ShieldAlert size={12} /> Must start with https://
                    </span>
                  ) : (
                    <span className="text-[10px] opacity-70">Uses in-app Checkout modal</span>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <label className="grid gap-1">
                    <span className="cb-faint text-[10px] font-semibold">
                      Gateway Provider
                    </span>
                    <select
                      className="cb-input h-9 text-xs"
                      value={course.paymentGatewayProvider}
                      onChange={(e) => {
                        const provider = e.target.value as PaymentGatewayProvider;
                        updateCourse(idx, {
                          paymentGatewayProvider: provider,
                          gatewayLabel: PAYMENT_GATEWAY_META[provider].methods,
                        });
                      }}
                    >
                      {GATEWAY_OPTIONS.map((gw) => (
                        <option key={gw} value={gw}>
                          {PAYMENT_GATEWAY_META[gw].label} — {PAYMENT_GATEWAY_META[gw].arabicLabel}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="grid gap-1">
                    <span className="cb-faint text-[10px] font-semibold">
                      Fallback In-App Plan
                    </span>
                    <select
                      className="cb-input h-9 text-xs"
                      value={course.linkedCheckoutPlanId}
                      onChange={(e) =>
                        updateCourse(idx, {
                          linkedCheckoutPlanId: e.target.value as PaidCourseItem['linkedCheckoutPlanId'],
                        })
                      }
                    >
                      <option value="advanced-cohort">Advanced Cohort ($249)</option>
                      <option value="advanced-self">Advanced Self-Paced ($149)</option>
                      <option value="starter-toolkit">Starter Toolkit ($49)</option>
                    </select>
                  </label>
                </div>

                <label className="grid gap-1">
                  <span className="cb-faint text-[10px] font-semibold">
                    Direct Payment Gateway Checkout Link (https://...)
                  </span>
                  <div className="flex gap-2">
                    <input
                      data-testid={`paid-course-gateway-input-${course.id}`}
                      className="cb-input h-9 flex-1 text-xs"
                      placeholder="https://accept.paymob.com/... or https://buy.stripe.com/..."
                      value={course.paymentGatewayUrl}
                      onChange={(e) =>
                        updateCourse(idx, { paymentGatewayUrl: e.target.value })
                      }
                    />
                    {validGateway && (
                      <a
                        href={validGateway}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="cb-btn cb-btn-sm shrink-0"
                        title="Test payment link"
                      >
                        <ExternalLink size={13} />
                      </a>
                    )}
                  </div>
                </label>
              </div>

              {/* Thumbnail & Status Row */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <label className="cb-btn cb-btn-sm cursor-pointer">
                  <UploadCloud size={13} aria-hidden="true" />
                  <span>
                    {uploadingId === course.id ? 'Uploading…' : 'Upload Cover'}
                  </span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) void handleUploadThumbnail(idx, file);
                      e.target.value = '';
                    }}
                  />
                </label>

                <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={course.active}
                    onChange={(e) => updateCourse(idx, { active: e.target.checked })}
                  />
                  <span>Visible on Website</span>
                </label>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
