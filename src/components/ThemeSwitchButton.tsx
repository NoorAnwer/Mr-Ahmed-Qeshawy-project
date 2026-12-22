import React, { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import type { SiteTheme } from '../lib/themeMode';

interface ThemeSwitchButtonProps {
  theme: SiteTheme;
  onToggle: () => void;
  variant?: 'nav' | 'floating';
  className?: string;
}

/**
 * Tactile Light/Dark Mode Switch crafted for the Qeshawy Modern Growth Lab identity.
 * Supports a compact header switch (`nav`) and a subtle bottom-right quick switch (`floating`)
 * that reveals smoothly once the visitor scrolls past the hero.
 */
export function ThemeSwitchButton({
  theme,
  onToggle,
  variant = 'nav',
  className = '',
}: ThemeSwitchButtonProps) {
  const isDark = theme === 'dark';
  const [floatingVisible, setFloatingVisible] = useState(false);
  const ariaLabel = isDark
    ? 'التبديل إلى الوضع النهاري'
    : 'التبديل إلى الوضع الليلي';

  useEffect(() => {
    if (variant !== 'floating' || typeof window === 'undefined') return;
    const onScroll = () => setFloatingVisible(window.scrollY > 360);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [variant]);

  if (variant === 'floating') {
    return (
      <button
        type="button"
        role="switch"
        aria-checked={isDark}
        aria-label={ariaLabel}
        title={ariaLabel}
        data-testid="floating-theme-toggle"
        onClick={onToggle}
        dir="rtl"
        tabIndex={floatingVisible ? 0 : -1}
        aria-hidden={!floatingVisible}
        className={`fixed bottom-6 right-6 z-40 inline-flex items-center gap-2 rounded-full border px-3.5 py-2.5 text-xs font-bold shadow-lg backdrop-blur-md transition-all duration-300 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#029CE2] ${
          floatingVisible
            ? 'translate-y-0 opacity-100 pointer-events-auto'
            : 'translate-y-4 opacity-0 pointer-events-none'
        } ${
          isDark
            ? 'border-slate-700/90 bg-slate-900/90 text-slate-100 hover:border-[#029CE2] hover:bg-slate-800'
            : 'border-slate-300/90 bg-white/95 text-[#0F172A] hover:border-[#029CE2] hover:bg-white'
        } ${className}`}
      >
        <span
          aria-hidden="true"
          className={`relative flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors duration-300 ${
            isDark ? 'bg-slate-800 ring-1 ring-slate-600/80' : 'bg-slate-200/90'
          }`}
        >
          <span
            className={`flex h-5 w-5 items-center justify-center rounded-full shadow-xs transition-transform duration-300 ${
              isDark
                ? '-translate-x-5 bg-[#F8FAFC] text-[#0F172A]'
                : 'translate-x-0 bg-[#0F172A] text-[#F8FAFC]'
            }`}
          >
            {isDark ? (
              <Moon className="h-3 w-3" strokeWidth={2.4} />
            ) : (
              <Sun className="h-3 w-3" strokeWidth={2.4} />
            )}
          </span>
        </span>
        <span className="hidden sm:inline whitespace-nowrap">
          {isDark ? 'وضع ليلي' : 'وضع نهاري'}
        </span>
      </button>
    );
  }

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      aria-label={ariaLabel}
      title={ariaLabel}
      data-testid="site-theme-toggle"
      onClick={onToggle}
      dir="ltr"
      className={`group inline-flex h-7 sm:h-10 shrink-0 items-center gap-2 rounded-full border-0 bg-transparent px-0 sm:border sm:px-2.5 text-xs font-semibold transition-all duration-300 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#029CE2] ${
        isDark
          ? 'sm:border-slate-700 sm:bg-[#111C31] text-slate-100 sm:hover:border-[#029CE2]'
          : 'sm:border-slate-300/90 sm:bg-white/90 text-[#0F172A] sm:hover:border-[#029CE2] sm:hover:bg-white'
      } ${className}`}
    >
      <span
        aria-hidden="true"
        className={`relative flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors duration-300 ${
          isDark ? 'bg-slate-800 ring-1 ring-slate-600/80' : 'bg-slate-200'
        }`}
      >
        <span
          className={`flex h-5 w-5 items-center justify-center rounded-full shadow-xs transition-transform duration-300 ${
            isDark
              ? 'translate-x-5 bg-[#F8FAFC] text-[#0F172A]'
              : 'translate-x-0 bg-[#0F172A] text-[#F8FAFC]'
          }`}
        >
          {isDark ? (
            <Moon className="h-3 w-3" strokeWidth={2.4} />
          ) : (
            <Sun className="h-3 w-3" strokeWidth={2.4} />
          )}
        </span>
      </span>
      <span
        dir="rtl"
        className="hidden 2xl:inline whitespace-nowrap text-[11.5px] font-bold"
      >
        {isDark ? 'ليلي' : 'نهاري'}
      </span>
    </button>
  );
}
