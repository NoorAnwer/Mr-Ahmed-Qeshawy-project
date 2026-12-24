export type PublicRoutePath = '/' | '/about';
export type PublicPageId = 'courses' | 'about';

export interface ParsedRouteTarget {
  path: PublicRoutePath;
  hash: string | null;
}

export interface PublicNavItem {
  path: PublicRoutePath;
  label: string;
  pageId: PublicPageId;
  description?: string;
}

export const PUBLIC_NAV_ITEMS: ReadonlyArray<PublicNavItem> = [
  { path: '/', label: 'الكورسات والدبلومة', pageId: 'courses' },
  { path: '/about', label: 'عن م. أحمد القيشاوي', pageId: 'about' },
];

export function normalizePublicPathname(pathname: string): string {
  const cleaned = (pathname || '/').trim().toLowerCase();
  if (cleaned === '' || cleaned === '/') return '/';
  return cleaned.endsWith('/') ? cleaned.slice(0, -1) : cleaned;
}

export function resolvePublicPage(pathname: string): PublicPageId {
  const normalized = normalizePublicPathname(pathname);
  if (normalized === '/about' || normalized.startsWith('/about/')) {
    return 'about';
  }
  return 'courses';
}

export function parseRouteTarget(href: string): ParsedRouteTarget {
  const trimmed = (href || '/').trim();
  const [rawPath, rawHash] = trimmed.split('#');
  const normalizedPath = normalizePublicPathname(rawPath || '/');
  const path: PublicRoutePath =
    normalizedPath === '/about' || normalizedPath.startsWith('/about/')
      ? '/about'
      : '/';
  const hash = rawHash && rawHash.trim() ? rawHash.trim() : null;
  return { path, hash };
}

export function isNavLinkActive(
  linkPath: PublicRoutePath,
  currentPathname: string
): boolean {
  const currentPage = resolvePublicPage(currentPathname);
  return linkPath === '/about'
    ? currentPage === 'about'
    : currentPage === 'courses';
}
