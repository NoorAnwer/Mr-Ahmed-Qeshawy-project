import React, { useState } from 'react';
import { Menu, X, ArrowLeft } from 'lucide-react';
import { trackEvent } from '../lib/tracking';

interface NavbarProps {
  onStartCourse: () => void;
  onOpenLogin: () => void;
}

const NAV_LINKS = [
  { href: '#courses', label: 'الكورسات والبرامج' },
  { href: '#usp', label: 'الأدوات والمهام' },
  { href: '#results', label: 'النتائج' },
  { href: '#pricing', label: 'الاستشارات (PMO)' },
  { href: '#about', label: 'عن القيشاوي' },
];

export function Navbar({ onStartCourse, onOpenLogin }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handlePrimaryClick = () => {
    trackEvent('ViewContent', { source: 'navbar_primary_cta' });
    setMobileOpen(false);
    onStartCourse();
  };

  const handleLoginClick = () => {
    setMobileOpen(false);
    onOpenLogin();
  };

  return (
    <header
      dir="rtl"
      className="sticky top-0 z-40 w-full border-b border-slate-200/80 bg-[#F8FAFC]/85 backdrop-blur-md"
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
        {/* Right Zone: Brand Mark */}
        <a
          href="#top"
          className="flex items-center gap-2.5 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10B981] rounded-lg"
          aria-label="Qeshawy — مختبر النمو الحديث"
        >
          <span
            aria-hidden="true"
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0F172A] text-white shadow-xs"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <rect x="3" y="3" width="18" height="18" rx="5" stroke="#10B981" strokeWidth="2.2" />
              <path d="M8 14.5L11 11.5L13.5 13.5L16.5 9.5" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M14.5 9.5H16.5V11.5" stroke="#0EA5E9" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
          <span className="flex items-baseline gap-2">
            <span dir="ltr" className="font-mono-num text-base font-semibold tracking-tight text-[#0F172A]">
              QESHAWY
            </span>
            <span className="hidden sm:inline text-xs font-medium text-[#475569]">
              مختبر النمو الحديث
            </span>
          </span>
        </a>

        {/* Center Zone: Clean Typography Links */}
        <nav aria-label="التنقل الرئيسي" className="hidden lg:flex items-center gap-7">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="whitespace-nowrap shrink-0 text-sm font-medium text-[#475569] transition-colors hover:text-[#0F172A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10B981] rounded px-1 py-1"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Left Zone: Actions */}
        <div className="hidden lg:flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={handleLoginClick}
            className="whitespace-nowrap shrink-0 rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-[#0F172A] transition-colors hover:border-slate-400 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F172A] cursor-pointer"
          >
            تسجيل دخول
          </button>
          <button
            type="button"
            onClick={handlePrimaryClick}
            className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-full bg-[#10B981] px-5 py-2 text-sm font-semibold text-[#0F172A] transition-colors hover:bg-[#059669] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#059669] cursor-pointer"
          >
            <span>ابدأ الكورس الآن</span>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Mobile Menu Trigger */}
        <div className="flex items-center gap-2 lg:hidden">
          <button
            type="button"
            onClick={handlePrimaryClick}
            className="whitespace-nowrap shrink-0 rounded-full bg-[#10B981] px-3.5 py-2 text-xs font-semibold text-[#0F172A] transition-colors hover:bg-[#059669] hover:text-white cursor-pointer"
          >
            ابدأ الكورس
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-[#0F172A] hover:bg-slate-50 cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 pb-5 pt-3 lg:hidden">
          <nav aria-label="قائمة الجوال" className="flex flex-col gap-1">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3 py-2.5 text-sm font-medium text-[#0F172A] hover:bg-slate-50"
              >
                {item.label}
              </a>
            ))}
          </nav>
          <div className="mt-4 flex flex-col gap-2 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={handleLoginClick}
              className="w-full rounded-full border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-[#0F172A] hover:bg-slate-50 cursor-pointer"
            >
              تسجيل دخول المتدربين
            </button>
            <button
              type="button"
              onClick={handlePrimaryClick}
              className="w-full rounded-full bg-[#10B981] px-4 py-2.5 text-sm font-semibold text-[#0F172A] hover:bg-[#059669] hover:text-white cursor-pointer"
            >
              ابدأ الكورس الآن
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
