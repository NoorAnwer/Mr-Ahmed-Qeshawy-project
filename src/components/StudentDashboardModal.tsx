import React, { useEffect, useState } from 'react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  GraduationCap,
  LayoutDashboard,
  Loader2,
  LogOut,
  X,
} from 'lucide-react';
import {
  CERTIFICATE_COURSE_CATALOG,
  type CertificateCity,
} from '../lib/certificateGenerator';
import { CertificateGeneratorWidget } from './CertificateGeneratorWidget';
import {
  AuthSplitCard,
  SplitCheckboxLine,
  SplitFieldBox,
} from './AuthSplitCard';
import { signInWithGooglePopup, signOutAdmin } from '../lib/firebase';
import { useSiteContent } from '../context/SiteContentContext';
import {
  buildTraineeProfileFromGoogleUser,
  mapFirebaseAuthErrorToArabic,
  validateTraineeAuthForm,
} from '../lib/adminLoginUtils';

interface StudentDashboardModalProps {
  open: boolean;
  onClose: () => void;
  onGoToPricing: () => void;
  onOpenAdmin?: () => void;
  onOpenFullProfile?: () => void;
}

interface StudentProfile {
  nameAr: string;
  nameEn: string;
  email: string;
  photoURL?: string;
  authProvider: 'gmail' | 'email' | 'demo';
  cohort: string;
  city: CertificateCity;
  completedCourseIds: string[];
  rubricScore: number;
}

const DEMO_STUDENT_PROFILE: StudentProfile = {
  nameAr: 'أحمد سامي المنصوري',
  nameEn: 'Ahmed Samy El-Mansoury',
  email: 'ahmed.mansoury@qeshawy.com',
  authProvider: 'demo',
  cohort: 'الدفعة التطبيقية 2026',
  city: 'الرياض',
  completedCourseIds: ['growth-masterclass', 'meta-attribution'],
  rubricScore: 96,
};

export function StudentDashboardModal({
  open,
  onClose,
  onGoToPricing,
  onOpenAdmin,
  onOpenFullProfile,
}: StudentDashboardModalProps) {
  const { user: firebaseUser, isAdmin } = useSiteContent();
  const [authMode, setAuthMode] = useState<'signup' | 'signin'>('signup');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [optOutEmails, setOptOutEmails] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(true);
  const [fieldErrors, setFieldErrors] = useState<{
    firstName?: string;
    lastName?: string;
    email?: string;
    password?: string;
    terms?: string;
  }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [student, setStudent] = useState<StudentProfile | null>(null);
  const [activeTab, setActiveTab] = useState<'certificate' | 'courses'>('certificate');
  const [selectedCourseId, setSelectedCourseId] = useState<string>('growth-masterclass');

  // Seamlessly hydrate active Firebase Gmail session whenever modal opens or auth state changes
  useEffect(() => {
    if (!firebaseUser) {
      setStudent((prev) => (prev?.authProvider === 'gmail' ? null : prev));
      return;
    }
    const profile = buildTraineeProfileFromGoogleUser(firebaseUser);
    setStudent((prev) => {
      if (prev && prev.authProvider === 'gmail' && prev.email === profile.email) {
        return prev;
      }
      return {
        ...DEMO_STUDENT_PROFILE,
        nameAr: profile.nameAr,
        nameEn: profile.nameEn,
        email: profile.email,
        photoURL: profile.photoURL,
        authProvider: 'gmail',
      };
    });
  }, [firebaseUser]);

  if (!open) return null;

  const handleGoogleSignIn = async () => {
    setFormError(null);
    setFieldErrors({});
    setGoogleLoading(true);
    try {
      const fbUser = await signInWithGooglePopup();
      const profile = buildTraineeProfileFromGoogleUser(fbUser);
      setStudent({
        ...DEMO_STUDENT_PROFILE,
        nameAr: profile.nameAr,
        nameEn: profile.nameEn,
        email: profile.email,
        photoURL: profile.photoURL,
        authProvider: 'gmail',
      });
    } catch (err) {
      setFormError(mapFirebaseAuthErrorToArabic(err));
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const validation = validateTraineeAuthForm({
      mode: authMode,
      firstName,
      lastName,
      email,
      password,
      acceptedTerms,
    });
    setFieldErrors(validation.errors);
    if (!validation.valid) return;

    setSubmitting(true);
    const trimmedEmail = email.trim().toLowerCase();
    const combinedName =
      authMode === 'signup'
        ? `${firstName.trim()} ${lastName.trim()}`.trim()
        : '';
    const fallbackName =
      trimmedEmail
        .split('@')[0]
        ?.replace(/[._-]+/g, ' ')
        .split(/\s+/)
        .filter(Boolean)
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(' ') || DEMO_STUDENT_PROFILE.nameEn;

    setStudent({
      ...DEMO_STUDENT_PROFILE,
      email: trimmedEmail,
      nameAr: combinedName || fallbackName,
      nameEn: combinedName || fallbackName,
      authProvider: 'email',
    });
    setSubmitting(false);
  };

  const handleDemoStudentEnter = () => {
    setFormError(null);
    setFieldErrors({});
    setStudent(DEMO_STUDENT_PROFILE);
  };

  const handleLogout = () => {
    if (student?.authProvider === 'gmail') {
      void signOutAdmin().catch(() => {});
    }
    setStudent(null);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="student-portal-title"
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-950/75 p-2.5 backdrop-blur-xs sm:items-center sm:p-5"
    >
      {!student ? (
        <div className="my-auto w-full max-w-6xl">
          <AuthSplitCard
            testId="trainee-auth-split-card"
            variant="modal"
            headingId="student-portal-title"
            kicker="QESHAWY · SPECIAL COURSE TRAINEE PORTAL"
            heading={authMode === 'signup' ? 'إنشاء حساب متدرب' : 'تسجيل دخول المتدرب'}
            subtitle={
              authMode === 'signup'
                ? 'ابدأ مسارك العملي في دبلومة المسوق الذكي، وتابع تقييماتك وشهاداتك المعتمدة'
                : 'سجّل الدخول بحساب Gmail أو بريدك المسجل للوصول إلى الدورات ومولّد الشهادات'
            }
            modeSwitch={
              <div
                role="tablist"
                aria-label="وضع الدخول للمتدرب"
                className="inline-flex items-center gap-1 rounded-lg border border-black/15 bg-black/[0.03] p-1 dark:border-white/15 dark:bg-white/5"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={authMode === 'signup'}
                  data-testid="trainee-mode-signup"
                  onClick={() => {
                    setAuthMode('signup');
                    setFieldErrors({});
                    setFormError(null);
                  }}
                  className={`cursor-pointer whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                    authMode === 'signup'
                      ? 'bg-black text-white dark:bg-white dark:text-black'
                      : 'text-black/60 hover:text-black dark:text-white/60 dark:hover:text-white'
                  }`}
                >
                  حساب جديد
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={authMode === 'signin'}
                  data-testid="trainee-mode-signin"
                  onClick={() => {
                    setAuthMode('signin');
                    setFieldErrors({});
                    setFormError(null);
                  }}
                  className={`cursor-pointer whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                    authMode === 'signin'
                      ? 'bg-black text-white dark:bg-white dark:text-black'
                      : 'text-black/60 hover:text-black dark:text-white/60 dark:hover:text-white'
                  }`}
                >
                  لدي حساب
                </button>
              </div>
            }
            googleLabel="الدخول عبر Gmail"
            googleLoading={googleLoading}
            googleDisabled={submitting}
            googleTestId="student-google-signin"
            onGoogleClick={handleGoogleSignIn}
            secondaryActionLabel="معاينة خريج معتمد"
            secondaryActionIcon={
              <GraduationCap className="h-4 w-4 text-[#029CE2]" aria-hidden="true" />
            }
            secondaryActionTestId="demo-student-login-btn"
            onSecondaryActionClick={handleDemoStudentEnter}
            errorBanner={formError}
            errorBannerTestId="trainee-login-error"
            onClose={onClose}
            closeAriaLabel="إغلاق بوابة المتدرب"
            showcaseKicker="MODERN GROWTH LAB · 107 LESSONS"
            showcaseLine1="فكّر بالأرقام،"
            showcaseLine2="ونفّذ أسرع."
            showcaseSubcopy="بوابة متدربي دبلومة المسوق الذكي — دخول مباشر عبر حساب Gmail للوصول لأدوات التنفيذ ومشاريع التخرج والشهادات الموثّقة."
            showcaseCtaLabel="استعرض باقات الاشتراك الآن"
            onShowcaseCtaClick={() => {
              onClose();
              onGoToPricing();
            }}
            formContent={
              <form onSubmit={handleFormSubmit} noValidate className="space-y-4">
                {authMode === 'signup' && (
                  <div className="grid gap-4 sm:grid-cols-2">
                    <SplitFieldBox
                      id="trainee-first-name"
                      inputTestId="trainee-first-name-input"
                      label="الاسم الأول"
                      value={firstName}
                      onChange={(val) => {
                        setFirstName(val);
                        if (fieldErrors.firstName) {
                          setFieldErrors((p) => ({ ...p, firstName: undefined }));
                        }
                      }}
                      placeholder="أحمد"
                      autoComplete="given-name"
                      error={fieldErrors.firstName}
                    />
                    <SplitFieldBox
                      id="trainee-last-name"
                      inputTestId="trainee-last-name-input"
                      label="اسم العائلة"
                      value={lastName}
                      onChange={(val) => {
                        setLastName(val);
                        if (fieldErrors.lastName) {
                          setFieldErrors((p) => ({ ...p, lastName: undefined }));
                        }
                      }}
                      placeholder="سامي"
                      autoComplete="family-name"
                      error={fieldErrors.lastName}
                    />
                  </div>
                )}

                <SplitFieldBox
                  id="student-login-email"
                  inputTestId="student-email-input"
                  label="البريد الإلكتروني"
                  type="email"
                  dir="ltr"
                  value={email}
                  onChange={(val) => {
                    setEmail(val);
                    if (fieldErrors.email) {
                      setFieldErrors((p) => ({ ...p, email: undefined }));
                    }
                  }}
                  placeholder="yourname@gmail.com"
                  autoComplete="email"
                  error={fieldErrors.email}
                  errorTestId="student-email-error"
                />

                <SplitFieldBox
                  id="student-login-code"
                  inputTestId="student-password-input"
                  label={authMode === 'signup' ? 'كلمة المرور' : 'كلمة المرور / الرمز'}
                  type="password"
                  dir="ltr"
                  value={password}
                  onChange={(val) => {
                    setPassword(val);
                    if (fieldErrors.password) {
                      setFieldErrors((p) => ({ ...p, password: undefined }));
                    }
                  }}
                  placeholder="••••••••"
                  autoComplete={authMode === 'signup' ? 'new-password' : 'current-password'}
                  error={fieldErrors.password}
                  errorTestId="student-password-error"
                />

                {authMode === 'signup' && (
                  <div className="space-y-3 pt-1">
                    <SplitCheckboxLine
                      checked={optOutEmails}
                      onChange={setOptOutEmails}
                      testId="trainee-optout-checkbox"
                    >
                      لا أرغب في استلام رسائل بريدية حول التحديثات القادمة لدبلومة المسوق الذكي
                    </SplitCheckboxLine>
                    <SplitCheckboxLine
                      checked={acceptedTerms}
                      onChange={(next) => {
                        setAcceptedTerms(next);
                        if (fieldErrors.terms) {
                          setFieldErrors((p) => ({ ...p, terms: undefined }));
                        }
                      }}
                      testId="trainee-terms-checkbox"
                    >
                      بإنشاء الحساب، فإنك توافق على{' '}
                      <span className="font-semibold text-black/80 underline underline-offset-2 dark:text-white/80">
                        شروط الاستخدام
                      </span>{' '}
                      و{' '}
                      <span className="font-semibold text-black/80 underline underline-offset-2 dark:text-white/80">
                        سياسة الخصوصية
                      </span>
                    </SplitCheckboxLine>
                    {fieldErrors.terms && (
                      <p className="text-xs font-medium text-rose-600 dark:text-rose-400">
                        {fieldErrors.terms}
                      </p>
                    )}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting || googleLoading}
                  data-testid="student-submit-btn"
                  className="mt-5 flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-[10px] border border-black/40 bg-black text-base font-semibold text-white transition-colors hover:bg-black/85 disabled:cursor-not-allowed disabled:opacity-60 dark:border-white/40 dark:bg-white dark:text-black dark:hover:bg-white/85"
                >
                  {submitting ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : null}
                  <span>
                    {authMode === 'signup'
                      ? 'إنشاء الحساب والدخول للبوابة'
                      : 'تسجيل الدخول إلى لوحة المتدرب'}
                  </span>
                </button>
              </form>
            }
          />
        </div>
      ) : (
        <div
          dir="rtl"
          className="relative my-4 w-full max-w-5xl rounded-[24px] border border-slate-200 bg-white p-5 text-[#0F172A] shadow-2xl transition-all dark:border-slate-800 dark:bg-[#0F172A] dark:text-[#F8FAFC] sm:p-7"
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق بوابة المتدرب"
            className="absolute left-5 top-5 inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-slate-200 text-[#475569] hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
          </button>

          <div data-testid="student-dashboard-shell" className="space-y-6">
            {/* Authenticated Student Header */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4 pl-12 dark:border-slate-800">
              <div className="flex items-center gap-3.5">
                {student.photoURL ? (
                  <img
                    src={student.photoURL}
                    alt={student.nameAr}
                    referrerPolicy="no-referrer"
                    className="h-12 w-12 rounded-full border border-slate-200 object-cover dark:border-slate-700"
                  />
                ) : null}
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#475569] dark:text-slate-400">
                    <span>لوحة المتدرب</span>
                    <span aria-hidden="true">·</span>
                    <span>{student.cohort}</span>
                    <span aria-hidden="true">·</span>
                    <span>{student.city}</span>
                    {student.authProvider === 'gmail' && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-[#029CE2] dark:text-[#38BDF8]">
                          موثّق عبر Gmail
                        </span>
                      </>
                    )}
                  </div>
                  <h3
                    id="student-portal-title"
                    className="mt-1 text-xl font-bold text-[#0F172A] dark:text-[#F8FAFC]"
                  >
                    أهلاً، {student.nameAr}
                  </h3>
                  <p
                    dir="ltr"
                    className="font-mono-num text-right text-xs text-[#64748B] dark:text-slate-400"
                  >
                    {student.email} · Capstone Rubric {student.rubricScore}/100
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div
                  role="tablist"
                  aria-label="أقسام لوحة المتدرب"
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-[#F8FAFC] p-1 dark:border-slate-700 dark:bg-slate-900"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'certificate'}
                    onClick={() => setActiveTab('certificate')}
                    className={`inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                      activeTab === 'certificate'
                        ? 'bg-[#0F172A] text-[#F8FAFC] dark:bg-[#F8FAFC] dark:text-[#0F172A]'
                        : 'text-[#475569] dark:text-slate-300'
                    }`}
                  >
                    <Award className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>مولّد الشهادة المعتمدة</span>
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'courses'}
                    onClick={() => setActiveTab('courses')}
                    className={`inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                      activeTab === 'courses'
                        ? 'bg-[#0F172A] text-[#F8FAFC] dark:bg-[#F8FAFC] dark:text-[#0F172A]'
                        : 'text-[#475569] dark:text-slate-300'
                    }`}
                  >
                    <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>دوراتي المكتملة ({student.completedCourseIds.length})</span>
                  </button>
                </div>

                {onOpenFullProfile && (
                  <button
                    type="button"
                    data-testid="student-open-full-profile-btn"
                    onClick={onOpenFullProfile}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#029CE2] px-3 py-1.5 text-xs font-bold text-white transition hover:bg-[#0284C7]"
                  >
                    <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>صفحة بروفايل الطالب الكاملة</span>
                  </button>
                )}

                {isAdmin && onOpenAdmin && (
                  <button
                    type="button"
                    data-testid="student-open-admin-btn"
                    onClick={onOpenAdmin}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#029CE2] px-3 py-1.5 text-xs font-bold text-white transition hover:bg-[#0284C7]"
                  >
                    <LayoutDashboard className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>لوحة المدرب والإدارة</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-[#475569] hover:text-[#0F172A] dark:border-slate-700 dark:text-slate-300 dark:hover:text-white"
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>خروج</span>
                </button>
              </div>
            </div>

            {activeTab === 'courses' ? (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {CERTIFICATE_COURSE_CATALOG.map((course) => {
                  const completed = student.completedCourseIds.includes(course.id);
                  return (
                    <div
                      key={course.id}
                      className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-[#F8FAFC] p-5 dark:border-slate-800 dark:bg-slate-900/70"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 text-xs text-[#475569] dark:text-slate-400">
                          <span className="font-mono-num font-bold">{course.code}</span>
                          <span className="inline-flex items-center gap-1 font-semibold text-[#0F172A] dark:text-slate-200">
                            {completed ? (
                              <>
                                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>مكتمل 100%</span>
                              </>
                            ) : (
                              <span>قيد الدراسة · 45%</span>
                            )}
                          </span>
                        </div>
                        <h4 className="mt-2 text-base font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                          {course.titleAr}
                        </h4>
                        <p className="mt-1 text-xs text-[#475569] dark:text-slate-400">
                          {course.titleEn} · {course.creditHours} ساعة تدريبية
                        </p>
                      </div>

                      <div className="mt-4 border-t border-slate-200 pt-3 dark:border-slate-800">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedCourseId(course.id);
                            setActiveTab('certificate');
                          }}
                          className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#0F172A] px-4 py-2 text-xs font-bold text-[#F8FAFC] hover:opacity-90 dark:bg-[#F8FAFC] dark:text-[#0F172A]"
                        >
                          <Award className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>فتح الشهادة في المولّد التفاعلي</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <CertificateGeneratorWidget
                key={selectedCourseId}
                mode="student"
                initialStudentName={student.nameAr}
                initialStudentNameEn={student.nameEn}
                initialCity={student.city}
                initialCourseId={selectedCourseId}
                initialRubricScore={student.rubricScore}
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
