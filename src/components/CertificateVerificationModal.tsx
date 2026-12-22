import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Award,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  MapPin,
  MessageCircle,
  Search,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import {
  getCertificateDistinction,
  loadIssuedCertificates,
} from '../lib/certificateGenerator';
import {
  CertificateVerificationOutcome,
  SAMPLE_VERIFICATION_IDS,
  verifyCertificateById,
} from '../lib/certificateVerification';
import { buildWhatsAppUrl, getStoredUtmParams, trackEvent } from '../lib/tracking';

export interface CertificateVerificationModalProps {
  open: boolean;
  onClose: () => void;
  initialCertificateId?: string;
}

export function CertificateVerificationModal({
  open,
  onClose,
  initialCertificateId = '',
}: CertificateVerificationModalProps) {
  const [query, setQuery] = useState(initialCertificateId);
  const [result, setResult] = useState<CertificateVerificationOutcome | null>(null);
  const [copied, setCopied] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    setCopied(false);
    if (initialCertificateId) {
      setQuery(initialCertificateId);
      const issued = loadIssuedCertificates();
      setResult(verifyCertificateById(initialCertificateId, issued));
    }
    const timer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 60);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, initialCertificateId, onClose]);

  if (!open) return null;

  const runVerification = (rawId: string) => {
    const issued = loadIssuedCertificates();
    const res = verifyCertificateById(rawId, issued);
    setResult(res);
    setCopied(false);
    trackEvent('ViewContent', {
      source: 'certificate_verification_modal',
      status: res.status,
      serial: res.normalizedId || 'empty',
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runVerification(query);
  };

  const handleSampleClick = (sampleId: string) => {
    setQuery(sampleId);
    runVerification(sampleId);
  };

  const handleCopySerial = async (serial: string) => {
    try {
      await navigator.clipboard.writeText(serial);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const distinction =
    result?.status === 'verified'
      ? getCertificateDistinction(result.certificate.rubricScore)
      : null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="cert-verify-modal-title"
      data-testid="certificate-verification-modal"
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#070D19]/75 p-4 backdrop-blur-md"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="qeshawy-shine-panel relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-[28px] border border-white/80 p-6 shadow-2xl backdrop-blur-2xl dark:border-slate-700/80 sm:p-8"
        style={{
          background:
            'linear-gradient(145deg, rgba(255,255,255,0.92) 0%, rgba(248,250,252,0.88) 100%)',
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 hidden rounded-[28px] bg-gradient-to-br from-[#0F172A]/95 via-[#0B1324]/92 to-[#071A2F]/92 dark:block"
        />
        <div className="relative z-10">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200/80 pb-5 dark:border-slate-800">
          <div className="flex items-start gap-3.5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#029CE2]/15 text-[#029CE2] ring-1 ring-[#029CE2]/30">
              <ShieldCheck className="h-6 w-6" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs font-bold tracking-wide text-[#029CE2]">
                بوابة التحقق الرسمية · Qeshawy Credentials Registry
              </p>
              <h2
                id="cert-verify-modal-title"
                className="mt-1 text-xl font-extrabold text-[#0F172A] dark:text-[#F8FAFC] sm:text-2xl"
              >
                التحقق من شهادة إتمام البرنامج
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[#475569] dark:text-slate-300">
                أدخل الرقم التسلسلي للشهادة (Certificate ID) للتحقق الفوري من اعتمادها وبيانات
                الخريج وتقييم Rubric الرسمي من مختبر النمو الحديث.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق نافذة التحقق من الشهادة"
            data-testid="cert-verify-close"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white/80 text-slate-600 transition-colors hover:border-slate-300 hover:bg-slate-100 hover:text-[#0F172A] dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-300 dark:hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Search Form */}
        <form onSubmit={handleSubmit} className="mt-6">
          <label
            htmlFor="certificate-id-input"
            className="block text-xs font-bold text-[#0F172A] dark:text-slate-200"
          >
            الرقم التسلسلي للشهادة (Certificate ID)
          </label>
          <div className="mt-2 flex flex-col gap-2.5 sm:flex-row">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                ref={inputRef}
                id="certificate-id-input"
                type="text"
                dir="ltr"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="QSH-2026-GMM-9412"
                data-testid="cert-verify-input"
                className="font-mono-num w-full rounded-2xl border border-slate-300 bg-white/95 py-3 pr-10 pl-4 text-sm font-semibold uppercase tracking-wider text-[#0F172A] placeholder:text-slate-400 focus:border-[#029CE2] focus:outline-none focus:ring-2 focus:ring-[#029CE2]/30 dark:border-slate-700 dark:bg-slate-900/90 dark:text-[#F8FAFC] dark:placeholder:text-slate-500"
              />
            </div>
            <button
              type="submit"
              data-testid="cert-verify-submit"
              className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-2xl bg-[#029CE2] px-6 py-3 text-sm font-bold text-white shadow-lg shadow-[#029CE2]/25 transition-all hover:bg-[#0284C7] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#029CE2]"
            >
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              <span>تحقق الآن</span>
            </button>
          </div>

          {/* Quick Sample IDs */}
          <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px]">
            <span className="font-semibold text-[#475569] dark:text-slate-400">
              أمثلة للتحقق السريع:
            </span>
            {SAMPLE_VERIFICATION_IDS.map((sampleId) => (
              <button
                key={sampleId}
                type="button"
                dir="ltr"
                data-testid={`cert-sample-${sampleId}`}
                onClick={() => handleSampleClick(sampleId)}
                className="font-mono-num rounded-lg border border-slate-200/90 bg-slate-100/80 px-2.5 py-1 text-[11px] font-semibold text-[#0F172A] transition-colors hover:border-[#029CE2]/60 hover:bg-[#029CE2]/10 hover:text-[#029CE2] dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200 dark:hover:border-[#029CE2] cursor-pointer"
              >
                {sampleId}
              </button>
            ))}
          </div>
        </form>

        {/* Verification Results */}
        {result && result.status === 'verified' && (
          <div
            data-testid="cert-verify-result-verified"
            className="mt-6 rounded-3xl border border-emerald-500/35 bg-gradient-to-br from-emerald-50/90 via-white/90 to-sky-50/80 p-5 shadow-md dark:border-emerald-400/30 dark:from-emerald-950/40 dark:via-slate-900/80 dark:to-sky-950/35 sm:p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-emerald-500/20 pb-4">
              <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/15 px-3.5 py-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>شهادة معتمدة وموثّقة رسمياً</span>
              </div>
              <div className="flex items-center gap-2">
                <span
                  dir="ltr"
                  className="font-mono-num rounded-lg border border-slate-200 bg-white/90 px-2.5 py-1 text-xs font-bold text-[#0F172A] dark:border-slate-700 dark:bg-slate-900 dark:text-[#38BDF8]"
                >
                  {result.certificate.serial}
                </span>
                <button
                  type="button"
                  onClick={() => handleCopySerial(result.certificate.serial)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-slate-600 transition-colors hover:text-[#029CE2] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" />
                      <span>تم النسخ</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>نسخ</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-12 sm:items-center">
              <div className="space-y-3 sm:col-span-8">
                <div>
                  <p className="text-[11px] font-semibold text-[#475569] dark:text-slate-400">
                    اسم الخريج / المتدرب
                  </p>
                  <p className="mt-0.5 text-lg font-extrabold text-[#0F172A] dark:text-white">
                    {result.certificate.studentName}
                  </p>
                  <p
                    dir="ltr"
                    className="font-mono-num text-xs font-medium text-[#475569] dark:text-slate-400"
                  >
                    {result.certificate.studentNameEn}
                  </p>
                </div>

                <div>
                  <p className="text-[11px] font-semibold text-[#475569] dark:text-slate-400">
                    البرنامج التدريبي المعتمد
                  </p>
                  <p className="mt-0.5 text-sm font-bold text-[#029CE2] dark:text-[#38BDF8]">
                    {result.certificate.courseTitleAr}
                  </p>
                  <p dir="ltr" className="text-xs text-[#475569] dark:text-slate-400">
                    {result.certificate.courseTitleEn}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2.5 pt-1 text-xs">
                  <div className="rounded-xl border border-slate-200/80 bg-white/80 p-2.5 dark:border-slate-700/70 dark:bg-slate-900/70">
                    <span className="flex items-center gap-1.5 text-[11px] text-[#475569] dark:text-slate-400">
                      <Award className="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" />
                      <span>تقييم Rubric</span>
                    </span>
                    <p className="mt-1 font-bold text-[#0F172A] dark:text-white">
                      <span dir="ltr" className="font-mono-num text-emerald-600 dark:text-emerald-400">
                        {result.certificate.rubricScore}/100
                      </span>{' '}
                      {distinction ? `· ${distinction.labelAr}` : ''}
                    </p>
                  </div>

                  <div className="rounded-xl border border-slate-200/80 bg-white/80 p-2.5 dark:border-slate-700/70 dark:bg-slate-900/70">
                    <span className="flex items-center gap-1.5 text-[11px] text-[#475569] dark:text-slate-400">
                      <Clock className="h-3.5 w-3.5 text-[#029CE2]" aria-hidden="true" />
                      <span>الساعات المعتمدة</span>
                    </span>
                    <p className="mt-1 font-bold text-[#0F172A] dark:text-white">
                      <span dir="ltr" className="font-mono-num">
                        {result.certificate.creditHours}
                      </span>{' '}
                      ساعة تطبيقية
                    </p>
                  </div>

                  <div className="rounded-xl border border-slate-200/80 bg-white/80 p-2.5 dark:border-slate-700/70 dark:bg-slate-900/70">
                    <span className="flex items-center gap-1.5 text-[11px] text-[#475569] dark:text-slate-400">
                      <Calendar className="h-3.5 w-3.5 text-[#029CE2]" aria-hidden="true" />
                      <span>تاريخ الإتمام</span>
                    </span>
                    <p
                      dir="ltr"
                      className="font-mono-num mt-1 font-bold text-[#0F172A] dark:text-white"
                    >
                      {result.certificate.completionDate}
                    </p>
                  </div>

                  <div className="rounded-xl border border-slate-200/80 bg-white/80 p-2.5 dark:border-slate-700/70 dark:bg-slate-900/70">
                    <span className="flex items-center gap-1.5 text-[11px] text-[#475569] dark:text-slate-400">
                      <MapPin className="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" />
                      <span>المدينة</span>
                    </span>
                    <p className="mt-1 font-bold text-[#0F172A] dark:text-white">
                      {result.certificate.city}
                    </p>
                  </div>
                </div>
              </div>

              {/* Deterministic QR Verification Matrix */}
              <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200/90 bg-white p-4 text-center shadow-sm dark:border-slate-700 dark:bg-slate-900 sm:col-span-4">
                <svg
                  viewBox={`0 0 ${result.qrMatrix.length} ${result.qrMatrix.length}`}
                  className="h-28 w-28 text-[#0F172A] dark:text-[#F8FAFC]"
                  role="img"
                  aria-label={`رمز التحقق الرقمي للشهادة ${result.certificate.serial}`}
                >
                  {result.qrMatrix.map((row, rIdx) =>
                    row.map((cell, cIdx) =>
                      cell ? (
                        <rect
                          key={`${rIdx}-${cIdx}`}
                          x={cIdx}
                          y={rIdx}
                          width={0.92}
                          height={0.92}
                          rx={0.16}
                          fill="currentColor"
                        />
                      ) : null
                    )
                  )}
                </svg>
                <p className="mt-2.5 text-[11px] font-bold text-[#0F172A] dark:text-slate-200">
                  توقيع إلكتروني موثّق
                </p>
                <p className="mt-0.5 text-[10px] text-[#475569] dark:text-slate-400">
                  {result.certificate.instructorName}
                </p>
              </div>
            </div>
          </div>
        )}

        {result &&
          (result.status === 'empty' ||
            result.status === 'invalid_format' ||
            result.status === 'not_found') && (
          <div
            data-testid={
              result.status === 'not_found'
                ? 'cert-verify-result-not-found'
                : 'cert-verify-result-invalid'
            }
            role="alert"
            className="mt-6 rounded-2xl border border-amber-500/35 bg-amber-50/90 p-5 dark:border-amber-400/30 dark:bg-amber-950/35"
          >
            <div className="flex items-start gap-3">
              <AlertCircle
                className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400"
                aria-hidden="true"
              />
              <div className="space-y-2">
                <p className="text-sm font-bold text-amber-900 dark:text-amber-200">
                  {result.status === 'not_found'
                    ? 'لم يتم العثور على شهادة بهذا الرقم'
                    : 'صيغة رقم الشهادة غير مكتملة'}
                </p>
                <p className="text-xs leading-relaxed text-amber-800 dark:text-amber-300/90">
                  {result.messageAr}
                </p>
                <a
                  href={buildWhatsAppUrl(
                    `مرحباً فريق م. أحمد القيشاوي، أرغب في التحقق اليدوي من الشهادة رقم: ${result.normalizedId || query}`,
                    getStoredUtmParams()
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 pt-1 text-xs font-bold text-[#029CE2] hover:underline"
                >
                  <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>التواصل مع مكتب التسجيل عبر واتساب للتحقق اليدوي</span>
                </a>
              </div>
            </div>
          </div>
        )}

        {/* Default helpful note before searching */}
        {!result && (
          <div className="mt-6 flex items-start gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/80 p-4 text-xs text-[#475569] dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-300">
            <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#029CE2]" aria-hidden="true" />
            <p className="leading-relaxed">
              تُصدر جميع شهادات دبلومة المسوق الذكي وبرامج م. أحمد القيشاوي برقم تسلسلي فريد يبدأ
              بـ <span dir="ltr" className="font-mono-num font-bold text-[#0F172A] dark:text-white">QSH-YYYY-CODE-XXXX</span>{' '}
              ومرتبط بسجل التقييم العملي (Rubric Score) وساعات التطبيق الفعلي.
            </p>
          </div>
        )}
        </div>
      </div>
    </div>
  );
}
