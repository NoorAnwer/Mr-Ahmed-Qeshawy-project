import React, { useMemo, useState } from 'react';
import {
  Award,
  Check,
  Copy,
  Download,
  FileText,
  Image as ImageIcon,
  Printer,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import {
  CERTIFICATE_COURSE_CATALOG,
  CERTIFICATE_STYLE_PRESETS,
  buildCertificateRecord,
  buildCertificateSvgMarkup,
  buildDeterministicQrMatrix,
  buildPrintableCertificateHtml,
  deleteIssuedCertificate,
  getCertificateDistinction,
  loadIssuedCertificates,
  saveIssuedCertificate,
  validateCertificateInput,
  type CertificateCity,
  type CertificateCourseOption,
  type CertificateInput,
  type CertificateRecord,
  type CertificateStyleId,
} from '../lib/certificateGenerator';
import { triggerBrowserDownload } from '../lib/growthLabTools';
import { useSiteContent } from '../context/SiteContentContext';
import { trackEvent } from '../lib/tracking';

export interface CertificateGeneratorWidgetProps {
  mode: 'student' | 'admin';
  initialStudentName?: string;
  initialStudentNameEn?: string;
  initialCity?: CertificateCity;
  initialCourseId?: string;
  initialRubricScore?: number;
  onIssued?: (record: CertificateRecord) => void;
}

const CITY_OPTIONS: CertificateCity[] = ['القاهرة', 'الرياض', 'دبي', 'عن بُعد'];

function CertificateLiveSvg({
  record,
  patternId,
}: {
  record: CertificateRecord;
  patternId: string;
}) {
  const preset =
    CERTIFICATE_STYLE_PRESETS[record.styleId] ?? CERTIFICATE_STYLE_PRESETS['slate-obsidian'];
  const qr = useMemo(() => buildDeterministicQrMatrix(record.serial, 11), [record.serial]);
  const cellSize = 6.5;
  const qrOriginX = 94;
  const qrOriginY = 674;
  const shortDistinction =
    record.rubricScore >= 95
      ? 'HONORS'
      : record.rubricScore >= 85
      ? 'DISTINCTION'
      : 'VERIFIED';

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 1200 850"
      direction="ltr"
      role="img"
      aria-label={`شهادة إتمام ${record.courseTitleAr} — ${record.studentName}`}
      className="block h-auto w-full"
      style={{ direction: 'ltr' }}
    >
      <rect x="0" y="0" width="1200" height="850" fill={preset.bgOuter} />
      <rect
        x="28"
        y="28"
        width="1144"
        height="794"
        rx="18"
        fill={preset.bgInner}
        stroke={preset.borderOuter}
        strokeWidth="3"
      />
      <rect
        x="44"
        y="44"
        width="1112"
        height="762"
        rx="12"
        fill="none"
        stroke={preset.borderInner}
        strokeWidth="1.2"
      />

      <path
        d="M 64 96 L 64 64 L 96 64 M 1104 64 L 1136 64 L 1136 96 M 64 754 L 64 786 L 96 786 M 1104 786 L 1136 786 L 1136 754"
        fill="none"
        stroke={preset.borderOuter}
        strokeWidth="2.6"
        strokeLinecap="square"
      />

      <rect x="76" y="76" width="1048" height="76" rx="10" fill={preset.accentFill} />
      <text
        x="108"
        y="112"
        textAnchor="start"
        direction="ltr"
        fontFamily="'Plus Jakarta Sans', 'IBM Plex Sans Arabic', sans-serif"
        fontSize="22"
        fontWeight="800"
        letterSpacing="4"
        fill={preset.accentInk}
      >
        QESHAWY
      </text>
      <text
        x="108"
        y="135"
        textAnchor="start"
        direction="ltr"
        fontFamily="'IBM Plex Mono', monospace"
        fontSize="11.5"
        fontWeight="600"
        letterSpacing="2.2"
        fill={preset.accentInk}
        opacity="0.78"
      >
        SPECIAL COURSE ACADEMY · MODERN GROWTH LAB
      </text>
      <text
        x="1092"
        y="110"
        textAnchor="end"
        fontFamily="'IBM Plex Sans Arabic', system-ui, sans-serif"
        fontSize="17"
        fontWeight="700"
        fill={preset.accentInk}
      >
        مختبر النمو الحديث · شهادة إتمام تطبيقية معتمدة
      </text>
      <text
        x="1092"
        y="135"
        textAnchor="end"
        direction="ltr"
        fontFamily="'IBM Plex Mono', monospace"
        fontSize="11.5"
        fontWeight="600"
        letterSpacing="1.4"
        fill={preset.accentInk}
        opacity="0.78"
      >
        CAIRO · RIYADH · DUBAI
      </text>

      <text
        x="600"
        y="210"
        textAnchor="middle"
        direction="ltr"
        fontFamily="'IBM Plex Mono', monospace"
        fontSize="13.5"
        fontWeight="700"
        letterSpacing="4.5"
        fill={preset.inkMuted}
      >
        CERTIFICATE OF APPLIED COMPLETION
      </text>
      <text
        x="600"
        y="254"
        textAnchor="middle"
        fontFamily="'IBM Plex Sans Arabic', system-ui, sans-serif"
        fontSize="34"
        fontWeight="800"
        fill={preset.inkPrimary}
      >
        شهادة إتمام برنامج تدريبي مقيّم
      </text>
      <line
        x1="480"
        y1="276"
        x2="720"
        y2="276"
        stroke={preset.borderOuter}
        strokeWidth="2"
        opacity="0.4"
      />

      <text
        x="600"
        y="318"
        textAnchor="middle"
        fontFamily="'IBM Plex Sans Arabic', system-ui, sans-serif"
        fontSize="16"
        fontWeight="600"
        fill={preset.inkMuted}
      >
        تشهد أكاديمية Special Course — مختبر م. أحمد عمر القيشاوي بأن المتدرب
      </text>

      <text
        x="600"
        y="388"
        textAnchor="middle"
        fontFamily="'IBM Plex Sans Arabic', 'Playfair Display', serif"
        fontSize="48"
        fontWeight="800"
        fill={preset.inkPrimary}
      >
        {record.studentName}
      </text>
      {record.studentNameEn ? (
        <text
          x="600"
          y="424"
          textAnchor="middle"
          direction="ltr"
          fontFamily="'IBM Plex Mono', monospace"
          fontSize="18"
          fontWeight="600"
          letterSpacing="3"
          fill={preset.inkMuted}
        >
          {record.studentNameEn.toUpperCase()}
        </text>
      ) : null}

      <text
        x="600"
        y="468"
        textAnchor="middle"
        fontFamily="'IBM Plex Sans Arabic', system-ui, sans-serif"
        fontSize="16"
        fontWeight="500"
        fill={preset.inkMuted}
      >
        قد أتمّ بنجاح كافة الوحدات العملية ومشروع التخرج (Capstone Portfolio) لبرنامج:
      </text>
      <text
        x="600"
        y="512"
        textAnchor="middle"
        fontFamily="'IBM Plex Sans Arabic', system-ui, sans-serif"
        fontSize="26"
        fontWeight="800"
        fill={preset.inkPrimary}
      >
        {record.courseTitleAr}
      </text>
      <text
        x="600"
        y="542"
        textAnchor="middle"
        direction="ltr"
        fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
        fontSize="15.5"
        fontWeight="600"
        letterSpacing="0.6"
        fill={preset.inkMuted}
      >
        {record.courseTitleEn}
      </text>

      <rect
        x="130"
        y="572"
        width="940"
        height="72"
        rx="12"
        fill={preset.bgOuter}
        stroke={preset.borderInner}
        strokeWidth="1.2"
      />
      <line x1="443" y1="586" x2="443" y2="630" stroke={preset.borderInner} strokeWidth="1" />
      <line x1="756" y1="586" x2="756" y2="630" stroke={preset.borderInner} strokeWidth="1" />

      <text
        x="286"
        y="598"
        textAnchor="middle"
        direction="ltr"
        fontFamily="'IBM Plex Mono', monospace"
        fontSize="11"
        fontWeight="600"
        letterSpacing="1.5"
        fill={preset.inkMuted}
      >
        CAPSTONE RUBRIC SCORE
      </text>
      <text
        x="286"
        y="627"
        textAnchor="middle"
        direction="ltr"
        fontFamily="'IBM Plex Mono', monospace"
        fontSize="21"
        fontWeight="800"
        fill={preset.inkPrimary}
      >
        {record.rubricScore} / 100
      </text>

      <text
        x="600"
        y="598"
        textAnchor="middle"
        direction="ltr"
        fontFamily="'IBM Plex Mono', monospace"
        fontSize="11"
        fontWeight="600"
        letterSpacing="1.5"
        fill={preset.inkMuted}
      >
        APPLIED CREDIT HOURS
      </text>
      <text
        x="600"
        y="627"
        textAnchor="middle"
        direction="ltr"
        fontFamily="'IBM Plex Mono', monospace"
        fontSize="20"
        fontWeight="800"
        fill={preset.inkPrimary}
      >
        {record.creditHours} HRS · {shortDistinction}
      </text>

      <text
        x="913"
        y="598"
        textAnchor="middle"
        direction="ltr"
        fontFamily="'IBM Plex Mono', monospace"
        fontSize="11"
        fontWeight="600"
        letterSpacing="1.5"
        fill={preset.inkMuted}
      >
        DATE &amp; COHORT HUB
      </text>
      <text
        x="913"
        y="627"
        textAnchor="middle"
        direction="ltr"
        fontFamily="'IBM Plex Mono', monospace"
        fontSize="19"
        fontWeight="700"
        fill={preset.inkPrimary}
      >
        {record.completionDate} · {record.city}
      </text>

      <rect
        x="86"
        y="666"
        width="88"
        height="88"
        rx="8"
        fill={preset.bgOuter}
        stroke={preset.borderInner}
        strokeWidth="1.2"
      />
      {qr.map((row, r) =>
        row.map((filled, c) =>
          filled ? (
            <rect
              key={`${r}-${c}`}
              x={Number((qrOriginX + c * cellSize).toFixed(1))}
              y={Number((qrOriginY + r * cellSize).toFixed(1))}
              width={Number((cellSize - 0.6).toFixed(1))}
              height={Number((cellSize - 0.6).toFixed(1))}
              rx="1"
              fill={preset.inkPrimary}
            />
          ) : null
        )
      )}

      <text
        x="190"
        y="694"
        textAnchor="start"
        direction="ltr"
        fontFamily="'IBM Plex Mono', monospace"
        fontSize="10.5"
        fontWeight="700"
        letterSpacing="1.8"
        fill={preset.inkMuted}
      >
        VERIFICATION ID
      </text>
      <text
        x="190"
        y="718"
        textAnchor="start"
        direction="ltr"
        fontFamily="'IBM Plex Mono', monospace"
        fontSize="17"
        fontWeight="800"
        fill={preset.inkPrimary}
      >
        {record.serial}
      </text>
      <text
        x="190"
        y="741"
        textAnchor="start"
        direction="ltr"
        fontFamily="'IBM Plex Mono', monospace"
        fontSize="11"
        fontWeight="500"
        fill={preset.inkMuted}
      >
        {record.verificationUrl}
      </text>

      <circle cx="600" cy="716" r="44" fill={preset.sealFill} />
      <circle
        cx="600"
        cy="716"
        r="37"
        fill="none"
        stroke={preset.sealInk}
        strokeWidth="1.4"
        strokeDasharray="3 3"
        opacity="0.7"
      />
      <text
        x="600"
        y="718"
        textAnchor="middle"
        direction="ltr"
        fontFamily="'Playfair Display', Georgia, serif"
        fontSize="30"
        fontWeight="900"
        fill={preset.sealInk}
      >
        Q
      </text>
      <text
        x="600"
        y="739"
        textAnchor="middle"
        direction="ltr"
        fontFamily="'IBM Plex Mono', monospace"
        fontSize="8.5"
        fontWeight="700"
        letterSpacing="1.6"
        fill={preset.sealInk}
      >
        VERIFIED
      </text>

      <path
        d="M 855 708 C 885 676, 916 728, 946 694 C 966 672, 994 714, 1022 692 C 1044 676, 1072 706, 1094 696"
        fill="none"
        stroke={preset.inkPrimary}
        strokeWidth="2.6"
        strokeLinecap="round"
        opacity="0.88"
      />
      <line x1="824" y1="726" x2="1114" y2="726" stroke={preset.borderInner} strokeWidth="1.3" />
      <text
        x="969"
        y="747"
        textAnchor="middle"
        fontFamily="'IBM Plex Sans Arabic', system-ui, sans-serif"
        fontSize="15.5"
        fontWeight="700"
        fill={preset.inkPrimary}
      >
        {record.instructorName}
      </text>
      <text
        x="969"
        y="768"
        textAnchor="middle"
        direction="ltr"
        fontFamily="'IBM Plex Mono', monospace"
        fontSize="10.5"
        fontWeight="600"
        fill={preset.inkMuted}
      >
        {record.instructorTitle}
      </text>
    </svg>
  );
}

async function rasterizeSvgToPngDataUrl(
  svgMarkup: string,
  width = 2400,
  height = 1700
): Promise<string> {
  return new Promise((resolve, reject) => {
    const svgBlob = new Blob([svgMarkup], {
      type: 'image/svg+xml;charset=utf-8',
    });
    const url = URL.createObjectURL(svgBlob);
    const img = new Image();
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          URL.revokeObjectURL(url);
          reject(new Error('Canvas context unavailable'));
          return;
        }
        ctx.fillStyle = '#F8FAFC';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        const pngDataUrl = canvas.toDataURL('image/png', 1);
        URL.revokeObjectURL(url);
        resolve(pngDataUrl);
      } catch (err) {
        URL.revokeObjectURL(url);
        reject(err);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Failed to render certificate SVG'));
    };
    img.src = url;
  });
}

export function CertificateGeneratorWidget({
  mode,
  initialStudentName = 'أحمد سامي المنصوري',
  initialStudentNameEn = 'Ahmed Samy El-Mansoury',
  initialCity = 'الرياض',
  initialCourseId = 'growth-masterclass',
  initialRubricScore = 96,
  onIssued,
}: CertificateGeneratorWidgetProps) {
  const { content } = useSiteContent();

  // Combine core academy diplomas with any active paid courses added in CMS
  const courseOptions = useMemo<CertificateCourseOption[]>(() => {
    const base = [...CERTIFICATE_COURSE_CATALOG];
    const existingTitles = new Set(base.map((c) => c.titleAr.trim()));
    content.courses.paidCourses
      .filter((c) => c.active && !existingTitles.has(c.title.trim()))
      .forEach((c, idx) => {
        base.push({
          id: `cms-${c.id}`,
          code: `C${idx + 1}P`,
          titleAr: c.title,
          titleEn: c.subtitle.slice(0, 64) || 'Qeshawy Applied Course',
          creditHours: 28,
          defaultTrack: c.level || 'Applied Track',
        });
      });
    return base;
  }, [content.courses.paidCourses]);

  const initialCourse =
    courseOptions.find((c) => c.id === initialCourseId) ?? courseOptions[0];

  const [selectedCourseId, setSelectedCourseId] = useState<string>(initialCourse.id);
  const [studentName, setStudentName] = useState<string>(initialStudentName);
  const [studentNameEn, setStudentNameEn] = useState<string>(initialStudentNameEn);
  const [courseTitleAr, setCourseTitleAr] = useState<string>(initialCourse.titleAr);
  const [courseTitleEn, setCourseTitleEn] = useState<string>(initialCourse.titleEn);
  const [courseCode, setCourseCode] = useState<string>(initialCourse.code);
  const [creditHours, setCreditHours] = useState<number>(initialCourse.creditHours);
  const [rubricScore, setRubricScore] = useState<number>(initialRubricScore);
  const [completionDate, setCompletionDate] = useState<string>(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [city, setCity] = useState<CertificateCity>(initialCity);
  const [instructorName, setInstructorName] = useState<string>('م. أحمد عمر القيشاوي');
  const [instructorTitle, setInstructorTitle] = useState<string>(
    'PMI PMO Specialist · KHDA & Cambridge TOT'
  );
  const [styleId, setStyleId] = useState<CertificateStyleId>('slate-obsidian');
  const [customSerial, setCustomSerial] = useState<string>('');

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [issuedList, setIssuedList] = useState<CertificateRecord[]>(() =>
    loadIssuedCertificates()
  );
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [copiedSerial, setCopiedSerial] = useState<boolean>(false);
  const [exportingFormat, setExportingFormat] = useState<'pdf' | 'png' | null>(null);

  const currentInput: CertificateInput = {
    studentName,
    studentNameEn,
    courseCode,
    courseTitleAr,
    courseTitleEn,
    creditHours,
    rubricScore,
    completionDate,
    city,
    instructorName,
    instructorTitle,
    styleId,
    customSerial: mode === 'admin' ? customSerial : undefined,
  };

  const liveRecord = useMemo(
    () =>
      buildCertificateRecord({
        ...currentInput,
        studentName: studentName.trim() || 'اسم المتدرب الكامل',
        courseTitleAr: courseTitleAr.trim() || initialCourse.titleAr,
        courseTitleEn: courseTitleEn.trim() || initialCourse.titleEn,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      studentName,
      studentNameEn,
      courseCode,
      courseTitleAr,
      courseTitleEn,
      creditHours,
      rubricScore,
      completionDate,
      city,
      instructorName,
      instructorTitle,
      styleId,
      customSerial,
      mode,
    ]
  );

  const svgMarkup = useMemo(() => buildCertificateSvgMarkup(liveRecord), [liveRecord]);
  const distinction = getCertificateDistinction(rubricScore);

  const handleCourseSelect = (courseId: string) => {
    setSelectedCourseId(courseId);
    const found = courseOptions.find((c) => c.id === courseId);
    if (found) {
      setCourseCode(found.code);
      setCourseTitleAr(found.titleAr);
      setCourseTitleEn(found.titleEn);
      setCreditHours(found.creditHours);
    }
  };

  const handleIssueCertificate = () => {
    const check = validateCertificateInput(currentInput);
    if (!check.valid) {
      setErrors(check.errors);
      setStatusMessage('');
      return;
    }
    setErrors({});
    const record = buildCertificateRecord(currentInput);
    const updated = saveIssuedCertificate(record);
    setIssuedList(updated);
    setStatusMessage(
      mode === 'admin'
        ? `Issued & saved certificate ${record.serial} for ${record.studentName}.`
        : `تم إصدار الشهادة وحفظها في سجلك برقم التحقق ${record.serial}`
    );
    trackEvent('ViewContent', {
      feature: 'certificate_issued',
      mode,
      serial: record.serial,
      course_code: record.courseCode,
    });
    onIssued?.(record);
  };

  const handleDownloadPdf = async () => {
    const check = validateCertificateInput(currentInput);
    if (!check.valid) {
      setErrors(check.errors);
      return;
    }
    setErrors({});
    setExportingFormat('pdf');
    try {
      const record = buildCertificateRecord(currentInput);
      const markup = buildCertificateSvgMarkup(record);
      const pngDataUrl = await rasterizeSvgToPngDataUrl(markup, 2400, 1700);
      const doc = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: 'a4',
      });
      doc.addImage(pngDataUrl, 'PNG', 0, 0, 297, 210, undefined, 'FAST');
      doc.save(`Qeshawy-Certificate-${record.serial}.pdf`);
      setStatusMessage(
        mode === 'admin'
          ? `Downloaded A4 PDF (${record.serial}).`
          : `تم تحميل الشهادة بصيغة PDF عالية الدقة (${record.serial})`
      );
    } catch {
      const html = buildPrintableCertificateHtml(liveRecord);
      triggerBrowserDownload(
        `Qeshawy-Certificate-${liveRecord.serial}.html`,
        html,
        'text/html;charset=utf-8'
      );
      setStatusMessage('تم تحميل النسخة القابلة للطباعة كـ PDF.');
    } finally {
      setExportingFormat(null);
    }
  };

  const handleDownloadPng = async () => {
    const check = validateCertificateInput(currentInput);
    if (!check.valid) {
      setErrors(check.errors);
      return;
    }
    setErrors({});
    setExportingFormat('png');
    try {
      const record = buildCertificateRecord(currentInput);
      const markup = buildCertificateSvgMarkup(record);
      const pngDataUrl = await rasterizeSvgToPngDataUrl(markup, 2400, 1700);
      const anchor = document.createElement('a');
      anchor.href = pngDataUrl;
      anchor.download = `Qeshawy-Certificate-${record.serial}.png`;
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      setStatusMessage(
        mode === 'admin'
          ? `Downloaded high-res PNG (${record.serial}).`
          : `تم تحميل صورة الشهادة عالية الدقة (${record.serial})`
      );
    } catch {
      triggerBrowserDownload(
        `Qeshawy-Certificate-${liveRecord.serial}.svg`,
        svgMarkup,
        'image/svg+xml;charset=utf-8'
      );
    } finally {
      setExportingFormat(null);
    }
  };

  const handleDownloadHtml = () => {
    const html = buildPrintableCertificateHtml(liveRecord);
    triggerBrowserDownload(
      `Qeshawy-Certificate-${liveRecord.serial}.html`,
      html,
      'text/html;charset=utf-8'
    );
    setStatusMessage(
      mode === 'admin'
        ? `Exported printable HTML (${liveRecord.serial}).`
        : `تم تحميل نسخة الطباعة الفورية (${liveRecord.serial})`
    );
  };

  const handleCopySerial = async () => {
    const text = `${liveRecord.serial} — ${liveRecord.verificationUrl}`;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Fallback ignored in restricted clipboard environments
    }
    setCopiedSerial(true);
    setTimeout(() => setCopiedSerial(false), 1800);
  };

  const handleLoadFromRegistry = (item: CertificateRecord) => {
    setStudentName(item.studentName);
    setStudentNameEn(item.studentNameEn || '');
    setCourseCode(item.courseCode);
    setCourseTitleAr(item.courseTitleAr);
    setCourseTitleEn(item.courseTitleEn);
    setCreditHours(item.creditHours);
    setRubricScore(item.rubricScore);
    setCompletionDate(item.completionDate);
    setCity(item.city);
    setInstructorName(item.instructorName);
    setInstructorTitle(item.instructorTitle);
    setStyleId(item.styleId);
    if (mode === 'admin') {
      setCustomSerial(item.serial);
    }
    const matching = courseOptions.find((c) => c.code === item.courseCode);
    if (matching) setSelectedCourseId(matching.id);
    setErrors({});
  };

  const handleDeleteFromRegistry = (serial: string) => {
    const updated = deleteIssuedCertificate(serial);
    setIssuedList(updated);
    setStatusMessage(`Removed certificate ${serial} from registry.`);
  };

  const isAdmin = mode === 'admin';

  return (
    <div
      dir={isAdmin ? 'ltr' : 'rtl'}
      data-testid={`certificate-generator-${mode}`}
      className="space-y-6"
    >
      {/* Header Bar */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-[#475569] dark:text-slate-400">
            <Award className="h-4 w-4 text-[#0F172A] dark:text-[#F8FAFC]" aria-hidden="true" />
            <span>
              {isAdmin
                ? 'Special Course Academy · Certificate Issuer & Verification Registry'
                : 'مولّد شهادات الإتمام المعتمدة · Special Course Academy'}
            </span>
          </div>
          <h3 className="mt-1 text-lg font-bold text-[#0F172A] dark:text-[#F8FAFC]">
            {isAdmin
              ? 'Interactive Course Completion Certificate Generator'
              : 'أصدر شهادة إتمام الكورس الموثّقة فوراً'}
          </h3>
          <p className="mt-1 text-xs text-[#475569] dark:text-slate-400">
            {isAdmin
              ? 'Customize graduate details, rubric score, and visual style, then issue to registry or export as A4 PDF / PNG.'
              : 'تحقق من اسمك باللغتين واختر تصميم الشهادة لتحميلها بصيغة PDF أو PNG مع رقم تحقق رسمي.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-mono-num font-bold text-[#0F172A] dark:text-[#F8FAFC]" dir="ltr">
            {liveRecord.serial}
          </span>
          <button
            type="button"
            onClick={handleCopySerial}
            aria-label="نسخ رقم التحقق ورابط الشهادة"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-[#0F172A] dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            {copiedSerial ? (
              <>
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{isAdmin ? 'Copied' : 'تم النسخ'}</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{isAdmin ? 'Copy ID' : 'نسخ الرقم'}</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Two-Zone Sandbox: Controls + Live Vector Certificate Stage */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Controls Column */}
        <div className="space-y-4 xl:col-span-5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label
                htmlFor={`cert-student-ar-${mode}`}
                className="block text-xs font-semibold text-[#0F172A] dark:text-slate-200"
              >
                {isAdmin ? 'Graduate Full Name (Arabic / Display)' : 'الاسم الكامل على الشهادة (بالعربية)'}
              </label>
              <input
                id={`cert-student-ar-${mode}`}
                type="text"
                dir="rtl"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder="مثال: أحمد سامي المنصوري"
                className="mt-1 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-[#0F172A] dark:text-[#F8FAFC] focus:border-[#0F172A] dark:focus:border-[#F8FAFC] focus:outline-none"
              />
              {errors.studentName && (
                <p role="alert" className="mt-1 text-xs text-red-600 dark:text-red-400">
                  {errors.studentName}
                </p>
              )}
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor={`cert-student-en-${mode}`}
                className="block text-xs font-semibold text-[#0F172A] dark:text-slate-200"
              >
                {isAdmin ? 'English Subtitle Name (Optional)' : 'الاسم بالإنجليزية (اختياري للـ LinkedIn)'}
              </label>
              <input
                id={`cert-student-en-${mode}`}
                type="text"
                dir="ltr"
                value={studentNameEn}
                onChange={(e) => setStudentNameEn(e.target.value)}
                placeholder="Ahmed Samy El-Mansoury"
                className="mt-1 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-[#0F172A] dark:text-[#F8FAFC] focus:border-[#0F172A] dark:focus:border-[#F8FAFC] focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor={`cert-course-${mode}`}
                className="block text-xs font-semibold text-[#0F172A] dark:text-slate-200"
              >
                {isAdmin ? 'Completed Program / Course' : 'البرنامج التدريبي المكتمل'}
              </label>
              <select
                id={`cert-course-${mode}`}
                value={selectedCourseId}
                onChange={(e) => handleCourseSelect(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-[#0F172A] dark:text-[#F8FAFC] focus:border-[#0F172A] dark:focus:border-[#F8FAFC] focus:outline-none"
              >
                {courseOptions.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.titleAr} ({c.creditHours}h)
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor={`cert-city-${mode}`}
                className="block text-xs font-semibold text-[#0F172A] dark:text-slate-200"
              >
                {isAdmin ? 'Cohort Hub' : 'الدفعة / السوق'}
              </label>
              <select
                id={`cert-city-${mode}`}
                value={city}
                onChange={(e) => setCity(e.target.value as CertificateCity)}
                className="mt-1 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-[#0F172A] dark:text-[#F8FAFC] focus:border-[#0F172A] focus:outline-none"
              >
                {CITY_OPTIONS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor={`cert-date-${mode}`}
                className="block text-xs font-semibold text-[#0F172A] dark:text-slate-200"
              >
                {isAdmin ? 'Completion Date' : 'تاريخ الإتمام'}
              </label>
              <input
                id={`cert-date-${mode}`}
                type="date"
                dir="ltr"
                value={completionDate}
                onChange={(e) => setCompletionDate(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-mono-num text-[#0F172A] dark:text-[#F8FAFC] focus:border-[#0F172A] focus:outline-none"
              />
              {errors.completionDate && (
                <p role="alert" className="mt-1 text-xs text-red-600 dark:text-red-400">
                  {errors.completionDate}
                </p>
              )}
            </div>
          </div>

          {/* Rubric Score Slider */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-900/70 p-3.5">
            <div className="flex items-center justify-between gap-2 text-xs">
              <label
                htmlFor={`cert-score-${mode}`}
                className="font-semibold text-[#0F172A] dark:text-slate-200"
              >
                {isAdmin ? 'Capstone Rubric Score' : 'درجة مشروع التخرج (Rubric)'}
              </label>
              <span
                dir="ltr"
                className="font-mono-num tabular-nums text-sm font-extrabold text-[#0F172A] dark:text-[#F8FAFC]"
              >
                {rubricScore} / 100
              </span>
            </div>
            <input
              id={`cert-score-${mode}`}
              type="range"
              min={60}
              max={100}
              step={1}
              value={rubricScore}
              onChange={(e) => setRubricScore(Number(e.target.value))}
              className="mt-2 w-full accent-[#0F172A] dark:accent-[#F8FAFC] cursor-pointer"
            />
            <div className="mt-1.5 flex items-center justify-between gap-2 text-[11px]">
              <span
                className={
                  distinction.passed
                    ? 'font-semibold text-[#0F172A] dark:text-slate-200'
                    : 'font-semibold text-red-600 dark:text-red-400'
                }
              >
                {distinction.passed ? '✓ ' : '✕ '}
                {isAdmin ? distinction.labelEn : distinction.labelAr}
              </span>
              <span className="font-mono-num text-[#64748B] dark:text-slate-400">
                Min 75%
              </span>
            </div>
            {errors.rubricScore && (
              <p role="alert" className="mt-1 text-xs text-red-600 dark:text-red-400">
                {errors.rubricScore}
              </p>
            )}
          </div>

          {/* Style Theme Selector */}
          <div>
            <span className="block text-xs font-semibold text-[#0F172A] dark:text-slate-200">
              {isAdmin ? 'Certificate Visual Template' : 'تصميم الشهادة'}
            </span>
            <div
              role="group"
              aria-label="اختيار تصميم الشهادة"
              className="mt-1.5 grid grid-cols-3 gap-2"
            >
              {(Object.keys(CERTIFICATE_STYLE_PRESETS) as CertificateStyleId[]).map((id) => {
                const preset = CERTIFICATE_STYLE_PRESETS[id];
                const active = styleId === id;
                return (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={active}
                    data-testid={`cert-style-${id}-${mode}`}
                    onClick={() => setStyleId(id)}
                    className={`flex flex-col items-start gap-1.5 rounded-xl border p-2.5 text-left transition-all cursor-pointer ${
                      active
                        ? 'border-[#0F172A] dark:border-[#F8FAFC] bg-[#0F172A] text-[#F8FAFC] dark:bg-[#F8FAFC] dark:text-[#0F172A]'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-[#475569] dark:text-slate-300 hover:border-slate-400'
                    }`}
                  >
                    <div className="flex items-center gap-1">
                      <span
                        className="h-3.5 w-3.5 rounded-full border border-slate-400/50"
                        style={{ background: preset.bgOuter }}
                      />
                      <span
                        className="h-3.5 w-3.5 rounded-full border border-slate-400/50"
                        style={{ background: preset.accentFill }}
                      />
                    </div>
                    <span className="text-[11px] font-bold leading-tight">
                      {isAdmin ? preset.label : preset.arabicLabel}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Admin-Only Issuer Controls */}
          {isAdmin && (
            <div className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-900/60 p-3.5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="cert-admin-hours"
                  className="block text-[11px] font-semibold text-[#0F172A] dark:text-slate-200"
                >
                  Credit Hours
                </label>
                <input
                  id="cert-admin-hours"
                  type="number"
                  min={1}
                  max={500}
                  value={creditHours}
                  onChange={(e) => setCreditHours(Number(e.target.value) || 1)}
                  className="mt-1 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-mono-num text-[#0F172A] dark:text-[#F8FAFC]"
                />
              </div>
              <div>
                <label
                  htmlFor="cert-admin-serial"
                  className="block text-[11px] font-semibold text-[#0F172A] dark:text-slate-200"
                >
                  Custom Serial (Optional)
                </label>
                <input
                  id="cert-admin-serial"
                  type="text"
                  dir="ltr"
                  value={customSerial}
                  onChange={(e) => setCustomSerial(e.target.value)}
                  placeholder="Auto (e.g. QSH-2026-GMM-...)"
                  className="mt-1 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-mono-num text-[#0F172A] dark:text-[#F8FAFC]"
                />
              </div>
              <div className="sm:col-span-2">
                <label
                  htmlFor="cert-admin-instructor"
                  className="block text-[11px] font-semibold text-[#0F172A] dark:text-slate-200"
                >
                  Signatory Name &amp; Credentials
                </label>
                <div className="mt-1 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <input
                    id="cert-admin-instructor"
                    type="text"
                    dir="rtl"
                    value={instructorName}
                    onChange={(e) => setInstructorName(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs text-[#0F172A] dark:text-[#F8FAFC]"
                  />
                  <input
                    type="text"
                    dir="ltr"
                    aria-label="Signatory Credentials"
                    value={instructorTitle}
                    onChange={(e) => setInstructorTitle(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-mono-num text-[#0F172A] dark:text-[#F8FAFC]"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Primary Action Buttons */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              data-testid={`cert-issue-btn-${mode}`}
              onClick={handleIssueCertificate}
              className="inline-flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#0F172A] dark:bg-[#F8FAFC] px-4 py-2.5 text-xs font-bold text-[#F8FAFC] dark:text-[#0F172A] transition-opacity hover:opacity-90 cursor-pointer"
            >
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              <span>{isAdmin ? 'Issue & Save to Registry' : 'إصدار وحفظ الشهادة المعتمدة'}</span>
            </button>

            <button
              type="button"
              data-testid={`cert-download-pdf-${mode}`}
              disabled={exportingFormat !== null}
              onClick={handleDownloadPdf}
              className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC] hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-60 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{exportingFormat === 'pdf' ? '...' : 'PDF (A4)'}</span>
            </button>

            <button
              type="button"
              data-testid={`cert-download-png-${mode}`}
              disabled={exportingFormat !== null}
              onClick={handleDownloadPng}
              className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC] hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-60 cursor-pointer"
            >
              <ImageIcon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{exportingFormat === 'png' ? '...' : 'PNG'}</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadHtml}
              title="نسخة طباعة مباشرة"
              className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-xs font-semibold text-[#475569] dark:text-slate-300 hover:text-[#0F172A] dark:hover:text-white cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              <span>HTML</span>
            </button>
          </div>

          {statusMessage && (
            <p
              role="status"
              data-testid={`cert-status-${mode}`}
              className="rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-900 px-3.5 py-2 text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC]"
            >
              {statusMessage}
            </p>
          )}
        </div>

        {/* Live Certificate Preview Stage */}
        <div className="space-y-4 xl:col-span-7">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-950/70 p-3 sm:p-4">
            <div className="mb-2.5 flex items-center justify-between gap-2 text-[11px] font-semibold text-[#475569] dark:text-slate-400">
              <span>{isAdmin ? 'Live Vector Certificate Preview (1200×850 A4)' : 'معاينة حية للشهادة (A4 أفقي)'}</span>
              <span dir="ltr" className="font-mono-num">
                {liveRecord.creditHours} HRS · {liveRecord.rubricScore}/100
              </span>
            </div>

            <div
              dir="ltr"
              data-testid={`cert-svg-preview-${mode}`}
              className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-white shadow-sm"
            >
              <CertificateLiveSvg record={liveRecord} patternId={`qsh-grid-${mode}`} />
            </div>
          </div>

          {/* Issued Certificates Registry */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                <FileText className="h-4 w-4" aria-hidden="true" />
                <span>
                  {isAdmin
                    ? `Issued Certificates Registry (${issuedList.length})`
                    : `سجل الشهادات الصادرة (${issuedList.length})`}
                </span>
              </div>
              <span className="text-[11px] text-[#64748B] dark:text-slate-400">
                {isAdmin ? 'Click any record to load into preview' : 'اضغط على أي شهادة لمعاينتها'}
              </span>
            </div>

            {issuedList.length === 0 ? (
              <p className="mt-3 text-xs text-[#64748B] dark:text-slate-400">
                {isAdmin
                  ? 'No certificates issued yet. Click "Issue & Save to Registry" above.'
                  : 'لم يتم إصدار شهادات محفوظة بعد.'}
              </p>
            ) : (
              <ul
                data-testid={`cert-registry-list-${mode}`}
                className="mt-3 divide-y divide-slate-200/80 dark:divide-slate-800"
              >
                {issuedList.slice(0, 6).map((item) => (
                  <li
                    key={item.serial}
                    className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-xs"
                  >
                    <button
                      type="button"
                      onClick={() => handleLoadFromRegistry(item)}
                      className="flex flex-col items-start text-right hover:opacity-80 cursor-pointer"
                    >
                      <span className="font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                        {item.studentName}
                      </span>
                      <span className="text-[11px] text-[#475569] dark:text-slate-400">
                        {item.courseTitleAr} · {item.city} ·{' '}
                        <span dir="ltr" className="font-mono-num">
                          {item.rubricScore}/100
                        </span>
                      </span>
                    </button>

                    <div className="flex items-center gap-2">
                      <span
                        dir="ltr"
                        className="font-mono-num text-[11px] font-semibold text-[#334155] dark:text-slate-300"
                      >
                        {item.serial}
                      </span>
                      {isAdmin && (
                        <button
                          type="button"
                          onClick={() => handleDeleteFromRegistry(item.serial)}
                          aria-label={`Delete certificate ${item.serial}`}
                          className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 text-[#64748B] hover:border-red-300 hover:text-red-600 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
