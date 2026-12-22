export interface ScrollBoundsInput {
  scrollY: number;
  viewportHeight: number;
  documentHeight: number;
  heroTop: number | null;
  footerBottom: number | null;
  isInternalRoute: boolean;
  /** Fraction of viewport height before heroTop at which Home chrome reveals. */
  heroRevealOffsetRatio?: number;
  /** Scroll distance (px) before Back-to-Top button reveals on internal routes. */
  internalBackToTopThreshold?: number;
}

export interface ScrollProgressState {
  /** Normalized progress in [0, 1] from Hero start (or top on internal routes) to Footer bottom. */
  progress: number;
  /** Rounded percentage in [0, 100] for accessible progressbar attributes. */
  percent: number;
  /** Whether the sticky Navbar should be visible. */
  navbarVisible: boolean;
  /** Whether the circular Back-to-Top button should be visible. */
  backToTopVisible: boolean;
  /** Whether progress has reached completion (>= 98%). */
  isComplete: boolean;
  /** Scroll Y where progress equals 0. */
  startY: number;
  /** Scroll Y where progress equals 1. */
  endY: number;
}

export const DEFAULT_HERO_REVEAL_OFFSET_RATIO = 0.28;
export const DEFAULT_INTERNAL_BACK_TO_TOP_THRESHOLD = 120;
export const SCROLL_COMPLETE_THRESHOLD = 0.98;
export const INTERNAL_PUBLIC_ROUTE_PREFIXES = ['/courses', '/about', '/results'] as const;

export function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  if (value <= 0) return 0;
  if (value >= 1) return 1;
  return value;
}

export function normalizeRoutePath(pathname: string): string {
  const trimmed = (pathname || '/').trim().toLowerCase();
  if (trimmed === '/' || trimmed === '') return '/';
  return trimmed.endsWith('/') ? trimmed.slice(0, -1) : trimmed;
}

export function isInternalPublicPath(pathname: string): boolean {
  const normalized = normalizeRoutePath(pathname);
  if (normalized === '/' || normalized.startsWith('/admin')) return false;
  return INTERNAL_PUBLIC_ROUTE_PREFIXES.some(
    (prefix) => normalized === prefix || normalized.startsWith(`${prefix}/`)
  );
}

export function computeScrollProgressState(
  input: ScrollBoundsInput
): ScrollProgressState {
  const scrollY = Math.max(0, Number.isFinite(input.scrollY) ? input.scrollY : 0);
  const viewportHeight = Math.max(
    1,
    Number.isFinite(input.viewportHeight) ? input.viewportHeight : 1
  );
  const documentHeight = Math.max(
    viewportHeight,
    Number.isFinite(input.documentHeight) ? input.documentHeight : viewportHeight
  );
  const maxDocumentScroll = Math.max(0, documentHeight - viewportHeight);
  const revealOffsetRatio =
    input.heroRevealOffsetRatio ?? DEFAULT_HERO_REVEAL_OFFSET_RATIO;
  const internalThreshold =
    input.internalBackToTopThreshold ?? DEFAULT_INTERNAL_BACK_TO_TOP_THRESHOLD;

  if (input.isInternalRoute) {
    const endY = Math.max(1, maxDocumentScroll);
    const progress = maxDocumentScroll <= 0 ? 1 : clamp01(scrollY / endY);
    return {
      progress,
      percent: Math.round(progress * 100),
      navbarVisible: true,
      backToTopVisible: scrollY > internalThreshold,
      isComplete: progress >= SCROLL_COMPLETE_THRESHOLD,
      startY: 0,
      endY: maxDocumentScroll,
    };
  }

  // Home route (/): track from Section 2 (Hero) start to Footer bottom
  const hasHeroAnchor =
    typeof input.heroTop === 'number' && Number.isFinite(input.heroTop);
  const heroTop = hasHeroAnchor ? Math.max(0, input.heroTop as number) : 0;

  const hasFooterAnchor =
    typeof input.footerBottom === 'number' && Number.isFinite(input.footerBottom);
  const rawFooterScrollEnd = hasFooterAnchor
    ? Math.max(0, Math.min(input.footerBottom as number, documentHeight) - viewportHeight)
    : maxDocumentScroll;

  const startY = Math.min(heroTop, maxDocumentScroll);
  const endY = Math.max(startY, rawFooterScrollEnd);
  const span = endY - startY;

  const progress =
    span <= 1
      ? scrollY >= endY && maxDocumentScroll > 0
        ? 1
        : 0
      : clamp01((scrollY - startY) / span);

  // Keep Navbar and Back-to-Top completely hidden throughout Section 1 (Intro),
  // revealing smoothly as Section 2 (Hero) enters the viewport.
  const revealY = hasHeroAnchor
    ? Math.max(8, startY - Math.round(viewportHeight * revealOffsetRatio))
    : Math.max(120, Math.round(viewportHeight * 0.5));
  const revealed = scrollY >= revealY;

  return {
    progress,
    percent: Math.round(progress * 100),
    navbarVisible: revealed,
    backToTopVisible: revealed,
    isComplete: progress >= SCROLL_COMPLETE_THRESHOLD,
    startY,
    endY,
  };
}

export function computeCircleRingCircumference(radius: number): number {
  const safeRadius = Math.max(0, Number.isFinite(radius) ? radius : 0);
  return 2 * Math.PI * safeRadius;
}

export function computeCircleRingOffset(
  progress: number,
  radius: number
): number {
  const circumference = computeCircleRingCircumference(radius);
  return circumference * (1 - clamp01(progress));
}

export function isScrollComplete(
  progress: number,
  threshold: number = SCROLL_COMPLETE_THRESHOLD
): boolean {
  return clamp01(progress) >= threshold;
}
