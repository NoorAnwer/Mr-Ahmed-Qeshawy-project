import React, {
  CSSProperties,
  ReactNode,
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ChevronDown, ChevronUp } from 'lucide-react';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

export interface FullScreenSection {
  id?: string;
  background: string;
  /** Displayed on the start side column (Right in RTL) */
  leftLabel?: ReactNode;
  /** Main featured center title */
  title: string | ReactNode;
  /** Optional Arabic narrative description under the center title */
  description?: string;
  /** Optional eyebrow / milestone metadata above the center title */
  meta?: string;
  /** Displayed on the end side column (Left in RTL) */
  rightLabel?: ReactNode;
  /** Optional tint accent for subtle atmosphere differentiation */
  accentColor?: string;
  renderBackground?: (active: boolean, previous: boolean) => ReactNode;
}

export type FullScreenColors = Partial<{
  text: string;
  mutedText: string;
  accent: string;
  overlay: string;
  pageBg: string;
  stageBg: string;
}>;

export type FullScreenDurations = Partial<{
  change: number;
  snap: number;
}>;

export type FullScreenFXAPI = {
  next: () => void;
  prev: () => void;
  goTo: (index: number) => void;
  getIndex: () => number;
  refresh: () => void;
};

export type FullScreenFXProps = {
  id?: string;
  testId?: string;
  sections: FullScreenSection[];
  className?: string;
  style?: CSSProperties;
  fontFamily?: string;
  eyebrow?: ReactNode;
  header?: ReactNode;
  footer?: ReactNode;
  gap?: number;
  gridPaddingX?: number;
  showProgress?: boolean;
  durations?: FullScreenDurations;
  reduceMotion?: boolean;
  bgTransition?: 'fade' | 'wipe';
  parallaxAmount?: number;
  currentIndex?: number;
  onIndexChange?: (index: number) => void;
  initialIndex?: number;
  colors?: FullScreenColors;
  apiRef?: React.Ref<FullScreenFXAPI>;
  ariaLabel?: string;
  /** Scroll distance per chapter in vh (defaults to 78vh for brisk, smooth storytelling) */
  vhPerSection?: number;
};

const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n));

const QFX_CSS = `
.qfx-root {
  position: relative;
  width: 100%;
  background: var(--qfx-page-bg);
  color: var(--qfx-text);
  font-family: var(--qfx-font);
}

.qfx-shell {
  position: relative;
  height: var(--qfx-total-vh);
}

.qfx-sticky {
  position: sticky;
  top: 0;
  height: 100vh;
  min-height: 620px;
  width: 100%;
  overflow: hidden;
  background: var(--qfx-stage-bg);
}

.qfx-bgs {
  position: absolute;
  inset: 0;
  z-index: 1;
  background: var(--qfx-stage-bg);
}

.qfx-bg {
  position: absolute;
  inset: 0;
  overflow: hidden;
}

.qfx-bg-img {
  position: absolute;
  inset: -8% 0 -8% 0;
  width: 100%;
  height: 116%;
  object-fit: cover;
  filter: brightness(0.42) saturate(0.85) contrast(1.06);
  opacity: 0;
  will-change: transform, opacity;
}

.qfx-bg-overlay {
  position: absolute;
  inset: 0;
  background: var(--qfx-overlay);
}

.qfx-grid {
  position: relative;
  z-index: 3;
  height: 100%;
  max-width: 82rem;
  margin: 0 auto;
  display: grid;
  grid-template-rows: auto 1fr auto;
  padding: clamp(1.75rem, 4.5vh, 3.25rem) var(--qfx-grid-px);
  gap: var(--qfx-gap);
}

.qfx-header-wrap {
  text-align: center;
  color: var(--qfx-text);
}

.qfx-eyebrow {
  font-size: 0.78rem;
  font-weight: 600;
  color: var(--qfx-accent);
  margin: 0 0 0.45rem;
}

.qfx-header {
  font-size: clamp(1.5rem, 3.6vw, 3.1rem);
  font-weight: 800;
  line-height: 1.15;
  color: var(--qfx-text);
  margin: 0;
}

.qfx-content {
  position: relative;
  display: grid;
  grid-template-columns: 1fr 1.55fr 1fr;
  align-items: center;
  gap: clamp(1rem, 2.5vw, 2.5rem);
  min-height: 0;
}

.qfx-side {
  height: 46vh;
  max-height: 360px;
  overflow: hidden;
  display: grid;
  align-content: center;
  -webkit-mask-image: linear-gradient(to bottom, transparent 0%, black 18%, black 82%, transparent 100%);
  mask-image: linear-gradient(to bottom, transparent 0%, black 18%, black 82%, transparent 100%);
}

.qfx-side-start {
  justify-items: start;
}

.qfx-side-end {
  justify-items: end;
}

.qfx-track {
  will-change: transform;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.qfx-item {
  position: relative;
  border: 0;
  background: transparent;
  padding: 4px 0;
  color: var(--qfx-text);
  font-weight: 700;
  line-height: 1.25;
  font-size: clamp(0.88rem, 1.4vw, 1.18rem);
  opacity: 0.36;
  cursor: pointer;
  text-align: inherit;
  user-select: none;
  transition: opacity 0.3s ease, color 0.3s ease, padding 0.3s ease;
}

.qfx-item:hover {
  opacity: 0.78;
}

.qfx-item:focus-visible {
  outline: 2px solid var(--qfx-accent);
  outline-offset: 4px;
  border-radius: 6px;
}

.qfx-item.active {
  opacity: 1;
  color: #ffffff;
}

.qfx-item-start.active {
  padding-inline-start: 16px;
}

.qfx-item-end.active {
  padding-inline-end: 16px;
}

.qfx-item-start.active::before,
.qfx-item-end.active::after {
  content: "";
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  width: 7px;
  height: 7px;
  border-radius: 999px;
  background: var(--qfx-accent);
  box-shadow: 0 0 12px var(--qfx-accent);
}

.qfx-item-start.active::before {
  inset-inline-start: 0;
}

.qfx-item-end.active::after {
  inset-inline-end: 0;
}

.qfx-center {
  position: relative;
  display: grid;
  place-items: center;
  text-align: center;
  min-height: 220px;
}

.qfx-featured {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  transition: opacity 0.35s ease;
}

.qfx-featured.active {
  opacity: 1;
  visibility: visible;
  pointer-events: auto;
}

.qfx-featured-meta {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 0.78rem;
  font-weight: 600;
  color: var(--qfx-accent);
  margin-bottom: 0.75rem;
}

.qfx-featured-title {
  margin: 0;
  color: #ffffff;
  font-weight: 800;
  line-height: 1.22;
  font-size: clamp(1.65rem, 4vw, 3.35rem);
  max-width: 18ch;
}

.qfx-featured-desc {
  margin: 1rem auto 0;
  max-width: 44ch;
  font-size: clamp(0.88rem, 1.15vw, 1.04rem);
  line-height: 1.7;
  color: var(--qfx-muted);
}

.qfx-word-mask {
  display: inline-block;
  overflow: hidden;
  vertical-align: bottom;
}

.qfx-word {
  display: inline-block;
  vertical-align: bottom;
}

.qfx-footer {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.75rem;
}

.qfx-footer-title {
  color: rgba(241, 245, 249, 0.78);
  font-size: 0.82rem;
  font-weight: 600;
  text-align: center;
}

.qfx-controls {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.qfx-nav-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.22);
  background: rgba(15, 23, 42, 0.55);
  color: #f8fafc;
  cursor: pointer;
  transition: border-color 0.2s ease, background-color 0.2s ease, color 0.2s ease;
}

.qfx-nav-btn:hover:not(:disabled) {
  border-color: var(--qfx-accent);
  color: var(--qfx-accent);
  background: rgba(15, 23, 42, 0.85);
}

.qfx-nav-btn:disabled {
  opacity: 0.35;
  cursor: not-allowed;
}

.qfx-progress {
  width: 210px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.qfx-progress-numbers {
  display: flex;
  justify-content: space-between;
  font-size: 0.75rem;
  font-weight: 600;
  color: rgba(248, 250, 252, 0.85);
  direction: ltr;
}

.qfx-progress-bar {
  position: relative;
  width: 100%;
  height: 3px;
  border-radius: 999px;
  background: rgba(248, 250, 252, 0.22);
  overflow: hidden;
}

.qfx-progress-fill {
  position: absolute;
  inset: 0 auto 0 0;
  height: 100%;
  border-radius: 999px;
  background: var(--qfx-accent);
  transition: width 0.35s cubic-bezier(0.2, 0.7, 0.1, 1);
}

.qfx-mobile-pills {
  display: none;
}

@media (max-width: 900px) {
  .qfx-sticky {
    min-height: 580px;
  }
  .qfx-content {
    grid-template-columns: 1fr;
    gap: 1.25rem;
    align-content: center;
  }
  .qfx-side {
    display: none;
  }
  .qfx-mobile-pills {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 0.5rem;
  }
  .qfx-mobile-pill {
    border: 1px solid rgba(255, 255, 255, 0.18);
    background: rgba(15, 23, 42, 0.55);
    color: rgba(241, 245, 249, 0.75);
    border-radius: 999px;
    padding: 0.35rem 0.75rem;
    font-size: 0.75rem;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.2s ease;
  }
  .qfx-mobile-pill.active {
    border-color: var(--qfx-accent);
    background: var(--qfx-accent);
    color: #0f172a;
  }
  .qfx-center {
    min-height: 230px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .qfx-progress-fill,
  .qfx-item,
  .qfx-featured {
    transition: none;
  }
}
`;

export const FullScreenScrollFX = forwardRef<HTMLDivElement, FullScreenFXProps>(
  (
    {
      id,
      testId,
      sections,
      className,
      style,
      fontFamily = '"IBM Plex Sans Arabic", system-ui, -apple-system, sans-serif',
      eyebrow,
      header,
      footer,
      gap = 1,
      gridPaddingX = 1.5,
      showProgress = true,
      durations = { change: 0.65, snap: 650 },
      reduceMotion,
      bgTransition = 'fade',
      parallaxAmount = 4,
      currentIndex,
      onIndexChange,
      initialIndex = 0,
      colors = {},
      apiRef,
      ariaLabel = 'عرض تفاعلي متسلسل بالتمرير',
      vhPerSection = 78,
    },
    ref
  ) => {
    const total = sections.length;
    const [localIndex, setLocalIndex] = useState(
      clamp(initialIndex, 0, Math.max(0, total - 1))
    );
    const isControlled = typeof currentIndex === 'number';
    const index = isControlled
      ? clamp(currentIndex!, 0, Math.max(0, total - 1))
      : localIndex;

    const rootRef = useRef<HTMLDivElement | null>(null);
    const shellRef = useRef<HTMLDivElement | null>(null);
    const bgRefs = useRef<(HTMLImageElement | null)[]>([]);
    const wordRefs = useRef<HTMLSpanElement[][]>([]);

    const startSideRef = useRef<HTMLDivElement | null>(null);
    const endSideRef = useRef<HTMLDivElement | null>(null);
    const startTrackRef = useRef<HTMLDivElement | null>(null);
    const endTrackRef = useRef<HTMLDivElement | null>(null);
    const startItemRefs = useRef<(HTMLButtonElement | null)[]>([]);
    const endItemRefs = useRef<(HTMLButtonElement | null)[]>([]);

    const lastIndexRef = useRef(index);
    const isProgrammaticRef = useRef(false);

    const prefersReduced = useMemo(() => {
      if (typeof window === 'undefined') return false;
      return (
        window.matchMedia &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches
      );
    }, []);
    const motionOff = reduceMotion ?? prefersReduced;

    const centerTracks = useCallback(
      (toIndex: number, animate: boolean) => {
        const align = (
          side: HTMLDivElement | null,
          track: HTMLDivElement | null,
          items: (HTMLButtonElement | null)[]
        ) => {
          if (!side || !track || items.length === 0) return;
          const activeEl = items[toIndex];
          if (!activeEl) return;
          const sideH = side.clientHeight;
          const itemCenter = activeEl.offsetTop + activeEl.offsetHeight / 2;
          const targetY = sideH / 2 - itemCenter;
          if (animate && !motionOff) {
            gsap.to(track, {
              y: targetY,
              duration: (durations.change ?? 0.65) * 0.85,
              ease: 'power3.out',
              overwrite: 'auto',
            });
          } else {
            gsap.set(track, { y: targetY });
          }
        };

        requestAnimationFrame(() => {
          align(startSideRef.current, startTrackRef.current, startItemRefs.current);
          align(endSideRef.current, endTrackRef.current, endItemRefs.current);
        });
      },
      [durations.change, motionOff]
    );

    const animateTransition = useCallback(
      (from: number, to: number) => {
        if (from === to) return;
        const down = to > from;
        const D = motionOff ? 0.01 : (durations.change ?? 0.65);

        // Animate masked words for string titles
        const outWords = wordRefs.current[from] || [];
        const inWords = wordRefs.current[to] || [];
        if (outWords.length) {
          gsap.to(outWords, {
            yPercent: down ? -110 : 110,
            opacity: 0,
            duration: D * 0.5,
            stagger: down ? 0.02 : -0.02,
            ease: 'power3.out',
            overwrite: 'auto',
          });
        }
        if (inWords.length) {
          gsap.fromTo(
            inWords,
            { yPercent: down ? 110 : -110, opacity: 0 },
            {
              yPercent: 0,
              opacity: 1,
              duration: D * 0.85,
              stagger: down ? 0.035 : -0.035,
              ease: 'power3.out',
              overwrite: 'auto',
            }
          );
        }

        // Backgrounds
        const prevBg = bgRefs.current[from];
        const newBg = bgRefs.current[to];
        if (bgTransition === 'fade') {
          if (newBg) {
            gsap.fromTo(
              newBg,
              { opacity: 0, scale: 1.05, yPercent: down ? 1.5 : -1.5 },
              {
                opacity: 1,
                scale: 1,
                yPercent: 0,
                duration: D,
                ease: 'power2.out',
                overwrite: 'auto',
              }
            );
          }
          if (prevBg) {
            gsap.to(prevBg, {
              opacity: 0,
              yPercent: down ? -parallaxAmount : parallaxAmount,
              duration: D,
              ease: 'power2.out',
              overwrite: 'auto',
            });
          }
        } else {
          if (newBg) {
            gsap.fromTo(
              newBg,
              {
                opacity: 1,
                clipPath: down ? 'inset(100% 0 0 0)' : 'inset(0 0 100% 0)',
                scale: 1,
                yPercent: 0,
              },
              {
                clipPath: 'inset(0 0 0 0)',
                duration: D,
                ease: 'power3.out',
                overwrite: 'auto',
              }
            );
          }
          if (prevBg) {
            gsap.to(prevBg, {
              opacity: 0,
              duration: D * 0.75,
              ease: 'power2.out',
              overwrite: 'auto',
            });
          }
        }

        centerTracks(to, true);
      },
      [bgTransition, centerTracks, durations.change, motionOff, parallaxAmount]
    );

    const activateIndex = useCallback(
      (to: number) => {
        const clamped = clamp(to, 0, Math.max(0, total - 1));
        if (clamped === lastIndexRef.current) return;
        const from = lastIndexRef.current;
        lastIndexRef.current = clamped;
        if (!isControlled) setLocalIndex(clamped);
        onIndexChange?.(clamped);
        animateTransition(from, clamped);
      },
      [animateTransition, isControlled, onIndexChange, total]
    );

    const goTo = useCallback(
      (to: number, withScroll = false) => {
        const clamped = clamp(to, 0, Math.max(0, total - 1));
        isProgrammaticRef.current = true;
        activateIndex(clamped);

        if (withScroll && typeof window !== 'undefined' && shellRef.current) {
          const rect = shellRef.current.getBoundingClientRect();
          const shellTop = window.scrollY + rect.top;
          const scrollable = Math.max(
            0,
            shellRef.current.offsetHeight - window.innerHeight
          );
          const ratio = total > 1 ? clamped / (total - 1) : 0;
          window.scrollTo({
            top: shellTop + scrollable * ratio,
            behavior: motionOff ? 'auto' : 'smooth',
          });
        }

        window.setTimeout(() => {
          isProgrammaticRef.current = false;
        }, durations.snap ?? 650);
      },
      [activateIndex, durations.snap, motionOff, total]
    );

    const next = useCallback(() => goTo(index + 1, false), [goTo, index]);
    const prev = useCallback(() => goTo(index - 1, false), [goTo, index]);

    useImperativeHandle(apiRef, () => ({
      next,
      prev,
      goTo: (idx: number) => goTo(idx, false),
      getIndex: () => index,
      refresh: () => ScrollTrigger.refresh(),
    }));

    // Initial visual setup & ScrollTrigger sync (sticky container without double-pinning)
    useLayoutEffect(() => {
      if (typeof window === 'undefined') return;
      const shell = shellRef.current;
      if (!shell || total === 0) return;

      bgRefs.current.forEach((img, i) => {
        if (!img) return;
        gsap.set(img, {
          opacity: i === index ? 1 : 0,
          scale: i === index ? 1 : 1.05,
          yPercent: 0,
        });
      });

      wordRefs.current.forEach((words, sIdx) => {
        words?.forEach((w) => {
          gsap.set(w, {
            yPercent: sIdx === index ? 0 : 100,
            opacity: sIdx === index ? 1 : 0,
          });
        });
      });

      centerTracks(index, false);

      const st = ScrollTrigger.create({
        trigger: shell,
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: (self) => {
          if (isProgrammaticRef.current || total <= 1) return;
          const target = Math.min(total - 1, Math.floor(self.progress * total));
          if (target !== lastIndexRef.current) {
            activateIndex(target);
          }
        },
      });

      const ro = new ResizeObserver(() => {
        centerTracks(lastIndexRef.current, false);
        ScrollTrigger.refresh();
      });
      ro.observe(shell);

      return () => {
        ro.disconnect();
        st.kill();
      };
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [total]);

    // Sync controlled index changes
    useEffect(() => {
      if (isControlled && currentIndex !== undefined && currentIndex !== lastIndexRef.current) {
        activateIndex(currentIndex);
      }
    }, [activateIndex, currentIndex, isControlled]);

    const mergedColors = {
      text: colors.text ?? 'rgba(248, 250, 252, 0.95)',
      mutedText: colors.mutedText ?? 'rgba(203, 213, 225, 0.88)',
      accent: colors.accent ?? '#10B981',
      overlay:
        colors.overlay ??
        'linear-gradient(180deg, rgba(15,23,42,0.82) 0%, rgba(15,23,42,0.68) 50%, rgba(15,23,42,0.88) 100%)',
      pageBg: colors.pageBg ?? '#0F172A',
      stageBg: colors.stageBg ?? '#0F172A',
    };

    const totalVh = `${Math.max(120, Math.round(total * vhPerSection + 30))}vh`;
    const progressPct = total > 1 ? (index / (total - 1)) * 100 : 100;

    const cssVars: CSSProperties = {
      ['--qfx-font' as string]: fontFamily,
      ['--qfx-text' as string]: mergedColors.text,
      ['--qfx-muted' as string]: mergedColors.mutedText,
      ['--qfx-accent' as string]: mergedColors.accent,
      ['--qfx-overlay' as string]: mergedColors.overlay,
      ['--qfx-page-bg' as string]: mergedColors.pageBg,
      ['--qfx-stage-bg' as string]: mergedColors.stageBg,
      ['--qfx-gap' as string]: `${gap}rem`,
      ['--qfx-grid-px' as string]: `${gridPaddingX}rem`,
      ['--qfx-total-vh' as string]: totalVh,
    };

    return (
      <section
        id={id}
        data-testid={testId}
        ref={(node) => {
          rootRef.current = node as HTMLDivElement | null;
          if (typeof ref === 'function') ref(node as HTMLDivElement | null);
          else if (ref) (ref as React.MutableRefObject<HTMLDivElement | null>).current = node as HTMLDivElement | null;
        }}
        className={['qfx-root', className].filter(Boolean).join(' ')}
        style={{ ...cssVars, ...style }}
        aria-label={ariaLabel}
      >
        <style>{QFX_CSS}</style>

        <div className="qfx-shell" ref={shellRef}>
          <div className="qfx-sticky">
            {/* Atmospheric Parallax Backgrounds */}
            <div className="qfx-bgs" aria-hidden="true">
              {sections.map((s, i) => (
                <div className="qfx-bg" key={s.id ?? i}>
                  {s.renderBackground ? (
                    s.renderBackground(index === i, lastIndexRef.current === i)
                  ) : (
                    <>
                      <img
                        ref={(el) => {
                          bgRefs.current[i] = el;
                        }}
                        src={s.background}
                        alt=""
                        className="qfx-bg-img"
                      />
                      <div className="qfx-bg-overlay" />
                    </>
                  )}
                </div>
              ))}
            </div>

            {/* Editorial Stage Grid */}
            <div className="qfx-grid">
              {/* Top Header */}
              <div className="qfx-header-wrap">
                {eyebrow && <p className="qfx-eyebrow">{eyebrow}</p>}
                {header && <h2 className="qfx-header">{header}</h2>}
              </div>

              {/* Center 3-Column Stage */}
              <div className="qfx-content">
                {/* Start Track (Right in RTL) */}
                <div
                  className="qfx-side qfx-side-start"
                  ref={startSideRef}
                  role="list"
                  aria-label="المراحل"
                >
                  <div className="qfx-track" ref={startTrackRef}>
                    {sections.map((s, i) => (
                      <button
                        key={`S-${s.id ?? i}`}
                        type="button"
                        ref={(el) => {
                          startItemRefs.current[i] = el;
                        }}
                        className={`qfx-item qfx-item-start ${i === index ? 'active' : ''}`}
                        onClick={() => goTo(i, false)}
                        aria-pressed={i === index}
                      >
                        {s.leftLabel}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Mobile Chapter Selector Pills */}
                <div className="qfx-mobile-pills" role="tablist" aria-label="اختر المرحلة">
                  {sections.map((s, i) => (
                    <button
                      key={`M-${s.id ?? i}`}
                      type="button"
                      role="tab"
                      aria-selected={i === index}
                      onClick={() => goTo(i, false)}
                      className={`qfx-mobile-pill ${i === index ? 'active' : ''}`}
                    >
                      {s.leftLabel}
                    </button>
                  ))}
                </div>

                {/* Center Featured Title + Description */}
                <div className="qfx-center" aria-live="polite">
                  {sections.map((s, sIdx) => {
                    const isString = typeof s.title === 'string';
                    const words = isString
                      ? (s.title as string).split(/\s+/).filter(Boolean)
                      : [];
                    wordRefs.current[sIdx] = [];

                    return (
                      <div
                        key={`C-${s.id ?? sIdx}`}
                        data-testid={
                          testId ? `${testId}-slide-${sIdx}` : undefined
                        }
                        className={`qfx-featured ${sIdx === index ? 'active' : ''}`}
                      >
                        {s.meta && (
                          <div className="qfx-featured-meta font-mono-num">
                            {s.meta}
                          </div>
                        )}
                        <h3 className="qfx-featured-title">
                          {isString
                            ? words.map((w, wIdx) => (
                                <span className="qfx-word-mask" key={wIdx}>
                                  <span
                                    className="qfx-word"
                                    ref={(el) => {
                                      if (el) wordRefs.current[sIdx].push(el);
                                    }}
                                  >
                                    {w}
                                  </span>
                                  {wIdx < words.length - 1 ? '\u00A0' : null}
                                </span>
                              ))
                            : s.title}
                        </h3>
                        {s.description && (
                          <p className="qfx-featured-desc">{s.description}</p>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* End Track (Left in RTL) */}
                <div
                  className="qfx-side qfx-side-end"
                  ref={endSideRef}
                  role="list"
                  aria-label="المخرجات"
                >
                  <div className="qfx-track" ref={endTrackRef}>
                    {sections.map((s, i) => (
                      <button
                        key={`E-${s.id ?? i}`}
                        type="button"
                        ref={(el) => {
                          endItemRefs.current[i] = el;
                        }}
                        className={`qfx-item qfx-item-end ${i === index ? 'active' : ''}`}
                        onClick={() => goTo(i, false)}
                        aria-pressed={i === index}
                      >
                        {s.rightLabel}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Bottom Footer + Progress Bar + Prev/Next */}
              <div className="qfx-footer">
                {footer && <div className="qfx-footer-title">{footer}</div>}
                {showProgress && (
                  <div className="qfx-controls">
                    <button
                      type="button"
                      onClick={prev}
                      disabled={index === 0}
                      aria-label="المرحلة السابقة"
                      data-testid={testId ? `${testId}-prev` : undefined}
                      className="qfx-nav-btn"
                    >
                      <ChevronUp className="h-4 w-4" aria-hidden="true" />
                    </button>

                    <div className="qfx-progress">
                      <div className="qfx-progress-numbers font-mono-num">
                        <span data-testid={testId ? `${testId}-counter` : undefined}>
                          {String(index + 1).padStart(2, '0')}
                        </span>
                        <span>{String(total).padStart(2, '0')}</span>
                      </div>
                      <div className="qfx-progress-bar">
                        <div
                          className="qfx-progress-fill"
                          style={{ width: `${progressPct}%` }}
                        />
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={next}
                      disabled={index === total - 1}
                      aria-label="المرحلة التالية"
                      data-testid={testId ? `${testId}-next` : undefined}
                      className="qfx-nav-btn"
                    >
                      <ChevronDown className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }
);

FullScreenScrollFX.displayName = 'FullScreenScrollFX';
