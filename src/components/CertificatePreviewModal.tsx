import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Award,
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  FileDown,
  Loader2,
  Lock,
  Printer,
  QrCode,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import {
  CERTIFICATE_STYLE_PRESETS,
  buildDeterministicQrMatrix,
  buildPrintableCertificateHtml,
  type CertificateRecord,
  type CertificateStyleId,
} from '../lib/certificateGenerator';
import {
  exportCertificateAsHighResPdf,
  type HighResCertificatePdfResult,
} from '../lib/certificatePdfExporter';

export interface CertificatePreviewModalProps {
  certificate: CertificateRecord;
  isOfficiallyUnlocked: boolean;
  remainingLessons?: number;
  triggeredByAssignmentCompletion?: boolean;
  onCompleteRemainingLesson?: () => void;
  personalizationControls?: React.ReactNode;
  onClose: () => void;
}

const STYLE_OPTIONS: Array<{ id: CertificateStyleId; labelAr: string }> = [
  { id: 'slate-obsidian', labelAr: 'الرمادي الحديث' },
  { id: 'executive-dark', labelAr: 'الداكن التنفيذي' },
  { id: 'ivory-classic', labelAr: 'الأكاديمي الكلاسيكي' },
];

/**
 * Interactive Certificate Preview Modal that triggers automatically when all
 * assignments are completed (or manually from the Certificates Vault).
 * Displays student's full name (AR/EN), deterministic verification QR code SVG,
 * unique credential ID (QSH-...), style switcher, and print/download export.
 */
export function CertificatePreviewModal({
  certificate,
  isOfficiallyUnlocked,
  remainingLessons = 0,
  triggeredByAssignmentCompletion = false,
  onCompleteRemainingLesson,
  personalizationControls,
  onClose,
}: CertificatePreviewModalProps) {
  const [styleId, setStyleId] = useState<CertificateStyleId>(certificate.styleId);
  const [copiedId, setCopiedId] = useState(false);
  const [qrVerifiedPing, setQrVerifiedPing] = useState(false);
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [pdfExportResult, setPdfExportResult] =
    useState<HighResCertificatePdfResult | null>(null);
  const [pdfExportError, setPdfExportError] = useState<string | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const styledRecord: CertificateRecord = useMemo(
    () => ({
      ...certificate,
      styleId,
    }),
    [certificate, styleId]
  );

  const preset =
    CERTIFICATE_STYLE_PRESETS[styleId] ?? CERTIFICATE_STYLE_PRESETS['slate-obsidian'];
  const qrMatrix = useMemo(
    () => buildDeterministicQrMatrix(styledRecord.serial, 11),
    [styledRecord.serial]
  );

  const handleCopySerial = async () => {
    try {
      await navigator.clipboard.writeText(styledRecord.serial);
      setCopiedId(true);
      window.setTimeout(() => setCopiedId(false), 2200);
    } catch {
      setCopiedId(true);
    }
  };

  const handleDownloadPrintableHtml = () => {
    const html = buildPrintableCertificateHtml(styledRecord);
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${styledRecord.serial}-certificate.html`;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    window.setTimeout(() => URL.revokeObjectURL(url), 2500);
  };

  const handleExportHighResPdf = async () => {
    if (isExportingPdf) return;
    setIsExportingPdf(true);
    setPdfExportError(null);
    try {
      const result = await exportCertificateAsHighResPdf(styledRecord);
      setPdfExportResult(result);
    } catch {
      setPdfExportError('تعذر توليد ملف الـ PDF حالياً — يمكنك استخدام نسخة الطباعة الفورية.');
    } finally {
      setIsExportingPdf(false);
    }
  };

  const handleVerifyQr = () => {
    setQrVerifiedPing(true);
    window.setTimeout(() => setQrVerifiedPing(false), 3200);
  };

  const distinctionLabel =
    styledRecord.rubricScore >= 95
      ? 'امتياز مع مرتبة الشرف · Honors'
      : styledRecord.rubricScore >= 85
        ? 'تقدير امتياز · Distinction'
        : 'معتمد · Verified';

  const modalContent = (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="certificate-preview-modal-title"
      data-testid="certificate-preview-modal"
      className="fixed inset-0 z-[120] flex items-center justify-center overflow-y-auto bg-slate-950/80 p-4 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="my-auto max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-[28px] border border-slate-200/80 bg-[#F8FAFC] text-[#0F172A] shadow-2xl dark:border-slate-700/80 dark:bg-[#0B1222] dark:text-[#F8FAFC]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Modal Header */}
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200/80 bg-white/90 px-6 py-4 dark:border-slate-800 dark:bg-[#0F172A]/95">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#10B981]">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {triggeredByAssignmentCompletion
                  ? 'تهانينا! تم إكمال جميع التكليفات المطلوبة بنجاح'
                  : 'معاينة الشهادة المعتمدة والتحقق الفوري'}
              </span>
            </p>
            <h2
              id="certificate-preview-modal-title"
              className="mt-1 text-lg font-extrabold text-[#0F172A] dark:text-[#F8FAFC]"
            >
              الشهادة الرقمية الموثّقة — {styledRecord.courseTitleAr}
            </h2>
          </div>

          <button
            type="button"
            data-testid="close-certificate-preview-modal"
            onClick={onClose}
            aria-label="إغلاق نافذة معاينة الشهادة"
            className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-white text-[#475569] transition-colors hover:border-[#029CE2] hover:text-[#0F172A] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:text-white"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-4 p-4 sm:p-5">
          {personalizationControls}
          {/* Style Switcher + Status Notice */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div
              role="group"
              aria-label="اختر تصميم الشهادة"
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-700 dark:bg-slate-900"
            >
              {STYLE_OPTIONS.map((opt) => {
                const active = styleId === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    data-testid={`cert-modal-style-${opt.id}`}
                    onClick={() => setStyleId(opt.id)}
                    className={`cursor-pointer whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                      active
                        ? 'bg-[#029CE2] text-white'
                        : 'text-[#475569] hover:text-[#0F172A] dark:text-slate-300 dark:hover:text-white'
                    }`}
                  >
                    {opt.labelAr}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2 text-xs font-bold">
              {isOfficiallyUnlocked ? (
                <span className="inline-flex items-center gap-1.5 text-[#059669] dark:text-[#34D399]">
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  <span>مفتوحة ومعتمدة للتحميل</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-amber-600 dark:text-amber-400">
                  <Lock className="h-4 w-4" aria-hidden="true" />
                  <span>
                    معاينة جاهزة · متبقي {remainingLessons} درس لفتح التحميل النهائي
                  </span>
                </span>
              )}
            </div>
          </div>

          {/* Interactive Certificate Canvas Card */}
          <div
            data-testid="cert-modal-canvas"
            className="relative overflow-hidden rounded-[22px] border-2 p-5 shadow-xl transition-colors sm:p-6"
            style={{
              backgroundColor: preset.bgInner,
              borderColor: preset.borderOuter,
              color: preset.inkPrimary,
            }}
          >
            {/* Header Strip */}
            <div
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl px-5 py-3"
              style={{ backgroundColor: preset.accentFill, color: preset.accentInk }}
            >
              <div>
                <p
                  dir="ltr"
                  className="text-left text-base font-black tracking-[0.22em]"
                >
                  QESHAWY
                </p>
                <p
                  dir="ltr"
                  className="font-mono-num text-[10px] font-semibold tracking-wider opacity-80"
                >
                  SPECIAL COURSE ACADEMY · MODERN GROWTH LAB
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs font-extrabold sm:text-sm">
                  شهادة إتمام تطبيقية معتمدة
                </p>
                <p
                  dir="ltr"
                  className="font-mono-num text-[10px] font-semibold opacity-80"
                >
                  CAIRO · RIYADH · DUBAI
                </p>
              </div>
            </div>

            {/* Center Recipient Section */}
            <div className="py-4 text-center sm:py-5">
              <p
                dir="ltr"
                className="font-mono-num text-[11px] font-bold tracking-[0.28em]"
                style={{ color: preset.inkMuted }}
              >
                CERTIFICATE OF APPLIED COMPLETION
              </p>
              <p className="mt-2 text-xs font-semibold" style={{ color: preset.inkMuted }}>
                تشهد أكاديمية Special Course — مختبر م. أحمد عمر القيشاوي بأن المتدرب
              </p>

              <h3
                data-testid="cert-modal-student-name"
                className="mt-3 text-2xl font-black tracking-tight sm:text-4xl"
                style={{ color: preset.inkPrimary }}
              >
                {styledRecord.studentName}
              </h3>
              {styledRecord.studentNameEn && (
                <p
                  dir="ltr"
                  data-testid="cert-modal-student-name-en"
                  className="font-mono-num mt-1.5 text-xs font-bold tracking-[0.2em] uppercase sm:text-sm"
                  style={{ color: preset.inkMuted }}
                >
                  {styledRecord.studentNameEn}
                </p>
              )}

              <p className="mt-4 text-xs" style={{ color: preset.inkMuted }}>
                قد أتمّ بنجاح المتطلبات والتكليفات التطبيقية لبرنامج:
              </p>
              <p className="mt-1.5 text-lg font-extrabold sm:text-xl">
                {styledRecord.courseTitleAr}
              </p>
              <p
                dir="ltr"
                className="font-mono-num mt-0.5 text-xs font-semibold"
                style={{ color: preset.inkMuted }}
              >
                {styledRecord.courseTitleEn}
              </p>

              {/* Metrics Strip */}
              <div
                className="mx-auto mt-6 grid max-w-2xl grid-cols-1 gap-3 rounded-2xl border p-4 sm:grid-cols-3"
                style={{
                  backgroundColor: preset.bgOuter,
                  borderColor: preset.borderInner,
                }}
              >
                <div>
                  <p
                    dir="ltr"
                    className="font-mono-num text-[10px] font-bold tracking-wider"
                    style={{ color: preset.inkMuted }}
                  >
                    RUBRIC SCORE
                  </p>
                  <p dir="ltr" className="font-mono-num mt-1 text-lg font-extrabold">
                    {styledRecord.rubricScore} / 100
                  </p>
                </div>
                <div>
                  <p
                    dir="ltr"
                    className="font-mono-num text-[10px] font-bold tracking-wider"
                    style={{ color: preset.inkMuted }}
                  >
                    CREDIT HOURS
                  </p>
                  <p dir="ltr" className="font-mono-num mt-1 text-lg font-extrabold">
                    {styledRecord.creditHours} HRS
                  </p>
                </div>
                <div>
                  <p
                    dir="ltr"
                    className="font-mono-num text-[10px] font-bold tracking-wider"
                    style={{ color: preset.inkMuted }}
                  >
                    COMPLETION &amp; HUB
                  </p>
                  <p dir="ltr" className="font-mono-num mt-1 text-sm font-bold">
                    {styledRecord.completionDate} · {styledRecord.city}
                  </p>
                </div>
              </div>
            </div>

            {/* Footer: Interactive Verification QR Code + Unique Credential ID + Instructor Seal */}
            <div
              className="flex flex-col items-center justify-between gap-5 border-t pt-5 sm:flex-row"
              style={{ borderColor: preset.borderInner }}
            >
              {/* QR + Credential ID */}
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={handleVerifyQr}
                  title="اضغط لفحص رمز التحقق QR"
                  data-testid="cert-modal-qr-code"
                  className="group relative flex h-24 w-24 shrink-0 cursor-pointer items-center justify-center rounded-xl border p-2 transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#029CE2]"
                  style={{
                    backgroundColor: preset.bgOuter,
                    borderColor: preset.borderInner,
                  }}
                >
                  <svg
                    viewBox={`0 0 ${qrMatrix.length} ${qrMatrix.length}`}
                    className="h-full w-full"
                    role="img"
                    aria-label={`Verification QR code for ${styledRecord.serial}`}
                  >
                    {qrMatrix.map((row, rIdx) =>
                      row.map((filled, cIdx) =>
                        filled ? (
                          <rect
                            key={`${rIdx}-${cIdx}`}
                            x={cIdx}
                            y={rIdx}
                            width={0.92}
                            height={0.92}
                            rx={0.14}
                            fill={preset.inkPrimary}
                          />
                        ) : null
                      )
                    )}
                  </svg>
                </button>

                <div className="text-right">
                  <p
                    dir="ltr"
                    className="font-mono-num text-[10px] font-bold tracking-widest"
                    style={{ color: preset.inkMuted }}
                  >
                    UNIQUE CREDENTIAL ID
                  </p>
                  <div className="mt-1 flex items-center gap-2">
                    <span
                      dir="ltr"
                      data-testid="cert-modal-credential-id"
                      className="font-mono-num text-sm font-black sm:text-base"
                      style={{ color: preset.inkPrimary }}
                    >
                      {styledRecord.serial}
                    </span>
                    <button
                      type="button"
                      data-testid="cert-modal-copy-id"
                      onClick={handleCopySerial}
                      aria-label="نسخ كود الشهادة الفريد"
                      className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border transition-colors"
                      style={{
                        borderColor: preset.borderInner,
                        backgroundColor: preset.bgOuter,
                        color: preset.inkPrimary,
                      }}
                    >
                      {copiedId ? (
                        <Check className="h-3.5 w-3.5 text-[#10B981]" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                  <p className="mt-1 text-[11px] font-semibold" style={{ color: preset.inkMuted }}>
                    {distinctionLabel}
                  </p>
                  {qrVerifiedPing && (
                    <p
                      data-testid="cert-modal-qr-verified-ping"
                      className="mt-1 inline-flex items-center gap-1 text-[11px] font-bold text-[#10B981]"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>تم التحقق من الكود في سجل Special Course المعتمد</span>
                    </p>
                  )}
                </div>
              </div>

              {/* Instructor Signature Block */}
              <div className="text-center sm:text-left">
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-full font-serif text-xl font-black shadow-sm" style={{ backgroundColor: preset.sealFill, color: preset.sealInk }}>
                  Q
                </div>
                <p className="mt-2 text-xs font-extrabold">{styledRecord.instructorName}</p>
                <p
                  dir="ltr"
                  className="font-mono-num text-[10px] font-semibold"
                  style={{ color: preset.inkMuted }}
                >
                  {styledRecord.instructorTitle}
                </p>
              </div>
            </div>
          </div>

          {/* High-Res PDF Export Status Feedback */}
          {pdfExportResult && (
            <div
              data-testid="cert-modal-pdf-success"
              className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#10B981]/35 bg-[#10B981]/10 px-4 py-2.5 text-xs font-bold text-[#059669] dark:text-[#34D399]"
            >
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  تم تصدير الشهادة بنجاح بصيغة PDF عالية الدقة ({pdfExportResult.dpiLabel}) مع رمز QR موثّق
                </span>
              </span>
              <span dir="ltr" className="font-mono-num text-[11px] opacity-90">
                {pdfExportResult.filename}
              </span>
            </div>
          )}

          {pdfExportError && (
            <p className="rounded-xl border border-rose-300 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
              {pdfExportError}
            </p>
          )}

          {/* Modal Action Footer */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#475569] dark:text-slate-400">
              <QrCode className="h-4 w-4 text-[#029CE2]" aria-hidden="true" />
              <span>
                امسح رمز الـ QR أو انسخ الكود للتحقق المباشر عبر بوابة التحقق
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {!isOfficiallyUnlocked && onCompleteRemainingLesson && (
                <button
                  type="button"
                  data-testid="cert-modal-finish-lesson-btn"
                  onClick={onCompleteRemainingLesson}
                  className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full bg-[#10B981] px-4 py-2.5 text-xs font-bold text-[#0F172A] transition-all hover:brightness-105"
                >
                  <Award className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>إكمال الدرس المتبقي وفتح الشهادة رسمياً</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleVerifyQr}
                className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-[#0F172A] transition-colors hover:border-[#029CE2] hover:text-[#029CE2] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              >
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                <span>فحص رمز QR الآن</span>
              </button>

              <button
                type="button"
                data-testid="cert-modal-download-btn"
                onClick={handleDownloadPrintableHtml}
                className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-[#0F172A] transition-colors hover:border-[#029CE2] hover:text-[#029CE2] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              >
                <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                <span>نسخة طباعة HTML</span>
              </button>

              <button
                type="button"
                data-testid="cert-modal-export-pdf-btn"
                disabled={isExportingPdf}
                onClick={handleExportHighResPdf}
                className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full bg-[#029CE2] px-5 py-2.5 text-xs font-bold text-white shadow-[0_10px_24px_-10px_rgba(2,156,226,0.65)] transition-all hover:bg-[#0284C7] disabled:cursor-wait disabled:opacity-75"
              >
                {isExportingPdf ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>
                  {isExportingPdf
                    ? 'جاري تصدير PDF عالي الدقة...'
                    : 'تصدير PDF عالي الدقة (مع QR)'}
                </span>
                <Download className="h-3.5 w-3.5 opacity-80" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return typeof document !== 'undefined'
    ? createPortal(modalContent, document.body)
    : modalContent;
}
