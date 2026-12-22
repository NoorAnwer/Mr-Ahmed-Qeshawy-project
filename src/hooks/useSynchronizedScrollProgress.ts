import { useCallback, useEffect, useRef, useState } from 'react';
import {
  useMotionValue,
  useReducedMotion,
  useSpring,
  type MotionValue,
} from 'framer-motion';
import {
  computeScrollProgressState,
  isInternalPublicPath,
} from '../lib/scrollProgress';

export interface SynchronizedScrollProgress {
  /** Shared smoothed MotionValue in [0, 1] driving both Navbar bar and circular ring. */
  smoothProgress: MotionValue<number>;
  /** Raw un-smoothed normalized progress in [0, 1]. */
  rawProgress: MotionValue<number>;
  /** Sticky Navbar visibility flag (hidden on Home Intro, always visible on internal routes). */
  navbarVisible: boolean;
  /** Circular Back-to-Top visibility flag (hidden on Home Intro, >120px on internal routes). */
  backToTopVisible: boolean;
  /** True when normalized progress reaches >= 98% (Footer reached). */
  isComplete: boolean;
  /** Rounded integer percent [0..100] for ARIA progress attributes. */
  progressPercent: number;
  /** Whether the current route is an internal public route. */
  isInternalRoute: boolean;
  /** Smoothly scroll back to top (instant if prefers-reduced-motion is active). */
  scrollToTop: () => void;
}

export interface UseSynchronizedScrollOptions {
  heroSelector?: string;
  footerSelector?: string;
  /** Optional reactive route path override (defaults to window.location.pathname). */
  pathname?: string;
}

const DEFAULT_HERO_SELECTOR = '#qeshawy-main-content';
const DEFAULT_FOOTER_SELECTOR = 'footer[data-testid="ridgeline-dither-footer"], footer';

const SPRING_CONFIG = {
  stiffness: 180,
  damping: 28,
  restDelta: 0.001,
};

/**
 * Computes one unified scroll progress stream normalized between Hero start and
 * Footer bottom on `/` (or top to bottom on internal routes), keeping the sticky
 * Navbar progress bar and the circular Back-to-Top SVG ring 100% synchronized.
 */
export function useSynchronizedScrollProgress(
  options: UseSynchronizedScrollOptions = {}
): SynchronizedScrollProgress {
  const {
    heroSelector = DEFAULT_HERO_SELECTOR,
    footerSelector = DEFAULT_FOOTER_SELECTOR,
    pathname: externalPathname,
  } = options;

  const prefersReducedMotion = useReducedMotion();
  const rawProgress = useMotionValue(0);
  const sprungProgress = useSpring(rawProgress, SPRING_CONFIG);
  const smoothProgress = prefersReducedMotion ? rawProgress : sprungProgress;

  const [currentPath, setCurrentPath] = useState<string>(() => {
    if (externalPathname) return externalPathname;
    if (typeof window === 'undefined') return '/';
    return window.location.pathname;
  });

  useEffect(() => {
    if (externalPathname) {
      setCurrentPath(externalPathname);
    }
  }, [externalPathname]);

  const isInternalRoute = isInternalPublicPath(currentPath);

  const [uiState, setUiState] = useState(() => ({
    navbarVisible: isInternalRoute,
    backToTopVisible: false,
    isComplete: false,
    progressPercent: 0,
  }));

  const boundsRef = useRef<{
    documentHeight: number;
    viewportHeight: number;
    heroTop: number | null;
    footerBottom: number | null;
  }>({
    documentHeight: 1,
    viewportHeight: 1,
    heroTop: null,
    footerBottom: null,
  });

  const lastUiRef = useRef(uiState);
  lastUiRef.current = uiState;

  const applyProgress = useCallback(
    (scrollY: number) => {
      const { documentHeight, viewportHeight, heroTop, footerBottom } =
        boundsRef.current;

      const state = computeScrollProgressState({
        scrollY,
        viewportHeight,
        documentHeight,
        heroTop,
        footerBottom,
        isInternalRoute,
      });

      rawProgress.set(state.progress);
      if (prefersReducedMotion) {
        sprungProgress.jump(state.progress);
      }

      const prev = lastUiRef.current;
      if (
        prev.navbarVisible !== state.navbarVisible ||
        prev.backToTopVisible !== state.backToTopVisible ||
        prev.isComplete !== state.isComplete ||
        prev.progressPercent !== state.percent
      ) {
        const next = {
          navbarVisible: state.navbarVisible,
          backToTopVisible: state.backToTopVisible,
          isComplete: state.isComplete,
          progressPercent: state.percent,
        };
        lastUiRef.current = next;
        setUiState(next);
      }
    },
    [isInternalRoute, prefersReducedMotion, rawProgress, sprungProgress]
  );

  const measureBounds = useCallback(() => {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;

    const docEl = document.documentElement;
    const body = document.body;
    const scrollY = window.scrollY || docEl.scrollTop || 0;
    const viewportHeight = window.innerHeight || docEl.clientHeight || 1;
    const documentHeight = Math.max(
      docEl.scrollHeight,
      body ? body.scrollHeight : 0,
      docEl.offsetHeight,
      viewportHeight
    );

    const heroEl = isInternalRoute ? null : document.querySelector(heroSelector);
    const footerEl = document.querySelector(footerSelector);

    const heroTop = heroEl
      ? heroEl.getBoundingClientRect().top + scrollY
      : null;
    const footerBottom = footerEl
      ? footerEl.getBoundingClientRect().bottom + scrollY
      : documentHeight;

    boundsRef.current = {
      documentHeight,
      viewportHeight,
      heroTop,
      footerBottom,
    };

    applyProgress(scrollY);
  }, [applyProgress, footerSelector, heroSelector, isInternalRoute]);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    let rafId = 0;
    const scheduleScrollUpdate = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        const scrollY = window.scrollY || document.documentElement.scrollTop || 0;
        applyProgress(scrollY);
      });
    };

    const handleResize = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      measureBounds();
    };

    const handlePopState = () => {
      setCurrentPath(window.location.pathname);
      window.requestAnimationFrame(measureBounds);
    };

    // Initial measurement + delayed safety measure for async fonts/images
    measureBounds();
    const rafMeasure = window.requestAnimationFrame(() => {
      const scrollY = window.scrollY || document.documentElement.scrollTop || 0;
      measureBounds();
      if (scrollY <= 2) {
        sprungProgress.jump(0);
      }
    });
    const settleTimer = window.setTimeout(measureBounds, 250);

    window.addEventListener('scroll', scheduleScrollUpdate, { passive: true });
    window.addEventListener('resize', handleResize, { passive: true });
    window.addEventListener('popstate', handlePopState);
    window.addEventListener('load', handleResize);

    // Watch dynamic content expansions (FAQ accordions, diploma tabs, reviews, lazy images)
    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && document.body) {
      resizeObserver = new ResizeObserver(() => {
        measureBounds();
      });
      resizeObserver.observe(document.body);
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.cancelAnimationFrame(rafMeasure);
      window.clearTimeout(settleTimer);
      window.removeEventListener('scroll', scheduleScrollUpdate);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('popstate', handlePopState);
      window.removeEventListener('load', handleResize);
      resizeObserver?.disconnect();
    };
  }, [applyProgress, measureBounds, currentPath, sprungProgress]);

  const scrollToTop = useCallback(() => {
    if (typeof window === 'undefined') return;
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  }, [prefersReducedMotion]);

  return {
    smoothProgress,
    rawProgress,
    navbarVisible: uiState.navbarVisible,
    backToTopVisible: uiState.backToTopVisible,
    isComplete: uiState.isComplete,
    progressPercent: uiState.progressPercent,
    isInternalRoute,
    scrollToTop,
  };
}
