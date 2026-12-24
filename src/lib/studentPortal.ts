import {
  CERTIFICATE_COURSE_CATALOG,
  buildCertificateRecord,
  saveIssuedCertificate,
  type CertificateCity,
  type CertificateRecord,
} from './certificateGenerator';

export type AssignmentStatus = 'pending' | 'submitted' | 'approved';

export interface StudentAssignment {
  id: string;
  courseId: string;
  titleAr: string;
  deliverableHintAr: string;
  dueLabelAr: string;
  weightPct: number;
  status: AssignmentStatus;
  score?: number;
  submittedNote?: string;
}

export interface StudentCourseCatalogItem {
  id: string;
  code: string;
  titleAr: string;
  titleEn: string;
  categoryAr: string;
  totalLessons: number;
  creditHours: number;
  priceUsd: number;
  checkoutPlanId: 'starter-toolkit' | 'advanced-self' | 'advanced-cohort';
  recommendationReasonAr: string;
  outcomesAr: string[];
}

export interface EnrolledCourseProgress {
  courseId: string;
  completedLessons: number;
  totalLessons: number;
  enrolledAt: string;
  lastActivityLabelAr: string;
  rubricScore: number;
  certificateSerial?: string;
}

export type LiveBroadcastChannel = 'platform' | 'youtube' | 'instagram' | 'tiktok';

export interface LiveBroadcastItem {
  id: string;
  channel: LiveBroadcastChannel;
  channelLabelAr: string;
  isPlatformNative: boolean;
  status: 'live' | 'scheduled';
  titleAr: string;
  subtitleAr: string;
  hostNameAr: string;
  startedOrScheduledLabelAr: string;
  viewerCount: number;
  watchUrl: string;
  topicTagsAr: string[];
}

export interface UnlockedPaidOrderMeta {
  orderId: string;
  courseTitle: string;
  planId?: 'starter-toolkit' | 'advanced-self' | 'advanced-cohort';
  paidCourseId?: string;
  unlockedAt: string;
}

export interface StudentPortalState {
  studentId: string;
  nameAr: string;
  nameEn: string;
  email: string;
  city: CertificateCity;
  cohort: string;
  enrolledCourses: EnrolledCourseProgress[];
  assignments: StudentAssignment[];
  issuedCertificates: Record<string, CertificateRecord>;
  unlockedPaidCourseIds?: string[];
  paidOrders?: UnlockedPaidOrderMeta[];
}

export interface CertificateEligibility {
  courseId: string;
  unlocked: boolean;
  lessonsPct: number;
  remainingLessons: number;
  completedAssignments: number;
  totalAssignments: number;
  remainingAssignments: number;
  reasonAr: string;
}

export const STUDENT_PORTAL_STORAGE_KEY = 'qeshawy_student_portal_v1';
export const STUDENT_PORTAL_SYNC_EVENT = 'qeshawy-student-portal-updated';
export const PENDING_GATEWAY_UNLOCK_KEY = 'qeshawy_pending_gateway_unlock_v1';
export const LIVE_BROADCASTS_STORAGE_KEY = 'qeshawy_live_broadcasts_v1';
export const LIVE_BROADCASTS_SYNC_EVENT = 'qeshawy-live-broadcasts-updated';

export const STUDENT_COURSE_CATALOG: StudentCourseCatalogItem[] = [
  {
    id: 'growth-masterclass',
    code: 'GMM',
    titleAr: 'دبلومة المسوق الذكي والميديا باينج التطبيقي',
    titleEn: 'Smart Marketer Diploma & Growth Masterclass',
    categoryAr: 'الدبلومة الرئيسية',
    totalLessons: 12,
    creditHours: 48,
    priceUsd: 149,
    checkoutPlanId: 'advanced-self',
    recommendationReasonAr:
      'البرنامج الأساسي الشامل لاحتراف Meta و TikTok و Google و Snapchat بمنهجية QESH.',
    outcomesAr: [
      'بناء خطة تسويق ومؤشرات KPIs كاملة',
      'إتقان Attribution وCAPI وقواعد التوسع',
      'مشروع تخرج مقيّم بشهادة موثّقة',
    ],
  },
  {
    id: 'meta-attribution',
    code: 'MAT',
    titleAr: 'تشخيص Attribution وقياس ربحية الإعلانات (ROAS / POAS)',
    titleEn: 'Meta Ads Attribution & Unit Economics Lab',
    categoryAr: 'تسويق الأداء',
    totalLessons: 8,
    creditHours: 24,
    priceUsd: 95,
    checkoutPlanId: 'advanced-cohort',
    recommendationReasonAr:
      'مثالي لرفع دقة التتبع وربط قرارات الميزانية بهامش الربح الصافي الفعلي.',
    outcomesAr: [
      'ضبط Conversions API وإزالة التكرار',
      'حاسبة نقطة التعادل وهامش المساهمة',
      'تشريح CPM مقابل CPA بالأرقام',
    ],
  },
  {
    id: 'pmo-governance',
    code: 'PMO',
    titleAr: 'تأسيس وهيكلة مكاتب إدارة المشاريع التسويقية (PMO)',
    titleEn: 'Enterprise PMO Governance & Strategic KPIs',
    categoryAr: 'القيادة والحوكمة',
    totalLessons: 10,
    creditHours: 36,
    priceUsd: 249,
    checkoutPlanId: 'advanced-cohort',
    recommendationReasonAr:
      'خطوتك القادمة بعد إتقان الإعلانات لقيادة فرق النمو وتأسيس أنظمة حوكمة للشركات والوكالات.',
    outcomesAr: [
      'هيكلة لوحات قياس أسبوعية للإدارة العليا',
      'قوالب إدارة المخاطر وتسليم المشاريع',
      'منهجية PMI PMO للتوسع المؤسسي',
    ],
  },
  {
    id: 'starter-toolkit',
    code: 'STK',
    titleAr: 'حزمة أدوات وقوالب الميديا باير المحترف',
    titleEn: 'Media Buyer Sheets & Planning Toolkit',
    categoryAr: 'أدوات جاهزة',
    totalLessons: 6,
    creditHours: 16,
    priceUsd: 29,
    checkoutPlanId: 'starter-toolkit',
    recommendationReasonAr:
      'مجموعة شيتات جاهزة لتخطيط الميزانية وحساب CAC وكتابة التقارير الأسبوعية فوراً.',
    outcomesAr: [
      'قوالب تخطيط الميزانية الشهرية',
      'نموذج تدقيق الحساب الإعلاني السريع',
      'شيت متابعة الإبداعات والاختبارات A/B',
    ],
  },
];

export const DEFAULT_LIVE_BROADCASTS: LiveBroadcastItem[] = [
  {
    id: 'live-platform-weekly',
    channel: 'platform',
    channelLabelAr: 'بث مباشر داخل المنصة',
    isPlatformNative: true,
    status: 'live',
    titleAr: 'ورشة تطبيقية مباشرة: تشريح حملات Meta و TikTok لمتاجر الربع الحالي',
    subtitleAr:
      'جلسة تفاعلية حية مع م. أحمد عمر القيشاوي لمراجعة حسابات المتدربين والإجابة على أسئلة التكليفات.',
    hostNameAr: 'م. أحمد عمر القيشاوي',
    startedOrScheduledLabelAr: 'مباشر الآن · غرفة مختبر النمو',
    viewerCount: 148,
    watchUrl: '#platform-live-room',
    topicTagsAr: ['مراجعة حية', 'Q&A مباشر', 'تطبيق عملي'],
  },
  {
    id: 'live-youtube-social',
    channel: 'youtube',
    channelLabelAr: 'لايف على يوتيوب · سوشيال ميديا',
    isPlatformNative: false,
    status: 'live',
    titleAr: 'م. أحمد القيشاوي الآن لايف على YouTube: كيف ترفع الـ ROAS بدون حرق الميزانية؟',
    subtitleAr:
      'بث مفتوح على قناة يوتيوب الرسمية (@qeshawy) يتناول تحديثات الخوارزميات وإستراتيجيات التسعير.',
    hostNameAr: 'م. أحمد عمر القيشاوي',
    startedOrScheduledLabelAr: 'بث مباشر الآن على YouTube',
    viewerCount: 612,
    watchUrl: 'https://youtube.com/@qeshawy',
    topicTagsAr: ['YouTube Live', 'تحليل مباشر'],
  },
  {
    id: 'live-instagram-upcoming',
    channel: 'instagram',
    channelLabelAr: 'لايف قادم على Instagram',
    isPlatformNative: false,
    status: 'scheduled',
    titleAr: 'لقاء أسئلة سريعة: بناء بورتفوليو ميديا باير قوي للسوق السعودي والإماراتي',
    subtitleAr:
      'بث مباشر قادم على حساب إنستغرام الرسمي (@qeshawy98) — فعّل التذكير لمتابعته فور البدء.',
    hostNameAr: 'م. أحمد عمر القيشاوي',
    startedOrScheduledLabelAr: 'الخميس القادم · 9:00 م بتوقيت القاهرة / 10:00 م الرياض',
    viewerCount: 0,
    watchUrl: 'https://www.instagram.com/qeshawy98',
    topicTagsAr: ['Instagram Live', 'سوق الخليج'],
  },
];

export function createDefaultStudentPortalState(overrides?: {
  nameAr?: string;
  nameEn?: string;
  email?: string;
  city?: CertificateCity;
}): StudentPortalState {
  const nameAr = overrides?.nameAr?.trim() || 'أحمد سامي المنصوري';
  const nameEn = overrides?.nameEn?.trim() || 'Ahmed Samy El-Mansoury';
  const email = overrides?.email?.trim() || 'ahmed.mansoury@qeshawy.com';
  const city: CertificateCity = overrides?.city || 'الرياض';

  const gmmCatalog = CERTIFICATE_COURSE_CATALOG.find((c) => c.id === 'growth-masterclass')!;
  const gmmCert = buildCertificateRecord({
    studentName: nameAr,
    studentNameEn: nameEn,
    courseCode: gmmCatalog.code,
    courseTitleAr: gmmCatalog.titleAr,
    courseTitleEn: gmmCatalog.titleEn,
    creditHours: gmmCatalog.creditHours,
    rubricScore: 96,
    completionDate: '2026-12-18',
    city,
    instructorName: 'م. أحمد عمر القيشاوي',
    instructorTitle: 'PMI PMO Specialist · Cambridge TOT',
    styleId: 'slate-obsidian',
  });

  return {
    studentId: 'STD-2026-0842',
    nameAr,
    nameEn,
    email,
    city,
    cohort: 'الدفعة التطبيقية 08 · 2026',
    enrolledCourses: [
      {
        courseId: 'growth-masterclass',
        completedLessons: 12,
        totalLessons: 12,
        enrolledAt: '2026-10-12',
        lastActivityLabelAr: 'أنهيت جميع الدروس والتكليفات بنجاح',
        rubricScore: 96,
        certificateSerial: gmmCert.serial,
      },
      {
        courseId: 'meta-attribution',
        completedLessons: 7,
        totalLessons: 8,
        enrolledAt: '2026-11-28',
        lastActivityLabelAr: 'متبقي درس واحد وتكليف واحد لفتح الشهادة',
        rubricScore: 92,
      },
    ],
    assignments: [
      {
        id: 'asgn-gmm-1',
        courseId: 'growth-masterclass',
        titleAr: 'التكليف 01: إعداد خطة التسويق ومصفوفة Unit Economics',
        deliverableHintAr: 'ملف حساب نقطة التعادل وهامش المساهمة لمتجر إلكتروني حقيقي',
        dueLabelAr: 'مُعتمد · الدرجة 95/100',
        weightPct: 50,
        status: 'approved',
        score: 95,
      },
      {
        id: 'asgn-gmm-2',
        courseId: 'growth-masterclass',
        titleAr: 'مشروع التخرج: خطة إطلاق وتوسع على Meta و TikTok',
        deliverableHintAr: 'تقرير أداء كامل + قواعد الإيقاف والتوسع على 30 يوماً',
        dueLabelAr: 'مُعتمد · الدرجة 97/100',
        weightPct: 50,
        status: 'approved',
        score: 97,
      },
      {
        id: 'asgn-mat-1',
        courseId: 'meta-attribution',
        titleAr: 'التكليف 01: مراجعة Meta Pixel وConversions API',
        deliverableHintAr: 'فحص Event Match Quality وإزالة التكرار بين المتصفح والسيرفر',
        dueLabelAr: 'مُعتمد · الدرجة 93/100',
        weightPct: 45,
        status: 'approved',
        score: 93,
      },
      {
        id: 'asgn-mat-2',
        courseId: 'meta-attribution',
        titleAr: 'التكليف النهائي: تشريح حالة CPM مقابل CPA وإعادة توزيع الميزانية',
        deliverableHintAr: 'ارفع ملخص القرار التنفيذي لفتح شهادة الكورس المعتمدة تلقائياً',
        dueLabelAr: 'مطلوب لفتح الشهادة',
        weightPct: 55,
        status: 'pending',
      },
    ],
    issuedCertificates: {
      'growth-masterclass': gmmCert,
    },
  };
}

/**
 * Evaluates whether a student has unlocked the verified certificate for a course.
 * STRICT RULE: Requires BOTH 100% of lessons completed AND 100% of course assignments
 * submitted/approved. Otherwise certificate remains LOCKED with exact remaining requirements.
 */
export function evaluateCertificateUnlock(
  enrollment: EnrolledCourseProgress,
  allAssignments: StudentAssignment[]
): CertificateEligibility {
  const totalLessons = Math.max(1, enrollment.totalLessons);
  const completedLessons = Math.min(totalLessons, Math.max(0, enrollment.completedLessons));
  const remainingLessons = Math.max(0, totalLessons - completedLessons);
  const lessonsPct = Math.round((completedLessons / totalLessons) * 100);

  const courseAssignments = allAssignments.filter((a) => a.courseId === enrollment.courseId);
  const totalAssignments = courseAssignments.length;
  const completedAssignments = courseAssignments.filter(
    (a) => a.status === 'approved' || a.status === 'submitted'
  ).length;
  const remainingAssignments = Math.max(0, totalAssignments - completedAssignments);

  const unlocked = remainingLessons === 0 && remainingAssignments === 0;

  let reasonAr = 'الشهادة مفتوحة وجاهزة للتحميل والتحقق بالكود الرسمي.';
  if (!unlocked) {
    const parts: string[] = [];
    if (remainingLessons > 0) {
      parts.push(remainingLessons === 1 ? 'درس واحد متبقٍ' : `${remainingLessons} دروس متبقية`);
    }
    if (remainingAssignments > 0) {
      parts.push(
        remainingAssignments === 1
          ? 'تكليف واحد مطلوب تسليمه'
          : `${remainingAssignments} تكليفات مطلوبة`
      );
    }
    reasonAr = `الشهادة مقفلة حتى إكمال: ${parts.join(' + ')}`;
  }

  return {
    courseId: enrollment.courseId,
    unlocked,
    lessonsPct,
    remainingLessons,
    completedAssignments,
    totalAssignments,
    remainingAssignments,
    reasonAr,
  };
}

/**
 * Computes overall student dashboard KPIs across all enrolled courses.
 */
export function computeStudentOverviewMetrics(state: StudentPortalState): {
  enrolledCount: number;
  overallProgressPct: number;
  completedLessonsTotal: number;
  totalLessonsAll: number;
  completedAssignmentsCount: number;
  totalAssignmentsCount: number;
  unlockedCertificatesCount: number;
} {
  const enrolledCount = state.enrolledCourses.length;
  const completedLessonsTotal = state.enrolledCourses.reduce(
    (acc, c) => acc + Math.min(c.completedLessons, c.totalLessons),
    0
  );
  const totalLessonsAll = state.enrolledCourses.reduce(
    (acc, c) => acc + Math.max(1, c.totalLessons),
    0
  );
  const overallProgressPct =
    totalLessonsAll > 0 ? Math.round((completedLessonsTotal / totalLessonsAll) * 100) : 0;

  const enrolledIds = new Set(state.enrolledCourses.map((c) => c.courseId));
  const relevantAssignments = state.assignments.filter((a) => enrolledIds.has(a.courseId));
  const completedAssignmentsCount = relevantAssignments.filter(
    (a) => a.status === 'approved' || a.status === 'submitted'
  ).length;

  const unlockedCertificatesCount = state.enrolledCourses.filter(
    (enr) => evaluateCertificateUnlock(enr, state.assignments).unlocked
  ).length;

  return {
    enrolledCount,
    overallProgressPct,
    completedLessonsTotal,
    totalLessonsAll,
    completedAssignmentsCount,
    totalAssignmentsCount: relevantAssignments.length,
    unlockedCertificatesCount,
  };
}

/**
 * Returns courses the student is NOT currently enrolled in as smart recommendations.
 */
export function getRecommendedCoursesForStudent(
  enrolledCourses: EnrolledCourseProgress[]
): StudentCourseCatalogItem[] {
  const enrolledIds = new Set(enrolledCourses.map((c) => c.courseId));
  return STUDENT_COURSE_CATALOG.filter((course) => !enrolledIds.has(course.id));
}

/**
 * Issues/ensures a verified CertificateRecord once a course reaches unlock eligibility.
 */
export function ensureCertificateForCourse(
  state: StudentPortalState,
  courseId: string
): StudentPortalState {
  const enrollment = state.enrolledCourses.find((c) => c.courseId === courseId);
  if (!enrollment) return state;

  const eligibility = evaluateCertificateUnlock(enrollment, state.assignments);
  if (!eligibility.unlocked) return state;

  if (state.issuedCertificates[courseId]) {
    return state;
  }

  const catalogMeta =
    CERTIFICATE_COURSE_CATALOG.find((c) => c.id === courseId) ??
    STUDENT_COURSE_CATALOG.find((c) => c.id === courseId);
  if (!catalogMeta) return state;

  const cert = buildCertificateRecord({
    studentName: state.nameAr,
    studentNameEn: state.nameEn,
    courseCode: catalogMeta.code,
    courseTitleAr: catalogMeta.titleAr,
    courseTitleEn: catalogMeta.titleEn,
    creditHours: catalogMeta.creditHours,
    rubricScore: enrollment.rubricScore || 94,
    completionDate: new Date().toISOString().slice(0, 10),
    city: state.city,
    instructorName: 'م. أحمد عمر القيشاوي',
    instructorTitle: 'PMI PMO Specialist · Cambridge TOT',
    styleId: 'slate-obsidian',
  });

  saveIssuedCertificate(cert);

  return {
    ...state,
    enrolledCourses: state.enrolledCourses.map((c) =>
      c.courseId === courseId
        ? {
            ...c,
            certificateSerial: cert.serial,
            lastActivityLabelAr: 'تم إصدار الشهادة المعتمدة بنجاح',
          }
        : c
    ),
    issuedCertificates: {
      ...state.issuedCertificates,
      [courseId]: cert,
    },
  };
}

export function advanceCourseLesson(
  state: StudentPortalState,
  courseId: string
): StudentPortalState {
  const updated: StudentPortalState = {
    ...state,
    enrolledCourses: state.enrolledCourses.map((c) => {
      if (c.courseId !== courseId) return c;
      const nextCompleted = Math.min(c.totalLessons, c.completedLessons + 1);
      return {
        ...c,
        completedLessons: nextCompleted,
        lastActivityLabelAr:
          nextCompleted >= c.totalLessons
            ? 'أكملت جميع دروس الكورس بنجاح'
            : `أنهيت الدرس ${nextCompleted} من ${c.totalLessons}`,
      };
    }),
  };
  return ensureCertificateForCourse(updated, courseId);
}

export function submitCourseAssignment(
  state: StudentPortalState,
  assignmentId: string,
  submittedNote?: string
): StudentPortalState {
  const target = state.assignments.find((a) => a.id === assignmentId);
  if (!target) return state;

  const updated: StudentPortalState = {
    ...state,
    assignments: state.assignments.map((a) =>
      a.id === assignmentId
        ? {
            ...a,
            status: 'approved',
            score: a.score ?? 94,
            dueLabelAr: `مُعتمد · الدرجة ${a.score ?? 94}/100`,
            submittedNote: submittedNote?.trim() || 'تم تسليم التطبيق العملي ومراجعته.',
          }
        : a
    ),
  };
  return ensureCertificateForCourse(updated, target.courseId);
}

export function enrollStudentInCourse(
  state: StudentPortalState,
  courseId: string
): StudentPortalState {
  if (state.enrolledCourses.some((c) => c.courseId === courseId)) {
    return state;
  }
  const catalogItem = STUDENT_COURSE_CATALOG.find((c) => c.id === courseId);
  if (!catalogItem) return state;

  const newEnrollment: EnrolledCourseProgress = {
    courseId: catalogItem.id,
    completedLessons: 1,
    totalLessons: catalogItem.totalLessons,
    enrolledAt: new Date().toISOString().slice(0, 10),
    lastActivityLabelAr: 'تم التفعيل حديثاً — جاهز للبدء',
    rubricScore: 90,
  };

  const hasAssignments = state.assignments.some((a) => a.courseId === courseId);
  const newAssignments: StudentAssignment[] = hasAssignments
    ? []
    : [
        {
          id: `asgn-${courseId}-final`,
          courseId,
          titleAr: `التكليف التطبيقي النهائي: ${catalogItem.titleAr}`,
          deliverableHintAr: 'طبّق أدوات الكورس وارفع ملخص النتائج لفتح شهادتك المعتمدة.',
          dueLabelAr: 'مطلوب لفتح الشهادة',
          weightPct: 100,
          status: 'pending',
        },
      ];

  return {
    ...state,
    enrolledCourses: [...state.enrolledCourses, newEnrollment],
    assignments: [...state.assignments, ...newAssignments],
  };
}

export function loadStudentPortalState(): StudentPortalState {
  if (typeof window === 'undefined') return createDefaultStudentPortalState();
  try {
    const raw = window.localStorage.getItem(STUDENT_PORTAL_STORAGE_KEY);
    if (!raw) return createDefaultStudentPortalState();
    const parsed = JSON.parse(raw) as Partial<StudentPortalState>;
    if (!parsed || !Array.isArray(parsed.enrolledCourses) || !Array.isArray(parsed.assignments)) {
      return createDefaultStudentPortalState();
    }
    return {
      ...createDefaultStudentPortalState(),
      ...parsed,
    };
  } catch {
    return createDefaultStudentPortalState();
  }
}

export type CheckoutPlanTargetId = 'starter-toolkit' | 'advanced-self' | 'advanced-cohort';

export interface PendingGatewayUnlock {
  courseId: string;
  courseTitle: string;
  linkedCheckoutPlanId: CheckoutPlanTargetId;
  provider?: string;
  initiatedAt: string;
}

/**
 * Maps a checkout plan or paid course card ID to the corresponding unlocked
 * student catalog course IDs so payment unlocks immediate course access.
 */
export function mapPaymentTargetToStudentCourseIds(target: {
  planId?: CheckoutPlanTargetId;
  paidCourseId?: string;
  linkedCheckoutPlanId?: CheckoutPlanTargetId;
}): string[] {
  const paidId = target.paidCourseId?.trim();
  if (paidId === 'paid-starter-toolkit') return ['starter-toolkit'];
  if (paidId === 'paid-pmo-scale') return ['pmo-governance', 'growth-masterclass'];
  if (paidId === 'paid-growth-cohort') return ['growth-masterclass', 'meta-attribution'];

  const resolvedPlan = target.planId ?? target.linkedCheckoutPlanId;
  if (resolvedPlan === 'starter-toolkit') return ['starter-toolkit'];
  if (resolvedPlan === 'advanced-cohort') return ['growth-masterclass', 'meta-attribution'];
  if (resolvedPlan === 'advanced-self') return ['growth-masterclass'];

  return ['growth-masterclass'];
}

/**
 * Checks whether a specific paid course or plan has already been unlocked via payment.
 */
export function isCourseUnlockedAfterPayment(
  state: StudentPortalState,
  target: {
    paidCourseId?: string;
    planId?: CheckoutPlanTargetId;
  }
): boolean {
  const unlockedIds = state.unlockedPaidCourseIds ?? [];
  const orders = state.paidOrders ?? [];
  if (target.paidCourseId && unlockedIds.includes(target.paidCourseId)) {
    return true;
  }
  if (target.planId && unlockedIds.includes(target.planId)) {
    return true;
  }
  return orders.some(
    (o) =>
      (target.paidCourseId && o.paidCourseId === target.paidCourseId) ||
      (target.planId && o.planId === target.planId)
  );
}

/**
 * Unlocks & enrolls purchased course(s) immediately after checkout or gateway payment,
 * updates student identity if provided, preserves existing certificates/progress,
 * and broadcasts a sync event across active views.
 */
export function unlockCoursesAfterPayment(
  state: StudentPortalState,
  params: {
    planId?: CheckoutPlanTargetId;
    paidCourseId?: string;
    paidCourseTitle?: string;
    linkedCheckoutPlanId?: CheckoutPlanTargetId;
    studentName?: string;
    studentEmail?: string;
    orderId?: string;
  }
): {
  nextState: StudentPortalState;
  unlockedCourseIds: string[];
  primaryCourseId: string;
} {
  const targetCourseIds = mapPaymentTargetToStudentCourseIds({
    planId: params.planId,
    paidCourseId: params.paidCourseId,
    linkedCheckoutPlanId: params.linkedCheckoutPlanId,
  });

  let working: StudentPortalState = {
    ...state,
    nameAr: params.studentName?.trim() ? params.studentName.trim() : state.nameAr,
    email: params.studentEmail?.trim() ? params.studentEmail.trim() : state.email,
  };

  for (const cid of targetCourseIds) {
    working = enrollStudentInCourse(working, cid);
  }

  working = {
    ...working,
    enrolledCourses: working.enrolledCourses.map((enr) =>
      targetCourseIds.includes(enr.courseId)
        ? {
            ...enr,
            lastActivityLabelAr: 'مفتوح بالكامل بعد الدفع — جاهز لمتابعة الدروس',
          }
        : enr
    ),
  };

  const unlockedTokens = new Set<string>(working.unlockedPaidCourseIds ?? []);
  if (params.paidCourseId) unlockedTokens.add(params.paidCourseId);
  if (params.planId) unlockedTokens.add(params.planId);
  if (params.linkedCheckoutPlanId) unlockedTokens.add(params.linkedCheckoutPlanId);

  const mappedPaidCardByPlan: Record<CheckoutPlanTargetId, string> = {
    'starter-toolkit': 'paid-starter-toolkit',
    'advanced-self': 'paid-pmo-scale',
    'advanced-cohort': 'paid-growth-cohort',
  };
  const planKey = params.planId ?? params.linkedCheckoutPlanId;
  if (planKey && mappedPaidCardByPlan[planKey]) {
    unlockedTokens.add(mappedPaidCardByPlan[planKey]);
  }
  for (const cid of targetCourseIds) {
    unlockedTokens.add(cid);
  }

  const orderId = params.orderId?.trim() || `QSH-PAY-${Date.now().toString().slice(-6)}`;
  const existingOrders = working.paidOrders ?? [];
  const nextOrders: UnlockedPaidOrderMeta[] = existingOrders.some((o) => o.orderId === orderId)
    ? existingOrders
    : [
        {
          orderId,
          courseTitle:
            params.paidCourseTitle?.trim() ||
            STUDENT_COURSE_CATALOG.find((c) => c.id === targetCourseIds[0])?.titleAr ||
            'برنامج تدريبي مفتوح',
          planId: params.planId ?? params.linkedCheckoutPlanId,
          paidCourseId: params.paidCourseId,
          unlockedAt: new Date().toISOString(),
        },
        ...existingOrders,
      ].slice(0, 20);

  const nextState: StudentPortalState = {
    ...working,
    unlockedPaidCourseIds: Array.from(unlockedTokens),
    paidOrders: nextOrders,
  };

  saveStudentPortalState(nextState);
  return {
    nextState,
    unlockedCourseIds: targetCourseIds,
    primaryCourseId: targetCourseIds[0] ?? 'growth-masterclass',
  };
}

export function savePendingGatewayUnlock(pending: PendingGatewayUnlock): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PENDING_GATEWAY_UNLOCK_KEY, JSON.stringify(pending));
  } catch {
    // ignore storage errors
  }
}

export function loadPendingGatewayUnlock(): PendingGatewayUnlock | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(PENDING_GATEWAY_UNLOCK_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PendingGatewayUnlock>;
    if (!parsed?.courseId || !parsed?.linkedCheckoutPlanId) return null;
    return parsed as PendingGatewayUnlock;
  } catch {
    return null;
  }
}

export function clearPendingGatewayUnlock(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(PENDING_GATEWAY_UNLOCK_KEY);
  } catch {
    // ignore
  }
}

export function saveStudentPortalState(
  state: StudentPortalState,
  options?: { emitSync?: boolean }
): void {
  if (typeof window === 'undefined') return;
  try {
    const serialized = JSON.stringify(state);
    const existing = window.localStorage.getItem(STUDENT_PORTAL_STORAGE_KEY);
    if (serialized === existing) return;
    window.localStorage.setItem(STUDENT_PORTAL_STORAGE_KEY, serialized);
    if (options?.emitSync !== false) {
      window.dispatchEvent(new CustomEvent(STUDENT_PORTAL_SYNC_EVENT, { detail: state }));
    }
  } catch {
    // ignore storage quota failures
  }
}

export function loadLiveBroadcasts(): LiveBroadcastItem[] {
  if (typeof window === 'undefined') return DEFAULT_LIVE_BROADCASTS;
  try {
    const raw = window.localStorage.getItem(LIVE_BROADCASTS_STORAGE_KEY);
    if (!raw) return DEFAULT_LIVE_BROADCASTS;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return DEFAULT_LIVE_BROADCASTS;
    return parsed as LiveBroadcastItem[];
  } catch {
    return DEFAULT_LIVE_BROADCASTS;
  }
}

export function saveLiveBroadcasts(items: LiveBroadcastItem[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LIVE_BROADCASTS_STORAGE_KEY, JSON.stringify(items));
    window.dispatchEvent(new CustomEvent(LIVE_BROADCASTS_SYNC_EVENT, { detail: items }));
  } catch {
    // ignore storage quota failures
  }
}
