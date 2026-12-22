import React, { useState } from 'react';
import { motion, useMotionValue, useReducedMotion, type MotionValue } from 'framer-motion';
import { Menu, X, ArrowLeft } from 'lucide-react';
import { trackEvent } from '../lib/tracking';
import {
  PUBLIC_NAV_ITEMS,
  isNavLinkActive,
  type PublicRoutePath,
} from '../lib/publicRoutes';

export interface NavbarProps {
  /** Current public route ('/' or '/courses') for active link indicator. */
  currentPath: PublicRoutePath;
  /** Client-side navigation handler supporting hash targets like '/courses#pricing'. */
  onNavigate: (href: string) => void;
  /** Controls sticky reveal (hidden during Intro on '/', always visible on '/courses'). */
  visible?: boolean;
  /** Shared smoothed scroll progress [0..1] synchronized with circular Back-to-Top ring. */
  progress?: MotionValue<number>;
  /** Accessible rounded integer percent [0..100]. */
  progressPercent?: number;
  /** True when scroll reaches >= 98% (Footer reached). */
  isComplete?: boolean;
}

/**
 * Shared minimal sticky Navbar for the public Qeshawy website.
 * Strictly displays the 2 focused public pages with an active #10B981 indicator,
 * 1 primary CTA (-> /courses#pricing), and the synchronized 3px RTL scroll progress bar.
 * Contains ZERO Admin Dashboard links.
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

  return (
    <motion.header
      dir="rtl"
      data-testid="sticky-scroll-navbar"
      data-visible={visible ? 'true' : 'false'}
      data-complete={isComplete ? 'true' : 'false'}
      aria-hidden={!visible}
      initial={false}
      animate={visible ? { opacity: 1, y: '0%' } : { opacity: 0, y: '-100%' }}
      transition={
        prefersReducedMotion
          ? { duration: 0 }
          : { duration: 0.34, ease: [0.16, 1, 0.3, 1] }
      }
      style={{
        pointerEvents: visible ? 'auto' : 'none',
      }}
      className="fixed top-0 inset-x-0 z-50 w-full border-b border-slate-200/85 bg-white/85 text-[#0F172A] backdrop-blur-xl shadow-[0_10px_30px_-18px_rgba(15,23,42,0.16)] dark:border-[#F8FAFC]/10 dark:bg-[#0F172A]/88 dark:text-[#F8FAFC] dark:shadow-[0_12px_32px_-16px_rgba(2,6,23,0.72)] transition-colors duration-300"
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Right Zone: Brand Mark */}
        <a
          href="/"
          onClick={(e) => handleLinkClick(e, '/')}
          tabIndex={visible ? 0 : -1}
          className="flex items-center gap-2.5 whitespace-nowrap shrink-0 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#029CE2]"
          aria-label="Qeshawy — مختبر النمو الحديث"
        >
          <span
            aria-hidden="true"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200/90 bg-slate-900 shadow-xs dark:border-[#F8FAFC]/12 dark:bg-[#0F172A]"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <rect x="3" y="3" width="18" height="18" rx="5" stroke="#10B981" strokeWidth="2.2" />
              <path d="M8 14.5L11 11.5L13.5 13.5L16.5 9.5" stroke="#F8FAFC" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M14.5 9.5H16.5V11.5" stroke="#0EA5E9" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
          <span className="flex items-baseline gap-2">
            <span
              dir="ltr"
              className="font-mono-num text-base font-bold tracking-tight"
              style={{ color: '#029CE2' }}
            >
              QESHAWY
            </span>
            <span className="hidden sm:inline text-xs font-medium text-slate-600 dark:text-slate-300">
              مختبر النمو الحديث
            </span>
          </span>
        </a>

        {/* Center Zone: Minimal 2-Page Primary Navigation with crisp editorial underline */}
        <nav aria-label="التنقل الرئيسي بين صفحات الموقع" className="hidden md:flex items-center gap-6">
          {PUBLIC_NAV_ITEMS.map((item) => {
            const active = isNavLinkActive(item.path, currentPath);
            return (
              <a
                key={item.path}
                href={item.path}
                onClick={(e) => handleLinkClick(e, item.path)}
                tabIndex={visible ? 0 : -1}
                aria-current={active ? 'page' : undefined}
                data-testid={`navbar-link-${item.pageId}`}
                className={`relative whitespace-nowrap shrink-0 py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#029CE2] rounded-sm ${
                  active
                    ? 'text-[#0F172A] dark:text-[#F8FAFC]'
                    : 'text-slate-600 hover:text-[#0F172A] dark:text-slate-300 dark:hover:text-[#F8FAFC]'
                }`}
              >
                <span>{item.label}</span>
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-0.5 h-[2px] rounded-full bg-[#029CE2]"
                  />
                )}
              </a>
            );
          })}
        </nav>

        {/* Left Zone: Clean Single Primary CTA */}
        <div className="hidden md:flex items-center gap-3 shrink-0">
          <button
            type="button"
            tabIndex={visible ? 0 : -1}
            data-testid="navbar-primary-cta"
            onClick={handlePrimaryCta}
            className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap shrink-0 rounded-full bg-[#029CE2] px-5 text-xs font-bold text-white shadow-[0_6px_18px_-8px_rgba(2,156,226,0.55)] transition-all hover:bg-[#0284C7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#029CE2] cursor-pointer"
          >
            <span>اشترك الآن</span>
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        {/* Mobile Controls */}
        <div className="flex items-center gap-2 md:hidden">
          <button
            type="button"
            tabIndex={visible ? 0 : -1}
            onClick={handlePrimaryCta}
            className="whitespace-nowrap shrink-0 rounded-full bg-[#029CE2] px-4 py-2 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[#0284C7] cursor-pointer"
          >
            اشترك الآن
          </button>
          <button
            type="button"
            tabIndex={visible ? 0 : -1}
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-300/80 bg-slate-100/80 text-[#0F172A] hover:bg-slate-200/80 dark:border-[#F8FAFC]/15 dark:bg-[#F8FAFC]/[0.06] dark:text-[#F8FAFC] dark:hover:bg-[#F8FAFC]/[0.12] cursor-pointer"
          >
            {mobileOpen ? <X className="h-4.5 w-4.5" /> : <Menu className="h-4.5 w-4.5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && visible && (
        <div className="border-t border-slate-200/85 bg-white/95 px-4 pb-5 pt-3 backdrop-blur-xl dark:border-[#F8FAFC]/10 dark:bg-[#0F172A]/95 md:hidden">
          <nav aria-label="قائمة الجوال" className="flex flex-col gap-2">
            {PUBLIC_NAV_ITEMS.map((item) => {
              const active = isNavLinkActive(item.path, currentPath);
              return (
                <a
                  key={item.path}
                  href={item.path}
                  onClick={(e) => handleLinkClick(e, item.path)}
                  aria-current={active ? 'page' : undefined}
                  className={`flex items-center justify-between rounded-xl border px-3.5 py-3 text-sm font-semibold transition-colors ${
                    active
                      ? 'border-[#029CE2]/45 bg-[#029CE2]/10 text-[#0F172A] dark:text-[#F8FAFC]'
                      : 'border-slate-200 bg-slate-50/80 text-slate-700 hover:border-[#029CE2]/40 dark:border-[#F8FAFC]/10 dark:bg-[#F8FAFC]/[0.04] dark:text-slate-200'
                  }`}
                >
                  <span>{item.label}</span>
                  {active && (
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-4 rounded-full bg-[#029CE2]"
                    />
                  )}
                </a>
              );
            })}
          </nav>
          <div className="mt-3 border-t border-slate-200/80 pt-3 dark:border-[#F8FAFC]/10">
            <button
              type="button"
              onClick={handlePrimaryCta}
              className="w-full rounded-full bg-[#029CE2] px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#0284C7] cursor-pointer"
            >
              تصفح الباقات واشترك الآن
            </button>
          </div>
        </div>
      )}

      {/* Embedded 3px Synchronized RTL Scroll Progress Bar along bottom edge */}
      <div
        role="progressbar"
        aria-label="تقدم قراءة الصفحة"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progressPercent}
        data-testid="navbar-scroll-progress-track"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[3px] w-full overflow-hidden"
        style={{ backgroundColor: 'rgba(148, 163, 184, 0.18)' }}
      >
        <motion.div
          data-testid="navbar-scroll-progress-bar"
          className="relative h-full w-full origin-right will-change-transform"
          style={{
            scaleX: barProgress,
            transformOrigin: 'right center',
            backgroundImage: 'linear-gradient(to left, #10B981 0%, #0EA5E9 100%)',
            boxShadow: isComplete
              ? '0 0 12px rgba(16, 185, 129, 0.7)'
              : '0 0 8px rgba(16, 185, 129, 0.45)',
          }}
        >
          <span
            aria-hidden="true"
            className="absolute inset-y-0 left-0 w-6"
            style={{
              background:
                'radial-gradient(circle at 0% 50%, rgba(16, 185, 129, 0.95) 0%, rgba(16, 185, 129, 0) 100%)',
            }}
          />
        </motion.div>
      </div>
    </motion.header>
  );
}
