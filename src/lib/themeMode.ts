export type SiteTheme = 'light' | 'dark';

export const SITE_THEME_STORAGE_KEY = 'qeshawy_site_theme';

/**
 * Resolves the initial website theme deterministically.
 * Explicit saved user preference always wins; otherwise falls back to OS preference.
 */
export function resolveInitialSiteTheme(
  storedValue: string | null | undefined,
  prefersDark: boolean
): SiteTheme {
  if (storedValue === 'dark' || storedValue === 'light') {
    return storedValue;
  }
  return prefersDark ? 'dark' : 'light';
}

/**
 * Returns the opposite theme mode for the light/dark switch control.
 */
export function toggleSiteTheme(current: SiteTheme): SiteTheme {
  return current === 'dark' ? 'light' : 'dark';
}

/**
 * Reads the persisted theme from localStorage safely (returns null if unavailable).
 */
export function readStoredSiteTheme(): SiteTheme | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(SITE_THEME_STORAGE_KEY);
    return raw === 'dark' || raw === 'light' ? raw : null;
  } catch {
    return null;
  }
}

/**
 * Detects initial theme in the browser from localStorage + prefers-color-scheme.
 */
export function detectInitialBrowserTheme(): SiteTheme {
  const stored = readStoredSiteTheme();
  const prefersDark =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-color-scheme: dark)').matches;
  return resolveInitialSiteTheme(stored, prefersDark);
}

/**
 * Persists the selected theme to localStorage safely.
 */
export function persistSiteTheme(theme: SiteTheme): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SITE_THEME_STORAGE_KEY, theme);
  } catch {
    // Ignore storage quota / sandbox issues
  }
}

/**
 * Synchronizes Tailwind's `.dark` class, `data-theme`, and native `color-scheme` on `<html>`.
 */
export function applySiteThemeToDocument(theme: SiteTheme): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  const isDark = theme === 'dark';
  root.classList.toggle('dark', isDark);
  root.dataset.theme = theme;
  root.style.colorScheme = theme;
}
