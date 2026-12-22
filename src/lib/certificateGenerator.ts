export type CertificateStyleId = 'slate-obsidian' | 'ivory-classic' | 'executive-dark';

export interface CertificateStylePreset {
  id: CertificateStyleId;
  label: string;
  arabicLabel: string;
  bgOuter: string;
  bgInner: string;
  borderOuter: string;
  borderInner: string;
  inkPrimary: string;
  inkMuted: string;
  accentFill: string;
  accentInk: string;
  sealFill: string;
  sealInk: string;
}

export const CERTIFICATE_STYLE_PRESETS: Record<CertificateStyleId, CertificateStylePreset> = {
  'slate-obsidian': {
    id: 'slate-obsidian',
    label: 'Slate Obsidian',
    arabicLabel: 'سليت رسمي (مختبر القيشاوي)',
    bgOuter: '#F8FAFC',
    bgInner: '#FFFFFF',
    borderOuter: '#0F172A',
    borderInner: '#CBD5E1',
    inkPrimary: '#0F172A',
    inkMuted: '#475569',
    accentFill: '#0F172A',
    accentInk: '#F8FAFC',
    sealFill: '#0F172A',
    sealInk: '#F8FAFC',
  },
  'ivory-classic': {
    id: 'ivory-classic',
    label: 'Ivory Academic',
    arabicLabel: 'أكاديمي كلاسيكي',
    bgOuter: '#F1F5F9',
    bgInner: '#F8FAFC',
    borderOuter: '#334155',
    borderInner: '#94A3B8',
    inkPrimary: '#0F172A',
    inkMuted: '#475569',
    accentFill: '#334155',
    accentInk: '#F8FAFC',
    sealFill: '#1E293B',
    sealInk: '#F8FAFC',
  },
  'executive-dark': {
    id: 'executive-dark',
    label: 'Midnight Executive',
    arabicLabel: 'تنفيذي داكن',
    bgOuter: '#0F172A',
    bgInner: '#1E293B',
    borderOuter: '#F8FAFC',
    borderInner: '#475569',
    inkPrimary: '#F8FAFC',
    inkMuted: '#CBD5E1',
    accentFill: '#F8FAFC',
    accentInk: '#0F172A',
    sealFill: '#F8FAFC',
    sealInk: '#0F172A',
  },
};

export interface CertificateCourseOption {
  id: string;
  code: string;
  titleAr: string;
  titleEn: string;
  creditHours: number;
  defaultTrack: string;
}

export const CERTIFICATE_COURSE_CATALOG: CertificateCourseOption[] = [
  {
    id: 'growth-masterclass',
    code: 'GMM',
    titleAr: 'دبلوم التسويق الرقمي والميديا باينج التطبيقي',
    titleEn: 'Growth Marketing & Paid Media Buying Masterclass',
    creditHours: 48,
    defaultTrack: 'Applied Cohort + Capstone Portfolio',
  },
  {
    id: 'pmo-governance',
    code: 'PMO',
    titleAr: 'تأسيس وهيكلة مكاتب إدارة المشاريع (PMO & KPIs)',
    titleEn: 'Enterprise PMO Governance & Strategic KPIs',
    creditHours: 36,
    defaultTrack: 'Executive PMO Track',
  },
  {
    id: 'meta-attribution',
    code: 'MAT',
    titleAr: 'تشخيص Attribution وقياس ربحية الإعلانات (ROAS / POAS)',
    titleEn: 'Meta Ads Attribution & Unit Economics Lab',
    creditHours: 24,
    defaultTrack: 'Performance Lab Track',
  },
  {
    id: 'starter-toolkit',
    code: 'STK',
    titleAr: 'التأسيس العملي في خطط التسويق وحاسبات الربحية',
    titleEn: 'Digital Marketing Foundations & Media Planning',
    creditHours: 16,
    defaultTrack: 'Foundations Toolkit Track',
  },
];

export type CertificateCity = 'القاهرة' | 'الرياض' | 'دبي' | 'عن بُعد';

export interface CertificateInput {
  studentName: string;
  studentNameEn?: string;
  courseCode: string;
  courseTitleAr: string;
  courseTitleEn: string;
  creditHours: number;
  rubricScore: number;
  completionDate: string;
  city: CertificateCity;
  instructorName: string;
  instructorTitle: string;
  styleId: CertificateStyleId;
  customSerial?: string;
}

export interface CertificateRecord extends CertificateInput {
  serial: string;
  distinctionAr: string;
  distinctionEn: string;
  issuedAt: string;
  verificationUrl: string;
}

export interface CertificateValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

export const CERTIFICATES_STORAGE_KEY = 'qeshawy_issued_certificates_v1';

export function getCertificateDistinction(rubricScore: number): {
  passed: boolean;
  labelAr: string;
  labelEn: string;
} {
  const safe = Number.isFinite(rubricScore) ? Math.max(0, Math.min(100, Math.round(rubricScore))) : 0;
  if (safe >= 95) {
    return {
      passed: true,
      labelAr: 'امتياز مع مرتبة الشرف التنفيذية',
      labelEn: 'High Distinction Honors',
    };
  }
  if (safe >= 85) {
    return {
      passed: true,
      labelAr: 'امتياز تطبيقي معتمد',
      labelEn: 'Applied Distinction',
    };
  }
  if (safe >= 75) {
    return {
      passed: true,
      labelAr: 'اجتياز معتمد لمشروع التخرج',
      labelEn: 'Verified Capstone Pass',
    };
  }
  return {
    passed: false,
    labelAr: 'يتطلب 75% فأكثر لإصدار الشهادة المعتمدة',
    labelEn: 'Requires 75%+ Rubric Score',
  };
}

function hashStringDeterministic(value: string): number {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/**
 * Generates a clean verifiable serial ID such as QSH-2026-GMM-4821.
 */
export function generateCertificateSerial(
  courseCode: string,
  completionDate: string,
  seedText = ''
): string {
  const cleanCode = (courseCode || 'SPC').replace(/[^A-Za-z0-9]/g, '').toUpperCase().slice(0, 4) || 'SPC';
  const yearMatch = completionDate.match(/^(\d{4})/);
  const year = yearMatch ? yearMatch[1] : '2026';
  const basis = `${cleanCode}|${completionDate}|${seedText.trim().toLowerCase()}`;
  const numeric = 1000 + (hashStringDeterministic(basis) % 9000);
  return `QSH-${year}-${cleanCode}-${numeric}`;
}

export function buildCertificateVerificationUrl(serial: string): string {
  const safeSerial = encodeURIComponent(serial.trim().toUpperCase());
  return `https://qeshawy.com/verify/${safeSerial}`;
}

export function validateCertificateInput(input: CertificateInput): CertificateValidationResult {
  const errors: Record<string, string> = {};

  if (!input.studentName || input.studentName.trim().length < 3) {
    errors.studentName = 'يرجى إدخال اسم المتدرب الكامل (3 أحرف على الأقل).';
  }
  if (!input.courseTitleAr || input.courseTitleAr.trim().length < 4) {
    errors.courseTitleAr = 'يرجى اختيار أو كتابة اسم البرنامج التدريبي.';
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.completionDate.trim())) {
    errors.completionDate = 'يرجى إدخال تاريخ إتمام صحيح بصيغة YYYY-MM-DD.';
  }
  if (!Number.isFinite(input.rubricScore) || input.rubricScore < 75 || input.rubricScore > 100) {
    errors.rubricScore = 'يتطلب إصدار شهادة Special Course درجة تقييم Rubric بين 75 و 100.';
  }
  if (!Number.isFinite(input.creditHours) || input.creditHours < 1 || input.creditHours > 500) {
    errors.creditHours = 'يرجى إدخال عدد ساعات تدريبية صحيح (1 إلى 500 ساعة).';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function buildCertificateRecord(input: CertificateInput): CertificateRecord {
  const cleanCustomSerial = input.customSerial?.trim().toUpperCase();
  const serial =
    cleanCustomSerial && /^[A-Z0-9-]{6,32}$/.test(cleanCustomSerial)
      ? cleanCustomSerial
      : generateCertificateSerial(
          input.courseCode,
          input.completionDate,
          `${input.studentName}-${input.rubricScore}`
        );

  const distinction = getCertificateDistinction(input.rubricScore);

  return {
    ...input,
    studentName: input.studentName.trim(),
    studentNameEn: input.studentNameEn?.trim() || '',
    courseTitleAr: input.courseTitleAr.trim(),
    courseTitleEn: input.courseTitleEn.trim(),
    creditHours: Math.max(1, Math.round(input.creditHours)),
    rubricScore: Math.max(0, Math.min(100, Math.round(input.rubricScore))),
    serial,
    distinctionAr: distinction.labelAr,
    distinctionEn: distinction.labelEn,
    issuedAt: new Date().toISOString().slice(0, 10),
    verificationUrl: buildCertificateVerificationUrl(serial),
  };
}

/**
 * Generates a deterministic 11x11 verification matrix (QR-inspired finder + data pattern)
 * derived purely from the certificate serial.
 */
export function buildDeterministicQrMatrix(serial: string, size = 11): boolean[][] {
  const n = Math.max(7, size);
  const grid: boolean[][] = Array.from({ length: n }, () => Array<boolean>(n).fill(false));

  const placeFinder = (r0: number, c0: number) => {
    for (let r = 0; r < 3; r += 1) {
      for (let c = 0; c < 3; c += 1) {
        const isEdge = r === 0 || r === 2 || c === 0 || c === 2;
        const isCenter = r === 1 && c === 1;
        if (r0 + r < n && c0 + c < n) {
          grid[r0 + r][c0 + c] = isEdge || isCenter;
        }
      }
    }
  };

  placeFinder(0, 0);
  placeFinder(0, n - 3);
  placeFinder(n - 3, 0);

  let state = hashStringDeterministic(serial || 'QSH-2026');
  for (let r = 0; r < n; r += 1) {
    for (let c = 0; c < n; c += 1) {
      const inTopLeft = r < 4 && c < 4;
      const inTopRight = r < 4 && c >= n - 4;
      const inBottomLeft = r >= n - 4 && c < 4;
      if (inTopLeft || inTopRight || inBottomLeft) continue;
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      grid[r][c] = (state & 1) === 1;
    }
  }
  return grid;
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Generates a crisp 1200x850 SVG Course Completion Certificate ready for live preview,
 * PNG rasterization, and A4 Landscape PDF export.
 */
export function buildCertificateSvgMarkup(record: CertificateRecord): string {
  const preset =
    CERTIFICATE_STYLE_PRESETS[record.styleId] ?? CERTIFICATE_STYLE_PRESETS['slate-obsidian'];
  const qr = buildDeterministicQrMatrix(record.serial, 11);
  const cellSize = 6.5;
  const qrOriginX = 94;
  const qrOriginY = 674;

  const qrRects = qr
    .flatMap((row, r) =>
      row.map((filled, c) =>
        filled
          ? `<rect x="${(qrOriginX + c * cellSize).toFixed(1)}" y="${(
              qrOriginY +
              r * cellSize
            ).toFixed(1)}" width="${(cellSize - 0.6).toFixed(1)}" height="${(
              cellSize - 0.6
            ).toFixed(1)}" rx="1" fill="${preset.inkPrimary}" />`
          : ''
      )
    )
    .filter(Boolean)
    .join('');

  const studentSubline = record.studentNameEn
    ? `<text x="600" y="424" text-anchor="middle" font-family="'IBM Plex Mono', monospace" font-size="18" font-weight="600" letter-spacing="3" fill="${preset.inkMuted}">${escapeXml(
        record.studentNameEn.toUpperCase()
      )}</text>`
    : '';

  const shortDistinction =
    record.rubricScore >= 95
      ? 'HONORS'
      : record.rubricScore >= 85
      ? 'DISTINCTION'
      : 'VERIFIED';

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 850" width="1200" height="850" direction="ltr" role="img" aria-label="Course Completion Certificate for ${escapeXml(
    record.studentName
  )}">
  <!-- Outer Sheet -->
  <rect x="0" y="0" width="1200" height="850" fill="${preset.bgOuter}" />
  <rect x="28" y="28" width="1144" height="794" rx="18" fill="${preset.bgInner}" stroke="${preset.borderOuter}" stroke-width="3" />
  <rect x="44" y="44" width="1112" height="762" rx="12" fill="none" stroke="${preset.borderInner}" stroke-width="1.2" />

  <!-- Architectural Corner Brackets -->
  <path d="M 64 96 L 64 64 L 96 64 M 1104 64 L 1136 64 L 1136 96 M 64 754 L 64 786 L 96 786 M 1104 786 L 1136 786 L 1136 754" fill="none" stroke="${preset.borderOuter}" stroke-width="2.6" stroke-linecap="square" />

  <!-- Top Header Strip -->
  <rect x="76" y="76" width="1048" height="76" rx="10" fill="${preset.accentFill}" />
  <text x="108" y="112" text-anchor="start" direction="ltr" font-family="'Plus Jakarta Sans', 'IBM Plex Sans Arabic', sans-serif" font-size="22" font-weight="800" letter-spacing="4" fill="${preset.accentInk}">QESHAWY</text>
  <text x="108" y="135" text-anchor="start" direction="ltr" font-family="'IBM Plex Mono', monospace" font-size="11.5" font-weight="600" letter-spacing="2.2" fill="${preset.accentInk}" opacity="0.78">SPECIAL COURSE ACADEMY · MODERN GROWTH LAB</text>
  <text x="1092" y="110" text-anchor="end" font-family="'IBM Plex Sans Arabic', system-ui, sans-serif" font-size="17" font-weight="700" fill="${preset.accentInk}">مختبر النمو الحديث · شهادة إتمام تطبيقية معتمدة</text>
  <text x="1092" y="135" text-anchor="end" direction="ltr" font-family="'IBM Plex Mono', monospace" font-size="11.5" font-weight="600" letter-spacing="1.4" fill="${preset.accentInk}" opacity="0.78">CAIRO · RIYADH · DUBAI</text>

  <!-- Eyebrow & Main Title -->
  <text x="600" y="210" text-anchor="middle" direction="ltr" font-family="'IBM Plex Mono', monospace" font-size="13.5" font-weight="700" letter-spacing="4.5" fill="${preset.inkMuted}">CERTIFICATE OF APPLIED COMPLETION</text>
  <text x="600" y="254" text-anchor="middle" font-family="'IBM Plex Sans Arabic', system-ui, sans-serif" font-size="34" font-weight="800" fill="${preset.inkPrimary}">شهادة إتمام برنامج تدريبي مقيّم</text>
  <line x1="480" y1="276" x2="720" y2="276" stroke="${preset.borderOuter}" stroke-width="2" opacity="0.4" />

  <!-- Presented To -->
  <text x="600" y="318" text-anchor="middle" font-family="'IBM Plex Sans Arabic', system-ui, sans-serif" font-size="16" font-weight="600" fill="${preset.inkMuted}">تشهد أكاديمية Special Course — مختبر م. أحمد عمر القيشاوي بأن المتدرب</text>

  <!-- Recipient Name -->
  <text x="600" y="388" text-anchor="middle" font-family="'IBM Plex Sans Arabic', 'Playfair Display', serif" font-size="48" font-weight="800" fill="${preset.inkPrimary}">${escapeXml(
    record.studentName
  )}</text>
  ${studentSubline}

  <!-- Course Statement -->
  <text x="600" y="468" text-anchor="middle" font-family="'IBM Plex Sans Arabic', system-ui, sans-serif" font-size="16" font-weight="500" fill="${preset.inkMuted}">قد أتمّ بنجاح كافة الوحدات العملية ومشروع التخرج (Capstone Portfolio) لبرنامج:</text>
  <text x="600" y="512" text-anchor="middle" font-family="'IBM Plex Sans Arabic', system-ui, sans-serif" font-size="26" font-weight="800" fill="${preset.inkPrimary}">${escapeXml(
    record.courseTitleAr
  )}</text>
  <text x="600" y="542" text-anchor="middle" direction="ltr" font-family="'Plus Jakarta Sans', system-ui, sans-serif" font-size="15.5" font-weight="600" letter-spacing="0.6" fill="${preset.inkMuted}">${escapeXml(
    record.courseTitleEn
  )}</text>

  <!-- Metrics Bar (3 Clean Columns) -->
  <rect x="130" y="572" width="940" height="72" rx="12" fill="${preset.bgOuter}" stroke="${preset.borderInner}" stroke-width="1.2" />
  <line x1="443" y1="586" x2="443" y2="630" stroke="${preset.borderInner}" stroke-width="1" />
  <line x1="756" y1="586" x2="756" y2="630" stroke="${preset.borderInner}" stroke-width="1" />

  <!-- Metric 1: Rubric Score -->
  <text x="286" y="598" text-anchor="middle" direction="ltr" font-family="'IBM Plex Mono', monospace" font-size="11" font-weight="600" letter-spacing="1.5" fill="${preset.inkMuted}">CAPSTONE RUBRIC SCORE</text>
  <text x="286" y="627" text-anchor="middle" direction="ltr" font-family="'IBM Plex Mono', monospace" font-size="21" font-weight="800" fill="${preset.inkPrimary}">${record.rubricScore} / 100</text>

  <!-- Metric 2: Credit Hours & Distinction -->
  <text x="600" y="598" text-anchor="middle" direction="ltr" font-family="'IBM Plex Mono', monospace" font-size="11" font-weight="600" letter-spacing="1.5" fill="${preset.inkMuted}">APPLIED CREDIT HOURS</text>
  <text x="600" y="627" text-anchor="middle" direction="ltr" font-family="'IBM Plex Mono', monospace" font-size="20" font-weight="800" fill="${preset.inkPrimary}">${record.creditHours} HRS · ${shortDistinction}</text>

  <!-- Metric 3: Market & Date -->
  <text x="913" y="598" text-anchor="middle" direction="ltr" font-family="'IBM Plex Mono', monospace" font-size="11" font-weight="600" letter-spacing="1.5" fill="${preset.inkMuted}">DATE &amp; COHORT HUB</text>
  <text x="913" y="627" text-anchor="middle" direction="ltr" font-family="'IBM Plex Mono', monospace" font-size="19" font-weight="700" fill="${preset.inkPrimary}">${escapeXml(
    record.completionDate
  )} · ${escapeXml(record.city)}</text>

  <!-- Footer Signature, Official Seal & Verification QR -->
  <!-- Left: QR + Serial -->
  <rect x="86" y="666" width="88" height="88" rx="8" fill="${preset.bgOuter}" stroke="${preset.borderInner}" stroke-width="1.2" />
  ${qrRects}
  <text x="190" y="694" text-anchor="start" direction="ltr" font-family="'IBM Plex Mono', monospace" font-size="10.5" font-weight="700" letter-spacing="1.8" fill="${preset.inkMuted}">VERIFICATION ID</text>
  <text x="190" y="718" text-anchor="start" direction="ltr" font-family="'IBM Plex Mono', monospace" font-size="17" font-weight="800" fill="${preset.inkPrimary}">${escapeXml(
    record.serial
  )}</text>
  <text x="190" y="741" text-anchor="start" direction="ltr" font-family="'IBM Plex Mono', monospace" font-size="11" font-weight="500" fill="${preset.inkMuted}">${escapeXml(
    record.verificationUrl
  )}</text>

  <!-- Center: Monogram Crest Seal -->
  <circle cx="600" cy="716" r="44" fill="${preset.sealFill}" />
  <circle cx="600" cy="716" r="37" fill="none" stroke="${preset.sealInk}" stroke-width="1.4" stroke-dasharray="3 3" opacity="0.7" />
  <text x="600" y="718" text-anchor="middle" direction="ltr" font-family="'Playfair Display', Georgia, serif" font-size="30" font-weight="900" fill="${preset.sealInk}">Q</text>
  <text x="600" y="739" text-anchor="middle" direction="ltr" font-family="'IBM Plex Mono', monospace" font-size="8.5" font-weight="700" letter-spacing="1.6" fill="${preset.sealInk}">VERIFIED</text>

  <!-- Right: Instructor Signature -->
  <path d="M 855 708 C 885 676, 916 728, 946 694 C 966 672, 994 714, 1022 692 C 1044 676, 1072 706, 1094 696" fill="none" stroke="${preset.inkPrimary}" stroke-width="2.6" stroke-linecap="round" opacity="0.88" />
  <line x1="824" y1="726" x2="1114" y2="726" stroke="${preset.borderInner}" stroke-width="1.3" />
  <text x="969" y="747" text-anchor="middle" font-family="'IBM Plex Sans Arabic', system-ui, sans-serif" font-size="15.5" font-weight="700" fill="${preset.inkPrimary}">${escapeXml(
    record.instructorName
  )}</text>
  <text x="969" y="768" text-anchor="middle" direction="ltr" font-family="'IBM Plex Mono', monospace" font-size="10.5" font-weight="600" fill="${preset.inkMuted}">${escapeXml(
    record.instructorTitle
  )}</text>
</svg>`;
}

export function buildPrintableCertificateHtml(record: CertificateRecord): string {
  const svg = buildCertificateSvgMarkup(record);
  return `<!doctype html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>شهادة إتمام — ${escapeXml(record.studentName)} | ${escapeXml(record.serial)}</title>
  <style>
    @page { size: A4 landscape; margin: 8mm; }
    body { margin: 0; background: #F8FAFC; display: grid; place-items: center; min-height: 100vh; font-family: system-ui, sans-serif; }
    .frame { width: min(96vw, 1180px); box-shadow: 0 24px 60px -28px rgba(15, 23, 42, 0.35); border-radius: 14px; overflow: hidden; }
    .frame svg { display: block; width: 100%; height: auto; }
    .bar { margin-top: 18px; text-align: center; }
    .btn { background: #0F172A; color: #F8FAFC; border: none; border-radius: 999px; padding: 10px 24px; font-weight: 700; cursor: pointer; }
    @media print { body { background: #FFFFFF; } .bar { display: none; } .frame { width: 100%; box-shadow: none; border-radius: 0; } }
  </style>
</head>
<body>
  <div>
    <div class="frame">${svg}</div>
    <div class="bar"><button class="btn" onclick="window.print()">طباعة / حفظ الشهادة كـ PDF</button></div>
  </div>
</body>
</html>`;
}

export const DEFAULT_ISSUED_CERTIFICATES: CertificateRecord[] = [
  buildCertificateRecord({
    studentName: 'أحمد سامي المنصوري',
    studentNameEn: 'Ahmed Samy El-Mansoury',
    courseCode: 'GMM',
    courseTitleAr: 'دبلوم التسويق الرقمي والميديا باينج التطبيقي',
    courseTitleEn: 'Growth Marketing & Paid Media Buying Masterclass',
    creditHours: 48,
    rubricScore: 96,
    completionDate: '2026-11-18',
    city: 'الرياض',
    instructorName: 'م. أحمد عمر القيشاوي',
    instructorTitle: 'PMI PMO Specialist · KHDA & Cambridge TOT',
    styleId: 'slate-obsidian',
    customSerial: 'QSH-2026-GMM-9412',
  }),
  buildCertificateRecord({
    studentName: 'سارة محمود الشاذلي',
    studentNameEn: 'Sara Mahmoud El-Shazly',
    courseCode: 'PMO',
    courseTitleAr: 'تأسيس وهيكلة مكاتب إدارة المشاريع (PMO & KPIs)',
    courseTitleEn: 'Enterprise PMO Governance & Strategic KPIs',
    creditHours: 36,
    rubricScore: 91,
    completionDate: '2026-10-29',
    city: 'القاهرة',
    instructorName: 'م. أحمد عمر القيشاوي',
    instructorTitle: 'PMI PMO Specialist · KHDA & Cambridge TOT',
    styleId: 'executive-dark',
    customSerial: 'QSH-2026-PMO-8124',
  }),
];

export function loadIssuedCertificates(): CertificateRecord[] {
  if (typeof window === 'undefined') return DEFAULT_ISSUED_CERTIFICATES;
  try {
    const raw = window.localStorage.getItem(CERTIFICATES_STORAGE_KEY);
    if (!raw) return DEFAULT_ISSUED_CERTIFICATES;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return DEFAULT_ISSUED_CERTIFICATES;
    }
    return parsed as CertificateRecord[];
  } catch {
    return DEFAULT_ISSUED_CERTIFICATES;
  }
}

export function saveIssuedCertificate(record: CertificateRecord): CertificateRecord[] {
  const existing = loadIssuedCertificates().filter((item) => item.serial !== record.serial);
  const next = [record, ...existing].slice(0, 30);
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(CERTIFICATES_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore quota errors
    }
  }
  return next;
}

export function deleteIssuedCertificate(serial: string): CertificateRecord[] {
  const next = loadIssuedCertificates().filter((item) => item.serial !== serial);
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(CERTIFICATES_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore quota errors
    }
  }
  return next;
}
