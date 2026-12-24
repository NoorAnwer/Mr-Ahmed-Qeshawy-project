import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  ExternalLink,
  Globe,
  GraduationCap,
  LayoutDashboard,
  Lock,
  Moon,
  Play,
  Radio,
  RotateCcw,
  Send,
  Sparkles,
  Sun,
  Unlock,
  Users,
  Video,
  X,
  Youtube,
} from 'lucide-react';
import {
  LIVE_BROADCASTS_SYNC_EVENT,
  STUDENT_COURSE_CATALOG,
  STUDENT_PORTAL_SYNC_EVENT,
  advanceCourseLesson,
  computeStudentOverviewMetrics,
  createDefaultStudentPortalState,
  enrollStudentInCourse,
  evaluateCertificateUnlock,
  getRecommendedCoursesForStudent,
  loadLiveBroadcasts,
  loadStudentPortalState,
  saveStudentPortalState,
  submitCourseAssignment,
  type LiveBroadcastItem,
  type StudentPortalState,
} from '../lib/studentPortal';
import { CertificateGeneratorWidget } from '../components/CertificateGeneratorWidget';
import { CertificatePreviewModal } from '../components/CertificatePreviewModal';
import { StudentProgressAnalyticsChart } from '../components/StudentProgressAnalyticsChart';
import { UnlockedCoursePlayerModal } from '../components/UnlockedCoursePlayerModal';
import {
  CERTIFICATE_COURSE_CATALOG,
  buildCertificateRecord,
  type CertificateRecord,
} from '../lib/certificateGenerator';
import { areCourseAssignmentsCompleted } from '../lib/studentAnalytics';
import { useSiteContent } from '../context/SiteContentContext';
import { useLanguage } from '../context/LanguageContext';
import {
  translateCertificateEligibilityReason,
  translateLiveBroadcast,
  translateStudentAssignment,
  translateStudentCatalogItem,
} from '../lib/i18n';
import { buildTraineeProfileFromGoogleUser } from '../lib/adminLoginUtils';
import type { CheckoutPlan } from '../lib/pricing';
import type { SiteTheme } from '../lib/themeMode';

export interface StudentProfilePageProps {
  siteTheme: SiteTheme;
  onToggleTheme: () => void;
  onBackToSite: () => void;
  onOpenCheckout: (planId: CheckoutPlan['id']) => void;
  initialFocusedCourseId?: string | null;
  onClearFocusedCourse?: () => void;
}

type StudentViewTab =
  | 'overview'
  | 'courses'
  | 'assignments'
  | 'certificates'
  | 'live'
  | 'recommended';

export function StudentProfilePage({
  siteTheme,
  onToggleTheme,
  onBackToSite,
  onOpenCheckout,
  initialFocusedCourseId = null,
  onClearFocusedCourse,
}: StudentProfilePageProps) {
  const { user: firebaseUser } = useSiteContent();
  const { lang, dir, isEn, toggleLang } = useLanguage();
  const BackArrow = isEn ? ArrowLeft : ArrowRight;
  const ForwardArrow = isEn ? ArrowRight : ArrowLeft;

  const [portal, setPortal] = useState<StudentPortalState>(() => loadStudentPortalState());
  const [liveBroadcasts, setLiveBroadcasts] = useState<LiveBroadcastItem[]>(() =>
    loadLiveBroadcasts()
  );
  const [activeTab, setActiveTab] = useState<StudentViewTab>(() =>
    initialFocusedCourseId ? 'courses' : 'overview'
  );
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [activeCertificateCourseId, setActiveCertificateCourseId] = useState<string | null>(
    null
  );
  const [certPreviewModal, setCertPreviewModal] = useState<{
    courseId: string;
    triggeredByAssignment: boolean;
  } | null>(null);
  const [playerCourseId, setPlayerCourseId] = useState<string | null>(null);
  const [assignmentDrafts, setAssignmentDrafts] = useState<Record<string, string>>({});
  const [platformLiveRoom, setPlatformLiveRoom] = useState<LiveBroadcastItem | null>(null);
  const [liveQuestion, setLiveQuestion] = useState('');
  const [liveQuestionsFeed, setLiveQuestionsFeed] = useState<
    Array<{ id: string; author: string; text: string; time: string }>
  >([
    {
      id: 'q-1',
      author: 'نورة القحطاني · الرياض',
      text: 'هل نبدأ بتوسيع الميزانية عند استقرار ROAS لـ 3 أيام أم 5 أيام؟',
      time: 'منذ 4 دقائق',
    },
    {
      id: 'q-2',
      author: 'كريم المنصور · القاهرة',
      text: 'تم تطبيق ربط Conversions API وارتفع Event Match Quality إلى 8.4.',
      time: 'منذ دقيقتين',
    },
  ]);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  // Sync Firebase authenticated user name/email if signed in
  useEffect(() => {
    if (!firebaseUser) return;
    const profile = buildTraineeProfileFromGoogleUser(firebaseUser);
    setPortal((prev) => {
      if (prev.email === profile.email && prev.nameAr === profile.nameAr) return prev;
      const next = {
        ...prev,
        nameAr: profile.nameAr,
        nameEn: profile.nameEn,
        email: profile.email,
      };
      saveStudentPortalState(next);
      return next;
    });
  }, [firebaseUser]);

  // Persist student portal updates locally without echoing sync events back into self
  useEffect(() => {
    saveStudentPortalState(portal, { emitSync: false });
  }, [portal]);

  // Listen to live broadcast updates and external payment course unlock updates
  useEffect(() => {
    const syncLive = () => setLiveBroadcasts(loadLiveBroadcasts());
    const syncPortal = () => {
      const next = loadStudentPortalState();
      setPortal((prev) =>
        JSON.stringify(prev) === JSON.stringify(next) ? prev : next
      );
    };
    window.addEventListener(LIVE_BROADCASTS_SYNC_EVENT, syncLive);
    window.addEventListener(STUDENT_PORTAL_SYNC_EVENT, syncPortal);
    window.addEventListener('storage', syncLive);
    window.addEventListener('storage', syncPortal);
    return () => {
      window.removeEventListener(LIVE_BROADCASTS_SYNC_EVENT, syncLive);
      window.removeEventListener(STUDENT_PORTAL_SYNC_EVENT, syncPortal);
      window.removeEventListener('storage', syncLive);
      window.removeEventListener('storage', syncPortal);
    };
  }, []);

  // Automatically focus newly purchased/unlocked course when redirected from Checkout/Payment Gateway
  useEffect(() => {
    if (!initialFocusedCourseId) return;
    const next = loadStudentPortalState();
    setPortal((prev) =>
      JSON.stringify(prev) === JSON.stringify(next) ? prev : next
    );
    setActiveTab('courses');
    setPlayerCourseId(initialFocusedCourseId);
    setStatusNotice(
      isEn
        ? 'Course unlocked successfully after payment — you can explore all lessons now.'
        : 'تم تفعيل وفتح الكورس بنجاح بعد الدفع — يمكنك استعراض الدروس الآن.'
    );
    onClearFocusedCourse?.();
  }, [initialFocusedCourseId, isEn, onClearFocusedCourse]);

  const overview = useMemo(() => computeStudentOverviewMetrics(portal), [portal]);
  const recommendedCourses = useMemo(
    () => getRecommendedCoursesForStudent(portal.enrolledCourses),
    [portal.enrolledCourses]
  );

  const activeLiveNow = useMemo(
    () => liveBroadcasts.filter((b) => b.status === 'live'),
    [liveBroadcasts]
  );

  const showToast = (msg: string) => {
    setStatusNotice(msg);
    window.setTimeout(() => {
      setStatusNotice((curr) => (curr === msg ? null : curr));
    }, 4500);
  };

  const handleAdvanceLesson = (courseId: string) => {
    const prevEnr = portal.enrolledCourses.find((c) => c.courseId === courseId);
    const beforeUnlocked = prevEnr
      ? evaluateCertificateUnlock(prevEnr, portal.assignments).unlocked
      : false;
    const next = advanceCourseLesson(portal, courseId);
    const nextEnr = next.enrolledCourses.find((c) => c.courseId === courseId);
    const afterUnlocked = nextEnr
      ? evaluateCertificateUnlock(nextEnr, next.assignments).unlocked
      : false;

    setPortal(next);

    if (!beforeUnlocked && afterUnlocked) {
      showToast(
        isEn
          ? 'Congratulations! Requirements complete — your verified certificate with serial code is now unlocked.'
          : 'تهانينا! أكملت المتطلبات وتم فتح شهادتك المعتمدة بالكود الرسمي.'
      );
      setCertPreviewModal({ courseId, triggeredByAssignment: false });
    }
  };

  const handleSubmitAssignment = (assignmentId: string) => {
    const note = assignmentDrafts[assignmentId];
    const target = portal.assignments.find((a) => a.id === assignmentId);
    const beforeEnr = target
      ? portal.enrolledCourses.find((c) => c.courseId === target.courseId)
      : null;
    const beforeUnlocked = beforeEnr
      ? evaluateCertificateUnlock(beforeEnr, portal.assignments).unlocked
      : false;
    const beforeAllCourseAsgnsDone = target
      ? areCourseAssignmentsCompleted(portal, target.courseId)
      : false;

    const next = submitCourseAssignment(portal, assignmentId, note);

    const afterEnr = target
      ? next.enrolledCourses.find((c) => c.courseId === target.courseId)
      : null;
    const afterUnlocked = afterEnr
      ? evaluateCertificateUnlock(afterEnr, next.assignments).unlocked
      : false;
    const afterAllCourseAsgnsDone = target
      ? areCourseAssignmentsCompleted(next, target.courseId)
      : false;

    setPortal(next);

    const shouldTriggerModal = Boolean(
      target && !beforeAllCourseAsgnsDone && afterAllCourseAsgnsDone
    );

    if (!beforeUnlocked && afterUnlocked) {
      showToast(
        isEn
          ? 'Awesome! Assignment approved and your verified certificate with QR code is now unlocked.'
          : 'ممتاز! تم اعتماد التكليف وفتح شهادتك المعتمدة باسمك وكود التحقق.'
      );
    } else if (shouldTriggerModal) {
      showToast(
        isEn
          ? 'All assignments completed! Your digital certificate preview is now open.'
          : 'تم إكمال جميع التكليفات! تم فتح معاينة شهادتك الرقمية بالكود ورمز QR.'
      );
    } else {
      showToast(
        isEn
          ? 'Assignment submitted and approved in your training profile.'
          : 'تم تسليم التكليف واعتماده بنجاح في ملفك التدريبي.'
      );
    }

    if (shouldTriggerModal && target) {
      setCertPreviewModal({
        courseId: target.courseId,
        triggeredByAssignment: true,
      });
    }
  };

  const handleInstantEnroll = (courseId: string) => {
    const item = STUDENT_COURSE_CATALOG.find((c) => c.id === courseId);
    setPortal((prev) => enrollStudentInCourse(prev, courseId));
    if (item) {
      showToast(
        isEn
          ? `Enrollment activated for "${item.titleEn}" and added to My Courses.`
          : `تم تفعيل اشتراكك في «${item.titleAr}» وإضافته إلى كورساتك.`
      );
    }
  };

  const handleCopyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      window.setTimeout(() => setCopiedCode((c) => (c === code ? null : c)), 2200);
    } catch {
      setCopiedCode(code);
    }
  };

  const handleResetDemo = () => {
    const fresh = createDefaultStudentPortalState({
      nameAr: portal.nameAr,
      nameEn: portal.nameEn,
      email: portal.email,
      city: portal.city,
    });
    setPortal(fresh);
    showToast(
      isEn
        ? 'Demo student progress has been reset to defaults.'
        : 'تمت إعادة ضبط حالة التقدم التجريبية للمتدرب.'
    );
  };

  const handleSendLiveQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    const text = liveQuestion.trim();
    if (!text) return;
    setLiveQuestionsFeed((prev) => [
      {
        id: `q-${Date.now()}`,
        author: `${isEn ? portal.nameEn : portal.nameAr} · ${portal.city}`,
        text,
        time: isEn ? 'Just now' : 'الآن',
      },
      ...prev,
    ]);
    setLiveQuestion('');
  };

  const navItems: Array<{
    id: StudentViewTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: string;
  }> = [
    { id: 'overview', label: isEn ? 'Overview' : 'نظرة عامة', icon: LayoutDashboard },
    {
      id: 'courses',
      label: isEn ? 'My Courses' : 'كورساتي المسجلة',
      icon: BookOpen,
      badge: String(overview.enrolledCount),
    },
    {
      id: 'assignments',
      label: isEn ? 'Assignments & Tasks' : 'التكليفات والمهام',
      icon: ClipboardCheck,
      badge: `${overview.completedAssignmentsCount}/${overview.totalAssignmentsCount}`,
    },
    {
      id: 'certificates',
      label: isEn ? 'Verified Certificates' : 'الشهادات المعتمدة',
      icon: Award,
      badge: String(overview.unlockedCertificatesCount),
    },
    {
      id: 'live',
      label: isEn ? 'Live Sessions' : 'البث المباشر واللايف',
      icon: Radio,
      badge:
        activeLiveNow.length > 0
          ? isEn
            ? `${activeLiveNow.length} LIVE`
            : `${activeLiveNow.length} مباشر`
          : undefined,
    },
    {
      id: 'recommended',
      label: isEn ? 'Recommended for You' : 'كورسات مقترحة لك',
      icon: Sparkles,
      badge: recommendedCourses.length > 0 ? String(recommendedCourses.length) : undefined,
    },
  ];

  const activeCertRecord = activeCertificateCourseId
    ? portal.issuedCertificates[activeCertificateCourseId] ?? null
    : null;

  const displayName = isEn ? portal.nameEn : portal.nameAr;

  return (
    <div
      dir={dir}
      data-testid="student-profile-dashboard"
      className="min-h-screen bg-[#F8FAFC] text-[#0F172A] transition-colors duration-300 dark:bg-[#090F1D] dark:text-[#F8FAFC]"
    >
      {/* Top Workspace Header (Breadcrumb + Student Identity + Language + Theme + Site Return) */}
      <header className="sticky top-0 z-40 border-b border-slate-200/85 bg-white/88 backdrop-blur-xl dark:border-slate-800/85 dark:bg-[#0F172A]/88">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={onBackToSite}
              className="inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#029CE2]"
              aria-label={isEn ? 'Back to Qeshawy website' : 'العودة إلى موقع Qeshawy'}
            >
              <span
                dir="ltr"
                className="font-mono-num text-base font-extrabold tracking-tight"
                style={{ color: '#029CE2' }}
              >
                QESHAWY
              </span>
            </button>
            <span className="hidden text-slate-300 sm:inline dark:text-slate-600" aria-hidden="true">
              /
            </span>
            <span className="hidden truncate text-sm font-bold text-[#0F172A] sm:inline dark:text-[#F8FAFC]">
              {isEn ? 'Student Profile & Dashboard' : 'بروفايل ولوحة المتدرب'}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              data-testid="student-lang-switch-btn"
              onClick={toggleLang}
              aria-label={
                isEn
                  ? 'Switch application language to Arabic'
                  : 'تبديل لغة الموقع إلى الإنجليزية'
              }
              title={isEn ? 'Switch to Arabic' : 'التبديل إلى الإنجليزية'}
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-[#0F172A] transition-colors hover:border-[#029CE2] hover:text-[#029CE2] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            >
              <Globe className="h-3.5 w-3.5 text-[#029CE2]" aria-hidden="true" />
              <span>{lang === 'ar' ? 'الإنجليزية' : 'Arabic'}</span>
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={
                siteTheme === 'dark'
                  ? isEn
                    ? 'Switch to light mode'
                    : 'التبديل للوضع النهاري'
                  : isEn
                    ? 'Switch to dark mode'
                    : 'التبديل للوضع الليلي'
              }
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-white text-[#475569] transition-colors hover:text-[#0F172A] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:text-white"
            >
              {siteTheme === 'dark' ? (
                <Sun className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              data-testid="student-back-to-site-btn"
              onClick={onBackToSite}
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border border-slate-200 bg-white px-4 text-xs font-bold text-[#0F172A] transition-colors hover:border-[#029CE2] hover:text-[#029CE2] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            >
              <BackArrow className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isEn ? 'Back to Site' : 'العودة للموقع'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Split Workspace: Sidebar (270px) + Fluid Content Area */}
      <div className="mx-auto flex max-w-[1440px] flex-col gap-6 px-4 py-6 sm:px-6 lg:flex-row lg:px-8 lg:py-8">
        {/* Sidebar */}
        <aside className="w-full shrink-0 lg:w-[270px]">
          <div className="qeshawy-glass-panel rounded-2xl p-5 lg:sticky lg:top-24">
            {/* Student Profile Summary */}
            <div className="flex items-center gap-3.5 border-b border-slate-200/80 pb-4 dark:border-slate-800">
              <div
                aria-hidden="true"
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#029CE2] to-[#10B981] text-base font-extrabold text-white shadow-sm"
              >
                {displayName
                  .split(/\s+/)
                  .slice(0, 2)
                  .map((w) => w[0])
                  .join(' ')}
              </div>
              <div className="min-w-0">
                <p
                  data-testid="student-profile-name"
                  className="truncate text-sm font-extrabold text-[#0F172A] dark:text-[#F8FAFC]"
                >
                  {displayName}
                </p>
                <p className="truncate text-xs text-[#475569] dark:text-slate-400">
                  {isEn ? 'Applied Cohort 2026' : portal.cohort}
                </p>
                <p
                  dir="ltr"
                  className="font-mono-num mt-0.5 text-start text-[11px] font-semibold text-[#029CE2]"
                >
                  {portal.studentId}
                </p>
              </div>
            </div>

            {/* Overall Progress Bar */}
            <div className="mt-4 border-b border-slate-200/80 pb-4 dark:border-slate-800">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#475569] dark:text-slate-300">
                  {isEn ? 'Overall Study Progress' : 'إجمالي التقدّم الدراسي'}
                </span>
                <span dir="ltr" className="font-mono-num font-extrabold text-[#10B981]">
                  {overview.overallProgressPct}%
                </span>
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                <div
                  className="h-full rounded-full bg-gradient-to-l from-[#10B981] to-[#029CE2] transition-all duration-300"
                  style={{ width: `${overview.overallProgressPct}%` }}
                />
              </div>
              <p className="mt-2 text-[11px] text-[#64748B] dark:text-slate-400">
                {isEn
                  ? `${overview.completedLessonsTotal} of ${overview.totalLessonsAll} lessons · ${overview.unlockedCertificatesCount} unlocked`
                  : `${overview.completedLessonsTotal} من ${overview.totalLessonsAll} درس · ${overview.unlockedCertificatesCount} شهادة مفتوحة`}
              </p>
            </div>

            {/* Sidebar Navigation */}
            <nav
              aria-label={isEn ? 'Student portal sections' : 'أقسام بروفايل المتدرب'}
              className="mt-4 space-y-1"
            >
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    data-testid={`student-nav-${item.id}`}
                    onClick={() => setActiveTab(item.id)}
                    className={`flex w-full cursor-pointer items-center justify-between rounded-xl px-3.5 py-2.5 text-start text-xs font-bold transition-colors ${
                      active
                        ? 'bg-[#029CE2] text-white shadow-xs'
                        : 'text-[#475569] hover:bg-slate-100 hover:text-[#0F172A] dark:text-slate-300 dark:hover:bg-slate-800/70 dark:hover:text-white'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span className="whitespace-nowrap">{item.label}</span>
                    </span>
                    {item.badge && (
                      <span
                        className={`font-mono-num text-[11px] font-bold ${
                          active ? 'text-white/90' : 'text-[#029CE2] dark:text-[#38BDF8]'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            <div className="mt-5 border-t border-slate-200/80 pt-4 dark:border-slate-800">
              <button
                type="button"
                onClick={handleResetDemo}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white/75 px-3 py-2 text-[11px] font-semibold text-[#475569] transition-colors hover:text-[#0F172A] dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-400 dark:hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{isEn ? 'Reset Demo Progress' : 'إعادة ضبط بيانات المعاينة'}</span>
              </button>
            </div>
          </div>
        </aside>

        {/* Main Content Viewport */}
        <main className="min-w-0 flex-1 space-y-6">
          {/* Live Feedback Notice */}
          {statusNotice && (
            <div
              role="status"
              data-testid="student-status-notice"
              className="flex items-center justify-between gap-3 rounded-2xl border border-[#10B981]/35 bg-[#10B981]/10 px-4 py-3 text-xs font-bold text-[#059669] dark:text-[#34D399]"
            >
              <span className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{statusNotice}</span>
              </span>
              <button
                type="button"
                onClick={() => setStatusNotice(null)}
                aria-label={isEn ? 'Dismiss notice' : 'إغلاق الإشعار'}
                className="cursor-pointer opacity-70 hover:opacity-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          {/* LIVE BROADCASTS ALERT STRIP (Social Media Live + Platform Native Live) */}
          {activeLiveNow.length > 0 && (activeTab === 'overview' || activeTab === 'live') && (
            <section
              aria-label={isEn ? 'Live broadcast alerts' : 'تنبيهات البث المباشر الآن'}
              data-testid="student-live-alerts"
              className="grid grid-cols-1 gap-4 xl:grid-cols-2"
            >
              {activeLiveNow.map((rawBroadcast) => {
                const broadcast = translateLiveBroadcast(rawBroadcast, lang);
                return (
                  <div
                    key={broadcast.id}
                    data-testid={`live-broadcast-card-${broadcast.id}`}
                    className="rounded-2xl p-[1.5px]"
                    style={{
                      background: broadcast.isPlatformNative
                        ? 'linear-gradient(135deg, #10B981 0%, #029CE2 100%)'
                        : 'linear-gradient(135deg, #EF4444 0%, #029CE2 100%)',
                    }}
                  >
                    <div className="flex h-full flex-col justify-between gap-4 rounded-[14.5px] bg-white/95 p-5 backdrop-blur-xl dark:bg-[#0F172A]/95">
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <span
                            className={`inline-flex items-center gap-1.5 font-extrabold ${
                              broadcast.isPlatformNative
                                ? 'text-[#10B981]'
                                : 'text-rose-600 dark:text-rose-400'
                            }`}
                          >
                            {broadcast.isPlatformNative ? (
                              <Video className="h-4 w-4 shrink-0" aria-hidden="true" />
                            ) : (
                              <Youtube className="h-4 w-4 shrink-0" aria-hidden="true" />
                            )}
                            <span>
                              {isEn ? 'LIVE NOW' : 'LIVE الآن'} · {broadcast.channelLabelAr}
                            </span>
                          </span>
                          <span
                            dir="ltr"
                            className="font-mono-num inline-flex items-center gap-1 text-[11px] font-semibold text-[#475569] dark:text-slate-300"
                          >
                            <Users className="h-3.5 w-3.5" aria-hidden="true" />
                            {broadcast.viewerCount}
                          </span>
                        </div>
                        <h2 className="mt-2.5 text-base font-extrabold leading-snug text-[#0F172A] dark:text-[#F8FAFC]">
                          {broadcast.titleAr}
                        </h2>
                        <p className="mt-1.5 text-xs leading-relaxed text-[#475569] dark:text-slate-300">
                          {broadcast.subtitleAr}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/80 pt-3.5 dark:border-slate-800">
                        <span className="text-[11px] font-medium text-[#64748B] dark:text-slate-400">
                          {broadcast.hostNameAr} · {broadcast.startedOrScheduledLabelAr}
                        </span>

                        {broadcast.isPlatformNative ? (
                          <button
                            type="button"
                            data-testid="join-platform-live-btn"
                            onClick={() => setPlatformLiveRoom(rawBroadcast)}
                            className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full bg-[#10B981] px-4 py-2 text-xs font-bold text-[#0F172A] transition-all hover:brightness-105"
                          >
                            <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                            <span>{isEn ? 'Join Platform Live Room' : 'انضم للبث داخل المنصة'}</span>
                          </button>
                        ) : (
                          <a
                            href={broadcast.watchUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            data-testid="watch-social-live-link"
                            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-[#029CE2] px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-[#0284C7]"
                          >
                            <span>
                              {isEn ? 'Watch Social Live Stream' : 'شاهد البث على السوشيال ميديا'}
                            </span>
                            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </section>
          )}

          {/* KPI METRIC ROW (Overview) */}
          {activeTab === 'overview' && (
            <section
              aria-label={isEn ? 'Student progress summary' : 'ملخص إنجازات الطالب'}
              className="grid grid-cols-2 gap-4 xl:grid-cols-4"
            >
              <div className="qeshawy-glass-panel rounded-2xl p-4">
                <p className="text-xs font-medium text-[#475569] dark:text-slate-400">
                  {isEn ? 'Enrolled Courses' : 'الكورسات المسجل بها'}
                </p>
                <p
                  dir="ltr"
                  data-testid="student-kpi-enrolled"
                  className="font-mono-num mt-1.5 text-start text-2xl font-extrabold text-[#0F172A] dark:text-[#F8FAFC]"
                >
                  {overview.enrolledCount}
                </p>
                <p className="mt-1 text-[11px] text-[#64748B] dark:text-slate-400">
                  {isEn
                    ? `Out of ${STUDENT_COURSE_CATALOG.length} available tracks`
                    : `من أصل ${STUDENT_COURSE_CATALOG.length} برامج متاحة`}
                </p>
              </div>

              <div className="qeshawy-glass-panel rounded-2xl p-4">
                <p className="text-xs font-medium text-[#475569] dark:text-slate-400">
                  {isEn ? 'Overall Completion' : 'نسبة الإنجاز الكلية'}
                </p>
                <p
                  dir="ltr"
                  data-testid="student-kpi-progress"
                  className="font-mono-num mt-1.5 text-start text-2xl font-extrabold text-[#029CE2]"
                >
                  {overview.overallProgressPct}%
                </p>
                <p className="mt-1 text-[11px] text-[#64748B] dark:text-slate-400">
                  {isEn
                    ? `${overview.completedLessonsTotal} / ${overview.totalLessonsAll} lessons completed`
                    : `${overview.completedLessonsTotal} / ${overview.totalLessonsAll} درس مكتمل`}
                </p>
              </div>

              <div className="qeshawy-glass-panel rounded-2xl p-4">
                <p className="text-xs font-medium text-[#475569] dark:text-slate-400">
                  {isEn ? 'Approved Assignments' : 'التكليفات المعتمدة'}
                </p>
                <p
                  dir="ltr"
                  data-testid="student-kpi-assignments"
                  className="font-mono-num mt-1.5 text-start text-2xl font-extrabold text-[#0F172A] dark:text-[#F8FAFC]"
                >
                  {overview.completedAssignmentsCount} / {overview.totalAssignmentsCount}
                </p>
                <p className="mt-1 text-[11px] text-[#64748B] dark:text-slate-400">
                  {isEn ? 'Required to unlock verified certificates' : 'مطلوبة لفتح الشهادة المعتمدة'}
                </p>
              </div>

              <div className="qeshawy-glass-panel rounded-2xl p-4">
                <p className="text-xs font-medium text-[#475569] dark:text-slate-400">
                  {isEn ? 'Unlocked Certificates' : 'الشهادات المفتوحة'}
                </p>
                <p
                  dir="ltr"
                  data-testid="student-kpi-certificates"
                  className="font-mono-num mt-1.5 text-start text-2xl font-extrabold text-[#10B981]"
                >
                  {overview.unlockedCertificatesCount}
                </p>
                <p className="mt-1 text-[11px] text-[#64748B] dark:text-slate-400">
                  {isEn ? 'Verified with your name & unique QR serial' : 'موثّقة باسمك وكود تحقق فريد'}
                </p>
              </div>
            </section>
          )}

          {/* REAL-TIME PROGRESS ANALYTICS CHART (MODULES, SCORES, VELOCITY) */}
          {activeTab === 'overview' && (
            <StudentProgressAnalyticsChart portal={portal} />
          )}

          {/* ENROLLED COURSES & PROGRESS TRACKER */}
          {(activeTab === 'overview' || activeTab === 'courses') && (
            <section
              aria-label={isEn ? 'My enrolled courses and progress' : 'كورساتي المسجلة وتقدم الدراسة'}
              data-testid="student-enrolled-courses"
              className="space-y-4"
            >
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h2 className="text-lg font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                    {isEn ? 'My Enrolled Courses & Progress' : 'كورساتي المسجلة ونسبة التقدم'}
                  </h2>
                  <p className="text-xs text-[#475569] dark:text-slate-400">
                    {isEn
                      ? 'Complete all lessons and required assignments to unlock your official certificate with your name and verification serial.'
                      : 'أكمل جميع دروس الكورس والتكليفات الخاصة به لفتح شهادتك الرسمية باسمك وكود التحقق.'}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
                {portal.enrolledCourses.map((enrollment) => {
                  const rawMeta = STUDENT_COURSE_CATALOG.find((c) => c.id === enrollment.courseId);
                  if (!rawMeta) return null;
                  const meta = translateStudentCatalogItem(rawMeta, lang);
                  const eligibility = evaluateCertificateUnlock(enrollment, portal.assignments);
                  const cert = portal.issuedCertificates[enrollment.courseId];
                  const pendingCourseAssignments = portal.assignments.filter(
                    (a) => a.courseId === enrollment.courseId && a.status === 'pending'
                  );

                  return (
                    <article
                      key={enrollment.courseId}
                      data-testid={`enrolled-course-card-${enrollment.courseId}`}
                      className="qeshawy-glass-panel flex flex-col justify-between rounded-2xl p-5 sm:p-6"
                    >
                      <div>
                        {/* Header Metadata */}
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <span className="font-semibold text-[#029CE2]">
                            {meta.categoryAr} ·{' '}
                            <span dir="ltr" className="font-mono-num">
                              {meta.code}
                            </span>
                          </span>
                          <span
                            data-testid={`cert-lock-state-${enrollment.courseId}`}
                            className={`inline-flex items-center gap-1 font-bold ${
                              eligibility.unlocked
                                ? 'text-[#10B981]'
                                : 'text-amber-600 dark:text-amber-400'
                            }`}
                          >
                            {eligibility.unlocked ? (
                              <>
                                <Unlock className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>{isEn ? 'Certificate Unlocked' : 'الشهادة مفتوحة'}</span>
                              </>
                            ) : (
                              <>
                                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>{isEn ? 'Certificate Locked' : 'الشهادة مقفلة'}</span>
                              </>
                            )}
                          </span>
                        </div>

                        <h3 className="mt-2 text-base font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                          {isEn ? meta.titleEn : meta.titleAr}
                        </h3>
                        <p className="mt-1 text-xs text-[#64748B] dark:text-slate-400">
                          {isEn ? 'Active in Student Portal' : enrollment.lastActivityLabelAr}
                        </p>

                        {/* Lesson Progress Bar */}
                        <div className="mt-4">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-medium text-[#475569] dark:text-slate-300">
                              {isEn
                                ? `Lesson Progress (${enrollment.completedLessons} of ${enrollment.totalLessons})`
                                : `تقدم الدروس (${enrollment.completedLessons} من ${enrollment.totalLessons})`}
                            </span>
                            <span dir="ltr" className="font-mono-num font-extrabold text-[#029CE2]">
                              {eligibility.lessonsPct}%
                            </span>
                          </div>
                          <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                            <div
                              className="h-full rounded-full transition-all duration-300"
                              style={{
                                width: `${eligibility.lessonsPct}%`,
                                background: eligibility.unlocked
                                  ? 'linear-gradient(90deg, #10B981, #029CE2)'
                                  : '#029CE2',
                              }}
                            />
                          </div>
                        </div>

                        {/* Assignments & Certificate Gate Checklist */}
                        <div className="mt-4 rounded-xl border border-slate-200/80 bg-white/70 p-3.5 text-xs dark:border-slate-800 dark:bg-slate-900/60">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-semibold text-[#0F172A] dark:text-slate-200">
                              {isEn ? 'Assignments' : 'التكليفات'}: {eligibility.completedAssignments} /{' '}
                              {eligibility.totalAssignments}
                            </span>
                            <span dir="ltr" className="font-mono-num text-[11px] text-[#64748B] dark:text-slate-400">
                              Rubric {enrollment.rubricScore}/100
                            </span>
                          </div>
                          <p className="mt-1.5 text-[11px] leading-relaxed text-[#475569] dark:text-slate-300">
                            {translateCertificateEligibilityReason(eligibility, lang)}
                          </p>

                          {cert && eligibility.unlocked && (
                            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/80 pt-2.5 dark:border-slate-800">
                              <span className="text-[11px] font-bold text-[#10B981]">
                                {isEn ? 'Certificate Serial:' : 'كود الشهادة:'}
                              </span>
                              <span
                                dir="ltr"
                                data-testid={`course-cert-code-${enrollment.courseId}`}
                                className="font-mono-num text-xs font-extrabold text-[#0F172A] dark:text-white"
                              >
                                {cert.serial}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Course Action Controls */}
                      <div className="mt-5 flex flex-wrap items-center gap-2.5 border-t border-slate-200/80 pt-4 dark:border-slate-800">
                        <button
                          type="button"
                          data-testid={`open-unlocked-course-player-${enrollment.courseId}`}
                          onClick={() => setPlayerCourseId(enrollment.courseId)}
                          className="inline-flex cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-[#029CE2]/40 bg-[#029CE2]/10 px-4 py-2.5 text-xs font-bold text-[#0284C7] transition-colors hover:bg-[#029CE2] hover:text-white dark:text-[#38BDF8]"
                        >
                          <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{isEn ? 'Open Course Lessons' : 'دخول دروس الكورس'}</span>
                        </button>

                        {eligibility.remainingLessons > 0 && (
                          <button
                            type="button"
                            data-testid={`complete-next-lesson-${enrollment.courseId}`}
                            onClick={() => handleAdvanceLesson(enrollment.courseId)}
                            className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-[#029CE2] px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#0284C7]"
                          >
                            <Play className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{isEn ? 'Complete Next Lesson' : 'إكمال الدرس التالي'}</span>
                          </button>
                        )}

                        {pendingCourseAssignments.length > 0 && (
                          <button
                            type="button"
                            data-testid={`quick-submit-assignment-${enrollment.courseId}`}
                            onClick={() => handleSubmitAssignment(pendingCourseAssignments[0].id)}
                            className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-[#10B981]/50 bg-[#10B981]/12 px-4 py-2.5 text-xs font-bold text-[#059669] transition-colors hover:bg-[#10B981]/20 dark:text-[#34D399]"
                          >
                            <ClipboardCheck className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{isEn ? 'Submit Required Task' : 'تسليم التكليف المطلوب'}</span>
                          </button>
                        )}

                        {eligibility.unlocked && cert ? (
                          <button
                            type="button"
                            data-testid={`open-cert-preview-${enrollment.courseId}`}
                            onClick={() => {
                              setCertPreviewModal({
                                courseId: enrollment.courseId,
                                triggeredByAssignment: false,
                              });
                            }}
                            className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-[#10B981] px-4 py-2.5 text-xs font-bold text-[#0F172A] transition-all hover:brightness-105"
                          >
                            <Award className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{isEn ? 'View & Download Certificate' : 'عرض وتحميل الشهادة'}</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled
                            className="inline-flex cursor-not-allowed items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-slate-200 bg-slate-100 px-4 py-2.5 text-xs font-semibold text-slate-400 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-500"
                          >
                            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{isEn ? 'Certificate Locked' : 'الشهادة مقفلة'}</span>
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          )}

          {/* ASSIGNMENTS TAB */}
          {activeTab === 'assignments' && (
            <section
              aria-label={isEn ? 'Required practical assignments' : 'التكليفات العملية المطلوبة'}
              data-testid="student-assignments-section"
              className="space-y-4"
            >
              <div>
                <h2 className="text-lg font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                  {isEn ? 'Applied Assignments & Graduation Rubrics' : 'التكليفات العملية وتقييمات التخرج'}
                </h2>
                <p className="text-xs text-[#475569] dark:text-slate-400">
                  {isEn
                    ? 'Completing practical deliverables is mandatory to unlock your verified credential for each course.'
                    : 'إتمام التكليفات شرط أساسي لفتح الشهادة المعتمدة لكل كورس.'}
                </p>
              </div>

              <div className="space-y-3.5">
                {portal.assignments.map((rawAsgn) => {
                  const asgn = translateStudentAssignment(rawAsgn, lang);
                  const courseMeta = STUDENT_COURSE_CATALOG.find((c) => c.id === asgn.courseId);
                  const isDone = asgn.status === 'approved' || asgn.status === 'submitted';
                  return (
                    <div
                      key={asgn.id}
                      data-testid={`assignment-row-${asgn.id}`}
                      className="qeshawy-glass-panel rounded-2xl p-5"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="max-w-2xl">
                          <div className="flex flex-wrap items-center gap-2 text-xs text-[#475569] dark:text-slate-400">
                            <span className="font-semibold text-[#029CE2]">
                              {courseMeta
                                ? isEn
                                  ? courseMeta.titleEn
                                  : courseMeta.titleAr
                                : asgn.courseId}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>
                              {isEn ? `Weight ${asgn.weightPct}%` : `الوزن ${asgn.weightPct}%`}
                            </span>
                          </div>
                          <h3 className="mt-1.5 text-sm font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                            {asgn.titleAr}
                          </h3>
                          <p className="mt-1 text-xs text-[#475569] dark:text-slate-300">
                            {asgn.deliverableHintAr}
                          </p>
                        </div>
                        <span
                          className={`inline-flex items-center gap-1 text-xs font-bold ${
                            isDone ? 'text-[#10B981]' : 'text-amber-600 dark:text-amber-400'
                          }`}
                        >
                          {isDone ? (
                            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                          ) : (
                            <Lock className="h-4 w-4" aria-hidden="true" />
                          )}
                          <span>{asgn.dueLabelAr}</span>
                        </span>
                      </div>

                      {!isDone && (
                        <div className="mt-4 flex flex-col gap-2.5 border-t border-slate-200/80 pt-4 sm:flex-row dark:border-slate-800">
                          <input
                            type="text"
                            aria-label={
                              isEn
                                ? `Submission link or summary for ${asgn.titleAr}`
                                : `رابط أو ملخص تسليم ${asgn.titleAr}`
                            }
                            value={assignmentDrafts[asgn.id] ?? ''}
                            onChange={(e) =>
                              setAssignmentDrafts((prev) => ({
                                ...prev,
                                [asgn.id]: e.target.value,
                              }))
                            }
                            placeholder={
                              isEn
                                ? 'Paste your Google Sheet link or practical summary...'
                                : 'أضف رابط ملف الشيت أو ملخص التطبيق العملي...'
                            }
                            className="flex-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs text-[#0F172A] placeholder:text-slate-400 focus:border-[#029CE2] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                          />
                          <button
                            type="button"
                            data-testid={`submit-assignment-btn-${asgn.id}`}
                            onClick={() => handleSubmitAssignment(asgn.id)}
                            className="inline-flex cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-[#10B981] px-5 py-2.5 text-xs font-bold text-[#0F172A] transition-all hover:brightness-105"
                          >
                            <Send className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{isEn ? 'Submit Assignment' : 'تسليم التكليف الآن'}</span>
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* CERTIFICATES VAULT (LOCKED VS UNLOCKED + OFFICIAL CODE & PREVIEW) */}
          {(activeTab === 'overview' || activeTab === 'certificates') && (
            <section
              aria-label={isEn ? 'Verified certificates vault' : 'خزنة الشهادات المعتمدة'}
              data-testid="student-certificates-section"
              className="space-y-4"
            >
              <div>
                <h2 className="text-lg font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                  {isEn
                    ? 'My Verified Certificates (Lock Status & Serial Code)'
                    : 'شهاداتي المعتمدة (حالة القفل والتحقق بالكود)'}
                </h2>
                <p className="text-xs text-[#475569] dark:text-slate-400">
                  {isEn
                    ? 'Certificates stay automatically locked until you complete 100% of lessons and assignments, then unlock with your name and official verification serial.'
                    : 'تبقى الشهادة مقفلة تلقائياً حتى إتمام 100% من الدروس والتكليفات، ثم تظهر باسمك وكودك التسلسلي الرسمي.'}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
                {portal.enrolledCourses.map((enrollment) => {
                  const meta = STUDENT_COURSE_CATALOG.find((c) => c.id === enrollment.courseId);
                  if (!meta) return null;
                  const eligibility = evaluateCertificateUnlock(enrollment, portal.assignments);
                  const cert = portal.issuedCertificates[enrollment.courseId];

                  return (
                    <div
                      key={enrollment.courseId}
                      data-testid={`certificate-vault-card-${enrollment.courseId}`}
                      className={`rounded-2xl border p-5 transition-all ${
                        eligibility.unlocked && cert
                          ? 'border-[#10B981]/45 bg-gradient-to-br from-white via-[#F8FAFC] to-[#10B981]/[0.07] dark:from-[#0F172A] dark:via-[#111C31] dark:to-[#10B981]/[0.1]'
                          : 'border-slate-200/90 bg-slate-100/75 dark:border-slate-800 dark:bg-slate-900/55'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <span
                            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${
                              eligibility.unlocked
                                ? 'bg-[#10B981]/15 text-[#10B981]'
                                : 'bg-slate-200/90 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                            }`}
                          >
                            {eligibility.unlocked ? (
                              <GraduationCap className="h-5 w-5" aria-hidden="true" />
                            ) : (
                              <Lock className="h-5 w-5" aria-hidden="true" />
                            )}
                          </span>
                          <div>
                            <p className="text-xs font-bold text-[#029CE2]">
                              {isEn ? meta.titleEn : meta.titleAr}
                            </p>
                            <p className="mt-0.5 text-sm font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                              {eligibility.unlocked
                                ? isEn
                                  ? `Issued to: ${portal.nameEn}`
                                  : `معتمدة باسم: ${portal.nameAr}`
                                : isEn
                                  ? 'Locked Certificate — Pending Completion'
                                  : 'شهادة مقفلة بانتظار الإكمال'}
                            </p>
                          </div>
                        </div>
                      </div>

                      {eligibility.unlocked && cert ? (
                        <div className="mt-4 space-y-3 border-t border-slate-200/80 pt-3.5 dark:border-slate-800">
                          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                            <span className="text-[#475569] dark:text-slate-300">
                              {isEn ? 'Certificate Holder (EN):' : 'الاسم بالإنجليزية:'}
                            </span>
                            <span dir="ltr" className="font-semibold text-[#0F172A] dark:text-white">
                              {cert.studentNameEn}
                            </span>
                          </div>
                          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                            <span className="text-[#475569] dark:text-slate-300">
                              {isEn ? 'Verification Serial:' : 'كود التحقق الرسمي:'}
                            </span>
                            <div className="flex items-center gap-2">
                              <span
                                dir="ltr"
                                data-testid={`unlocked-cert-serial-${enrollment.courseId}`}
                                className="font-mono-num rounded-lg border border-[#029CE2]/30 bg-[#029CE2]/10 px-2.5 py-1 text-xs font-extrabold text-[#029CE2]"
                              >
                                {cert.serial}
                              </span>
                              <button
                                type="button"
                                onClick={() => handleCopyCode(cert.serial)}
                                aria-label={isEn ? 'Copy certificate serial' : 'نسخ كود الشهادة'}
                                className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-[#475569] hover:text-[#0F172A] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                              >
                                {copiedCode === cert.serial ? (
                                  <Check className="h-3.5 w-3.5 text-[#10B981]" />
                                ) : (
                                  <Copy className="h-3.5 w-3.5" />
                                )}
                              </button>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() =>
                              setActiveCertificateCourseId(
                                activeCertificateCourseId === enrollment.courseId
                                  ? null
                                  : enrollment.courseId
                              )
                            }
                            className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#0F172A] px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#029CE2] dark:bg-[#029CE2] dark:hover:bg-[#0284C7]"
                          >
                            <Award className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>
                              {activeCertificateCourseId === enrollment.courseId
                                ? isEn
                                  ? 'Hide Certificate Preview'
                                  : 'إخفاء معاينة الشهادة'
                                : isEn
                                  ? 'Open Certificate to Download & Print'
                                  : 'فتح الشهادة للتحميل والطباعة'}
                            </span>
                          </button>
                        </div>
                      ) : (
                        <div className="mt-4 border-t border-slate-200/80 pt-3.5 text-xs text-[#475569] dark:border-slate-800 dark:text-slate-400">
                          <p>{translateCertificateEligibilityReason(eligibility, lang)}</p>
                          <div className="mt-2.5 flex items-center gap-3 text-[11px] font-semibold">
                            <span>
                              {isEn ? 'Lessons' : 'الدروس'}: {eligibility.lessonsPct}%
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>
                              {isEn ? 'Assignments' : 'التكليفات'}: {eligibility.completedAssignments}/
                              {eligibility.totalAssignments}
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Interactive Certificate Generator & Printable Official Preview */}
              {activeCertRecord && activeCertificateCourseId && (
                <div className="qeshawy-glass-panel rounded-3xl p-6">
                  <div className="mb-4 flex items-center justify-between border-b border-slate-200 pb-3 dark:border-slate-800">
                    <div>
                      <p className="text-xs font-bold text-[#10B981]">
                        {isEn
                          ? `Verified Completion Certificate · Serial ${activeCertRecord.serial}`
                          : `شهادة إتمام موثّقة · كود ${activeCertRecord.serial}`}
                      </p>
                      <h3 className="text-base font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                        {isEn
                          ? 'Preview & Download Your Official Credential'
                          : 'معاينة وتحميل شهادتك الرسمية'}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveCertificateCourseId(null)}
                      aria-label={isEn ? 'Close certificate preview' : 'إغلاق معاينة الشهادة'}
                      className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-slate-200 text-slate-500 hover:text-slate-900 dark:border-slate-700 dark:text-slate-300"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                  <CertificateGeneratorWidget
                    key={activeCertificateCourseId}
                    mode="student"
                    initialStudentName={portal.nameAr}
                    initialStudentNameEn={portal.nameEn}
                    initialCity={portal.city}
                    initialCourseId={activeCertificateCourseId}
                    initialRubricScore={activeCertRecord.rubricScore}
                  />
                </div>
              )}
            </section>
          )}

          {/* LIVE BROADCASTS FULL TAB (Social Media + Platform Scheduled/Live) */}
          {activeTab === 'live' && (
            <section
              aria-label={isEn ? 'Live broadcast schedule' : 'جدول البث المباشر'}
              className="space-y-4"
            >
              <div>
                <h2 className="text-lg font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                  {isEn
                    ? 'Platform & Social Media Live Schedule'
                    : 'جدول البث المباشر على المنصة والسوشيال ميديا'}
                </h2>
                <p className="text-xs text-[#475569] dark:text-slate-400">
                  {isEn
                    ? 'Any live session launched by Eng. Ahmed Qeshawy inside the platform or on YouTube, Instagram & TikTok appears here immediately.'
                    : 'تظهر لك هنا فوراً أي جلسة لايف يطلقها م. أحمد القيشاوي داخل المنصة أو على يوتيوب وإنستغرام وتيك توك.'}
                </p>
              </div>
              <div className="space-y-3">
                {liveBroadcasts
                  .filter((b) => b.status === 'scheduled')
                  .map((rawItem) => {
                    const item = translateLiveBroadcast(rawItem, lang);
                    return (
                      <div
                        key={item.id}
                        className="qeshawy-glass-panel flex flex-col justify-between gap-4 rounded-2xl p-5 sm:flex-row sm:items-center"
                      >
                        <div>
                          <p className="text-xs font-bold text-[#029CE2]">
                            {item.channelLabelAr} · {item.startedOrScheduledLabelAr}
                          </p>
                          <h3 className="mt-1 text-sm font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                            {item.titleAr}
                          </h3>
                          <p className="mt-1 text-xs text-[#475569] dark:text-slate-300">
                            {item.subtitleAr}
                          </p>
                        </div>
                        <a
                          href={item.watchUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-[#029CE2]/40 bg-[#029CE2]/10 px-4 py-2 text-xs font-bold text-[#029CE2] transition-colors hover:bg-[#029CE2] hover:text-white"
                        >
                          <span>{isEn ? 'Follow Channel' : 'متابعة القناة'}</span>
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      </div>
                    );
                  })}
              </div>
            </section>
          )}

          {/* RECOMMENDED COURSES UPSELL SECTION */}
          {(activeTab === 'overview' || activeTab === 'recommended') && (
            <section
              aria-label={isEn ? 'Recommended courses for you' : 'كورسات مقترحة لك'}
              data-testid="student-recommended-courses"
              className="space-y-4"
            >
              <div>
                <p className="text-xs font-bold text-[#029CE2]">
                  {isEn ? 'Personalized Track Recommendations' : 'توصيات مخصصة لمسارك التدريبي'}
                </p>
                <h2 className="mt-1 text-lg font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                  {isEn
                    ? 'Recommended Courses to Level Up Your Growth System'
                    : 'كورسات مقترحة لك لتكمل رحلتك الاحترافية'}
                </h2>
                <p className="text-xs text-[#475569] dark:text-slate-400">
                  {isEn
                    ? 'Based on your current progress, these programs multiply your execution ROI.'
                    : 'بناءً على تقدمك الحالي، هذه البرامج غير المشترك بها ستضاعف أثر نتائجك — ما رأيك بالانضمام لها؟'}
                </p>
              </div>

              {recommendedCourses.length === 0 ? (
                <div className="qeshawy-glass-panel rounded-2xl p-6 text-center">
                  <CheckCircle2
                    className="mx-auto h-8 w-8 text-[#10B981]"
                    aria-hidden="true"
                  />
                  <h3 className="mt-2 text-base font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                    {isEn
                      ? 'Awesome! You are enrolled in all currently available Qeshawy Lab tracks.'
                      : 'رائع! أنت مشترك في جميع برامج مختبر القيشاوي المتاحة حالياً'}
                  </h3>
                  <p className="mt-1 text-xs text-[#475569] dark:text-slate-300">
                    {isEn
                      ? 'Manage all lessons, tasks, and verified credentials from "My Courses".'
                      : 'يمكنك متابعة جميع دروسك وتكليفاتك وشهاداتك من تبويب «كورساتي المسجلة».'}
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
                  {recommendedCourses.map((rawCourse) => {
                    const course = translateStudentCatalogItem(rawCourse, lang);
                    return (
                      <article
                        key={course.id}
                        data-testid={`recommended-course-card-${course.id}`}
                        className="rounded-2xl p-[1.5px]"
                        style={{
                          background:
                            'linear-gradient(135deg, rgba(2,156,226,0.55) 0%, rgba(16,185,129,0.55) 100%)',
                        }}
                      >
                        <div className="flex h-full flex-col justify-between rounded-[14.5px] bg-white/95 p-5 backdrop-blur-xl dark:bg-[#0F172A]/95">
                          <div>
                            <div className="flex items-center justify-between gap-2 text-xs">
                              <span className="font-bold text-[#029CE2]">
                                {isEn ? 'Recommended' : 'مقترح لك'} · {course.categoryAr}
                              </span>
                              <span
                                dir="ltr"
                                className="font-mono-num text-sm font-extrabold text-[#0F172A] dark:text-white"
                              >
                                ${course.priceUsd}
                              </span>
                            </div>
                            <h3 className="mt-2 text-base font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                              {isEn ? course.titleEn : course.titleAr}
                            </h3>
                            <p className="mt-1.5 text-xs leading-relaxed text-[#475569] dark:text-slate-300">
                              {course.recommendationReasonAr}
                            </p>
                            <ul className="mt-3.5 space-y-1.5 text-xs text-[#334155] dark:text-slate-200">
                              {course.outcomesAr.map((out) => (
                                <li key={out} className="flex items-center gap-2">
                                  <CheckCircle2
                                    className="h-3.5 w-3.5 shrink-0 text-[#10B981]"
                                    aria-hidden="true"
                                  />
                                  <span>{out}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          <div className="mt-5 flex flex-wrap items-center gap-2.5 border-t border-slate-200/80 pt-4 dark:border-slate-800">
                            <button
                              type="button"
                              onClick={() => onOpenCheckout(course.checkoutPlanId)}
                              className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-[#029CE2] px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#0284C7]"
                            >
                              <span>{isEn ? 'Enroll Now' : 'اشترك الآن'}</span>
                              <ForwardArrow className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              data-testid={`instant-enroll-btn-${course.id}`}
                              onClick={() => handleInstantEnroll(course.id)}
                              className="inline-flex cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-[#0F172A] transition-colors hover:border-[#10B981] hover:text-[#059669] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                            >
                              <span>{isEn ? 'Add to My Courses (Demo)' : 'إضافة لكورساتي (تجربة)'}</span>
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          )}
        </main>
      </div>

      {/* PLATFORM NATIVE LIVE ROOM MODAL */}
      {platformLiveRoom && (() => {
        const liveModalData = translateLiveBroadcast(platformLiveRoom, lang);
        return (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="platform-live-room-title"
            data-testid="platform-live-room-modal"
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"
            onClick={() => setPlatformLiveRoom(null)}
          >
            <div
              className="w-full max-w-4xl overflow-hidden rounded-3xl border border-slate-700 bg-[#0F172A] text-[#F8FAFC] shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-4 border-b border-slate-800 p-5">
                <div>
                  <p className="inline-flex items-center gap-2 text-xs font-bold text-[#10B981]">
                    <Radio className="h-4 w-4" aria-hidden="true" />
                    <span>
                      {isEn
                        ? `Platform Live Room · ${liveModalData.viewerCount} trainees connected`
                        : `بث مباشر داخل المنصة · ${liveModalData.viewerCount} متدرب متصل`}
                    </span>
                  </p>
                  <h3 id="platform-live-room-title" className="mt-1 text-lg font-extrabold">
                    {liveModalData.titleAr}
                  </h3>
                </div>
                <button
                  type="button"
                  data-testid="close-platform-live-room"
                  onClick={() => setPlatformLiveRoom(null)}
                  aria-label={isEn ? 'Close live room' : 'إغلاق غرفة البث المباشر'}
                  className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-slate-700 text-slate-300 hover:bg-slate-800 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 gap-5 p-5 lg:grid-cols-12">
                {/* Live Stage Visual */}
                <div className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-gradient-to-br from-[#0B1222] via-[#111C31] to-[#029CE2]/20 p-6 lg:col-span-7">
                  <div>
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#38BDF8]">
                      <Video className="h-4 w-4" aria-hidden="true" />
                      <span>{liveModalData.hostNameAr}</span>
                    </span>
                    <h4 className="mt-3 text-xl font-extrabold leading-snug text-white">
                      {isEn
                        ? 'Live Applied Execution Room — Modern Growth Lab'
                        : 'غرفة التطبيق العملي المباشر — مختبر النمو الحديث'}
                    </h4>
                    <p className="mt-2 text-xs leading-relaxed text-slate-300">
                      {liveModalData.subtitleAr}
                    </p>
                  </div>

                  <div className="mt-8 grid grid-cols-3 gap-3 border-t border-slate-800 pt-4 text-center">
                    <div className="rounded-xl bg-slate-900/80 p-3">
                      <p dir="ltr" className="font-mono-num text-base font-extrabold text-[#10B981]">
                        HD 1080p
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-400">
                        {isEn ? 'Stream Quality' : 'جودة البث'}
                      </p>
                    </div>
                    <div className="rounded-xl bg-slate-900/80 p-3">
                      <p dir="ltr" className="font-mono-num text-base font-extrabold text-[#029CE2]">
                        {liveModalData.viewerCount}
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-400">
                        {isEn ? 'Live Attendees' : 'متدرب بالجلسة'}
                      </p>
                    </div>
                    <div className="rounded-xl bg-slate-900/80 p-3">
                      <p className="text-base font-extrabold text-white">Q&amp;A</p>
                      <p className="mt-0.5 text-[11px] text-slate-400">
                        {isEn ? 'Open Questions' : 'أسئلة مفتوحة'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Live Student Q&A Feed */}
                <div className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/75 p-4 lg:col-span-5">
                  <div>
                    <p className="text-xs font-bold text-slate-200">
                      {isEn ? 'Live Trainee Q&A Feed' : 'أسئلة المتدربين المباشرة'}
                    </p>
                    <div className="mt-3 max-h-52 space-y-2.5 overflow-y-auto">
                      {liveQuestionsFeed.map((item) => (
                        <div
                          key={item.id}
                          className="rounded-xl border border-slate-800 bg-slate-950/70 p-3 text-xs"
                        >
                          <div className="flex items-center justify-between gap-2 text-[11px] text-[#38BDF8]">
                            <span className="font-bold">{item.author}</span>
                            <span className="text-slate-500">{item.time}</span>
                          </div>
                          <p className="mt-1 leading-relaxed text-slate-200">{item.text}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <form onSubmit={handleSendLiveQuestion} className="mt-4 flex gap-2">
                    <input
                      type="text"
                      value={liveQuestion}
                      onChange={(e) => setLiveQuestion(e.target.value)}
                      placeholder={
                        isEn
                          ? 'Ask Eng. Ahmed your question now...'
                          : 'اكتب سؤالك لم. أحمد الآن...'
                      }
                      className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-[#029CE2] focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="inline-flex cursor-pointer items-center justify-center rounded-xl bg-[#029CE2] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#0284C7]"
                    >
                      {isEn ? 'Send' : 'إرسال'}
                    </button>
                  </form>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* INTERACTIVE CERTIFICATE PREVIEW MODAL (AUTO-TRIGGERED ON ASSIGNMENT COMPLETION) */}
      {certPreviewModal && (() => {
        const modalCourseId = certPreviewModal.courseId;
        const enrollment = portal.enrolledCourses.find((c) => c.courseId === modalCourseId);
        const catalogMeta =
          CERTIFICATE_COURSE_CATALOG.find((c) => c.id === modalCourseId) ??
          STUDENT_COURSE_CATALOG.find((c) => c.id === modalCourseId);
        if (!enrollment || !catalogMeta) return null;

        const eligibility = evaluateCertificateUnlock(enrollment, portal.assignments);
        const modalRecord: CertificateRecord =
          portal.issuedCertificates[modalCourseId] ??
          buildCertificateRecord({
            studentName: portal.nameAr,
            studentNameEn: portal.nameEn,
            courseCode: catalogMeta.code,
            courseTitleAr: catalogMeta.titleAr,
            courseTitleEn: catalogMeta.titleEn,
            creditHours: catalogMeta.creditHours,
            rubricScore: enrollment.rubricScore || 94,
            completionDate: new Date().toISOString().slice(0, 10),
            city: portal.city,
            instructorName: 'م. أحمد عمر القيشاوي',
            instructorTitle: 'PMI PMO Specialist · Cambridge TOT',
            styleId: 'slate-obsidian',
          });

        return (
          <CertificatePreviewModal
            certificate={modalRecord}
            isOfficiallyUnlocked={eligibility.unlocked}
            remainingLessons={eligibility.remainingLessons}
            triggeredByAssignmentCompletion={certPreviewModal.triggeredByAssignment}
            onCompleteRemainingLesson={
              eligibility.remainingLessons > 0
                ? () => handleAdvanceLesson(modalCourseId)
                : undefined
            }
            onClose={() => setCertPreviewModal(null)}
          />
        );
      })()}

      {/* UNLOCKED COURSE LESSONS PLAYER MODAL */}
      {playerCourseId && (() => {
        const enr = portal.enrolledCourses.find((c) => c.courseId === playerCourseId);
        if (!enr) return null;
        const eligibility = evaluateCertificateUnlock(enr, portal.assignments);
        return (
          <UnlockedCoursePlayerModal
            courseId={playerCourseId}
            enrollment={enr}
            isCertificateUnlocked={eligibility.unlocked}
            onAdvanceLesson={() => handleAdvanceLesson(playerCourseId)}
            onJumpToAssignments={() => setActiveTab('assignments')}
            onOpenCertificate={() =>
              setCertPreviewModal({
                courseId: playerCourseId,
                triggeredByAssignment: false,
              })
            }
            onClose={() => setPlayerCourseId(null)}
          />
        );
      })()}
    </div>
  );
}
