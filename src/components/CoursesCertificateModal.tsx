import React, { useMemo, useState } from 'react';
import { Award, CheckCircle2, MapPin, Sparkles, User } from 'lucide-react';
import {
  CERTIFICATE_COURSE_CATALOG,
  buildCertificateRecord,
  type CertificateCity,
} from '../lib/certificateGenerator';
import {
  evaluateCertificateUnlock,
  loadStudentPortalState,
} from '../lib/studentPortal';
import { CertificatePreviewModal } from './CertificatePreviewModal';

export interface CoursesCertificateModalProps {
  initialCourseId?: string;
  onClose: () => void;
}

const CITY_OPTIONS: CertificateCity[] = ['القاهرة', 'الرياض', 'دبي', 'عن بُعد'];

/**
 * Interactive Verified Certificate Preview Modal for the Courses Section (/courses).
 * Allows prospective and enrolled students to personalize their name, city, and course track
 * and preview their Special Course Academy credential upon completion (with QR verification & PDF export).
 */
export function CoursesCertificateModal({
  initialCourseId,
  onClose,
}: CoursesCertificateModalProps) {
  const portalState = useMemo(() => loadStudentPortalState(), []);

  const resolvedInitialCourse = useMemo(() => {
    if (
      initialCourseId &&
      CERTIFICATE_COURSE_CATALOG.some((c) => c.id === initialCourseId)
    ) {
      return initialCourseId;
    }
    return CERTIFICATE_COURSE_CATALOG[0].id;
  }, [initialCourseId]);

  const [selectedCourseId, setSelectedCourseId] = useState<string>(
    resolvedInitialCourse
  );
  const [studentName, setStudentName] = useState<string>(
    portalState.nameAr || 'سارة علي المنصوري'
  );
  const [studentNameEn, setStudentNameEn] = useState<string>(
    portalState.nameEn || 'Sara Ali El-Mansoury'
  );
  const [city, setCity] = useState<CertificateCity>(portalState.city || 'الرياض');
  const [previewCompletedView, setPreviewCompletedView] = useState<boolean>(true);

  const courseMeta = useMemo(
    () =>
      CERTIFICATE_COURSE_CATALOG.find((c) => c.id === selectedCourseId) ??
      CERTIFICATE_COURSE_CATALOG[0],
    [selectedCourseId]
  );

  const enrolledMatch = useMemo(
    () => portalState.enrolledCourses.find((c) => c.courseId === courseMeta.id),
    [portalState.enrolledCourses, courseMeta.id]
  );

  const realEligibility = useMemo(() => {
    if (enrolledMatch) {
      return evaluateCertificateUnlock(enrolledMatch, portalState.assignments);
    }
    return {
      courseId: courseMeta.id,
      unlocked: false,
      lessonsPct: 0,
      remainingLessons: Math.max(8, Math.round(courseMeta.creditHours / 3)),
      completedAssignments: 0,
      totalAssignments: 1,
      remainingAssignments: 1,
      reasonAr: 'أكمل دروس الكورس والتكليف العملي لإصدار الشهادة الموثقة.',
    };
  }, [enrolledMatch, portalState.assignments, courseMeta.id, courseMeta.creditHours]);

  const safeStudentName = studentName.trim() || 'متدرب أكاديمية القيشاوي';
  const safeStudentNameEn = studentNameEn.trim() || 'Special Course Graduate';

  const certificateRecord = useMemo(() => {
    const existingIssued = portalState.issuedCertificates[courseMeta.id];
    const customSerial = existingIssued?.serial;
    return buildCertificateRecord({
      studentName: safeStudentName,
      studentNameEn: safeStudentNameEn,
      courseCode: courseMeta.code,
      courseTitleAr: courseMeta.titleAr,
      courseTitleEn: courseMeta.titleEn,
      creditHours: courseMeta.creditHours,
      rubricScore: enrolledMatch?.rubricScore || 95,
      completionDate: existingIssued?.completionDate || '2026-12-24',
      city,
      instructorName: 'م. أحمد عمر القيشاوي',
      instructorTitle: 'PMI PMO Specialist · KHDA & Cambridge TOT',
      styleId: existingIssued?.styleId || 'slate-obsidian',
      customSerial,
    });
  }, [
    portalState.issuedCertificates,
    courseMeta,
    safeStudentName,
    safeStudentNameEn,
    enrolledMatch,
    city,
  ]);

  const effectiveUnlocked = realEligibility.unlocked || previewCompletedView;

  return (
    <CertificatePreviewModal
      certificate={certificateRecord}
      isOfficiallyUnlocked={effectiveUnlocked}
      remainingLessons={realEligibility.remainingLessons}
      triggeredByAssignmentCompletion={realEligibility.unlocked}
      onCompleteRemainingLesson={
        !effectiveUnlocked ? () => setPreviewCompletedView(true) : undefined
      }
      onClose={onClose}
      personalizationControls={
        <div
          data-testid="courses-cert-personalizer"
          className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900/90"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[#029CE2]" aria-hidden="true" />
              <span className="text-xs font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                تخصيص ومعاينة شهادة Special Course Academy بعد الإكمال
              </span>
            </div>

            <button
              type="button"
              data-testid="courses-cert-toggle-completion-state"
              onClick={() => setPreviewCompletedView((v) => !v)}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-bold transition-colors ${
                effectiveUnlocked
                  ? 'border-[#10B981]/40 bg-[#10B981]/10 text-[#059669] dark:text-[#34D399]'
                  : 'border-amber-300 bg-amber-50 text-amber-700 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-300'
              }`}
            >
              {effectiveUnlocked ? (
                <>
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>معاينة حالة الإكمال (100%)</span>
                </>
              ) : (
                <>
                  <Award className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>الحالة الفعلية ({realEligibility.lessonsPct}%)</span>
                </>
              )}
            </button>
          </div>

          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <label className="block">
              <span className="mb-1 flex items-center gap-1 text-[11px] font-semibold text-[#475569] dark:text-slate-300">
                <User className="h-3 w-3 text-[#029CE2]" aria-hidden="true" />
                <span>الاسم على الشهادة (عربي)</span>
              </span>
              <input
                type="text"
                data-testid="courses-cert-name-input"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder="اكتب اسمك الكامل..."
                className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-xs font-bold text-[#0F172A] focus:border-[#029CE2] focus:outline-none focus:ring-2 focus:ring-[#029CE2]/25 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </label>

            <label className="block">
              <span className="mb-1 block text-[11px] font-semibold text-[#475569] dark:text-slate-300">
                الاسم بالإنجليزية (اختياري)
              </span>
              <input
                type="text"
                dir="ltr"
                data-testid="courses-cert-name-en-input"
                value={studentNameEn}
                onChange={(e) => setStudentNameEn(e.target.value)}
                placeholder="Full Name in English"
                className="font-mono-num w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-xs font-semibold text-[#0F172A] focus:border-[#029CE2] focus:outline-none focus:ring-2 focus:ring-[#029CE2]/25 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </label>

            <label className="block">
              <span className="mb-1 block text-[11px] font-semibold text-[#475569] dark:text-slate-300">
                الكورس / المسار المعتمد
              </span>
              <select
                data-testid="courses-cert-course-select"
                value={selectedCourseId}
                onChange={(e) => setSelectedCourseId(e.target.value)}
                className="w-full cursor-pointer rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-xs font-bold text-[#0F172A] focus:border-[#029CE2] focus:outline-none focus:ring-2 focus:ring-[#029CE2]/25 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              >
                {CERTIFICATE_COURSE_CATALOG.map((course) => (
                  <option key={course.id} value={course.id}>
                    {course.titleAr} ({course.creditHours}h)
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="mb-1 flex items-center gap-1 text-[11px] font-semibold text-[#475569] dark:text-slate-300">
                <MapPin className="h-3 w-3 text-[#10B981]" aria-hidden="true" />
                <span>الدفعة / المدينة</span>
              </span>
              <select
                data-testid="courses-cert-city-select"
                value={city}
                onChange={(e) => setCity(e.target.value as CertificateCity)}
                className="w-full cursor-pointer rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-xs font-bold text-[#0F172A] focus:border-[#029CE2] focus:outline-none focus:ring-2 focus:ring-[#029CE2]/25 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              >
                {CITY_OPTIONS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
      }
    />
  );
}
