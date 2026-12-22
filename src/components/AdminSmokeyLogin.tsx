import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Eye,
  Loader2,
  LogOut,
} from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';
import { sendAdminPasswordReset } from '../lib/firebase';
import {
  mapFirebaseAuthErrorToArabic,
  validateAdminLoginInput,
} from '../lib/adminLoginUtils';
import {
  AuthSplitCard,
  SplitCheckboxLine,
  SplitFieldBox,
} from './AuthSplitCard';

export interface AdminSmokeyLoginProps {
  onBackToSite: () => void;
  onEnterPreview: () => void;
}

export function AdminSmokeyLogin({
  onBackToSite,
  onEnterPreview,
}: AdminSmokeyLoginProps) {
  const {
    user,
    authReady,
    isAdmin,
    signInAdmin,
    signInAdminWithEmail,
    signOut,
  } = useSiteContent();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberSession, setRememberSession] = useState(true);
  const [fieldErrors, setFieldErrors] = useState<{
    email?: string;
    password?: string;
  }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [infoNotice, setInfoNotice] = useState<string | null>(null);
  const [submittingEmail, setSubmittingEmail] = useState(false);
  const [submittingGoogle, setSubmittingGoogle] = useState(false);
  const [resettingPassword, setResettingPassword] = useState(false);

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setInfoNotice(null);

    const validation = validateAdminLoginInput(email, password);
    setFieldErrors(validation.errors);
    if (!validation.valid) return;

    setSubmittingEmail(true);
    try {
      const ok = await signInAdminWithEmail(email, password);
      if (!ok) {
        setFormError(
          'تم تسجيل الدخول، ولكن هذا البريد غير مُدرج ضمن حسابات إدارة مختبر القيشاوي المعتمدة.'
        );
      }
    } catch (err) {
      setFormError(mapFirebaseAuthErrorToArabic(err));
    } finally {
      setSubmittingEmail(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setFormError(null);
    setInfoNotice(null);
    setSubmittingGoogle(true);
    try {
      const ok = await signInAdmin();
      if (!ok) {
        setFormError(
          'تم فتح حساب Gmail بنجاح، ولكن هذا البريد غير مصرح له بصلاحيات المدرب / مدير النظام.'
        );
      }
    } catch (err) {
      setFormError(mapFirebaseAuthErrorToArabic(err));
    } finally {
      setSubmittingGoogle(false);
    }
  };

  const handleForgotPassword = async () => {
    setFormError(null);
    setInfoNotice(null);
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed)) {
      setFieldErrors((prev) => ({
        ...prev,
        email: 'أدخل بريدك الإلكتروني أولاً لإرسال رابط استعادة كلمة المرور.',
      }));
      return;
    }
    setResettingPassword(true);
    try {
      await sendAdminPasswordReset(trimmed);
      setInfoNotice(
        `تم إرسال رابط إعادة تعيين كلمة المرور إلى ${trimmed} (تحقق من البريد الوارد أو الرسائل غير المرغوب فيها).`
      );
    } catch (err) {
      setFormError(mapFirebaseAuthErrorToArabic(err));
    } finally {
      setResettingPassword(false);
    }
  };

  const nonAdminAlert =
    user && !isAdmin ? (
      <div
        role="alert"
        className="mb-4 rounded-[10px] border border-amber-500/40 bg-amber-500/10 p-3.5 text-xs leading-relaxed text-amber-800 dark:text-amber-200"
      >
        <div className="flex items-start gap-2.5">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <div className="space-y-2">
            <p>
              أنت مسجّل حالياً بحساب{' '}
              <span dir="ltr" className="font-mono-num font-semibold">
                {user.email}
              </span>{' '}
              وهو غير مضاف كمدير نظام.
            </p>
            <button
              type="button"
              onClick={() => void signOut()}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-500/15 px-3 py-1.5 font-semibold transition hover:bg-amber-500/25"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>تسجيل الخروج وتبديل الحساب</span>
            </button>
          </div>
        </div>
      </div>
    ) : null;

  return (
    <main>
      <AuthSplitCard
        testId="admin-smokey-login"
        variant="page"
        kicker="QESHAWY · TRAINER & ADMIN STUDIO"
        heading="بوابة المدرب والإدارة"
        subtitle="سجّل الدخول بحساب Gmail المعتمد لإدارة دبلومة المسوق الذكي والأسعار والعملاء وتحليلات السوشيال"
        googleLabel="الدخول عبر Gmail"
        googleLoading={submittingGoogle}
        googleDisabled={submittingEmail || !authReady}
        googleTestId="admin-google-signin"
        onGoogleClick={handleGoogleSignIn}
        secondaryActionLabel="معاينة بوضع القراءة"
        secondaryActionIcon={
          <Eye className="h-4 w-4 text-[#029CE2]" aria-hidden="true" />
        }
        secondaryActionTestId="admin-preview-enter"
        onSecondaryActionClick={onEnterPreview}
        topAlertSlot={nonAdminAlert}
        errorBanner={formError}
        errorBannerTestId="admin-login-error"
        infoBanner={infoNotice}
        showcaseKicker="SPECIAL COURSE · MODERN GROWTH LAB"
        showcaseLine1="فكّر أسرع،"
        showcaseLine2="وابنِ بدقة."
        showcaseSubcopy="تحكّم كامل في 10 أجزاء و107 دروس، أكواد الخصم والتسويق بالعمولة، وبيانات المتدربين من مكان واحد."
        showcaseCtaLabel="العودة إلى الموقع الرئيسي"
        showcaseCtaIcon={
          <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
        }
        onShowcaseCtaClick={onBackToSite}
        formContent={
          !authReady ? (
            <div className="flex flex-col items-center justify-center gap-3 py-10 text-black/60 dark:text-white/60">
              <Loader2 className="h-7 w-7 animate-spin text-[#029CE2]" aria-hidden="true" />
              <p className="text-sm">جارٍ التحقق من جلسة الإدارة…</p>
            </div>
          ) : (
            <form onSubmit={handleEmailSubmit} noValidate className="space-y-4">
              <SplitFieldBox
                id="admin_floating_email"
                label="بريد الإدارة"
                type="email"
                dir="ltr"
                autoComplete="email"
                value={email}
                placeholder="admin@gmail.com"
                onChange={(val) => {
                  setEmail(val);
                  if (fieldErrors.email) {
                    setFieldErrors((prev) => ({ ...prev, email: undefined }));
                  }
                }}
                error={fieldErrors.email}
                errorTestId="admin-login-email-error"
              />

              <SplitFieldBox
                id="admin_floating_password"
                label="كلمة المرور"
                type="password"
                dir="ltr"
                autoComplete="current-password"
                value={password}
                placeholder="••••••••••••"
                onChange={(val) => {
                  setPassword(val);
                  if (fieldErrors.password) {
                    setFieldErrors((prev) => ({ ...prev, password: undefined }));
                  }
                }}
                error={fieldErrors.password}
                errorTestId="admin-login-password-error"
              />

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <SplitCheckboxLine
                  checked={rememberSession}
                  onChange={setRememberSession}
                >
                  إبقاء جلسة المدرب مفعّلة على هذا الجهاز
                </SplitCheckboxLine>

                <button
                  type="button"
                  disabled={resettingPassword}
                  onClick={handleForgotPassword}
                  className="cursor-pointer text-xs font-semibold text-[#029CE2] transition hover:underline disabled:opacity-60 dark:text-[#38BDF8]"
                >
                  {resettingPassword
                    ? 'جارٍ الإرسال…'
                    : 'نسيت كلمة المرور؟'}
                </button>
              </div>

              <button
                type="submit"
                disabled={submittingEmail || submittingGoogle}
                data-testid="admin-login-submit"
                className="mt-5 flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-[10px] border border-black/40 bg-black text-base font-semibold text-white transition-colors hover:bg-black/85 disabled:cursor-not-allowed disabled:opacity-60 dark:border-white/40 dark:bg-white dark:text-black dark:hover:bg-white/85"
              >
                {submittingEmail ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    <span>جارٍ تسجيل الدخول…</span>
                  </>
                ) : (
                  <span>تسجيل الدخول إلى لوحة التحكم</span>
                )}
              </button>
            </form>
          )
        }
        footerSlot={
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-black/10 pt-4 text-[11px] text-black/50 dark:border-white/10 dark:text-white/50">
            <span>مع القيشاوي… التسويق أسهل لما تمشيه صح</span>
            <span dir="ltr" className="font-mono-num">
              Cairo · Riyadh · Dubai · © 2026 Qeshawy
            </span>
          </div>
        }
      />
    </main>
  );
}
