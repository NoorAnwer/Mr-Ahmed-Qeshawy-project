import {
  DEFAULT_ISSUED_CERTIFICATES,
  buildCertificateRecord,
  buildDeterministicQrMatrix,
  loadIssuedCertificates,
  type CertificateRecord,
} from './certificateGenerator';

export const EXTRA_VERIFIED_CERTIFICATES: CertificateRecord[] = [
  buildCertificateRecord({
    studentName: 'كريم المنصور',
    studentNameEn: 'Karim El-Mansour',
    courseCode: 'SMD',
    courseTitleAr: 'دبلومة المسوق الذكي — الدفعة التطبيقية',
    courseTitleEn: 'Smart Marketer Diploma — Applied Cohort',
    creditHours: 40,
    rubricScore: 95,
    completionDate: '2026-12-04',
    city: 'القاهرة',
    instructorName: 'م. أحمد عمر القيشاوي',
    instructorTitle: 'PMI PMO Specialist · KHDA & Cambridge TOT',
    styleId: 'slate-obsidian',
    customSerial: 'QSH-2026-SMD-4821',
  }),
  buildCertificateRecord({
    studentName: 'نورة القحطاني',
    studentNameEn: 'Noura Al-Qahtani',
    courseCode: 'SMD',
    courseTitleAr: 'دبلومة المسوق الذكي — الدفعة التطبيقية',
    courseTitleEn: 'Smart Marketer Diploma — Applied Cohort',
    creditHours: 40,
    rubricScore: 97,
    completionDate: '2026-12-10',
    city: 'دبي',
    instructorName: 'م. أحمد عمر القيشاوي',
    instructorTitle: 'PMI PMO Specialist · KHDA & Cambridge TOT',
    styleId: 'slate-obsidian',
    customSerial: 'QSH-2026-SMD-7315',
  }),
];

export const SAMPLE_VERIFICATION_IDS = [
  'QSH-2026-GMM-9412',
  'QSH-2026-SMD-4821',
  'QSH-2026-PMO-8124',
] as const;

export type CertificateVerificationOutcome =
  | {
      status: 'empty';
      normalizedId: '';
      messageAr: string;
    }
  | {
      status: 'invalid_format';
      normalizedId: string;
      messageAr: string;
    }
  | {
      status: 'not_found';
      normalizedId: string;
      messageAr: string;
    }
  | {
      status: 'verified';
      normalizedId: string;
      certificate: CertificateRecord;
      qrMatrix: boolean[][];
      verifiedAtIso: string;
    };

/**
 * Normalizes a user-entered certificate ID by trimming whitespace, stripping
 * invisible directional marks, collapsing spaces into hyphens, and uppercasing.
 */
export function normalizeCertificateId(raw: string): string {
  return (raw || '')
    .replace(/[\u200E\u200F\u202A-\u202E\u2066-\u2069]/g, '')
    .trim()
    .replace(/[\s_]+/g, '-')
    .replace(/-+/g, '-')
    .toUpperCase();
}

/**
 * Validates that a normalized certificate ID conforms to Special Course serial format
 * (e.g. QSH-2026-GMM-9412) or a custom alphanumeric serial (6–32 chars).
 */
export function isCertificateIdFormatValid(normalizedId: string): boolean {
  if (!normalizedId) return false;
  return /^QSH-\d{4}-[A-Z0-9]{2,6}-\d{3,6}$/.test(normalizedId) ||
    /^[A-Z0-9]{2,6}-[A-Z0-9-]{4,26}$/.test(normalizedId);
}

/**
 * Merges runtime-issued certificates with default seeded records and curated
 * diploma records, deduplicating cleanly by normalized serial ID.
 */
export function getVerifiableCertificatesRegistry(
  runtimeRecords?: CertificateRecord[]
): CertificateRecord[] {
  const source = runtimeRecords ?? loadIssuedCertificates();
  const seen = new Set<string>();
  const merged: CertificateRecord[] = [];

  for (const list of [source, DEFAULT_ISSUED_CERTIFICATES, EXTRA_VERIFIED_CERTIFICATES]) {
    for (const record of list) {
      if (!record || !record.serial) continue;
      const key = normalizeCertificateId(record.serial);
      if (!key || seen.has(key)) continue;
      seen.add(key);
      merged.push(record);
    }
  }

  return merged;
}

/**
 * Verifies a certificate ID against the merged Special Course registry.
 */
export function verifyCertificateById(
  rawInput: string,
  registry?: CertificateRecord[],
  nowIso: string = new Date().toISOString()
): CertificateVerificationOutcome {
  const normalizedId = normalizeCertificateId(rawInput);

  if (!normalizedId) {
    return {
      status: 'empty',
      normalizedId: '',
      messageAr: 'يرجى إدخال رقم الشهادة (مثال: QSH-2026-GMM-9412) للتحقق من صحتها.',
    };
  }

  if (!isCertificateIdFormatValid(normalizedId)) {
    return {
      status: 'invalid_format',
      normalizedId,
      messageAr:
        'صيغة رقم الشهادة غير صحيحة. يجب أن تكون بصيغة مثل QSH-2026-GMM-9412 بدون رموز خاصة.',
    };
  }

  const records = getVerifiableCertificatesRegistry(registry);
  const match = records.find(
    (item) => normalizeCertificateId(item.serial) === normalizedId
  );

  if (!match) {
    return {
      status: 'not_found',
      normalizedId,
      messageAr:
        'لم يتم العثور على شهادة مطابقة لهذا الرقم في سجل Special Course المعتمد. تأكد من الرقم أو تواصل معنا للتأكيد اليدوي.',
    };
  }

  return {
    status: 'verified',
    normalizedId,
    certificate: match,
    qrMatrix: buildDeterministicQrMatrix(match.serial),
    verifiedAtIso: nowIso,
  };
}
