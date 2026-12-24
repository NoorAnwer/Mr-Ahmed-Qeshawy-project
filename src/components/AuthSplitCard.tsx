import React, { Component, useState, type ReactNode } from 'react';
import { GrainGradient } from '@paper-design/shaders-react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  X,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

interface ShaderBoundaryState {
  hasError: boolean;
}

class GrainShaderBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  ShaderBoundaryState
> {
  state: ShaderBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ShaderBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

export function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09Z"
        fill="#4285F4"
      />
      <path
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23Z"
        fill="#34A853"
      />
      <path
        d="M5.84 14.1c-.22-.66-.35-1.36-.35-2.1s.13-1.44.35-2.1V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l3.66-2.84Z"
        fill="#FBBC05"
      />
      <path
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84C6.71 7.3 9.14 5.38 12 5.38Z"
        fill="#EB4335"
      />
    </svg>
  );
}

export interface SplitFieldBoxProps {
  id: string;
  label: string;
  value: string;
  onChange: (next: string) => void;
  type?: 'text' | 'email' | 'password';
  placeholder?: string;
  dir?: 'rtl' | 'ltr';
  autoComplete?: string;
  error?: string;
  errorTestId?: string;
  inputTestId?: string;
}

export function SplitFieldBox({
  id,
  label,
  value,
  onChange,
  type = 'text',
  placeholder = '',
  dir = 'rtl',
  autoComplete,
  error,
  errorTestId,
  inputTestId,
}: SplitFieldBoxProps) {
  const { isEn } = useLanguage();
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === 'password';
  const resolvedType = isPassword ? (showPassword ? 'text' : 'password') : type;

  return (
    <div>
      <label
        htmlFor={id}
        className={`flex h-14 items-center justify-between gap-3 rounded-[10px] border bg-white px-4 text-sm transition-colors focus-within:border-[#029CE2] dark:bg-white/5 ${
          error
            ? 'border-rose-500/70 dark:border-rose-400/70'
            : 'border-black/20 dark:border-white/15'
        }`}
      >
        <input
          id={id}
          data-testid={inputTestId}
          type={resolvedType}
          dir={dir}
          autoComplete={autoComplete}
          value={value}
          placeholder={placeholder}
          aria-label={label}
          onChange={(event) => onChange(event.target.value)}
          className={`min-w-0 flex-1 truncate bg-transparent text-[15px] font-medium text-[#0F172A] outline-none placeholder:text-black/35 dark:text-white dark:placeholder:text-white/35 ${
            dir === 'ltr' ? 'font-mono-num text-left' : 'text-right'
          }`}
        />

        <div className="flex shrink-0 items-center gap-2">
          {isPassword && (
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={
                isEn
                  ? showPassword
                    ? 'Hide password'
                    : 'Show password'
                  : showPassword
                    ? 'إخفاء كلمة المرور'
                    : 'إظهار كلمة المرور'
              }
              className="rounded-md p-1 text-black/45 transition hover:text-black dark:text-white/45 dark:hover:text-white cursor-pointer"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Eye className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          )}
          <span className="shrink-0 text-xs font-semibold text-black/65 dark:text-white/75">
            {label}
          </span>
        </div>
      </label>
      {error && (
        <p
          data-testid={errorTestId}
          className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400"
        >
          {error}
        </p>
      )}
    </div>
  );
}

export function SplitCheckboxLine({
  checked,
  onChange,
  children,
  testId,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  children: ReactNode;
  testId?: string;
}) {
  return (
    <label className="flex cursor-pointer items-start gap-3 text-xs leading-relaxed text-black/55 dark:text-white/55 sm:text-[13px]">
      <span className="relative mt-0.5 size-4 shrink-0">
        <input
          type="checkbox"
          data-testid={testId}
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          className="peer size-full cursor-pointer appearance-none rounded-[3px] border border-black/30 bg-white checked:border-black checked:bg-black dark:border-white/30 dark:bg-white/5 dark:checked:border-white dark:checked:bg-white"
        />
        <svg
          viewBox="0 0 12 12"
          className="pointer-events-none absolute inset-0 hidden size-full p-0.5 text-white peer-checked:block dark:text-black"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M3 6.2 5 8.1 9 3.9"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <span>{children}</span>
    </label>
  );
}

export interface AuthSplitCardProps {
  /** Wrapper test ID */
  testId: string;
  /** Portal mode: fullscreen page (Admin) or modal-contained (Trainee) */
  variant?: 'page' | 'modal';
  heading: string;
  headingId?: string;
  subtitle: string;
  kicker?: string;
  /** Optional segmented switcher (e.g., Sign In vs Create Account) */
  modeSwitch?: ReactNode;
  /** Primary Gmail / Google sign-in button */
  googleLabel: string;
  googleLoading?: boolean;
  googleDisabled?: boolean;
  googleTestId?: string;
  onGoogleClick: () => void;
  /** Secondary button beside Gmail button (always wired — zero dead clicks) */
  secondaryActionLabel: string;
  secondaryActionIcon?: ReactNode;
  secondaryActionTestId?: string;
  onSecondaryActionClick: () => void;
  /** Inline feedback banners */
  errorBanner?: string | null;
  errorBannerTestId?: string;
  infoBanner?: string | null;
  topAlertSlot?: ReactNode;
  /** Form body */
  formContent: ReactNode;
  /** Right/showcase GrainGradient visual panel */
  showcaseKicker: string;
  showcaseLine1: string;
  showcaseLine2: string;
  showcaseSubcopy: string;
  showcaseCtaLabel: string;
  showcaseCtaIcon?: ReactNode;
  onShowcaseCtaClick: () => void;
  /** Optional GrainGradient shader colors */
  shaderColors?: [string, string, string, string];
  /** Optional close button for modal mode */
  onClose?: () => void;
  closeAriaLabel?: string;
  /** Optional footer strip below form */
  footerSlot?: ReactNode;
}

export function AuthSplitCard({
  testId,
  variant = 'page',
  heading,
  headingId,
  subtitle,
  kicker,
  modeSwitch,
  googleLabel,
  googleLoading = false,
  googleDisabled = false,
  googleTestId,
  onGoogleClick,
  secondaryActionLabel,
  secondaryActionIcon,
  secondaryActionTestId,
  onSecondaryActionClick,
  errorBanner,
  errorBannerTestId,
  infoBanner,
  topAlertSlot,
  formContent,
  showcaseKicker,
  showcaseLine1,
  showcaseLine2,
  showcaseSubcopy,
  showcaseCtaLabel,
  showcaseCtaIcon,
  onShowcaseCtaClick,
  shaderColors = ['#FFFFFF', '#029CE2', '#10B981', '#FFFFFF'],
  onClose,
  closeAriaLabel,
  footerSlot,
}: AuthSplitCardProps) {
  const { isEn, dir } = useLanguage();
  const resolvedCloseLabel = closeAriaLabel ?? (isEn ? 'Close' : 'إغلاق');
  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const isSoftwareGl = React.useMemo(() => {
    if (typeof document === 'undefined') return false;
    try {
      const c = document.createElement('canvas');
      const gl = c.getContext('webgl2') || c.getContext('webgl');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const renderer = ext
        ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || '')
        : '';
      const software = /swiftshader|llvmpipe|software/i.test(renderer);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return software;
    } catch {
      return false;
    }
  }, []);

  const gradientFallback = (
    <div
      className="absolute inset-0"
      style={{
        background:
          'radial-gradient(circle at 12% 14%, rgba(255,255,255,0.42), transparent 44%), radial-gradient(circle at 86% 18%, rgba(2,156,226,0.72), transparent 48%), radial-gradient(circle at 22% 88%, rgba(16,185,129,0.68), transparent 52%), #070B14',
      }}
    />
  );

  return (
    <section
      dir={dir}
      data-testid={testId}
      className={`text-black antialiased [font-synthesis:none] dark:text-white ${
        variant === 'page'
          ? 'min-h-screen bg-white p-3 dark:bg-[#050505] sm:p-4'
          : 'relative w-full overflow-hidden rounded-[24px] border border-white/65 bg-white/75 p-3 shadow-[0_28px_72px_-16px_rgba(15,23,42,0.32),inset_0_1px_0_rgba(255,255,255,0.85)] backdrop-blur-2xl backdrop-saturate-150 dark:border-white/15 dark:bg-[#080d18]/78 dark:shadow-[0_28px_72px_-16px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.12)] sm:p-3.5'
      }`}
      style={{
        fontFamily: isEn
          ? "'Inter', 'IBM Plex Sans', system-ui, sans-serif"
          : "'IBM Plex Sans Arabic', sans-serif",
      }}
    >
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label={resolvedCloseLabel}
          className={`absolute ${isEn ? 'right-5' : 'left-5'} top-5 z-30 inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-black/15 bg-white/90 text-[#0F172A] shadow-sm backdrop-blur-sm transition hover:bg-white dark:border-white/20 dark:bg-black/60 dark:text-white dark:hover:bg-black/80`}
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      )}

      <div
        className={`grid gap-4 lg:grid-cols-[0.96fr_1.04fr] lg:gap-5 ${
          variant === 'page' ? 'min-h-[calc(100vh-2rem)]' : 'min-h-[620px]'
        }`}
      >
        {/* FORM PANEL */}
        <div className="qeshawy-glass-panel flex items-center rounded-2xl px-5 py-8 sm:px-9 sm:py-10 lg:px-12 lg:py-12 xl:px-16">
          <div className="mx-auto w-full max-w-[540px]">
            {/* Brand & Heading */}
            <div>
              {kicker && (
                <p
                  dir="ltr"
                  className={`font-mono-num mb-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#029CE2] dark:text-[#38BDF8] ${isEn ? 'text-left' : 'text-right'}`}
                >
                  {kicker}
                </p>
              )}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h1
                  id={headingId}
                  className="text-2xl font-bold tracking-tight text-black dark:text-white sm:text-3xl lg:text-[38px] lg:leading-[1.12]"
                >
                  {heading}
                </h1>
                {modeSwitch}
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-black/60 dark:text-white/60 sm:text-base">
                {subtitle}
              </p>
            </div>

            {/* Social / Quick Actions Row (Gmail Primary + Secondary Action) */}
            <div className="mt-7 grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                data-testid={googleTestId}
                disabled={googleDisabled || googleLoading}
                onClick={onGoogleClick}
                className="flex h-11 cursor-pointer items-center justify-center gap-2.5 rounded-[10px] border border-black/25 bg-white px-3.5 text-sm font-semibold leading-none text-black transition-colors hover:border-[#029CE2] hover:bg-black/[0.03] disabled:cursor-not-allowed disabled:opacity-60 dark:border-white/20 dark:bg-white/5 dark:text-white dark:hover:border-[#38BDF8] dark:hover:bg-white/10"
              >
                <span className="shrink-0">
                  {googleLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin text-[#029CE2]" aria-hidden="true" />
                  ) : (
                    <GoogleIcon />
                  )}
                </span>
                <span className="truncate whitespace-nowrap">
                  {googleLoading
                    ? isEn
                      ? 'Connecting to Google…'
                      : 'جارٍ الاتصال بـ Gmail…'
                    : googleLabel}
                </span>
              </button>

              <button
                type="button"
                data-testid={secondaryActionTestId}
                onClick={onSecondaryActionClick}
                className="flex h-11 cursor-pointer items-center justify-center gap-2 rounded-[10px] border border-black/25 bg-white px-3.5 text-sm font-semibold leading-none text-black transition-colors hover:bg-black/[0.03] dark:border-white/20 dark:bg-white/5 dark:text-white dark:hover:bg-white/10"
              >
                {secondaryActionIcon && (
                  <span className="shrink-0">{secondaryActionIcon}</span>
                )}
                <span className="truncate whitespace-nowrap">
                  {secondaryActionLabel}
                </span>
              </button>
            </div>

            {/* Divider */}
            <div className="my-6 flex items-center gap-3 text-xs font-semibold text-black/45 dark:text-white/45">
              <span className="h-px flex-1 bg-black/10 dark:bg-white/10" />
              <span>{isEn ? 'or with email' : 'أو بالبريد الإلكتروني'}</span>
              <span className="h-px flex-1 bg-black/10 dark:bg-white/10" />
            </div>

            {topAlertSlot}

            {errorBanner && (
              <div
                role="alert"
                data-testid={errorBannerTestId}
                className="mb-4 flex items-start gap-2.5 rounded-[10px] border border-rose-500/35 bg-rose-500/10 p-3 text-xs leading-relaxed text-rose-700 dark:text-rose-200"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{errorBanner}</span>
              </div>
            )}

            {infoBanner && (
              <div
                role="status"
                className="mb-4 flex items-start gap-2.5 rounded-[10px] border border-emerald-500/35 bg-emerald-500/10 p-3 text-xs leading-relaxed text-emerald-800 dark:text-emerald-200"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{infoBanner}</span>
              </div>
            )}

            {formContent}

            {footerSlot && <div className="mt-6">{footerSlot}</div>}
          </div>
        </div>

        {/* GRAIN GRADIENT SHOWCASE PANEL */}
        <div
          data-testid="auth-grain-gradient-panel"
          className="relative flex min-h-[280px] overflow-hidden rounded-xl bg-[#070B14] p-7 text-white sm:p-10 lg:min-h-0 lg:p-12"
        >
          <GrainShaderBoundary fallback={gradientFallback}>
            {prefersReduced || isSoftwareGl ? (
              gradientFallback
            ) : (
              <GrainGradient
                speed={0.85}
                scale={1}
                rotation={0}
                offsetX={0}
                offsetY={0}
                softness={0.5}
                intensity={0.5}
                noise={0.25}
                shape="corners"
                frame={2854.5}
                colors={shaderColors}
                colorBack="#070B14"
                maxPixelCount={921600}
                style={{
                  position: 'absolute',
                  inset: 0,
                  width: '100%',
                  height: '100%',
                }}
              />
            )}
          </GrainShaderBoundary>

          {/* Subtle contrast scrim so display headline stays WCAG AA over bright corners */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/45 via-black/20 to-black/65"
          />

          <div className="relative z-10 flex h-full w-full flex-col justify-between gap-10">
            <div className="pt-2 lg:pt-10">
              <p
                dir="ltr"
                className={`font-mono-num text-[11px] font-semibold uppercase tracking-[0.22em] text-white/80 ${isEn ? 'text-left' : 'text-right'}`}
              >
                {showcaseKicker}
              </p>
              <h2 className="mt-4 max-w-[540px] text-4xl font-bold leading-[1.12] tracking-tight text-white sm:text-5xl lg:text-[54px] xl:text-[62px]">
                {showcaseLine1}
                <br />
                {showcaseLine2}
              </h2>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-white/80 sm:text-base">
                {showcaseSubcopy}
              </p>
            </div>

            <div className="pb-0 lg:pb-12">
              <button
                type="button"
                onClick={onShowcaseCtaClick}
                className="inline-flex h-12 max-w-full cursor-pointer items-center gap-3 rounded-[10px] border border-white/30 bg-black/25 px-5 text-sm font-semibold text-white/95 backdrop-blur-md transition-colors hover:border-white/55 hover:bg-black/45 hover:text-white sm:text-base"
              >
                {showcaseCtaIcon ?? (
                  <ArrowRight
                    className={`h-4 w-4 shrink-0 ${isEn ? 'rotate-180' : ''}`}
                    aria-hidden="true"
                  />
                )}
                <span className="truncate whitespace-nowrap">
                  {showcaseCtaLabel}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
