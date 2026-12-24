import React, { useState } from 'react';
import { motion, useMotionValue, useReducedMotion, type MotionValue } from 'framer-motion';
import { Menu, X, ArrowLeft, ArrowRight, LayoutDashboard, Languages } from 'lucide-react';
import { trackEvent } from '../lib/tracking';
import {
  PUBLIC_NAV_ITEMS,
  isNavLinkActive,
  type PublicRoutePath,
} from '../lib/publicRoutes';
import { useLanguage } from '../context/LanguageContext';
import { useSiteContent } from '../context/SiteContentContext';
import { translatePublicNavItems } from '../lib/i18n';

export interface NavbarProps {
  /** Current public route ('/' or '/about') for active link indicator. */
  currentPath: PublicRoutePath;
  /** Client-side navigation handler supporting hash targets like '/#pricing'. */
  onNavigate: (href: string) => void;
  /** Controls sticky reveal (always visible on '/', scroll-revealed on '/about'). */
  visible?: boolean;
  /** Shared smoothed scroll progress [0..1] synchronized with circular Back-to-Top ring. */
  progress?: MotionValue<number>;
  /** Accessible rounded integer percent [0..100]. */
  progressPercent?: number;
  /** True when scroll reaches >= 98% (Footer reached). */
  isComplete?: boolean;
}

/**
 * Responsive Floating Pill Navigation Bar (LeCurve Editorial Aesthetic × Qeshawy Modern Growth Lab Glass).
 * Fluidly adapts logo, nav pills, language toggle, and CTA controls across mobile, tablet, and wide desktop viewports.
 */
export function Navbar({
  currentPath,
  onNavigate,
  visible = true,
  progress,
  progressPercent = 0,
  isComplete = false,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const prefersReducedMotion = useReducedMotion();
  const fallbackProgress = useMotionValue(0);
  const barProgress = progress ?? fallbackProgress;
  const { lang, dir, isEn, toggleLang } = useLanguage();
  const { content } = useSiteContent();

  const copyOverrides = content.general.copyOverrides;
  const brandTitle =
    copyOverrides?.brandName?.trim() || content.general.brandName || 'QESHAWY';
  const brandSubtitle = isEn
    ? copyOverrides?.brandSubtitleEn?.trim() || 'Modern Growth Lab'
    : copyOverrides?.brandSubtitleAr?.trim() ||
      content.general.brandSubtitle ||
      'مختبر النمو الحديث';

  const navItems = translatePublicNavItems(PUBLIC_NAV_ITEMS, lang);
  const DirectionalArrow = isEn ? ArrowRight : ArrowLeft;

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    setMobileOpen(false);
    onNavigate(href);
  };

  const handlePrimaryCta = () => {
    trackEvent('ViewContent', { source: 'navbar_primary_cta', target: '/#pricing' });
    setMobileOpen(false);
    onNavigate('/#pricing');
  };

  const isAboutPage = currentPath === '/about';

  return (
    <motion.header
      dir={dir}
      data-testid="sticky-scroll-navbar"
      initial={false}
      animate={{
        opacity: visible ? 1 : 0,
        y: visible ? 0 : -16,
      }}
      transition={{ duration: prefersReducedMotion ? 0 : 0.28, ease: [0.22, 1, 0.36, 1] }}
      style={{ pointerEvents: visible ? 'auto' : 'none' }}
      aria-hidden={!visible}
      className="lecurve-theme-scope fixed top-3 inset-x-3 z-[70] mx-auto w-[calc(100%-1.5rem)] max-w-[min(94vw,68rem)] sm:top-4 sm:inset-x-4 sm:w-auto"
    >
      {/* Centered Frosted-Glass Floating Pill Capsule */}
      <div className="relative overflow-hidden rounded-full border border-slate-200/80 bg-white/82 shadow-lg shadow-slate-900/5 backdrop-blur-xl transition-all duration-300 dark:border-slate-700/60 dark:bg-[#0F172A]/82 dark:shadow-slate-950/35">
        <div className="flex h-[54px] items-center justify-between gap-1.5 px-2.5 sm:h-[60px] sm:gap-2.5 sm:px-4 lg:h-[64px] lg:gap-4 lg:px-5">
          {/* Start: Adaptive Brand Logo Mark */}
          <a
            href="/"
            onClick={(e) => handleLinkClick(e, '/')}
            aria-label={`${brandTitle} — ${brandSubtitle}`}
            className="group flex min-w-0 shrink-0 items-center gap-2 rounded-full py-1 pe-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10B981] sm:gap-2.5"
          >
            <svg
              width="34"
              height="34"
              viewBox="0 0 40 40"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
              className="h-8 w-8 shrink-0 transition-transform duration-300 group-hover:scale-105 lg:h-9 lg:w-9"
            >
              <rect width="40" height="40" rx="12" fill="#0F172A" />
              <circle cx="20" cy="20" r="10.5" stroke="#10B981" strokeWidth="2.4" />
              <path
                d="M15.5 23.5L19.2 19.8L22 22.3L26 17"
                stroke="#0EA5E9"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="26" cy="17" r="2" fill="#10B981" />
            </svg>
            <div className="flex min-w-0 items-center gap-1.5 leading-tight">
              <span
                dir="ltr"
                className="font-mono-num truncate text-[12px] font-bold tracking-wider text-[#0F172A] sm:text-[13px] lg:text-[14px] dark:text-[#F8FAFC]"
              >
                {brandTitle}
              </span>
              <span
                className={`text-slate-300 dark:text-slate-600 ${
                  isAboutPage ? 'hidden xl:inline' : 'hidden lg:inline'
                }`}
                aria-hidden="true"
              >
                ·
              </span>
              <span
                className={`truncate text-[12px] font-semibold text-[#475569] dark:text-slate-300 whitespace-nowrap ${
                  isAboutPage ? 'hidden xl:inline max-w-[140px]' : 'hidden lg:inline max-w-[165px]'
                }`}
              >
                {brandSubtitle}
              </span>
            </div>
          </a>

          {/* Center: Minimal Pill-Highlighted Nav Links (Tablet & Desktop) */}
          <nav
            aria-label={isEn ? 'Primary Navigation' : 'التنقل الرئيسي بين صفحات الموقع'}
            className="hidden min-w-0 items-center gap-1 rounded-full border border-slate-200/70 bg-slate-100/75 p-1 md:flex dark:border-slate-700/60 dark:bg-slate-800/60"
          >
            {navItems.map((item) => {
              const active = isNavLinkActive(currentPath, item.path);
              return (
                <a
                  key={item.pageId}
                  href={item.path}
                  onClick={(e) => handleLinkClick(e, item.path)}
                  data-testid={`nav-link-${item.pageId}`}
                  aria-current={active ? 'page' : undefined}
                  className={`relative rounded-full px-3 py-1.5 text-[12px] font-semibold whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10B981] lg:px-4 lg:text-[13px] ${
                    active
                      ? 'text-[#041310]'
                      : 'text-[#475569] hover:text-[#0F172A] dark:text-slate-300 dark:hover:text-[#F8FAFC]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="navbar-active-pill"
                      transition={
                        prefersReducedMotion
                          ? { duration: 0 }
                          : { type: 'spring', stiffness: 420, damping: 32 }
                      }
                      className="absolute inset-0 rounded-full bg-[#10B981] shadow-[0_6px_18px_-6px_rgba(16,185,129,0.65)]"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </a>
              );
            })}
          </nav>

          {/* End: Language Switcher + Admin Shortcut on /about Only + Capsule Primary CTA + Mobile Toggle */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            {/* Compact Bilingual Switcher (Desktop & Mobile Quick Access) */}
            <button
              type="button"
              data-testid="lang-switch-btn"
              onClick={toggleLang}
              aria-label={isEn ? 'Switch website language to Arabic' : 'تبديل لغة الموقع إلى الإنجليزية'}
              title={isEn ? 'Switch to Arabic' : 'التبديل إلى الإنجليزية'}
              className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1 whitespace-nowrap rounded-full border border-slate-200/90 bg-slate-100/80 px-2.5 text-[11px] font-bold text-[#0F172A] transition-colors hover:border-[#10B981] hover:bg-[#10B981]/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10B981] sm:h-9 sm:gap-1.5 sm:px-3 dark:border-slate-700 dark:bg-slate-800/80 dark:text-[#F8FAFC]"
            >
              <Languages className="h-3.5 w-3.5 shrink-0 text-[#10B981]" aria-hidden="true" />
              <span>{isEn ? 'Arabic' : 'الإنجليزية'}</span>
            </button>

            {isAboutPage && (
              <button
                type="button"
                data-testid="navbar-admin-dashboard-btn"
                onClick={() => {
                  setMobileOpen(false);
                  trackEvent('ViewContent', { source: 'about_navbar_admin_btn' });
                  onNavigate('/admin');
                }}
                className="hidden h-9 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border border-[#0EA5E9]/40 bg-[#0EA5E9]/10 px-3 text-[12px] font-bold text-[#0284C7] transition-all hover:bg-[#0EA5E9] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0EA5E9] md:inline-flex lg:px-3.5 dark:text-[#38BDF8]"
              >
                <LayoutDashboard className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{isEn ? 'Admin' : 'لوحة الإدارة'}</span>
              </button>
            )}

            {/* Compact mobile CTA */}
            <button
              type="button"
              onClick={handlePrimaryCta}
              data-testid="navbar-mobile-compact-cta"
              className="inline-flex h-8 cursor-pointer items-center gap-1 whitespace-nowrap rounded-full bg-[#10B981] px-2.5 text-[11.5px] font-bold text-[#041310] transition hover:brightness-105 sm:h-9 sm:gap-1.5 sm:px-3.5 sm:text-[12px] md:hidden"
            >
              <span>{isEn ? 'Enroll' : 'اشترك'}</span>
              <DirectionalArrow className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            </button>

            {/* Desktop primary capsule CTA with circular contrast arrow chip */}
            <button
              type="button"
              onClick={handlePrimaryCta}
              data-testid="navbar-primary-cta"
              className="group hidden h-9 cursor-pointer items-center gap-2 whitespace-nowrap rounded-full bg-[#0F172A] py-1 ps-3.5 pe-1 text-[12px] font-bold text-[#F8FAFC] transition-all hover:bg-[#10B981] hover:text-[#041310] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10B981] md:inline-flex lg:h-10 lg:gap-2.5 lg:ps-4 lg:pe-1.5 lg:text-[13px] dark:bg-[#10B981] dark:text-[#041310] dark:hover:bg-[#34D399]"
            >
              <span>{isEn ? 'Enroll Now' : 'اشترك الآن'}</span>
              <span
                className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#F8FAFC]/15 text-current transition-transform duration-200 dark:bg-[#041310]/15 ${
                  isEn ? 'group-hover:translate-x-0.5' : 'group-hover:-translate-x-0.5'
                }`}
              >
                <DirectionalArrow className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </button>

            {/* Mobile Rounded Menu Button */}
            <button
              type="button"
              data-testid="navbar-mobile-toggle"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={
                mobileOpen
                  ? isEn
                    ? 'Close Menu'
                    : 'إغلاق القائمة'
                  : isEn
                    ? 'Open Menu'
                    : 'فتح القائمة'
              }
              aria-expanded={mobileOpen}
              className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-white/80 text-[#0F172A] transition-colors hover:border-[#10B981] sm:h-9 sm:w-9 md:hidden dark:border-slate-700 dark:bg-slate-800/80 dark:text-[#F8FAFC]"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Embedded 2px Scroll Progress Bar Clipped Along Bottom Curve of Floating Pill */}
        <div
          role="progressbar"
          aria-label={isEn ? 'Page reading progress' : 'تقدم قراءة الصفحة'}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progressPercent}
          data-testid="navbar-scroll-progress-track"
          className="pointer-events-none absolute right-0 bottom-0 left-0 h-[2px] bg-slate-200/40 dark:bg-slate-700/40"
        >
          <motion.div
            data-testid="navbar-scroll-progress-fill"
            style={{
              scaleX: barProgress,
              transformOrigin: isEn ? 'left center' : 'right center',
              background: isComplete
                ? 'linear-gradient(90deg, #10B981, #0EA5E9)'
                : 'linear-gradient(90deg, #0EA5E9, #10B981)',
            }}
            className="h-full w-full will-change-transform"
          />
        </div>
      </div>

      {/* Responsive Mobile Floating Rounded Glass Drawer */}
      {mobileOpen && (
        <div
          data-testid="navbar-mobile-drawer"
          className="mt-2 rounded-3xl border border-slate-200/85 bg-white/90 p-3 shadow-xl shadow-slate-900/10 backdrop-blur-xl md:hidden dark:border-slate-700/60 dark:bg-[#0F172A]/95"
        >
          <nav
            aria-label={isEn ? 'Mobile Navigation' : 'قائمة الجوال'}
            className="flex flex-col gap-1.5"
          >
            {navItems.map((item) => {
              const active = isNavLinkActive(currentPath, item.path);
              return (
                <a
                  key={item.pageId}
                  href={item.path}
                  onClick={(e) => handleLinkClick(e, item.path)}
                  className={`flex items-center justify-between rounded-2xl px-4 py-3 text-sm font-bold transition-colors ${
                    active
                      ? 'bg-[#10B981] text-[#041310]'
                      : 'bg-slate-100/80 text-[#0F172A] hover:bg-slate-200/70 dark:bg-slate-800/70 dark:text-[#F8FAFC]'
                  }`}
                >
                  <span>{item.label}</span>
                  {active && (
                    <span className="text-[10px] font-bold uppercase opacity-80">
                      {isEn ? 'ACTIVE' : 'نشط'}
                    </span>
                  )}
                </a>
              );
            })}

            <button
              type="button"
              data-testid="mobile-lang-switch-btn"
              onClick={toggleLang}
              className="flex cursor-pointer items-center justify-between rounded-2xl border border-slate-200/80 bg-slate-50 px-4 py-3 text-sm font-bold text-[#0F172A] transition hover:border-[#10B981] dark:border-slate-700 dark:bg-slate-800/70 dark:text-[#F8FAFC]"
            >
              <span className="inline-flex items-center gap-2">
                <Languages className="h-4 w-4 text-[#10B981]" aria-hidden="true" />
                <span>{isEn ? 'Switch to Arabic' : 'التبديل إلى الإنجليزية'}</span>
              </span>
              <span className="text-xs font-bold text-[#0EA5E9]">
                {isEn ? 'Arabic' : 'الإنجليزية'}
              </span>
            </button>

            {isAboutPage && (
              <button
                type="button"
                data-testid="navbar-mobile-admin-dashboard-btn"
                onClick={() => {
                  setMobileOpen(false);
                  onNavigate('/admin');
                }}
                className="flex items-center justify-between rounded-2xl border border-[#0EA5E9]/35 bg-[#0EA5E9]/10 px-4 py-3 text-sm font-bold text-[#0284C7] dark:text-[#38BDF8]"
              >
                <span className="inline-flex items-center gap-2">
                  <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
                  <span>{isEn ? 'Admin Dashboard' : 'لوحة الإدارة'}</span>
                </span>
                <DirectionalArrow className="h-4 w-4" aria-hidden="true" />
              </button>
            )}

            <div className="mt-1 border-t border-slate-200/70 pt-2.5 dark:border-slate-800">
              <button
                type="button"
                onClick={handlePrimaryCta}
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#0F172A] px-5 py-3 text-sm font-bold text-[#F8FAFC] transition hover:bg-[#10B981] hover:text-[#041310] dark:bg-[#10B981] dark:text-[#041310]"
              >
                <span>{isEn ? 'Explore Plans & Enroll Now' : 'تصفح الباقات واشترك الآن'}</span>
                <DirectionalArrow className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </nav>
        </div>
      )}
    </motion.header>
  );
}

