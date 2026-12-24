import React, {
  createContext,
  Fragment,
  useCallback,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
  type PointerEvent as ReactPointerEvent,
  type SVGProps,
} from 'react';
import {
  animate,
  AnimatePresence,
  domAnimation,
  LazyMotion,
  m,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionStyle,
  type Transition,
} from 'framer-motion';
import {
  ArrowRight as ArrowRightIcon,
  ArrowUpRight as ArrowUpRightIcon,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Compass,
  Maximize2,
  Menu,
  MessageCircle,
  Play,
  RotateCcw,
  RotateCw,
  X,
} from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';
import { MEDIA_ASSETS } from '../lib/data';
import {
  HERO_PORTRAIT_URL,
  LEGACY_HERO_CUTOUT_URL,
  sanitizeUrl,
  type HeroPlaybookCard,
} from '../lib/siteContent';
import {
  BOOK_3D_OPEN_REST,
  BOOK_3D_REST,
  applyBookDragDelta,
  clampBookAngles,
  computeBookGlare,
  computeBookShadowOffset,
  computeGyroTiltAngles,
  computeMouseTiltAngles,
  computeResponsiveDragSensitivity,
  isBookBackFacing,
  lerpBookAngles,
  normalizePointerToStage,
  shouldTreatAsBookClick,
  stepPlaybookIndex,
  type BookAngles,
  type GyroBaseline,
} from '../lib/book3d';
import { buildWhatsAppUrl, getStoredUtmParams, trackEvent } from '../lib/tracking';
import type { SiteTheme } from '../lib/themeMode';
import { ThemeSwitchButton } from './ThemeSwitchButton';
import { CountUpKPI } from './MotionPrimitives';
import { computeStaggeredTiming, type KpiCounterSpec } from '../lib/kpiCountUp';
import { BookFullscreenModal } from './BookFullscreenModal';

const cn = (...classes: Array<string | false | null | undefined>) =>
  classes.filter(Boolean).join(' ');

export interface EliasNavItem {
  label: string;
  href: string;
  active?: boolean;
}

export interface EliasLetter {
  eyebrow: string;
  greeting: string;
  stamp: string;
  postmark: string;
  seal: string;
  sealing: string;
  messages: string[];
  counter: string;
}

export interface EliasSocialLink {
  label: string;
  href: string;
}

export interface EliasMotion {
  delays: {
    nav: number;
    first: number;
    last: number;
    portrait: number;
    book: number;
    pad: number;
    intro: number;
    socials: number;
  };
  letterStagger: number;
  depth: { portrait: number; first: number; last: number };
  letter: {
    perCharacter: number;
    pauseAfterPunctuation: number;
    beforeSeal: number;
    press: number;
    sealHold: number;
  };
  bookTilt: number;
  bookOpen: number;
  bookCycle: number;
  spotlight: { radius: number; readyAfter: number };
  cursor: { dot: number; ring: number; disc: number; readLabel: string };
}

export interface EliasSplash {
  drawAt: number;
  drawDuration: number;
  floodAt: number;
  floodDuration: number;
  openAt: number;
  openDuration: number;
  fontTimeout: number;
}

export interface QeshawyEliasHeroProps {
  siteTheme: SiteTheme;
  onToggleTheme: () => void;
  onOpenAdvancedCheckout: () => void;
  onOpenVslModal: () => void;
  onOpenAdmin?: () => void;
  onOpenLogin: () => void;
  onNavigate?: (href: string) => void;
  hideNavbar?: boolean;
}

const EASE = [0.16, 1, 0.3, 1] as const;

const DEFAULT_MOTION: EliasMotion = {
  delays: {
    nav: 0,
    first: 0.08,
    last: 0.16,
    portrait: 0.1,
    book: 0.3,
    pad: 0.4,
    intro: 0.8,
    socials: 1.15,
  },
  letterStagger: 0.055,
  depth: { portrait: 14, first: 6, last: 9 },
  letter: {
    perCharacter: 0.055,
    pauseAfterPunctuation: 0.32,
    beforeSeal: 1.4,
    press: 0.8,
    sealHold: 4.4,
  },
  bookTilt: 14,
  bookOpen: 34,
  bookCycle: 3.4,
  spotlight: { radius: 145, readyAfter: 1.8 },
  cursor: { dot: 10, ring: 44, disc: 72, readLabel: 'اقرأ' },
};

const DEFAULT_SPLASH: EliasSplash = {
  drawAt: 0.08,
  drawDuration: 0.65,
  floodAt: 0.58,
  floodDuration: 0.55,
  openAt: 1.15,
  openDuration: 0.75,
  fontTimeout: 1.0,
};

const MEDIA = {
  finePointer: '(hover: hover) and (pointer: fine)',
  composition: '(min-width: 1024px) and (min-aspect-ratio: 5/4)',
  reducedMotion: '(prefers-reduced-motion: reduce)',
};

interface EliasContextValue {
  BRAND: { name: string; href: string };
  NAV_LINKS: { left: EliasNavItem[]; right: EliasNavItem[] };
  NAV_CTA: { label: string; onClick: () => void };
  NAV_STATUS: { label: string; detail: string };
  NAME: { first: string; last: string };
  INTRO: { roles: string[]; headline: string[]; description: string };
  IMAGES: { portrait: { src: string; alt: string; width: number; height: number } };
  BOOKS: HeroPlaybookCard[];
  BOOK_CARD: { href: string; open: string; close: string; folio: string };
  LETTER: EliasLetter;
  SOCIAL_LINKS: EliasSocialLink[];
  MOTION: EliasMotion;
  SPLASH: EliasSplash;
  REDUCED: boolean | undefined;
  onOpenVslModal: () => void;
  onOpenAdmin?: () => void;
  onOpenLogin: () => void;
  onNavigate?: (href: string) => void;
  hideNavbar?: boolean;
  siteTheme: SiteTheme;
  onToggleTheme: () => void;
  vslDuration: string;
  KPI_METRICS: KpiCounterSpec[];
}

const EliasContext = createContext<EliasContextValue | null>(null);

const useElias = () => {
  const value = useContext(EliasContext);
  if (!value) throw new Error('Elias parts must render inside <EliasHero>');
  return value;
};

const useReduce = () => {
  const { REDUCED } = useElias();
  const system = useReducedMotion();
  return REDUCED ?? system;
};

const IntroContext = createContext(true);
const useIntroStarted = () => useContext(IntroContext);

const OnScreenContext = createContext(true);
const useHeroOnScreen = () => useContext(OnScreenContext);

const useMediaQuery = (query: string) => {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const list = window.matchMedia(query);
      list.addEventListener('change', onChange);
      return () => list.removeEventListener('change', onChange);
    },
    [query]
  );

  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false
  );
};

const reveal = (
  reduceMotion: boolean | null,
  delay: number,
  duration = 1
): Transition => {
  return reduceMotion ? { duration: 0 } : { delay, duration, ease: EASE };
};

/**
 * Qeshawy Ink Filters:
 * - ea-ink-duotone maps portrait luminance through Qeshawy Slate #0F172A -> #1E293B -> Emerald #10B981 -> Canvas #F8FAFC
 * - ea-ink-outline carves a crisp 2px silhouette outline inside each giant letter
 */
const AuthorInkFilters = (props: SVGProps<SVGSVGElement>) => (
  <svg
    width="0"
    height="0"
    aria-hidden="true"
    focusable="false"
    className="absolute"
    {...props}
  >
    <filter id="ea-ink-duotone" colorInterpolationFilters="sRGB">
      <feColorMatrix
        type="matrix"
        values="0.2126 0.7152 0.0722 0 0  0.2126 0.7152 0.0722 0 0  0.2126 0.7152 0.0722 0 0  0 0 0 1 0"
      />
      <feComponentTransfer>
        <feFuncR type="table" tableValues="0.059 0.200 0.580 0.973" />
        <feFuncG type="table" tableValues="0.090 0.255 0.639 0.980" />
        <feFuncB type="table" tableValues="0.165 0.333 0.722 0.988" />
      </feComponentTransfer>
    </filter>

    <filter id="ea-ink-outline">
      <feMorphology
        in="SourceAlpha"
        operator="erode"
        radius="2"
        result="inside"
      />
      <feComposite in="SourceGraphic" in2="inside" operator="out" />
    </filter>
  </svg>
);

const AuthorCoverDays = (props: SVGProps<SVGSVGElement>) => {
  const days = Array.from({ length: 20 }, (_, index) => ({
    x: 20 + (index % 5) * 15,
    y: 84 + Math.floor(index / 5) * 11,
    marked: index === 12,
  }));

  return (
    <svg
      viewBox="0 0 100 139"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      {...props}
    >
      <rect width="100" height="139" fill="#E2E8F0" />
      {days.map((day) => (
        <circle
          key={`${day.x}-${day.y}`}
          cx={day.x}
          cy={day.y}
          r={day.marked ? 5.2 : 3.4}
          fill={day.marked ? '#0F172A' : '#94A3B8'}
        />
      ))}
    </svg>
  );
};

const AuthorCoverLamp = (props: SVGProps<SVGSVGElement>) => (
  <svg
    viewBox="0 0 100 139"
    preserveAspectRatio="xMidYMid slice"
    aria-hidden="true"
    {...props}
  >
    <rect width="100" height="139" fill="#E2E8F0" />
    <circle cx="70" cy="86" r="30" fill="#F8FAFC" />
    <circle cx="70" cy="86" r="14" fill="#CBD5E1" />
    <rect x="12" y="112" width="56" height="10" rx="1.5" fill="#475569" />
    <rect x="18" y="102" width="46" height="10" rx="1.5" fill="#334155" />
    <rect x="14" y="92" width="40" height="10" rx="1.5" fill="#0F172A" />
    <rect x="0" y="122" width="100" height="17" fill="#CBD5E1" />
  </svg>
);

const AuthorCoverPath = (props: SVGProps<SVGSVGElement>) => (
  <svg
    viewBox="0 0 100 139"
    preserveAspectRatio="xMidYMid slice"
    aria-hidden="true"
    {...props}
  >
    <rect width="100" height="139" fill="#F1F5F9" />
    <circle cx="84" cy="30" r="7" fill="#0F172A" />
    <path
      d="M92 139c-10-14-34-14-30-28s24-12 14-26-46-6-50-18"
      fill="none"
      stroke="#475569"
      strokeWidth="8"
      strokeLinecap="round"
    />
    <g fill="#0F172A">
      <circle cx="79" cy="128" r="1.7" />
      <circle cx="65" cy="116" r="1.7" />
      <circle cx="73" cy="100" r="1.7" />
      <circle cx="60" cy="88" r="1.7" />
      <circle cx="42" cy="82" r="1.7" />
    </g>
  </svg>
);

const AuthorCoverSunrise = (props: SVGProps<SVGSVGElement>) => (
  <svg
    viewBox="0 0 100 139"
    preserveAspectRatio="xMidYMid slice"
    aria-hidden="true"
    {...props}
  >
    <rect width="100" height="139" fill="#0F172A" />
    <circle cx="50" cy="96" r="38" fill="#1E293B" />
    <path d="M20 96a30 30 0 0 1 60 0Z" fill="#64748B" />
    <rect y="96" width="100" height="43" fill="#1E293B" />
    <rect x="14" y="104" width="72" height="2.4" rx="1.2" fill="#CBD5E1" />
    <rect x="24" y="112" width="52" height="2.4" rx="1.2" fill="#CBD5E1" />
    <rect x="34" y="120" width="32" height="2.4" rx="1.2" fill="#CBD5E1" />
  </svg>
);

type InkButtonProps = {
  label: string;
  icon?: 'right' | 'up-right';
  href?: string;
  disabled?: boolean;
  onClick?: () => void;
  className?: string;
};

const InkButton = ({
  label,
  icon = 'right',
  href,
  disabled = false,
  onClick,
  className,
}: InkButtonProps) => {
  const Arrow = icon === 'up-right' ? ArrowUpRightIcon : ArrowRightIcon;
  const classes = cn(
    'ea-cta',
    icon === 'up-right' && 'ea-cta-diagonal',
    className
  );

  const content = (
    <>
      <span className="ea-cta-label" dir="rtl">
        {label}
      </span>
      <span aria-hidden="true" className="ea-cta-mark">
        <Arrow className="ea-cta-arrow ea-cta-arrow-out" strokeWidth={2} />
        <Arrow className="ea-cta-arrow ea-cta-arrow-in" strokeWidth={2} />
      </span>
    </>
  );

  if (href) {
    return (
      <a href={href} className={classes}>
        {content}
      </a>
    );
  }

  return (
    <button
      type="button"
      className={classes}
      disabled={disabled}
      onClick={onClick}
    >
      {content}
    </button>
  );
};

const measureKerning = (element: HTMLElement, text: string) => {
  const context = document.createElement('canvas').getContext('2d');
  if (!context) return [];
  const style = getComputedStyle(element);
  const shown =
    style.textTransform === 'uppercase' ? text.toUpperCase() : text;
  context.font = `${style.fontWeight} 100px ${style.fontFamily}`;
  const width = (value: string) => context.measureText(value).width;
  return [...shown].map((letter, index) => {
    const next = shown[index + 1];
    return next
      ? (width(letter + next) - width(letter) - width(next)) / 100
      : 0;
  });
};

const MaskedWord = ({
  text,
  delay,
  from,
  reverse = false,
}: {
  text: string;
  delay: number;
  from: 'below' | 'above';
  reverse?: boolean;
}) => {
  const { MOTION } = useElias();
  const [kerning, setKerning] = useState<number[]>([]);
  const wordRef = useRef<HTMLSpanElement>(null);
  const reduceMotion = useReduce();
  const started = useIntroStarted();

  const letters = [...text];
  const offset = from === 'below' ? '105%' : '-105%';

  useEffect(() => {
    let active = true;
    document.fonts.ready.then(() => {
      if (active && wordRef.current) {
        setKerning(measureKerning(wordRef.current, text));
      }
    });
    return () => {
      active = false;
    };
  }, [text]);

  return (
    <span
      ref={wordRef}
      aria-hidden="true"
      className="inline-block whitespace-nowrap"
    >
      {letters.map((letter, index) => {
        const order = reverse ? letters.length - 1 - index : index;
        return (
          <span
            key={`${letter}-${index}`}
            className="ea-letter-mask inline-block"
            style={
              kerning[index] ? { marginRight: `${kerning[index]}em` } : undefined
            }
          >
            <m.span
              className="inline-block"
              initial={{ transform: `translateY(${offset})` }}
              animate={started ? { transform: 'translateY(0%)' } : undefined}
              transition={reveal(
                reduceMotion,
                delay + order * MOTION.letterStagger,
                1.05
              )}
            >
              {letter}
            </m.span>
          </span>
        );
      })}
    </span>
  );
};

type CursorMode = 'dot' | 'link' | 'read';
const TRAIL_SPRING = { stiffness: 420, damping: 34, mass: 0.5 };

const modeFor = (target: EventTarget | null): CursorMode => {
  if (!(target instanceof Element)) return 'dot';
  if (target.closest('.ea-book-frame')) return 'link';
  if (target.closest('a, button')) return 'link';
  return 'dot';
};

const InkCursor = () => {
  const [mode, setMode] = useState<CursorMode>('dot');
  const rootRef = useRef<HTMLDivElement>(null);
  const modeRef = useRef<CursorMode>('dot');

  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const visible = useMotionValue(0);
  const trailX = useSpring(x, TRAIL_SPRING);
  const trailY = useSpring(y, TRAIL_SPRING);

  const { MOTION } = useElias();
  const { dot, ring, disc, readLabel } = MOTION.cursor;

  useEffect(() => {
    const hero = rootRef.current?.parentElement;
    if (!hero) return;

    const handleMove = (event: PointerEvent) => {
      const rect = hero.getBoundingClientRect();
      const next = modeFor(event.target);
      x.set(event.clientX - rect.left);
      y.set(event.clientY - rect.top);
      visible.set(1);

      if (next !== modeRef.current) {
        modeRef.current = next;
        setMode(next);
      }
    };

    const handleLeave = () => visible.set(0);

    hero.addEventListener('pointermove', handleMove, { passive: true });
    hero.addEventListener('pointerleave', handleLeave);

    return () => {
      hero.removeEventListener('pointermove', handleMove);
      hero.removeEventListener('pointerleave', handleLeave);
    };
  }, [x, y, visible]);

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[60] overflow-hidden"
    >
      <m.div
        className="absolute top-0 left-0"
        style={{ x: trailX, y: trailY, opacity: visible }}
      >
        <m.div
          className="border-ea-accent absolute rounded-full border-[1.5px]"
          style={{ width: ring, height: ring, left: -ring / 2, top: -ring / 2 }}
          initial={{ transform: 'scale(0.2)', opacity: 0 }}
          animate={
            mode === 'link'
              ? { transform: 'scale(1)', opacity: 1 }
              : { transform: 'scale(0.2)', opacity: 0 }
          }
          transition={{ duration: 0.35, ease: EASE }}
        />
        <m.div
          className="bg-ea-accent text-ea-ink absolute grid place-items-center rounded-full text-[12px] font-bold tracking-[0.04em]"
          style={{ width: disc, height: disc, left: -disc / 2, top: -disc / 2 }}
          initial={{ transform: 'scale(0)', opacity: 0 }}
          animate={
            mode === 'read'
              ? { transform: 'scale(1)', opacity: 1 }
              : { transform: 'scale(0)', opacity: 0 }
          }
          transition={{ duration: 0.4, ease: EASE }}
        >
          {readLabel}
        </m.div>
      </m.div>

      <m.div
        className="absolute top-0 left-0"
        style={{ x, y, opacity: visible }}
      >
        <m.div
          className="bg-ea-accent ring-ea-page absolute rounded-full ring-2"
          style={{ width: dot, height: dot, left: -dot / 2, top: -dot / 2 }}
          animate={{
            transform:
              mode === 'dot'
                ? 'scale(1)'
                : mode === 'link'
                  ? 'scale(0.5)'
                  : 'scale(0)',
          }}
          transition={{ duration: 0.3, ease: EASE }}
        />
      </m.div>
    </div>
  );
};

const SWEEP_EASE = [0.76, 0, 0.24, 1] as const;
const FLOOD = { fromRadius: 70, toRadius: 760 };

const InkSplash = ({ onOpen }: { onOpen: () => void }) => {
  const { INTRO, NAME, SPLASH } = useElias();
  const [tracing, setTracing] = useState(false);
  const [done, setDone] = useState(false);
  const openedRef = useRef(false);

  const clipId = useId();
  const hole = useMotionValue(0);
  const holeEdge = useTransform(hole, (value) => value - 1);
  const maskImage = useMotionTemplate`radial-gradient(circle ${hole}px at 50% 50%, transparent ${holeEdge}px, #000 ${hole}px)`;
  const wipeId = useId();

  const open = useCallback(() => {
    if (openedRef.current) return;
    openedRef.current = true;
    onOpen();
    const radius = Math.hypot(window.innerWidth, window.innerHeight) / 2 + 24;
    animate(hole, radius, {
      duration: SPLASH.openDuration,
      ease: SWEEP_EASE,
    }).then(() => setDone(true));
  }, [hole, onOpen, SPLASH.openDuration]);

  useEffect(() => {
    let active = true;
    const timeout = new Promise((resolve) =>
      window.setTimeout(resolve, SPLASH.fontTimeout * 1000)
    );
    Promise.race([document.fonts.ready, timeout]).then(() => {
      if (active) setTracing(true);
    });
    return () => {
      active = false;
    };
  }, [SPLASH.fontTimeout]);

  useEffect(() => {
    if (!tracing) return;
    const timer = window.setTimeout(open, SPLASH.openAt * 1000);
    return () => window.clearTimeout(timer);
  }, [tracing, open, SPLASH.openAt]);

  useEffect(() => {
    if (done) return;
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = 'hidden';
    window.addEventListener('keydown', open);
    return () => {
      root.style.overflow = previous;
      window.removeEventListener('keydown', open);
    };
  }, [done, open]);

  if (done) return null;

  return (
    <m.div
      aria-hidden="true"
      className="ea-splash bg-ea-ink fixed top-0 left-0 z-[70] flex h-svh w-full flex-col"
      style={{ maskImage, WebkitMaskImage: maskImage }}
      onPointerDown={open}
    >
      <div className="ea-wrap flex h-19 shrink-0 items-center justify-between">
        <m.p
          dir="rtl"
          className="text-ea-page/70 flex gap-[0.6em] text-[12px] font-medium"
          initial={{ opacity: 0 }}
          animate={tracing ? { opacity: 1 } : undefined}
          transition={{ delay: 0.15, duration: 0.6 }}
        >
          {INTRO.roles.map((role, index) => (
            <Fragment key={role}>
              {index > 0 && <span className="text-ea-accent">/</span>}
              <span>{role}</span>
            </Fragment>
          ))}
        </m.p>
        <span className="text-[11px] font-medium text-white/50">
          اضغط للدخول الفوري
        </span>
      </div>

      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <svg
          viewBox="0 23 1000 414"
          className="ea-splash-name font-ea-display font-black"
        >
          <defs>
            <clipPath id={wipeId}>
              <m.rect
                x={0}
                y={0}
                width={1000}
                height={440}
                style={{ originX: 0 }}
                initial={{ scaleX: 0 }}
                animate={tracing ? { scaleX: 1 } : undefined}
                transition={{
                  delay: SPLASH.drawAt,
                  duration: SPLASH.drawDuration,
                  ease: EASE,
                }}
              />
            </clipPath>
            <clipPath id={clipId}>
              <m.circle
                cx={0}
                cy={230}
                r={FLOOD.fromRadius}
                initial={{ x: -260, scale: 1 }}
                animate={
                  tracing
                    ? { x: 500, scale: FLOOD.toRadius / FLOOD.fromRadius }
                    : undefined
                }
                transition={{
                  delay: SPLASH.floodAt,
                  duration: SPLASH.floodDuration,
                  ease: SWEEP_EASE,
                }}
              />
            </clipPath>
          </defs>

          <g
            clipPath={`url(#${wipeId})`}
            filter="url(#ea-ink-outline)"
            textAnchor="middle"
          >
            <text
              x={500}
              y={255}
              fontSize={245}
              letterSpacing="0.02em"
              fill="#029ce2"
            >
              {NAME.first.toUpperCase()}
            </text>
            <text
              x={500}
              y={424}
              fontSize={180}
              letterSpacing="0.02em"
              fill="#029ce2"
            >
              {NAME.last.toUpperCase()}
            </text>
          </g>

          <g clipPath={`url(#${clipId})`} textAnchor="middle">
            <text
              x={500}
              y={255}
              fontSize={245}
              letterSpacing="0.02em"
              fill="#029ce2"
            >
              {NAME.first.toUpperCase()}
            </text>
            <text
              x={500}
              y={424}
              fontSize={180}
              letterSpacing="0.02em"
              fill="#029ce2"
            >
              {NAME.last.toUpperCase()}
            </text>
          </g>
        </svg>
      </div>
    </m.div>
  );
};

const NavLink = ({
  label,
  href,
  active = false,
  step,
}: {
  label: string;
  href: string;
  active?: boolean;
  step: number;
}) => {
  const { MOTION, onNavigate } = useElias();
  const reduceMotion = useReduce();
  const started = useIntroStarted();

  return (
    <m.li
      initial={{ opacity: 0, transform: 'translateY(8px)' }}
      animate={started ? { opacity: 1, transform: 'translateY(0px)' } : undefined}
      transition={reveal(reduceMotion, MOTION.delays.nav + 0.15 + step * 0.08, 0.8)}
    >
      <a
        href={href}
        onClick={(e) => {
          if (onNavigate && (href.startsWith('/') || href.startsWith('#'))) {
            e.preventDefault();
            onNavigate(href);
          }
        }}
        aria-current={active ? 'page' : undefined}
        className={cn(
          'ea-nav-link inline-flex min-h-10 items-center gap-2 font-semibold',
          active ? 'text-ea-accent' : 'text-ea-ink'
        )}
      >
        <span className="ea-roll" dir="rtl">
          <span>{label}</span>
          <span aria-hidden="true">{label}</span>
        </span>
      </a>
    </m.li>
  );
};

const HeroNavbar = () => {
  const {
    BRAND,
    MOTION,
    NAV_CTA,
    NAV_LINKS,
    NAV_STATUS,
    onOpenLogin,
    onNavigate,
    siteTheme,
    onToggleTheme,
  } = useElias();
  const reduceMotion = useReduce();
  const started = useIntroStarted();
  const { left, right } = NAV_LINKS;
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const allLinks = [...left, ...right];

  return (
    <header className="ea-wrap relative z-30 border-b border-slate-200/70 dark:border-white/10 sm:border-b-0">
      <nav aria-label="التنقل الرئيسي" className="ea-nav">
        <div className="ea-nav-brand-group">
          <a
            href={BRAND.href}
            style={{ color: '#029CE2' }}
            className="ea-nav-logo font-ea-display overflow-y-clip leading-none font-black tracking-[-0.045em] uppercase"
          >
            <m.span
              className="block"
              initial={{ transform: 'translateY(105%)' }}
              animate={started ? { transform: 'translateY(0%)' } : undefined}
              transition={reveal(reduceMotion, MOTION.delays.nav, 0.9)}
            >
              {BRAND.name}
            </m.span>
          </a>
          <p
            dir="rtl"
            className="ea-nav-mobile-sub mt-0.5 text-[9.5px] leading-tight font-medium text-ea-muted whitespace-nowrap sm:hidden"
          >
            <span>{NAV_STATUS.label}</span>
            <span aria-hidden="true" className="mx-0.5 text-ea-accent">
              •
            </span>
            <span>{NAV_STATUS.detail}</span>
          </p>
        </div>

        <m.p
          dir="rtl"
          className="ea-nav-status"
          initial={{ opacity: 0 }}
          animate={started ? { opacity: 1 } : undefined}
          transition={reveal(reduceMotion, MOTION.delays.nav + 0.5, 0.8)}
        >
          <span aria-hidden="true" className="ea-nav-status-dot" />
          <span>{NAV_STATUS.label}</span>
          <span aria-hidden="true" className="text-ea-accent">
            ·
          </span>
          <span className="text-ea-ink">{NAV_STATUS.detail}</span>
        </m.p>

        <ul className="ea-nav-left">
          {left.map((link, index) => (
            <NavLink key={link.label} {...link} step={left.length - 1 - index} />
          ))}
        </ul>

        <ul className="ea-nav-right">
          {right.map((link, index) => (
            <NavLink key={link.label} {...link} step={index} />
          ))}
        </ul>

        <m.div
          className="ea-nav-cta flex items-center gap-1.5 sm:gap-2"
          initial={{ opacity: 0, transform: 'translateY(8px)' }}
          animate={started ? { opacity: 1, transform: 'translateY(0px)' } : undefined}
          transition={reveal(
            reduceMotion,
            MOTION.delays.nav + 0.15 + right.length * 0.08,
            0.8
          )}
        >
          <button
            type="button"
            data-testid="mobile-nav-toggle"
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'إغلاق قائمة التنقل' : 'فتح قائمة التنقل'}
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-ea-ink transition-colors hover:text-[#029CE2] sm:hidden cursor-pointer"
          >
            {mobileMenuOpen ? (
              <X className="h-4.5 w-4.5" aria-hidden="true" />
            ) : (
              <Menu className="h-4.5 w-4.5" aria-hidden="true" />
            )}
          </button>

          <ThemeSwitchButton
            variant="nav"
            theme={siteTheme}
            onToggle={onToggleTheme}
          />
          <button
            type="button"
            onClick={onOpenLogin}
            className="hidden xl:inline-flex h-10 items-center rounded-full border border-slate-300/80 bg-white/80 px-3.5 text-xs font-semibold text-[#0F172A] transition-colors hover:border-[#029CE2] hover:text-[#029CE2] hover:bg-white cursor-pointer"
          >
            بوابة المتدرب
          </button>
          <span className="hidden sm:inline-flex">
            <InkButton
              label={NAV_CTA.label}
              onClick={NAV_CTA.onClick}
              icon="up-right"
            />
          </span>
        </m.div>
      </nav>

      {/* Mobile Collapsible Navigation Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <m.div
            data-testid="mobile-nav-drawer"
            dir="rtl"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: reduceMotion ? 0 : 0.2 }}
            className="sm:hidden pb-4 pt-2 border-t border-slate-200/70 dark:border-white/10"
          >
            <ul className="grid grid-cols-2 gap-2">
              {allLinks.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    onClick={(e) => {
                      setMobileMenuOpen(false);
                      if (onNavigate && (link.href.startsWith('/') || link.href.startsWith('#'))) {
                        e.preventDefault();
                        onNavigate(link.href);
                      }
                    }}
                    className={cn(
                      'flex items-center justify-between rounded-xl border px-3 py-2.5 text-xs font-bold transition-colors',
                      link.active
                        ? 'border-[#10B981]/50 bg-[#10B981]/10 text-[#059669] dark:text-[#10B981]'
                        : 'border-slate-200/80 dark:border-white/10 bg-white/70 dark:bg-white/[0.04] text-ea-ink hover:border-[#029CE2]/60'
                    )}
                  >
                    <span>{link.label}</span>
                    <ArrowUpRightIcon className="h-3.5 w-3.5 opacity-70" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
            <div className="mt-2.5 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenLogin();
                }}
                className="inline-flex h-10 items-center justify-center rounded-full border border-slate-300/80 dark:border-white/15 bg-white/90 dark:bg-white/[0.06] px-3 text-xs font-bold text-ea-ink cursor-pointer"
              >
                بوابة المتدرب
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  NAV_CTA.onClick();
                }}
                className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full bg-[#029CE2] px-3 text-xs font-bold text-white hover:bg-[#0284C7] cursor-pointer"
              >
                <span>{NAV_CTA.label}</span>
                <ArrowUpRightIcon className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </header>
  );
};

const WRITTEN = {
  hidden: {
    opacity: 0,
    transform: 'translateY(0.45em)',
    clipPath: 'inset(0% 0% 100% 0%)',
  },
  shown: {
    opacity: 1,
    transform: 'translateY(0em)',
    clipPath: 'inset(-20% -5% -35% -5%)',
  },
};

const AuthorIntro = () => {
  const { INTRO, MOTION, onOpenVslModal, vslDuration, KPI_METRICS } = useElias();
  const reduceMotion = useReduce();
  const started = useIntroStarted();
  const start = MOTION.delays.intro;

  return (
    <div className="ea-intro" dir="rtl">
      <m.p
        className="ea-intro-roles text-ea-ink font-semibold"
        initial={WRITTEN.hidden}
        animate={started ? WRITTEN.shown : undefined}
        transition={reveal(reduceMotion, start, 0.9)}
      >
        {INTRO.roles.map((role, index) => (
          <Fragment key={role}>
            {index > 0 && (
              <span aria-hidden="true" className="text-ea-accent">
                /
              </span>
            )}
            <span>{role}</span>
          </Fragment>
        ))}
      </m.p>

      <p className="ea-intro-headline text-ea-ink font-bold">
        {INTRO.headline.map((line, index) => (
          <m.span
            key={`${line}-${index}`}
            className="block"
            initial={WRITTEN.hidden}
            animate={started ? WRITTEN.shown : undefined}
            transition={reveal(reduceMotion, start + 0.1 + index * 0.09, 1)}
          >
            {line}
          </m.span>
        ))}
      </p>

      <m.hr
        className="ea-intro-rule bg-ea-accent origin-right border-0"
        initial={{ transform: 'scaleX(0)' }}
        animate={started ? { transform: 'scaleX(1)' } : undefined}
        transition={reveal(reduceMotion, start + 0.45, 0.9)}
      />

      <m.p
        className="ea-intro-description text-ea-muted font-normal"
        initial={{ opacity: 0, transform: 'translateY(10px)' }}
        animate={started ? { opacity: 1, transform: 'translateY(0px)' } : undefined}
        transition={reveal(reduceMotion, start + 0.55, 0.9)}
      >
        {INTRO.description}
      </m.p>

      <m.div
        className="mt-4"
        initial={{ opacity: 0, transform: 'translateY(8px)' }}
        animate={started ? { opacity: 1, transform: 'translateY(0px)' } : undefined}
        transition={reveal(reduceMotion, start + 0.7, 0.8)}
      >
        <button
          type="button"
          onClick={() => {
            trackEvent('PlayVideo', { video: 'hero_vsl_button' });
            onOpenVslModal();
          }}
          className="inline-flex items-center gap-2 rounded-full border border-slate-300 dark:border-slate-700/90 bg-white/95 dark:bg-[#111C31] px-3.5 py-2 text-xs font-semibold text-[#0F172A] dark:text-white transition-colors hover:border-[#029CE2] hover:text-[#029CE2] cursor-pointer"
        >
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#029CE2] text-white">
            <Play className="h-3 w-3 fill-current" aria-hidden="true" />
          </span>
          <span>
            محاضرة لماذا التدريب مهم (
            <span dir="ltr" className="font-mono-num">
              {vslDuration}
            </span>
            )
          </span>
        </button>
      </m.div>

      {/* Live Above-the-Fold Hero KPI Count-Up Strip (Desktop column) */}
      {KPI_METRICS.length > 0 && (
        <m.div
          data-testid="hero-above-fold-kpis"
          aria-label="مؤشرات الأثر والتنفيذ"
          className="mt-3.5 hidden lg:grid max-w-[300px] grid-cols-2 gap-x-4 gap-y-2.5 border-t border-slate-300/60 dark:border-slate-700/60 pt-3"
          initial={{ opacity: 0, transform: 'translateY(8px)' }}
          animate={started ? { opacity: 1, transform: 'translateY(0px)' } : undefined}
          transition={reveal(reduceMotion, start + 0.82, 0.8)}
        >
          {KPI_METRICS.slice(0, 4).map((metric, idx) => {
            const timing = computeStaggeredTiming(idx, 1450, 140, 110);
            return (
              <div
                key={metric.id}
                className="min-w-0 rounded-xl border border-slate-200/75 dark:border-white/10 bg-white/75 dark:bg-slate-900/50 px-3 py-2.5 backdrop-blur-xs"
              >
                <div className="text-lg font-extrabold leading-none tracking-tight text-ea-ink sm:text-xl">
                  <CountUpKPI
                    target={metric.target}
                    prefix={metric.prefix}
                    suffix={metric.suffix}
                    decimals={metric.decimals}
                    durationMs={timing.durationMs}
                    delayMs={timing.delayMs}
                    showProgressBar
                    accentAffix
                  />
                </div>
                <p className="mt-1.5 truncate text-[11px] font-medium text-ea-muted">
                  {metric.label}
                </p>
              </div>
            );
          })}
        </m.div>
      )}
    </div>
  );
};

const SocialLinks = () => {
  const { MOTION, SOCIAL_LINKS } = useElias();
  const reduceMotion = useReduce();
  const started = useIntroStarted();
  const enter = (step: number) =>
    reveal(reduceMotion, MOTION.delays.socials + step * 0.07, 0.8);

  return (
    <div className="ea-socials">
      <ul
        aria-label="القنوات الرسمية"
        className="text-ea-ink flex flex-wrap items-center gap-2 text-[13px]"
      >
        {SOCIAL_LINKS.map((link, index) => (
          <Fragment key={`${link.label}-${index}`}>
            {index > 0 && (
              <m.li
                aria-hidden="true"
                className="text-ea-accent"
                initial={{ opacity: 0 }}
                animate={started ? { opacity: 1 } : undefined}
                transition={enter(index * 2 - 1)}
              >
                /
              </m.li>
            )}
            <m.li
              initial={{ opacity: 0, transform: 'translateY(8px)' }}
              animate={started ? { opacity: 1, transform: 'translateY(0px)' } : undefined}
              transition={enter(index * 2)}
            >
              <a
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="ea-link inline-flex min-h-8 items-center font-medium hover:text-[#029CE2] transition-colors"
              >
                {link.label}
              </a>
            </m.li>
          </Fragment>
        ))}
      </ul>

      {/* Mobile inline PMO WhatsApp CTA matching reference mockup */}
      <div className="mt-2.5 lg:hidden" dir="rtl">
        <a
          href={buildWhatsAppUrl(
            'مرحباً م. أحمد القيشاوي، أرغب في الاستفسار عن استشارات الشركات (PMO) أو التوجيه الفردي.',
            getStoredUtmParams()
          )}
          target="_blank"
          rel="noopener noreferrer"
          data-testid="hero-mobile-whatsapp-cta"
          onClick={() => trackEvent('ContactWhatsApp', { source: 'hero_mobile_inline_button' })}
          className="inline-flex items-center gap-2 rounded-full border border-slate-300/90 dark:border-slate-700/90 bg-white/95 dark:bg-[#111C31] px-4 py-2 text-xs font-bold text-[#0F172A] dark:text-white transition-colors hover:border-[#029CE2] hover:text-[#029CE2]"
        >
          <MessageCircle className="h-3.5 w-3.5 text-[#029CE2]" aria-hidden="true" />
          <span>استشارات PMO (واتساب)</span>
        </a>
      </div>
    </div>
  );
};

type Stage = 'typing' | 'pressing' | 'sealing';

const tomorrowLabel = () => {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

const pad = (value: number) => String(value).padStart(2, '0');

const Envelope = ({ date }: { date: string }) => {
  const { LETTER } = useElias();
  const reduceMotion = useReduce();
  const timing = (delay: number, duration: number) =>
    reduceMotion ? { duration: 0 } : { delay, duration, ease: EASE };

  return (
    <span aria-hidden="true" className="ea-envelope">
      <m.span
        className="ea-envelope-letter"
        initial={{ transform: 'translateY(-64%)' }}
        animate={{ transform: 'translateY(6%)' }}
        transition={timing(0.08, 0.55)}
      />
      <span className="ea-envelope-side ea-envelope-left" />
      <span className="ea-envelope-side ea-envelope-right" />
      <span className="ea-envelope-bottom" />
      <m.span
        className="ea-envelope-flap"
        initial={{ transform: 'rotateX(180deg)', opacity: 0 }}
        animate={{ transform: 'rotateX(0deg)', opacity: 1 }}
        transition={timing(0.45, 0.55)}
      >
        <span className="ea-envelope-flap-shape" />
      </m.span>
      <m.span
        className="ea-wax-seal font-ea-display"
        initial={{ transform: 'scale(1.9)', opacity: 0 }}
        animate={{ transform: 'scale(1)', opacity: 1 }}
        transition={timing(0.85, 0.4)}
      >
        {LETTER.seal}
      </m.span>
      <m.span
        className="ea-postmark"
        initial={{ transform: 'scale(1.5) rotate(-30deg)', opacity: 0 }}
        animate={{ transform: 'scale(1) rotate(-12deg)', opacity: 1 }}
        transition={timing(1.1, 0.4)}
      >
        <span>{LETTER.postmark}</span>
        <span className="ea-postmark-date">{date}</span>
      </m.span>
    </span>
  );
};

const TomorrowLetter = () => {
  const { LETTER, MOTION } = useElias();
  const [index, setIndex] = useState(0);
  const [typed, setTyped] = useState(0);
  const [stage, setStage] = useState<Stage>('typing');
  const waitedRef = useRef({ step: '', ms: 0 });

  const reduceMotion = useReduce();
  const started = useIntroStarted();
  const onScreen = useHeroOnScreen();

  const timing = MOTION.letter;
  const safeMessages =
    LETTER.messages.length > 0
      ? LETTER.messages
      : ['مع القيشاوي… التسويق أسهل لما تمشيه صح.'];
  const safeIdx = index % safeMessages.length;
  const message = safeMessages[safeIdx];
  const shown = reduceMotion ? message : message.slice(0, typed);
  const finished = shown.length === message.length;
  const swap = reduceMotion ? { duration: 0 } : { duration: 0.75, ease: EASE };

  useEffect(() => {
    if (!started || reduceMotion || !onScreen) return;
    let delay: number;
    let step: () => void;

    if (stage === 'typing' && typed < message.length) {
      const previous = message[typed - 1] ?? '';
      delay =
        timing.perCharacter +
        (/[,.،؛]/.test(previous) ? timing.pauseAfterPunctuation : 0);
      step = () => setTyped((count) => count + 1);
    } else if (stage === 'typing') {
      delay = timing.beforeSeal;
      step = () => setStage('pressing');
    } else if (stage === 'pressing') {
      delay = timing.press;
      step = () => setStage('sealing');
    } else {
      delay = timing.sealHold;
      step = () => {
        setIndex((current) => (current + 1) % safeMessages.length);
        setTyped(0);
        setStage('typing');
      };
    }

    const key = `${safeIdx}:${stage}:${typed}`;
    const waited = waitedRef.current.step === key ? waitedRef.current.ms : 0;
    const begun = performance.now() - waited;
    const timer = window.setTimeout(step, Math.max(0, delay * 1000 - waited));

    return () => {
      waitedRef.current = { step: key, ms: performance.now() - begun };
      window.clearTimeout(timer);
    };
  }, [
    started,
    reduceMotion,
    onScreen,
    safeIdx,
    stage,
    typed,
    message,
    timing,
    safeMessages.length,
  ]);

  const handleTogglePaperEnvelope = () => {
    waitedRef.current = { step: '', ms: 0 };
    if (stage !== 'sealing') {
      setTyped(message.length);
      setStage('sealing');
    } else {
      setIndex((current) => (current + 1) % safeMessages.length);
      setTyped(0);
      setStage('typing');
    }
  };

  return (
    <m.section
      aria-label={LETTER.eyebrow}
      className="ea-pad"
      data-testid="hero-letter-pad"
      initial={{ clipPath: 'inset(0% 0% 0% 100%)' }}
      animate={started ? { clipPath: 'inset(-10% -10% 0% -10%)' } : undefined}
      transition={reveal(reduceMotion, MOTION.delays.pad, 1.15)}
    >
      <p className="sr-only">{`${LETTER.greeting} ${safeMessages[0]}`}</p>

      <div
        role="button"
        tabIndex={0}
        data-testid="hero-letter-toggle"
        aria-label={
          stage !== 'sealing'
            ? 'اطوِ الرسالة وشاهد الظرف المختوم'
            : 'افتح الملاحظة التالية على الورقة'
        }
        onClick={handleTogglePaperEnvelope}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleTogglePaperEnvelope();
          }
        }}
        className="ea-pad-inner cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#029CE2] rounded-[12px]"
      >
        <AnimatePresence mode="wait" initial={false}>
          {stage !== 'sealing' ? (
            <m.div
              key={`sheet-${safeIdx}`}
              dir="rtl"
              className="ea-letter-sheet"
              initial={{ opacity: 0, transform: 'translateY(28px) rotate(-1.4deg)' }}
              animate={{ opacity: 1, transform: 'translateY(0px) rotate(-1.4deg)' }}
              exit={{
                opacity: 0,
                transform: 'translateY(40px) scale(0.94) rotate(-1.4deg)',
              }}
              transition={swap}
            >
              <p className="ea-letter-eyebrow">{LETTER.eyebrow}</p>
              <span
                className={cn(
                  'ea-letter-stamp',
                  finished && 'is-ready',
                  stage === 'pressing' && 'is-pressed'
                )}
              >
                {LETTER.stamp}
              </span>
              <p className="ea-letter-greeting">{LETTER.greeting}</p>
              <p className="ea-letter-field ea-letter-read">
                {shown}
                {stage === 'typing' && !reduceMotion && (
                  <span className="ea-letter-caret" />
                )}
              </p>
              <div className="ea-letter-footer">
                <p className="ea-letter-meta" dir="ltr">
                  {LETTER.counter} {pad(safeIdx + 1)} / {pad(safeMessages.length)}
                </p>
                <span className="ea-letter-action-hint">اضغط لختم الظرف</span>
              </div>
            </m.div>
          ) : (
            <m.div
              key={`envelope-${safeIdx}`}
              className="ea-letter-envelope-view"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, x: '70%', rotate: 8 }}
              transition={
                reduceMotion
                  ? { duration: 0 }
                  : { duration: 0.35, ease: [0.16, 1, 0.3, 1] }
              }
            >
              <p className="ea-letter-eyebrow" dir="rtl">
                {LETTER.sealing} · {tomorrowLabel()}
              </p>
              <Envelope date={tomorrowLabel()} />
              <span className="ea-letter-action-hint" dir="rtl">
                اضغط للرسالة التالية
              </span>
            </m.div>
          )}
        </AnimatePresence>
      </div>
    </m.section>
  );
};

const COVER_ART = {
  sunrise: AuthorCoverSunrise,
  lamp: AuthorCoverLamp,
  path: AuthorCoverPath,
  days: AuthorCoverDays,
};

const TURN_SPRING = { stiffness: 135, damping: 20, mass: 0.72 };
const OPEN_SPRING = { stiffness: 95, damping: 18, mass: 0.85 };

type GyroState = 'off' | 'on' | 'unavailable';

interface DeviceOrientationEventWithPermission {
  requestPermission?: () => Promise<'granted' | 'denied'>;
}

const FeaturedBook = () => {
  const { BOOK_CARD, BOOKS, MOTION, NAME } = useElias();
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const [cycled, setCycled] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [userInteracted, setUserInteracted] = useState(false);
  const [manualLocked, setManualLocked] = useState(false);
  const [backFacing, setBackFacing] = useState(false);
  const [gyroState, setGyroState] = useState<GyroState>('off');
  const [fullscreenOpen, setFullscreenOpen] = useState(false);

  const book3dRef = useRef<HTMLSpanElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const gyroBaselineRef = useRef<GyroBaseline | null>(null);
  const gyroSmoothedRef = useRef<BookAngles>({ ...BOOK_3D_REST });
  const dragRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    origin: BookAngles;
    distance: number;
  } | null>(null);
  const baseAnglesRef = useRef<BookAngles>({ ...BOOK_3D_REST });
  const backFacingRef = useRef(false);
  const suppressClickRef = useRef(false);
  const shownRef = useRef<{ index: number; ms: number } | null>(null);

  const reduceMotion = useReduce();
  const started = useIntroStarted();
  const onScreen = useHeroOnScreen();
  const finePointer = useMediaQuery(MEDIA.finePointer);

  const initialShadow = computeBookShadowOffset(BOOK_3D_REST.rotateY, BOOK_3D_REST.rotateX);
  const yawTarget = useMotionValue(BOOK_3D_REST.rotateY);
  const pitchTarget = useMotionValue(BOOK_3D_REST.rotateX);
  const shadowXTarget = useMotionValue(initialShadow.xPx);
  const shadowYTarget = useMotionValue(initialShadow.yPx);
  const shadowBlurTarget = useMotionValue(initialShadow.blurPx);
  const shadowOpacityTarget = useMotionValue(initialShadow.opacity);
  const peek = useMotionValue(0);
  const openness = useMotionValue(0);

  const rotateY = useSpring(yawTarget, TURN_SPRING);
  const rotateX = useSpring(pitchTarget, TURN_SPRING);
  const shadowX = useSpring(shadowXTarget, TURN_SPRING);
  const shadowY = useSpring(shadowYTarget, TURN_SPRING);
  const springPeek = useSpring(peek, TURN_SPRING);
  const springOpen = useSpring(openness, OPEN_SPRING);

  const shiftX = useTransform(springOpen, (value) => `${value * 48}%`);
  const scale = useTransform(springOpen, (value) => 1 + value * 0.06);
  const shadowScale = useTransform(springOpen, (value) => 1 + value * 0.78);
  const shadowFilter = useTransform(shadowBlurTarget, (value) => `blur(${value}px)`);
  const coverRotate = useTransform(
    [springPeek, springOpen],
    ([p, o]: number[]) => -Math.max(p * MOTION.bookOpen, o * 174)
  );
  const leafRotate = useTransform(springOpen, (value) => -value * 112);

  const { delays } = MOTION;
  const safeIndex = index % BOOKS.length;
  const book = BOOKS[safeIndex];
  const CoverArt = COVER_ART[book.art] ?? AuthorCoverSunrise;

  const setBookAngles = useCallback(
    (next: BookAngles, immediate = false) => {
      const clamped = clampBookAngles(next.rotateY, next.rotateX);
      baseAnglesRef.current = clamped;
      yawTarget.set(clamped.rotateY);
      pitchTarget.set(clamped.rotateX);

      const shadow = computeBookShadowOffset(clamped.rotateY, clamped.rotateX);
      shadowXTarget.set(shadow.xPx);
      shadowYTarget.set(shadow.yPx);
      shadowBlurTarget.set(shadow.blurPx);
      shadowOpacityTarget.set(shadow.opacity);

      if (immediate || reduceMotion) {
        rotateY.jump(clamped.rotateY);
        rotateX.jump(clamped.rotateX);
        shadowX.jump(shadow.xPx);
        shadowY.jump(shadow.yPx);
      }

      const nextBack = isBookBackFacing(clamped.rotateY);
      if (nextBack !== backFacingRef.current) {
        backFacingRef.current = nextBack;
        setBackFacing(nextBack);
      }

      // Direct DOM CSS variable updates keep glare silky smooth at 60fps with zero React re-renders
      const nextGlare = computeBookGlare(clamped.rotateY, clamped.rotateX);
      const node = book3dRef.current;
      if (node) {
        node.style.setProperty('--ea-glare-x', `${nextGlare.xPct}%`);
        node.style.setProperty('--ea-glare-y', `${nextGlare.yPct}%`);
        node.style.setProperty('--ea-glare-opacity', String(nextGlare.opacity));
      }
    },
    [
      pitchTarget,
      reduceMotion,
      rotateX,
      rotateY,
      shadowBlurTarget,
      shadowOpacityTarget,
      shadowX,
      shadowXTarget,
      shadowY,
      shadowYTarget,
      yawTarget,
    ]
  );

  const initialGlare = computeBookGlare(BOOK_3D_REST.rotateY, BOOK_3D_REST.rotateX);
  const coverStyle = {
    rotateY,
    rotateX,
    x: shiftX,
    scale,
    '--ea-cover': book.colors.cover,
    '--ea-cover-type': book.colors.type,
    '--ea-spine': book.colors.spine,
    '--ea-glare-x': `${initialGlare.xPct}%`,
    '--ea-glare-y': `${initialGlare.yPct}%`,
    '--ea-glare-opacity': String(initialGlare.opacity),
  } as MotionStyle;

  const closeBook = useCallback(() => {
    setOpen(false);
    openness.set(0);
    if (reduceMotion) springOpen.jump(0);
    setBookAngles(BOOK_3D_REST);
  }, [openness, reduceMotion, setBookAngles, springOpen]);

  const toggleOpen = useCallback(() => {
    setUserInteracted(true);
    peek.set(0);
    if (!open) {
      setOpen(true);
      openness.set(1);
      if (reduceMotion) springOpen.jump(1);
      setBookAngles(BOOK_3D_OPEN_REST);
      trackEvent('ViewContent', { book_action: 'open', book_title: book.title });
    } else {
      closeBook();
    }
  }, [book.title, closeBook, open, openness, peek, reduceMotion, setBookAngles, springOpen]);

  const stepBook = useCallback(
    (delta: number) => {
      setUserInteracted(true);
      setCycled(true);
      if (open) {
        setOpen(false);
        openness.set(0);
        if (reduceMotion) springOpen.jump(0);
      }
      setIndex((current) => stepPlaybookIndex(current, delta, BOOKS.length));
      setBookAngles(BOOK_3D_REST);
    },
    [BOOKS.length, open, openness, reduceMotion, setBookAngles, springOpen]
  );

  const handleToggleSpinView = useCallback(() => {
    setUserInteracted(true);
    setManualLocked(true);
    peek.set(0);
    if (open) {
      setOpen(false);
      openness.set(0);
      if (reduceMotion) springOpen.jump(0);
    }
    const targetYaw = isBookBackFacing(baseAnglesRef.current.rotateY)
      ? BOOK_3D_REST.rotateY
      : 154;
    if (targetYaw === BOOK_3D_REST.rotateY) {
      setManualLocked(false);
    }
    setBookAngles({ rotateY: targetYaw, rotateX: 8 });
  }, [open, openness, peek, reduceMotion, setBookAngles, springOpen]);

  const handleToggleGyro = useCallback(async () => {
    if (gyroState === 'on') {
      setGyroState('off');
      gyroBaselineRef.current = null;
      if (!open && !manualLocked) setBookAngles(BOOK_3D_REST);
      return;
    }

    if (typeof window === 'undefined' || !('DeviceOrientationEvent' in window)) {
      setGyroState('unavailable');
      return;
    }

    const ctor = window.DeviceOrientationEvent as unknown as DeviceOrientationEventWithPermission;
    if (typeof ctor?.requestPermission === 'function') {
      try {
        const result = await ctor.requestPermission();
        if (result === 'denied') {
          setGyroState('unavailable');
          return;
        }
      } catch {
        // Non-iOS Chromium exposes requestPermission() in some environments and rejects without a mobile prompt;
        // fall through and verify via the live deviceorientation event listener instead.
      }
    }

    setUserInteracted(true);
    setManualLocked(false);
    if (open) {
      setOpen(false);
      openness.set(0);
      if (reduceMotion) springOpen.jump(0);
    }
    gyroBaselineRef.current = null;
    gyroSmoothedRef.current = { ...BOOK_3D_REST };
    setGyroState('on');
    trackEvent('ViewContent', { book_action: 'gyro_enabled' });
  }, [gyroState, manualLocked, open, openness, reduceMotion, setBookAngles, springOpen]);

  const handleResetView = useCallback(() => {
    setUserInteracted(true);
    setManualLocked(false);
    gyroBaselineRef.current = null;
    if (open) {
      setOpen(false);
      openness.set(0);
      if (reduceMotion) springOpen.jump(0);
    }
    setBookAngles(BOOK_3D_REST);
  }, [open, openness, reduceMotion, setBookAngles, springOpen]);

  // Smooth hero-wide mouse-tilt parallax (yields cleanly to drag, open, back-flip, and gyro)
  useEffect(() => {
    if (
      !onScreen ||
      !finePointer ||
      reduceMotion ||
      open ||
      dragging ||
      backFacing ||
      manualLocked ||
      gyroState === 'on'
    ) {
      return;
    }

    const handleWindowPointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      if (hovered) return;
      const { nx, ny } = normalizePointerToStage(event.clientX, event.clientY, {
        left: 0,
        top: 0,
        width: window.innerWidth,
        height: Math.min(window.innerHeight, 920),
      });
      setBookAngles(computeMouseTiltAngles(nx, ny, BOOK_3D_REST, 18, 11));
    };

    window.addEventListener('pointermove', handleWindowPointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', handleWindowPointerMove);
  }, [
    backFacing,
    dragging,
    finePointer,
    gyroState,
    hovered,
    manualLocked,
    onScreen,
    open,
    reduceMotion,
    setBookAngles,
  ]);

  // Real gyroscope orientation listener with auto-baseline calibration and smooth damping
  useEffect(() => {
    if (gyroState !== 'on' || reduceMotion || open || dragging) return;

    let receivedSensorData = false;
    const timeoutId = window.setTimeout(() => {
      if (!receivedSensorData) {
        setGyroState('unavailable');
      }
    }, 1800);

    const handleOrientation = (event: DeviceOrientationEvent) => {
      if (event.beta === null && event.gamma === null) return;
      receivedSensorData = true;
      window.clearTimeout(timeoutId);
      const beta = typeof event.beta === 'number' ? event.beta : 45;
      const gamma = typeof event.gamma === 'number' ? event.gamma : 0;
      if (!gyroBaselineRef.current) {
        gyroBaselineRef.current = { beta, gamma };
      }
      const target = computeGyroTiltAngles(
        beta,
        gamma,
        gyroBaselineRef.current,
        BOOK_3D_REST,
        28,
        18
      );
      const smoothed = lerpBookAngles(gyroSmoothedRef.current, target, 0.22);
      gyroSmoothedRef.current = smoothed;
      setBookAngles(smoothed);
    };

    window.addEventListener('deviceorientation', handleOrientation);
    return () => {
      window.clearTimeout(timeoutId);
      window.removeEventListener('deviceorientation', handleOrientation);
    };
  }, [dragging, gyroState, open, reduceMotion, setBookAngles]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeBook();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, closeBook]);

  // Auto-cycle gently before the user interacts with the 3D book
  useEffect(() => {
    if (
      !started ||
      hovered ||
      open ||
      dragging ||
      userInteracted ||
      reduceMotion ||
      !onScreen
    ) {
      return;
    }
    const shown = shownRef.current?.index === safeIndex ? shownRef.current.ms : 0;
    const begun = performance.now() - shown;

    const timer = window.setTimeout(() => {
      setCycled(true);
      setIndex((current) => (current + 1) % BOOKS.length);
    }, Math.max(0, MOTION.bookCycle * 1000 - shown));

    return () => {
      shownRef.current = { index: safeIndex, ms: performance.now() - begun };
      window.clearTimeout(timer);
    };
  }, [
    started,
    hovered,
    open,
    dragging,
    userInteracted,
    reduceMotion,
    onScreen,
    safeIndex,
    BOOKS.length,
    MOTION.bookCycle,
  ]);

  useEffect(() => {
    shownRef.current = null;
  }, [hovered, open, dragging]);

  const handlePointerEnter = () => {
    setHovered(true);
    if (finePointer && !reduceMotion && !open && !dragging && !backFacing) {
      peek.set(0.65);
    }
  };

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    suppressClickRef.current = false;
    setUserInteracted(true);
    peek.set(0);
    try {
      event.currentTarget.setPointerCapture?.(event.pointerId);
    } catch {
      // Synthetic or sandboxed pointer events may reject capture; dragging still works cleanly
    }
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      origin: { ...baseAnglesRef.current },
      distance: 0,
    };
    setDragging(true);
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const activeDrag = dragRef.current;
    if (activeDrag && activeDrag.pointerId === event.pointerId) {
      const dx = event.clientX - activeDrag.startX;
      const dy = event.clientY - activeDrag.startY;
      activeDrag.distance = Math.hypot(dx, dy);
      if (!shouldTreatAsBookClick(activeDrag.distance)) {
        suppressClickRef.current = true;
        setManualLocked(true);
      }
      const dragSensitivity = computeResponsiveDragSensitivity(
        typeof window !== 'undefined' ? window.innerWidth : 1280
      );
      setBookAngles(applyBookDragDelta(activeDrag.origin, dx, dy, dragSensitivity), true);
      return;
    }

    if (!finePointer || reduceMotion || open || backFacing || gyroState === 'on') return;
    const rect = event.currentTarget.getBoundingClientRect();
    const { nx, ny } = normalizePointerToStage(event.clientX, event.clientY, rect);
    setBookAngles(computeMouseTiltAngles(nx, ny, BOOK_3D_REST, 26, 16));
  };

  const finishDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    const activeDrag = dragRef.current;
    if (!activeDrag || activeDrag.pointerId !== event.pointerId) return;
    try {
      event.currentTarget.releasePointerCapture?.(event.pointerId);
    } catch {
      // Ignore if pointer capture was not active
    }
    const wasClick = shouldTreatAsBookClick(activeDrag.distance);
    dragRef.current = null;
    setDragging(false);
    if (wasClick) {
      suppressClickRef.current = true;
      toggleOpen();
    }
  };

  const handlePointerLeave = () => {
    setHovered(false);
    if (dragRef.current) return;
    peek.set(0);
    if (!open && !userInteracted) {
      setBookAngles(BOOK_3D_REST);
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      toggleOpen();
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      stepBook(1);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      stepBook(-1);
    }
  };

  return (
    <figure className="ea-book" data-testid="hero-3d-book">
      <m.div
        ref={stageRef}
        role="button"
        tabIndex={0}
        aria-expanded={open}
        aria-label={`${open ? BOOK_CARD.close : BOOK_CARD.open} ${book.title} — اسحب أو أمِل للتدوير ثلاثي الأبعاد`}
        data-testid="hero-3d-book-stage"
        data-open={open ? 'true' : 'false'}
        data-dragging={dragging ? 'true' : 'false'}
        data-back-facing={backFacing ? 'true' : 'false'}
        data-gyro={gyroState}
        className={cn(
          'ea-book-frame block w-full overflow-hidden select-none touch-none',
          dragging ? 'is-dragging' : ''
        )}
        initial={{ clipPath: 'inset(0% 0% 100% 0%)' }}
        animate={started ? { clipPath: 'inset(0% 0% 0% 0%)' } : undefined}
        transition={reveal(reduceMotion, delays.book, 1.05)}
        onPointerEnter={handlePointerEnter}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
        onPointerLeave={handlePointerLeave}
        onDoubleClick={handleResetView}
        onKeyDown={handleKeyDown}
        onClick={() => {
          if (suppressClickRef.current) {
            suppressClickRef.current = false;
            return;
          }
          toggleOpen();
        }}
      >
        {/* Subtle Corner Hint */}
        <span
          aria-hidden="true"
          className="ea-book-hint pointer-events-none"
          dir="rtl"
        >
          {open
            ? 'اضغط للإغلاق'
            : gyroState === 'on'
              ? 'الجيروسكوب نشط · أمِل جهازك أو اسحب'
              : gyroState === 'unavailable'
                ? 'أمِل الماوس أو اسحب للتدوير'
                : backFacing
                  ? 'الوجه الخلفي · اسحب للعودة'
                  : 'أمِل الماوس أو اسحب · اضغط للفتح'}
        </span>

        <span aria-hidden="true" className="ea-book-stage">
          <m.span
            className="ea-book-shadow"
            style={{
              scaleX: shadowScale,
              x: shadowX,
              y: shadowY,
              filter: shadowFilter,
              opacity: shadowOpacityTarget,
            }}
          />

          <AnimatePresence initial={false} mode="wait">
            <m.span
              key={safeIndex}
              className="ea-book-slot"
              initial={{ opacity: 0, x: '26%' }}
              animate={{ opacity: 1, x: '0%' }}
              exit={{ opacity: 0, x: '-26%' }}
              transition={
                reduceMotion
                  ? { duration: 0 }
                  : { duration: 0.45, ease: [0.16, 1, 0.3, 1] }
              }
            >
              <m.span
                ref={book3dRef}
                className="ea-book-3d"
                style={coverStyle}
                initial={cycled ? false : { y: '18%', opacity: 0 }}
                animate={started ? { y: '0%', opacity: 1 } : undefined}
                transition={reveal(reduceMotion, delays.book + 0.35, 1.1)}
              >
                {/* Back Hardcover (visible when rotated 360°) */}
                <span className="ea-book-back" dir="rtl">
                  <span className="ea-book-back-brand font-ea-display" dir="ltr">
                    QESHAWY
                  </span>
                  <span className="ea-book-back-text">{book.text}</span>
                  <span className="ea-book-back-meta" dir="ltr">
                    {book.topics.slice(0, 2).join(' · ')}
                  </span>
                </span>

                {/* Top, Bottom, and Right Fore-Edge Paper Block */}
                <span className="ea-book-top" />
                <span className="ea-book-bottom" />
                <span className="ea-book-edge" />

                {/* Left Spine */}
                <span className="ea-book-spine">
                  <span>{book.title}</span>
                </span>

                {/* Inner Right Page */}
                <span className="ea-book-page" dir="rtl">
                  <span className="ea-book-page-text">{book.text}</span>
                  <span className="ea-book-folio" dir="ltr">
                    {`${String(safeIndex + 1).padStart(2, '0')} / ${String(BOOKS.length).padStart(2, '0')}`}
                  </span>
                </span>

                {/* Turning Inner Paper Leaf */}
                <m.span
                  className="ea-book-leaf"
                  style={{ rotateY: leafRotate }}
                />

                {/* Hinged Hardcover (Front + Inside) */}
                <span className="ea-book-hinge">
                  <m.span
                    className="ea-book-cover"
                    style={{ rotateY: coverRotate }}
                  >
                    <span className="ea-book-cover-front">
                      <CoverArt className="ea-book-art" />
                      <span className="ea-book-glare" />
                      <span
                        className={cn(
                          'ea-book-title font-ea-display',
                          book.coverLines.some((l) => l.length >= 8)
                            ? 'is-compact'
                            : ''
                        )}
                      >
                        {book.coverLines.map((line, idx) => (
                          <span key={`${line}-${idx}`} className="block whitespace-nowrap">
                            {line}
                          </span>
                        ))}
                      </span>
                      <span className="ea-book-byline">
                        <span>{`${NAME.first} ${NAME.last}`.trim()}</span>
                      </span>
                    </span>
                    <span className="ea-book-cover-inside" dir="rtl">
                      <span className="ea-book-page-chapter">
                        {book.chapter}
                      </span>
                      <span className="ea-book-inside-title">
                        {book.chapterTitle}
                      </span>
                      <span className="ea-book-inside-rule" />
                    </span>
                  </m.span>
                </span>
              </m.span>
            </m.span>
          </AnimatePresence>
        </span>
      </m.div>

      <p className="sr-only" aria-live="polite">
        {open
          ? `${book.title}. ${book.chapter}: ${book.chapterTitle}. ${book.text}`
          : `${book.title} — ${backFacing ? 'الوجه الخلفي' : 'الغلاف الأمامي'}`}
      </p>

      {/* Playbook Caption Row */}
      <figcaption className="ea-book-caption flex items-center gap-3" dir="rtl">
        <m.span
          className="ea-book-label text-ea-ink ml-auto text-[13.5px] font-bold whitespace-nowrap"
          initial={{ opacity: 0, transform: 'translateX(12px)' }}
          animate={started ? { opacity: 1, transform: 'translateX(0px)' } : undefined}
          transition={reveal(reduceMotion, delays.book + 0.45, 0.8)}
        >
          <m.span
            key={safeIndex}
            className="block"
            initial={{ opacity: 0, transform: 'translateY(6px)' }}
            animate={{ opacity: 1, transform: 'translateY(0px)' }}
          >
            {book.label}
          </m.span>
        </m.span>
        <m.span
          dir="ltr"
          className="ea-book-topics text-ea-muted text-[11.5px] whitespace-nowrap"
          initial={{ opacity: 0 }}
          animate={started ? { opacity: 1 } : undefined}
          transition={reveal(reduceMotion, delays.book + 0.6, 0.8)}
        >
          <m.span
            key={safeIndex}
            className="block"
            initial={{ opacity: 0, transform: 'translateY(6px)' }}
            animate={{ opacity: 1, transform: 'translateY(0px)' }}
          >
            {book.topics.slice(0, 3).map((topic, position) => (
              <Fragment key={`${topic}-${position}`}>
                {position > 0 && (
                  <span aria-hidden="true" className="text-ea-accent">
                    {' / '}
                  </span>
                )}
                {topic}
              </Fragment>
            ))}
          </m.span>
        </m.span>
        <m.a
          href={BOOK_CARD.href}
          aria-label={`استعرض منهج ${book.title}`}
          className="ea-book-arrow relative shrink-0 rounded-full after:absolute after:-inset-2"
          initial={{ transform: 'scale(0) rotate(-90deg)' }}
          animate={started ? { transform: 'scale(1) rotate(0deg)' } : undefined}
          transition={reveal(reduceMotion, delays.book + 0.7, 0.7)}
        >
          <span className="ea-cta-mark ea-cta-diagonal">
            <ArrowUpRightIcon
              aria-hidden="true"
              className="ea-cta-arrow ea-cta-arrow-out"
              strokeWidth={2}
            />
            <ArrowUpRightIcon
              aria-hidden="true"
              className="ea-cta-arrow ea-cta-arrow-in"
              strokeWidth={2}
            />
          </span>
        </m.a>
      </figcaption>

      {/* Compact Interactive 3D Controls Strip */}
      <div
        className="ea-book-controls"
        dir="rtl"
        role="group"
        aria-label="أدوات التحكم بالكتاب ثلاثي الأبعاد"
      >
        <div className="flex items-center gap-1">
          <button
            type="button"
            data-testid="book-3d-prev"
            aria-label="الدليل السابق"
            onClick={() => stepBook(-1)}
            className="ea-book-ctrl-btn"
          >
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <span dir="ltr" className="font-mono-num text-[11px] font-semibold text-ea-muted px-1">
            {`${safeIndex + 1}/${BOOKS.length}`}
          </span>
          <button
            type="button"
            data-testid="book-3d-next"
            aria-label="الدليل التالي"
            onClick={() => stepBook(1)}
            className="ea-book-ctrl-btn"
          >
            <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1 sm:gap-1.5">
          <button
            type="button"
            data-testid="book-3d-toggle-open"
            onClick={toggleOpen}
            className={cn(
              'ea-book-ctrl-pill',
              open && 'is-active'
            )}
          >
            <BookOpen className="h-3 w-3" aria-hidden="true" />
            <span>{open ? 'إغلاق' : 'افتح'}</span>
          </button>
          <button
            type="button"
            data-testid="book-3d-flip"
            aria-label={backFacing ? 'العودة للغلاف الأمامي' : 'تدوير للوجه الخلفي'}
            onClick={handleToggleSpinView}
            className={cn(
              'ea-book-ctrl-pill',
              backFacing && 'is-active'
            )}
          >
            <RotateCw className="h-3 w-3" aria-hidden="true" />
            <span>{backFacing ? 'الأمام' : 'الخلف'}</span>
          </button>
          <button
            type="button"
            data-testid="book-3d-gyro"
            aria-label={
              gyroState === 'on'
                ? 'إيقاف حساس الجيروسكوب'
                : 'تفعيل حساس الجيروسكوب لإمالة الكتاب'
            }
            aria-pressed={gyroState === 'on'}
            title="حساس الجيروسكوب"
            onClick={handleToggleGyro}
            className={cn(
              'ea-book-ctrl-pill',
              gyroState === 'on' && 'is-active'
            )}
          >
            <Compass className="h-3 w-3" aria-hidden="true" />
            <span>{gyroState === 'on' ? 'مفعّل' : 'حساس'}</span>
          </button>
          <button
            type="button"
            data-testid="book-3d-fullscreen"
            aria-label="عرض الكتاب ثلاثي الأبعاد بملء الشاشة"
            title="ملء الشاشة"
            onClick={() => {
              setUserInteracted(true);
              setFullscreenOpen(true);
              trackEvent('ViewContent', { book_action: 'fullscreen_open', book_title: book.title });
            }}
            className="ea-book-ctrl-pill"
          >
            <Maximize2 className="h-3 w-3" aria-hidden="true" />
            <span className="hidden sm:inline">ملء الشاشة</span>
          </button>
          <button
            type="button"
            data-testid="book-3d-reset"
            aria-label="إعادة ضبط زاوية الكتاب"
            title="إعادة ضبط زاوية الكتاب"
            onClick={handleResetView}
            className="ea-book-ctrl-btn"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Full-Screen 3D Book Theater Modal */}
      <BookFullscreenModal
        isOpen={fullscreenOpen}
        books={BOOKS}
        initialIndex={safeIndex}
        authorName={`${NAME.first} ${NAME.last}`.trim()}
        curriculumHref={BOOK_CARD.href}
        coverArtMap={COVER_ART}
        onClose={() => setFullscreenOpen(false)}
        onSyncIndex={(nextIdx) => setIndex(nextIdx)}
      />
    </figure>
  );
};

const DEPTH_SPRING = { stiffness: 50, damping: 18, mass: 0.9 };
const SPOT_SPRING = { stiffness: 380, damping: 36, mass: 0.6 };

const HeroSectionInner = () => {
  const { BOOKS, IMAGES, KPI_METRICS, LETTER: letter, MOTION, NAME, REDUCED, hideNavbar } = useElias();

  const skipSplashInitially =
    typeof window !== 'undefined' &&
    (window.location.search.includes('capture=1') ||
      window.sessionStorage.getItem('qeshawy_splash_seen') === '1');

  const [opened, setOpened] = useState(skipSplashInitially);
  const [spotReady, setSpotReady] = useState(skipSplashInitially);
  const [onScreen, setOnScreen] = useState(true);

  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const spotOpenRef = useRef(false);

  const reduceMotion = useReduce();
  const finePointer = useMediaQuery(MEDIA.finePointer);
  const composition = useMediaQuery(MEDIA.composition);
  const mediaReduced = useMediaQuery(MEDIA.reducedMotion);
  const prefersReduced = REDUCED ?? mediaReduced;

  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const depthX = useSpring(pointerX, DEPTH_SPRING);
  const depthY = useSpring(pointerY, DEPTH_SPRING);
  const firstX = useTransform(depthX, (value) => value * -MOTION.depth.first);
  const firstY = useTransform(
    depthY,
    (value) => value * -MOTION.depth.first * 0.4
  );
  const lastX = useTransform(depthX, (value) => value * -MOTION.depth.last);
  const lastY = useTransform(
    depthY,
    (value) => value * -MOTION.depth.last * 0.3
  );
  const portraitX = useTransform(
    depthX,
    (value) => value * MOTION.depth.portrait
  );

  const spotX = useMotionValue(0);
  const spotY = useMotionValue(0);
  const spotRadius = useMotionValue(0);
  const spotCentreX = useSpring(spotX, SPOT_SPRING);
  const spotCentreY = useSpring(spotY, SPOT_SPRING);
  const spotXVar = useMotionTemplate`${spotCentreX}px`;
  const spotYVar = useMotionTemplate`${spotCentreY}px`;
  const spotRadiusVar = useMotionTemplate`${spotRadius}px`;

  const { delays, spotlight } = MOTION;
  const depthActive = finePointer && !reduceMotion;
  const spotActive = depthActive && composition && spotReady;
  const started = opened || prefersReduced;
  const cursorActive = finePointer && !prefersReduced;

  const spotStyle = {
    '--ea-spot-x': spotXVar,
    '--ea-spot-y': spotYVar,
    '--ea-spot-r': spotRadiusVar,
  } as MotionStyle;

  useEffect(() => {
    if (!started) return;
    const timer = window.setTimeout(
      () => setSpotReady(true),
      spotlight.readyAfter * 1000
    );
    return () => window.clearTimeout(timer);
  }, [started, spotlight.readyAfter]);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    let visible = true;
    const update = () => setOnScreen(visible && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    observer.observe(section);
    document.addEventListener('visibilitychange', update);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', update);
    };
  }, []);

  const handleSplashOpen = useCallback(() => {
    setOpened(true);
    try {
      window.sessionStorage.setItem('qeshawy_splash_seen', '1');
    } catch {
      // Ignore storage errors
    }
  }, []);

  const handlePointerMove = (event: ReactPointerEvent<HTMLElement>) => {
    if (!depthActive) return;
    pointerX.set((event.clientX / window.innerWidth) * 2 - 1);
    pointerY.set((event.clientY / window.innerHeight) * 2 - 1);

    if (!spotActive || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    if (!spotOpenRef.current) {
      spotOpenRef.current = true;
      if (spotRadius.get() < 1) {
        spotCentreX.jump(x);
        spotCentreY.jump(y);
      }
      animate(spotRadius, spotlight.radius, { duration: 0.6, ease: EASE });
    }
    spotX.set(x);
    spotY.set(y);
  };

  const handlePointerLeave = () => {
    pointerX.set(0);
    pointerY.set(0);
    spotOpenRef.current = false;
    animate(spotRadius, 0, { duration: 0.45, ease: EASE });
  };

  return (
    <section
      ref={sectionRef}
      id="top"
      dir="ltr"
      aria-label={`${NAME.first} ${NAME.last}`}
      className={cn(
        'ea-hero bg-ea-page text-ea-ink font-ea-sans relative border-b border-slate-200/80',
        cursorActive && 'ea-has-cursor'
      )}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      <AuthorInkFilters />
      {cursorActive && <InkCursor />}
      {!prefersReduced && !skipSplashInitially && (
        <InkSplash onOpen={handleSplashOpen} />
      )}

      <IntroContext.Provider value={started}>
        {!hideNavbar && <HeroNavbar />}

        <div className="ea-wrap ea-stage">
          <m.div ref={canvasRef} className="ea-canvas" style={spotStyle}>
            <div className="ea-figure">
              <div className="ea-layer ea-layer-name ea-layer-base">
                <h1 className="ea-name font-ea-display font-black uppercase">
                  <span className="sr-only">{`${NAME.first} ${NAME.last} — م. أحمد عمر القيشاوي`}</span>
                  <m.span
                    className="ea-name-first"
                    style={{ x: firstX, y: firstY, color: '#029CE2' }}
                  >
                    <MaskedWord
                      text={NAME.first}
                      delay={delays.first}
                      from="below"
                    />
                  </m.span>
                  <m.span
                    className="ea-name-last"
                    style={{ x: lastX, y: lastY, color: '#029CE2' }}
                  >
                    <MaskedWord
                      text={NAME.last}
                      delay={delays.last}
                      from="above"
                      reverse
                    />
                  </m.span>
                </h1>
              </div>

              {spotActive && (
                <div
                  aria-hidden="true"
                  className="ea-layer ea-layer-name ea-layer-ink"
                >
                  <div className="ea-name font-ea-display font-black uppercase">
                    <m.span
                      className="ea-name-first ea-ink-first"
                      style={{ x: firstX, y: firstY, color: '#029CE2' }}
                    >
                      {NAME.first}
                    </m.span>
                    <m.span
                      className="ea-name-last ea-ink-last"
                      style={{ x: lastX, y: lastY, color: '#029CE2' }}
                    >
                      {NAME.last}
                    </m.span>
                  </div>
                </div>
              )}

              <div className="ea-layer ea-layer-portrait ea-layer-base">
                <m.div
                  className={cn(
                    'ea-portrait-frame origin-bottom',
                    IMAGES.portrait.src === LEGACY_HERO_CUTOUT_URL
                      ? 'ea-portrait-frame--cutout'
                      : 'ea-portrait-frame--photo'
                  )}
                  style={{ x: portraitX }}
                  initial={{ clipPath: 'inset(100% 0% 0% 0%)', scale: 1.04 }}
                  animate={
                    started
                      ? { clipPath: 'inset(0% 0% 0% 0%)', scale: 1 }
                      : undefined
                  }
                  transition={reveal(reduceMotion, delays.portrait, 0.62)}
                >
                  {IMAGES.portrait.src === LEGACY_HERO_CUTOUT_URL && (
                    <span aria-hidden="true" className="ea-portrait-aura" />
                  )}
                  <img
                    src={IMAGES.portrait.src}
                    alt={IMAGES.portrait.alt}
                    width={IMAGES.portrait.width}
                    height={IMAGES.portrait.height}
                    fetchPriority="high"
                    decoding="async"
                    className={
                      IMAGES.portrait.src === LEGACY_HERO_CUTOUT_URL
                        ? 'ea-portrait-img ea-portrait-img--cutout'
                        : 'ea-portrait-img ea-portrait-img--photo'
                    }
                  />
                </m.div>
              </div>

              {spotActive && (
                <div
                  aria-hidden="true"
                  className="ea-layer ea-layer-portrait ea-layer-ink"
                >
                  <m.div
                    className={cn(
                      'ea-portrait-frame',
                      IMAGES.portrait.src === LEGACY_HERO_CUTOUT_URL
                        ? 'ea-portrait-frame--cutout'
                        : 'ea-portrait-frame--photo'
                    )}
                    style={{ x: portraitX }}
                  >
                    <img
                      src={IMAGES.portrait.src}
                      alt=""
                      width={IMAGES.portrait.width}
                      height={IMAGES.portrait.height}
                      decoding="async"
                      className={cn(
                        'ea-portrait-img ea-ink-portrait',
                        IMAGES.portrait.src === LEGACY_HERO_CUTOUT_URL
                          ? 'ea-portrait-img--cutout'
                          : 'ea-portrait-img--photo'
                      )}
                    />
                  </m.div>
                </div>
              )}
            </div>

            <AuthorIntro />
            <OnScreenContext.Provider value={onScreen}>
              {letter.messages.length > 0 && <TomorrowLetter />}
              {BOOKS.length > 0 && <FeaturedBook />}
            </OnScreenContext.Provider>
            <SocialLinks />
          </m.div>

          {/* Compact Mobile Hero KPI Count-Up Strip cleanly below Book + Lab Note */}
          {KPI_METRICS.length > 0 && (
            <m.div
              data-testid="hero-mobile-kpis"
              dir="rtl"
              aria-label="مؤشرات الأثر والتنفيذ"
              className="mt-5 grid grid-cols-2 gap-3 border-t border-slate-200/75 dark:border-white/10 pt-4 sm:grid-cols-4 lg:hidden"
              initial={{ opacity: 0, transform: 'translateY(8px)' }}
              animate={started ? { opacity: 1, transform: 'translateY(0px)' } : undefined}
              transition={reveal(reduceMotion, delays.socials + 0.15, 0.8)}
            >
              {KPI_METRICS.slice(0, 4).map((metric, idx) => {
                const timing = computeStaggeredTiming(idx, 1450, 140, 110);
                return (
                  <div
                    key={metric.id}
                    className="min-w-0 rounded-xl border border-slate-200/75 dark:border-white/10 bg-white/80 dark:bg-slate-900/55 px-3 py-2.5"
                  >
                    <div className="text-base font-extrabold leading-none tracking-tight text-ea-ink sm:text-lg">
                      <CountUpKPI
                        target={metric.target}
                        prefix={metric.prefix}
                        suffix={metric.suffix}
                        decimals={metric.decimals}
                        durationMs={timing.durationMs}
                        delayMs={timing.delayMs}
                        showProgressBar
                        accentAffix
                      />
                    </div>
                    <p className="mt-1.5 truncate text-[11px] font-medium text-ea-muted">
                      {metric.label}
                    </p>
                  </div>
                );
              })}
            </m.div>
          )}
        </div>
      </IntroContext.Provider>
    </section>
  );
};

const BLOCK_CSS = `
[data-slot='elias'],
.ea-hero {
  --color-ea-page: var(--site-canvas-light, #F8FAFC);
  --color-ea-accent: var(--accent-primary-effective, #029CE2);
  --color-ea-ink: #0F172A;
  --color-ea-muted: #475569;
  --color-ea-paper: #F1F5F9;

  --font-ea-display: 'Inter', 'IBM Plex Sans Arabic', ui-sans-serif, system-ui, sans-serif;
  --font-ea-sans: 'IBM Plex Sans Arabic', 'Inter', ui-sans-serif, system-ui, sans-serif;
  --font-ea-mono: 'IBM Plex Mono', 'IBM Plex Sans Arabic', ui-monospace, monospace;
  transition: background-color 0.3s ease, color 0.3s ease;
}

html.dark [data-slot='elias'],
html.dark .ea-hero {
  --color-ea-page: var(--site-canvas-dark, #0F172A);
  --color-ea-accent: var(--accent-primary-effective, #029CE2);
  --color-ea-ink: #F8FAFC;
  --color-ea-muted: #94A3B8;
  --color-ea-paper: #1E293B;
}

html.dark .ea-cta {
  border-color: rgba(2, 156, 226, 0.48);
}

html.dark .ea-cta-mark {
  color: var(--accent-on-primary-effective, #FFFFFF);
}

html.dark .ea-book-frame {
  border-color: rgba(148, 163, 184, 0.25);
}

html.dark .ea-book-shadow {
  background: radial-gradient(closest-side, rgb(15 23 42 / 0.36), transparent);
}

html.dark .ea-portrait-frame--photo {
  box-shadow: 0 24px 56px -22px rgba(0, 0, 0, 0.85);
}

html.dark .ea-portrait-aura {
  background: radial-gradient(
    ellipse 46% 44% at 50% 42%,
    rgba(2, 156, 226, 0.22) 0%,
    rgba(30, 41, 59, 0.16) 44%,
    transparent 70%
  );
}

html.dark .ea-portrait-img--cutout {
  filter: drop-shadow(0 28px 48px rgba(0, 0, 0, 0.78));
}

html.dark .ea-nav-logo,
html.dark .ea-name-first,
html.dark .ea-name-last {
  color: #029CE2;
}

html.dark .ea-name-first,
html.dark .ea-name-last {
  text-shadow:
    0 2px 0 rgba(2, 132, 199, 0.45),
    0 4px 12px rgba(2, 6, 23, 0.85);
  filter:
    drop-shadow(0 4px 0 rgba(2, 132, 199, 0.48))
    drop-shadow(0 8px 0 rgba(7, 12, 24, 0.9))
    drop-shadow(0 18px 24px rgba(2, 6, 23, 0.92))
    drop-shadow(0 10px 28px rgba(2, 156, 226, 0.3));
}

html.dark .ea-letter-sheet {
  background: #131E33;
  border-color: rgba(51, 65, 85, 0.9);
  box-shadow: 0 22px 48px -22px rgba(0, 0, 0, 0.72);
}

html.dark .ea-letter-stamp.is-pressed {
  color: var(--accent-on-primary-effective, #FFFFFF);
}

html.dark .ea-envelope {
  background: #16233B;
  box-shadow:
    0 22px 40px -22px rgba(0, 0, 0, 0.75),
    0 2px 6px -2px rgba(0, 0, 0, 0.4);
}

html.dark .ea-envelope-side {
  background: #1D2D4A;
}

html.dark .ea-envelope-bottom {
  background: #243658;
}

html.dark .ea-envelope-flap-shape {
  background: linear-gradient(to bottom, #1E293B, #334155);
}

html.dark .ea-envelope-letter {
  background:
    repeating-linear-gradient(to bottom, transparent 0 9cqw, rgba(248, 250, 252, 0.16) 9cqw 9.6cqw) 12% 22% / 62% 40% no-repeat,
    #0F172A;
}

html.dark .ea-splash {
  background-color: #090F1D;
}

@layer utilities {
  .bg-ea-page { background-color: var(--color-ea-page); }
  .bg-ea-ink { background-color: var(--color-ea-ink); }
  .bg-ea-accent { background-color: var(--color-ea-accent); }
  .text-ea-page { color: var(--color-ea-page); }
  .text-ea-page\\/70 { color: color-mix(in oklab, var(--color-ea-page) 70%, transparent); }
  .text-ea-ink { color: var(--color-ea-ink); }
  .text-ea-accent { color: var(--color-ea-accent); }
  .text-ea-muted { color: var(--color-ea-muted); }
  .border-ea-accent { border-color: var(--color-ea-accent); }
  .ring-ea-page { --tw-ring-color: var(--color-ea-page); }
  .font-ea-display { font-family: var(--font-ea-display); }
  .font-ea-sans { font-family: var(--font-ea-sans); }
  .font-ea-mono { font-family: var(--font-ea-mono); }
}

.ea-hero {
  --ea-gutter: 16px;
  --ea-nav-h: 84px;
  --ea-w: min(100cqw - 2 * var(--ea-gutter), 1440px);
  container-type: inline-size;
  min-height: 100svh;
  overflow: clip;
}

@media (min-width: 640px) { .ea-hero { --ea-gutter: 24px; } }
@media (min-width: 1024px) { .ea-hero { --ea-gutter: 40px; } }

.ea-wrap {
  width: var(--ea-w);
  margin-inline: auto;
}

.ea-nav {
  container-type: inline-size;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  padding-block: 12px;
}

.ea-nav-brand-group {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  min-width: 0;
}

.ea-nav-logo {
  display: inline-block;
  color: #029CE2;
}

.ea-nav-cta {
  flex-shrink: 0;
}

.ea-nav-left,
.ea-nav-right {
  display: none;
  white-space: nowrap;
}

@media (max-width: 1023px) {
  .ea-nav-cta .ea-cta {
    gap: 0;
    padding: 4px;
  }
  .ea-nav-cta .ea-cta-label {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
}

.ea-nav-status { display: none; }

.ea-roll {
  position: relative;
  display: inline-block;
  overflow: hidden;
  line-height: 1.35;
}

.ea-roll > span {
  display: block;
  transition: transform 0.5s cubic-bezier(0.16, 1, 0.3, 1);
}

.ea-roll > span + span {
  position: absolute;
  inset: 0;
  transform: translateY(100%);
}

@media (hover: hover) {
  .ea-nav-link:hover .ea-roll > span:first-child { transform: translateY(-100%); }
  .ea-nav-link:hover .ea-roll > span + span { transform: translateY(0); }
}

.ea-nav-link {
  font-size: clamp(12px, 3.2vw, 14px);
}

.ea-nav-link[aria-current='page']::before {
  content: '';
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentColor;
}

.ea-nav-logo { font-size: 18px; }

@media (min-width: 640px) {
  .ea-nav {
    --ea-nav-u: calc(100cqw / 1280);
    --ea-nav-gap: clamp(14px, 2.2vw, 24px);
    display: grid;
    grid-template-columns: 1fr auto 1fr;
    grid-template-areas: 'left logo right';
    justify-content: normal;
    height: var(--ea-nav-h);
    padding-block: 0;
  }
  .ea-nav-brand-group { grid-area: logo; justify-self: center; align-items: center; }
  .ea-nav-left, .ea-nav-right { display: flex; }
  .ea-nav-left {
    grid-area: left;
    justify-self: end;
    gap: var(--ea-nav-gap);
    margin-right: var(--ea-nav-gap);
  }
  .ea-nav-right {
    grid-area: right;
    justify-self: start;
    gap: var(--ea-nav-gap);
    margin-left: var(--ea-nav-gap);
  }
  .ea-nav-cta { grid-area: right; justify-self: end; }
  .ea-nav-link { font-size: clamp(13px, 14 * var(--ea-nav-u), 15px); }
  .ea-nav-logo { font-size: clamp(24px, 28 * var(--ea-nav-u), 30px); }
}

@media (min-width: 1024px) {
  .ea-nav { --ea-nav-gap: clamp(20px, 36 * var(--ea-nav-u), 44px); }
}

@media (min-width: 1280px) {
  .ea-nav-status {
    grid-area: left;
    justify-self: start;
    display: inline-flex;
    align-items: center;
    gap: 8px;
    color: var(--color-ea-muted);
    font-size: 11.5px;
    font-weight: 600;
    white-space: nowrap;
  }
  .ea-nav-status-dot {
    position: relative;
    width: 7px;
    height: 7px;
    margin-left: 2px;
    border-radius: 50%;
    background: var(--color-ea-accent);
  }
  .ea-nav-status-dot::after {
    content: '';
    position: absolute;
    inset: 0;
    border-radius: 50%;
    background: var(--color-ea-accent);
    animation: ea-breathe 2.4s cubic-bezier(0.16, 1, 0.3, 1) infinite;
  }
}

.ea-cta {
  --ea-cta-mark: 32px;
  position: relative;
  isolation: isolate;
  display: inline-flex;
  align-items: center;
  gap: 12px;
  height: 40px;
  padding-inline: 16px 4px;
  overflow: hidden;
  border: 1px solid rgb(15 23 42 / 0.32);
  border-radius: 999px;
  color: var(--color-ea-ink);
  font-size: 12.5px;
  font-weight: 700;
  white-space: nowrap;
  cursor: pointer;
  background: transparent;
  transition:
    color 0.4s cubic-bezier(0.16, 1, 0.3, 1),
    border-color 0.4s cubic-bezier(0.16, 1, 0.3, 1);
}

.ea-cta::before {
  content: '';
  position: absolute;
  z-index: -1;
  top: 50%;
  right: calc(4px + var(--ea-cta-mark) / 2);
  width: var(--ea-cta-mark);
  height: var(--ea-cta-mark);
  margin: calc(var(--ea-cta-mark) / -2) calc(var(--ea-cta-mark) / -2) 0 0;
  border-radius: 50%;
  background: var(--color-ea-ink);
  transform: scale(0);
  transition: transform 0.65s cubic-bezier(0.16, 1, 0.3, 1);
}

.ea-cta-mark {
  position: relative;
  display: grid;
  place-items: center;
  width: var(--ea-cta-mark);
  height: var(--ea-cta-mark);
  overflow: hidden;
  border-radius: 50%;
  background: var(--color-ea-accent);
  color: var(--accent-on-primary-effective, #F8FAFC);
  transition: transform 0.4s cubic-bezier(0.16, 1, 0.3, 1);
}

.ea-cta-arrow {
  position: absolute;
  width: 44%;
  height: 44%;
  transition: transform 0.5s cubic-bezier(0.16, 1, 0.3, 1);
}

.ea-cta-arrow-in { transform: translateX(-160%); }
.ea-cta-diagonal .ea-cta-arrow-in { transform: translate(-160%, 160%); }

@media (hover: hover) {
  .ea-cta:not(:disabled):hover {
    border-color: var(--color-ea-ink);
    color: var(--color-ea-page);
  }
  .ea-cta:not(:disabled):hover::before { transform: scale(14); }
  .ea-cta:not(:disabled):hover .ea-cta-mark { transform: scale(1.06); }
  .ea-cta:not(:disabled):hover .ea-cta-arrow-out { transform: translateX(160%); }
  .ea-cta-diagonal:not(:disabled):hover .ea-cta-arrow-out { transform: translate(160%, -160%); }
  .ea-cta:not(:disabled):hover .ea-cta-arrow-in { transform: translate(0, 0); }
}

.ea-cta:focus-visible {
  border-color: var(--color-ea-ink);
  color: var(--color-ea-page);
  outline: 2px solid var(--color-ea-accent);
  outline-offset: 3px;
}

.ea-cta:focus-visible::before { transform: scale(14); }

.ea-stage { padding-block: 14px 32px; }

.ea-canvas {
  display: grid;
  grid-template-columns: minmax(0, 1.06fr) minmax(0, 0.94fr);
  grid-template-areas:
    'figure figure'
    'intro intro'
    'socials socials'
    'book pad';
  column-gap: 10px;
  row-gap: 18px;
  align-items: stretch;
}

.ea-figure {
  grid-area: figure;
  position: relative;
  container-type: inline-size;
}

.ea-layer { display: contents; }

.ea-ink-first,
.ea-ink-last {
  color: #029CE2;
  filter: url(#ea-ink-outline) !important;
  text-shadow: none !important;
}

.ea-ink-portrait { filter: url(#ea-ink-duotone); }

.ea-name {
  position: relative;
  z-index: 3;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 0.02em;
  line-height: 0.88;
  --ea-mask-top: 0.04em;
  --ea-mask-bottom: 0.04em;
  text-rendering: geometricPrecision;
}

.ea-name-first,
.ea-name-last {
  letter-spacing: 0.015em;
  white-space: nowrap;
  color: #029ce2;
}

.ea-letter-mask {
  clip-path: inset(var(--ea-mask-top) -0.25em var(--ea-mask-bottom) -0.25em);
}

.ea-name-first {
  font-size: clamp(46px, 19.2cqw, 86px);
  margin: 0;
  color: #029ce2;
  text-shadow:
    0 2px 0 rgba(15, 23, 42, 0.22),
    0 4px 10px rgba(15, 23, 42, 0.18);
  filter:
    drop-shadow(0 4px 0 rgba(2, 132, 199, 0.34))
    drop-shadow(0 10px 16px rgba(15, 23, 42, 0.24))
    drop-shadow(0 20px 28px rgba(2, 156, 226, 0.16));
}

.ea-name-last {
  align-self: center;
  font-size: clamp(40px, 16.4cqw, 74px);
  margin: 0;
  color: #029ce2;
  text-shadow:
    0 2px 0 rgba(15, 23, 42, 0.22),
    0 4px 10px rgba(15, 23, 42, 0.18);
  filter:
    drop-shadow(0 4px 0 rgba(2, 132, 199, 0.34))
    drop-shadow(0 10px 16px rgba(15, 23, 42, 0.24))
    drop-shadow(0 20px 28px rgba(2, 156, 226, 0.16));
}

.ea-figure::after {
  content: '';
  display: block;
  width: 100%;
  height: clamp(320px, 90cqw, 460px);
  margin-top: -18px;
  background: transparent;
}

.ea-portrait-frame {
  --ea-mobile-portrait-h: clamp(320px, 90cqw, 460px);
  position: absolute;
  z-index: 2;
  bottom: 0;
  left: 50%;
  height: var(--ea-mobile-portrait-h);
  width: min(72cqw, calc(var(--ea-mobile-portrait-h) * 0.66));
  margin-left: calc(min(72cqw, calc(var(--ea-mobile-portrait-h) * 0.66)) / -2);
  pointer-events: none;
  overflow: hidden;
}

.ea-portrait-frame--photo {
  border-radius: 20px;
  box-shadow: 0 22px 50px -24px rgba(15, 23, 42, 0.45);
}

.ea-portrait-frame--cutout {
  overflow: visible;
}

.ea-portrait-aura {
  position: absolute;
  inset: -6% -40% 0;
  pointer-events: none;
  background: radial-gradient(
    ellipse 46% 44% at 50% 42%,
    rgba(2, 156, 226, 0.14) 0%,
    rgba(15, 23, 42, 0.05) 45%,
    transparent 70%
  );
}

.ea-portrait-img {
  position: absolute;
  display: block;
  max-width: none;
  user-select: none;
}

.ea-portrait-img--photo {
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: top center;
}

.ea-portrait-img--cutout {
  bottom: -5%;
  left: 50%;
  height: 124%;
  width: auto;
  transform: translateX(-77.1%);
  filter: drop-shadow(0 22px 34px rgba(15, 23, 42, 0.22));
}

.ea-intro { grid-area: intro; }

.ea-intro-roles {
  display: flex;
  flex-wrap: wrap;
  gap: 0.45em;
  font-size: 11px;
  margin-bottom: 8px;
}

.ea-intro-headline {
  font-size: 21px;
  line-height: 1.28;
  margin-bottom: 10px;
}

.ea-intro-rule {
  display: none;
  width: 52px;
  height: 2.5px;
  margin-bottom: 14px;
}

.ea-intro-description {
  max-width: 100%;
  font-size: 13px;
  line-height: 1.65;
}

.ea-book {
  grid-area: book;
  min-width: 0;
}

.ea-book-frame {
  position: relative;
  aspect-ratio: 1.22;
  min-height: 146px;
  border-radius: 14px;
  background:
    radial-gradient(circle at 50% 42%, rgba(255, 255, 255, 0.96) 0%, rgba(226, 232, 240, 0.55) 78%),
    linear-gradient(145deg, #F8FAFC 0%, #E2E8F0 100%);
  container-type: size;
  border: 1px solid rgba(15, 23, 42, 0.11);
  box-shadow:
    0 12px 26px -16px rgba(15, 23, 42, 0.18),
    inset 0 1px 0 rgba(255, 255, 255, 0.9);
  transition:
    transform 0.34s cubic-bezier(0.16, 1, 0.3, 1),
    box-shadow 0.34s cubic-bezier(0.16, 1, 0.3, 1),
    border-color 0.25s ease;
  will-change: transform;
}

html.dark .ea-book-frame {
  background:
    radial-gradient(circle at 50% 42%, rgba(30, 41, 59, 0.9) 0%, rgba(15, 23, 42, 0.96) 78%),
    #0F172A;
  border-color: rgba(248, 250, 252, 0.14);
  box-shadow:
    0 16px 32px -16px rgba(0, 0, 0, 0.65),
    inset 0 1px 0 rgba(248, 250, 252, 0.08);
}

@media (hover: hover) {
  .ea-book:hover .ea-book-frame {
    transform: translate3d(0, -5px, 0) scale(1.03);
    border-color: rgba(2, 156, 226, 0.55);
    box-shadow:
      0 26px 48px -20px rgba(15, 23, 42, 0.3),
      0 10px 22px -12px rgba(2, 156, 226, 0.24);
  }

  html.dark .ea-book:hover .ea-book-frame {
    border-color: rgba(2, 156, 226, 0.65);
    box-shadow:
      0 28px 54px -20px rgba(0, 0, 0, 0.85),
      0 12px 26px -12px rgba(2, 156, 226, 0.26);
  }
}

.ea-book-frame:focus-visible {
  outline: 2px solid var(--color-ea-accent);
  outline-offset: 4px;
  transform: translate3d(0, -4px, 0) scale(1.022);
  box-shadow:
    0 24px 44px -20px rgba(15, 23, 42, 0.28),
    0 10px 20px -12px rgba(2, 156, 226, 0.24);
}

.ea-book-caption { margin-top: 8px; }
.ea-socials { grid-area: socials; }

@media (min-width: 640px) {
  .ea-canvas {
    grid-template-columns: minmax(0, 1.05fr) minmax(0, 0.95fr);
    grid-template-areas:
      'figure figure'
      'intro intro'
      'socials socials'
      'book pad';
    column-gap: 24px;
    row-gap: 24px;
  }
  .ea-name {
    flex-direction: row;
    justify-content: center;
    align-items: baseline;
    column-gap: 0.28em;
    line-height: 0.95;
    font-size: min(8.6cqw, 82px);
  }
  .ea-name-first,
  .ea-name-last {
    font-size: 1em;
  }
  .ea-figure::after {
    height: clamp(380px, 60cqw, 480px);
    margin-top: 10px;
  }
  .ea-portrait-frame {
    --ea-mobile-portrait-h: clamp(380px, 60cqw, 480px);
    width: calc(var(--ea-mobile-portrait-h) * 0.62);
    margin-left: calc(var(--ea-mobile-portrait-h) * -0.31);
  }
  .ea-intro-rule {
    display: block;
  }
  .ea-intro-headline {
    font-size: 24px;
    margin-bottom: 16px;
  }
  .ea-intro-description {
    max-width: 520px;
    font-size: 14.5px;
  }
  .ea-book-frame {
    min-height: 204px;
    aspect-ratio: 324 / 207;
  }
  .ea-book-caption {
    margin-top: 12px;
  }
}

.ea-pad {
  grid-area: pad;
  position: relative;
  min-width: 0;
}

.ea-pad-inner {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 210px;
  transition: transform 0.34s cubic-bezier(0.16, 1, 0.3, 1);
  will-change: transform;
}

@media (hover: hover) {
  .ea-pad:hover .ea-pad-inner {
    transform: translate3d(0, -5px, 0) scale(1.022);
  }

  .ea-pad:hover .ea-letter-sheet {
    border-color: rgba(51, 65, 85, 0.42);
    box-shadow:
      0 28px 54px -22px rgba(15, 23, 42, 0.32),
      0 12px 24px -14px rgba(15, 23, 42, 0.16);
  }

  html.dark .ea-pad:hover .ea-letter-sheet {
    border-color: rgba(203, 213, 225, 0.4);
    box-shadow:
      0 30px 58px -22px rgba(0, 0, 0, 0.88),
      0 12px 26px -14px rgba(248, 250, 252, 0.12);
  }
}

.ea-letter-sheet,
.ea-letter-envelope-view {
  position: relative;
  display: flex;
  flex: 1;
  flex-direction: column;
}

/* Tactile Cotton Stationery Paper Texture */
.ea-letter-sheet {
  padding: 24px 22px 18px;
  border-radius: 10px;
  overflow: hidden;
  background-color: #FDFCF9;
  background-image:
    url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='p'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23p)' opacity='0.065'/%3E%3C/svg%3E"),
    repeating-linear-gradient(
      to bottom,
      transparent 0px,
      transparent 27px,
      rgba(15, 23, 42, 0.048) 27px,
      rgba(15, 23, 42, 0.048) 28px
    ),
    linear-gradient(155deg, #FFFFFF 0%, #FAF8F3 58%, #F1EFE8 100%);
  border: 1px solid rgba(15, 23, 42, 0.12);
  box-shadow:
    0 20px 44px -22px rgb(15 23 42 / 0.28),
    inset 0 1px 0 rgba(255, 255, 255, 0.95),
    inset 0 -18px 28px -22px rgba(15, 23, 42, 0.16),
    inset 14px 0 22px -20px rgba(15, 23, 42, 0.1);
  transition:
    box-shadow 0.34s cubic-bezier(0.16, 1, 0.3, 1),
    border-color 0.25s ease;
}

.ea-letter-sheet::before {
  content: '';
  position: absolute;
  inset: 0;
  pointer-events: none;
  background:
    linear-gradient(135deg, rgba(255, 255, 255, 0.55) 0%, transparent 32%, rgba(15, 23, 42, 0.03) 68%, transparent 100%);
}

html.dark .ea-letter-sheet {
  background-color: #162033;
  background-image:
    url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='pd'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23pd)' opacity='0.09'/%3E%3C/svg%3E"),
    repeating-linear-gradient(
      to bottom,
      transparent 0px,
      transparent 27px,
      rgba(226, 232, 240, 0.055) 27px,
      rgba(226, 232, 240, 0.055) 28px
    ),
    linear-gradient(155deg, #1A253A 0%, #131D30 60%, #0E1727 100%);
  border-color: rgba(148, 163, 184, 0.22);
  box-shadow:
    0 22px 48px -22px rgba(0, 0, 0, 0.72),
    inset 0 1px 0 rgba(255, 255, 255, 0.08);
}

.ea-letter-eyebrow {
  padding-left: 72px;
  color: var(--color-ea-muted);
  font-size: 11px;
  font-weight: 700;
}

.ea-letter-stamp {
  position: absolute;
  top: 14px;
  left: 14px;
  display: grid;
  place-items: center;
  width: 68px;
  height: 68px;
  border: 2px solid var(--color-ea-accent);
  border-radius: 50%;
  color: var(--color-ea-accent);
  font-size: 10px;
  font-weight: 700;
  line-height: 1.3;
  text-align: center;
  transform: rotate(-12deg);
  opacity: 0.35;
  box-shadow: inset 0 0 0 2px transparent;
  transition:
    transform 0.45s cubic-bezier(0.16, 1, 0.3, 1),
    background-color 0.3s,
    color 0.3s,
    opacity 0.4s;
}

.ea-letter-stamp.is-ready { opacity: 1; }
.ea-letter-stamp.is-pressed {
  background: var(--color-ea-accent);
  color: var(--color-ea-ink);
  transform: rotate(0deg) scale(0.86);
}

.ea-letter-greeting {
  display: block;
  margin-top: 18px;
  color: var(--color-ea-ink);
  font-family: var(--font-ea-sans);
  font-size: 16px;
  font-weight: 700;
}

.ea-letter-field {
  flex: 1;
  width: 100%;
  min-height: 74px;
  margin-top: 6px;
  color: var(--color-ea-ink);
  font-family: var(--font-ea-sans);
  font-size: 15.5px;
  line-height: 1.75;
}

.ea-letter-read { white-space: pre-wrap; }

.ea-letter-caret {
  display: inline-block;
  width: 0.5em;
  height: 1.05em;
  margin-right: 3px;
  background: var(--color-ea-accent);
  vertical-align: -0.18em;
  animation: ea-caret 1s steps(2, jump-none) infinite;
}

@keyframes ea-caret { 50% { opacity: 0; } }

.ea-letter-footer {
  margin-top: auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding-top: 8px;
  border-top: 1px dashed rgba(15, 23, 42, 0.1);
}

html.dark .ea-letter-footer {
  border-top-color: rgba(148, 163, 184, 0.18);
}

.ea-letter-meta {
  color: var(--color-ea-muted);
  font-family: var(--font-ea-mono);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.ea-letter-action-hint {
  font-size: 10.5px;
  font-weight: 700;
  color: var(--color-ea-muted);
  opacity: 0.82;
  transition: opacity 0.2s ease, color 0.2s ease;
}

.ea-pad:hover .ea-letter-action-hint {
  opacity: 1;
  color: var(--color-ea-ink);
}

.ea-letter-envelope-view {
  width: 100%;
  align-items: center;
  justify-content: center;
  gap: 14px;
  text-align: center;
}

.ea-letter-envelope-view .ea-letter-eyebrow { padding-left: 0; }

/* Heavy Fibrous Cardstock Envelope Texture */
.ea-envelope {
  position: relative;
  display: block;
  width: min(88%, 296px);
  min-width: 210px;
  flex-shrink: 0;
  aspect-ratio: 1.62;
  border-radius: 7px;
  background-color: #D9E1EA;
  background-image:
    url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='e'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.68' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23e)' opacity='0.11'/%3E%3C/svg%3E"),
    repeating-linear-gradient(
      45deg,
      rgba(15, 23, 42, 0.025) 0 1px,
      transparent 1px 4px
    );
  box-shadow:
    0 24px 44px -20px rgb(15 23 42 / 0.44),
    0 3px 8px -2px rgb(15 23 42 / 0.18),
    inset 0 0 0 1px rgba(15, 23, 42, 0.09);
  container-type: inline-size;
  perspective: 900px;
}

html.dark .ea-envelope {
  background-color: #243247;
  box-shadow:
    0 24px 48px -18px rgba(0, 0, 0, 0.78),
    inset 0 0 0 1px rgba(148, 163, 184, 0.2);
}

.ea-envelope > span { position: absolute; }

.ea-envelope-letter {
  inset: 6% 7% auto;
  height: 86%;
  border-radius: 3px;
  background:
    url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='el'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23el)' opacity='0.06'/%3E%3C/svg%3E"),
    repeating-linear-gradient(to bottom, transparent 0 9cqw, rgb(15 23 42 / 0.18) 9cqw 9.6cqw) 12% 22% / 62% 40% no-repeat,
    #FCFBF7;
  box-shadow: 0 2px 6px rgb(15 23 42 / 0.14);
}

.ea-envelope-side {
  inset: 0;
  border-radius: 7px;
  background-color: #E2E9F0;
  background-image:
    url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140'%3E%3Cfilter id='es'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.72' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23es)' opacity='0.095'/%3E%3C/svg%3E"),
    linear-gradient(135deg, rgba(255, 255, 255, 0.35), rgba(15, 23, 42, 0.06));
}

html.dark .ea-envelope-side {
  background-color: #2B3B53;
}

.ea-envelope-left { clip-path: polygon(0 0, 52% 56%, 0 100%); }
.ea-envelope-right { clip-path: polygon(100% 0, 48% 56%, 100% 100%); }

.ea-envelope-bottom {
  inset: 0;
  border-radius: 7px;
  background-color: #EEF3F8;
  background-image:
    url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140'%3E%3Cfilter id='eb'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.75' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23eb)' opacity='0.085'/%3E%3C/svg%3E"),
    linear-gradient(to top, rgba(15, 23, 42, 0.06), rgba(255, 255, 255, 0.45));
  clip-path: polygon(0 100%, 50% 47%, 100% 100%);
  box-shadow: inset 0 2px 0 rgba(255, 255, 255, 0.5);
}

html.dark .ea-envelope-bottom {
  background-color: #33455F;
}

.ea-envelope-flap {
  inset: 0 0 auto;
  height: 60%;
  filter: drop-shadow(0 4px 4px rgb(15 23 42 / 0.22));
  transform-origin: top center;
}

.ea-envelope-flap-shape {
  position: absolute;
  inset: 0;
  border-radius: 7px 7px 0 0;
  background-color: #D5DFE9;
  background-image:
    url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140'%3E%3Cfilter id='ef'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.7' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23ef)' opacity='0.1'/%3E%3C/svg%3E"),
    linear-gradient(to bottom, #CBD5E1 0%, #E2E8F0 85%, #F1F5F9 100%);
  clip-path: polygon(0 0, 100% 0, 50% 100%);
}

html.dark .ea-envelope-flap-shape {
  background-color: #1F2E44;
  background-image:
    url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140'%3E%3Cfilter id='efd'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.7' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23efd)' opacity='0.12'/%3E%3C/svg%3E"),
    linear-gradient(to bottom, #1B283C 0%, #2B3C54 100%);
}

.ea-wax-seal {
  top: 60%;
  left: 50%;
  display: grid;
  place-items: center;
  width: 17.5cqw;
  aspect-ratio: 1;
  margin: -8.75cqw 0 0 -8.75cqw;
  border-radius: 50%;
  background:
    radial-gradient(circle at 32% 28%, rgba(255, 255, 255, 0.28) 0%, transparent 32%),
    radial-gradient(circle at 35% 30%, #475569, #1E293B 54%, #0F172A 100%);
  box-shadow:
    0 5px 10px rgb(15 23 42 / 0.42),
    inset 0 0 0 1cqw rgb(248 250 252 / 0.24),
    inset 0 -2px 4px rgb(0 0 0 / 0.45);
  color: #F8FAFC;
  font-size: 7.5cqw;
  font-weight: 900;
  line-height: 1;
}

.ea-postmark {
  right: 7%;
  bottom: 9%;
  display: grid;
  place-items: center;
  align-content: center;
  width: 23cqw;
  aspect-ratio: 1;
  border: 0.5cqw solid #334155;
  border-radius: 50%;
  color: #334155;
  font-size: 2.5cqw;
  font-weight: 700;
  line-height: 1.35;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  opacity: 0.88;
}

html.dark .ea-postmark {
  border-color: #CBD5E1;
  color: #CBD5E1;
}

.ea-postmark::before {
  content: '';
  position: absolute;
  inset: 7%;
  border: 0.25cqw solid currentColor;
  border-radius: 50%;
}

.ea-postmark::after {
  content: '';
  position: absolute;
  top: 30%;
  right: 100%;
  width: 26cqw;
  height: 40%;
  background: repeating-linear-gradient(to bottom, currentColor 0 0.4cqw, transparent 0.4cqw 2.2cqw);
  opacity: 0.7;
}

.ea-postmark-date {
  font-family: var(--font-ea-mono);
  font-weight: 500;
  letter-spacing: 0.04em;
}

@media (min-width: 1024px) and (min-aspect-ratio: 5/4) {
  .ea-hero {
    display: grid;
    grid-template-rows: auto 1fr;
  }

  .ea-stage {
    position: relative;
    min-height: max(720px, calc(var(--ea-w) * 621 / 1600 + 140px));
    padding: 0;
  }

  .ea-canvas {
    --ea-u: max(min(100cqw / 1280, (100cqh - 40px) / 621), 100cqw / 1600);
    --ea-name-size: min(8.6cqw, calc(108 * var(--ea-u)));
    --ea-name-top: max(10px, calc(14 * var(--ea-u)));
    --ea-name-band: calc(var(--ea-name-top) + var(--ea-name-size) * 1.05 + 14 * var(--ea-u));
    --ea-portrait-h: calc(100cqh - var(--ea-name-band) + 2 * var(--ea-u));
    --ea-portrait-box-w: calc(var(--ea-portrait-h) * 0.58);
    --ea-col-top: calc(var(--ea-name-band) + 20 * var(--ea-u));
    position: absolute;
    inset: 0;
    display: block;
    container-type: size;
  }

  .ea-figure { display: contents; }

  .ea-layer {
    position: absolute;
    inset: 0;
    display: block;
    pointer-events: none;
  }

  .ea-layer-name { z-index: 3; }
  .ea-layer-portrait { z-index: 2; }

  .ea-layer-base {
    --ea-spot: radial-gradient(
      circle var(--ea-spot-r, 0px) at var(--ea-spot-x, 0px) var(--ea-spot-y, 0px),
      transparent calc(var(--ea-spot-r, 0px) - 1px),
      #000 calc(var(--ea-spot-r, 0px) + 1px)
    );
    mask-image: var(--ea-spot);
    -webkit-mask-image: var(--ea-spot);
  }

  .ea-layer-ink {
    --ea-spot: radial-gradient(
      circle var(--ea-spot-r, 0px) at var(--ea-spot-x, 0px) var(--ea-spot-y, 0px),
      #000 calc(var(--ea-spot-r, 0px) + 1px),
      transparent calc(var(--ea-spot-r, 0px) + 2px)
    );
    mask-image: var(--ea-spot);
    -webkit-mask-image: var(--ea-spot);
  }

  .ea-name {
    --ea-mask-top: 0.08em;
    --ea-mask-bottom: 0.08em;
    position: absolute;
    top: var(--ea-name-top);
    inset-inline: 0;
    display: flex;
    flex-direction: row;
    justify-content: center;
    align-items: baseline;
    column-gap: 0.28em;
    font-size: var(--ea-name-size);
    margin: 0;
    line-height: 0.96;
  }

  .ea-name-first,
  .ea-name-last {
    position: static;
    margin: 0;
    white-space: nowrap;
    font-size: 1em;
  }

  .ea-figure::after { display: none; }

  .ea-pad {
    position: absolute;
    z-index: 1;
    top: auto;
    bottom: 0;
    right: 0;
    left: auto;
    max-width: none;
    margin-inline: 0;
    width: min(calc(392 * var(--ea-u)), calc(50% - var(--ea-portrait-h) * 0.24));
    height: calc(100cqh - var(--ea-col-top) - 294 * var(--ea-u));
  }

  .ea-pad-inner {
    min-height: 0;
    padding: calc(8 * var(--ea-u)) 0 0 calc(8 * var(--ea-u));
  }

  .ea-letter-sheet {
    padding: calc(20 * var(--ea-u)) calc(22 * var(--ea-u)) calc(16 * var(--ea-u));
    border-radius: 10px 10px 0 0;
  }

  .ea-letter-eyebrow,
  .ea-letter-meta { font-size: max(10px, 11 * var(--ea-u)); }

  .ea-letter-stamp {
    top: calc(12 * var(--ea-u));
    left: calc(14 * var(--ea-u));
    width: max(56px, 68 * var(--ea-u));
    height: max(56px, 68 * var(--ea-u));
    font-size: max(9px, 10 * var(--ea-u));
  }

  .ea-letter-greeting {
    margin-top: calc(16 * var(--ea-u));
    font-size: max(14px, 16.5 * var(--ea-u));
  }

  .ea-letter-field {
    min-height: 0;
    font-size: max(13px, 15 * var(--ea-u));
  }

  .ea-envelope { width: min(100%, 290 * var(--ea-u)); }

  .ea-portrait-frame {
    z-index: 2;
    top: auto;
    bottom: 0;
    left: 50%;
    height: var(--ea-portrait-h);
    width: var(--ea-portrait-box-w);
    margin-left: calc(var(--ea-portrait-box-w) / -2);
    overflow: hidden;
  }

  .ea-portrait-frame--photo {
    border-radius: calc(24 * var(--ea-u)) calc(24 * var(--ea-u)) 0 0;
  }

  .ea-portrait-frame--cutout {
    overflow: visible;
  }

  .ea-intro {
    position: absolute;
    z-index: 3;
    top: calc(var(--ea-col-top) + 4 * var(--ea-u));
    left: 0;
    width: min(calc(330 * var(--ea-u)), calc(50% - var(--ea-portrait-h) * 0.25));
  }

  .ea-intro-roles {
    gap: 0.4em 0.55em;
    font-size: max(10.5px, 11.5 * var(--ea-u));
    margin-bottom: calc(10 * var(--ea-u));
  }

  .ea-intro-headline {
    font-size: max(20px, 26 * var(--ea-u));
    line-height: 1.22;
    margin-bottom: calc(14 * var(--ea-u));
  }

  .ea-intro-rule {
    width: calc(52 * var(--ea-u));
    margin-bottom: calc(12 * var(--ea-u));
  }

  .ea-intro-description {
    max-width: calc(300 * var(--ea-u));
    font-size: max(12.5px, 14 * var(--ea-u));
    line-height: 1.58;
  }

  .ea-book {
    position: absolute;
    z-index: 1;
    top: var(--ea-col-top);
    right: 0;
    width: min(calc(364 * var(--ea-u)), calc(50% - var(--ea-portrait-h) * 0.24));
  }

  .ea-book-frame {
    min-height: 0;
    border-radius: calc(14 * var(--ea-u));
    height: calc(178 * var(--ea-u));
    aspect-ratio: auto;
  }

  .ea-book-caption {
    gap: calc(10 * var(--ea-u));
    margin-top: calc(8 * var(--ea-u));
  }

  .ea-book-label { font-size: max(12px, 13.5 * var(--ea-u)); }
  .ea-book-topics { font-size: max(11px, 12 * var(--ea-u)); }

  .ea-socials {
    position: absolute;
    z-index: 3;
    font-size: max(12px, 12.5 * var(--ea-u));
    top: auto;
    bottom: 18px;
    left: 0;
  }
}

.ea-link { position: relative; }

.ea-book-arrow .ea-cta-mark {
  --ea-cta-mark: clamp(22px, 28 * var(--ea-u, 1px), 28px);
}

@media (hover: hover) {
  .ea-link::after {
    content: '';
    position: absolute;
    inset-inline: 0;
    bottom: calc(50% - 0.95em);
    height: 1px;
    background: currentColor;
    transform: scaleX(0);
    transform-origin: right;
    transition: transform 0.45s cubic-bezier(0.16, 1, 0.3, 1);
  }
  .ea-link:hover::after {
    transform: scaleX(1);
    transform-origin: left;
  }
  .ea-book:hover .ea-book-arrow .ea-cta-arrow-out { transform: translate(160%, -160%); }
  .ea-book:hover .ea-book-arrow .ea-cta-arrow-in { transform: translate(0, 0); }
}

.ea-splash-name {
  width: min(88vw, 130svh);
  max-height: 70%;
  height: auto;
  overflow: visible;
}

@media (prefers-reduced-motion: reduce) {
  .ea-splash { display: none; }
}

.ea-has-cursor,
.ea-has-cursor * { cursor: none; }

.ea-book-frame {
  cursor: grab;
}

.ea-book-frame.is-dragging {
  cursor: grabbing;
}

.ea-book-hint {
  position: absolute;
  bottom: 6px;
  left: 10px;
  z-index: 5;
  font-size: 10px;
  font-weight: 600;
  color: var(--color-ea-muted);
  opacity: 0.78;
  transition: opacity 0.25s ease;
}

.ea-book:hover .ea-book-hint {
  opacity: 1;
}

.ea-book-controls {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px solid rgba(15, 23, 42, 0.08);
}

html.dark .ea-book-controls {
  border-top-color: rgba(148, 163, 184, 0.16);
}

.ea-book-ctrl-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  border-radius: 999px;
  border: 1px solid rgba(15, 23, 42, 0.14);
  background: rgba(255, 255, 255, 0.92);
  color: var(--color-ea-ink);
  cursor: pointer;
  transition: background-color 0.2s ease, border-color 0.2s ease, color 0.2s ease, transform 0.2s ease;
}

.ea-book-ctrl-btn:hover {
  border-color: var(--color-ea-accent);
  background: var(--color-ea-accent);
  color: var(--accent-on-primary-effective, #F8FAFC);
  transform: translateY(-1px);
}

html.dark .ea-book-ctrl-btn {
  border-color: rgba(71, 85, 105, 0.85);
  background: #111C31;
  color: #E2E8F0;
}

html.dark .ea-book-ctrl-btn:hover {
  border-color: var(--accent-primary-effective, #029CE2);
  background: var(--accent-primary-effective, #029CE2);
  color: var(--accent-on-primary-effective, #FFFFFF);
}

.ea-book-ctrl-pill {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  height: 26px;
  padding-inline: 7px;
  border-radius: 999px;
  border: 1px solid rgba(15, 23, 42, 0.14);
  background: rgba(255, 255, 255, 0.92);
  color: var(--color-ea-ink);
  font-size: 10px;
  font-weight: 600;
  white-space: nowrap;
  cursor: pointer;
  transition: background-color 0.2s ease, border-color 0.2s ease, color 0.2s ease, transform 0.2s ease;
}

@media (max-width: 639px) {
  .ea-letter-sheet {
    padding: 14px 12px 12px;
    border-radius: 14px;
  }
  .ea-letter-stamp {
    top: 10px;
    left: 10px;
    width: 44px;
    height: 44px;
    border-width: 1.5px;
    font-size: 7.5px;
    opacity: 0.78;
  }
  .ea-letter-eyebrow {
    padding-left: 48px;
    font-size: 9.5px;
  }
  .ea-letter-greeting {
    margin-top: 10px;
    padding-left: 48px;
    font-size: 13px;
  }
  .ea-letter-field {
    min-height: 64px;
    font-size: 11.5px;
    line-height: 1.55;
  }
  .ea-letter-meta {
    font-size: 9px;
    letter-spacing: 0.08em;
  }
  .ea-letter-action-hint {
    display: none;
  }
  .ea-envelope {
    min-width: 126px;
    width: 92%;
  }
  .ea-book-caption {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 4px 6px;
    width: 100%;
    max-width: 100%;
  }
  .ea-book-label {
    font-size: 11.5px;
    margin-left: 0;
    order: 1;
  }
  .ea-book-arrow {
    order: 2;
  }
  .ea-book-topics {
    order: 3;
    flex: 1 0 100%;
    width: 100%;
    min-width: 0;
    font-size: 9.5px;
    text-align: right;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .ea-book-hint {
    font-size: 9px;
    bottom: 5px;
    left: 8px;
  }
  .ea-book-controls {
    gap: 4px;
    margin-top: 6px;
    padding-top: 6px;
  }
  .ea-book-ctrl-btn {
    width: 26px;
    height: 26px;
  }
  .ea-book-ctrl-pill {
    height: 26px;
    padding-inline: 6px;
    font-size: 9.5px;
  }
}

.ea-book-ctrl-pill:hover,
.ea-book-ctrl-pill.is-active {
  border-color: var(--color-ea-accent);
  background: var(--color-ea-accent);
  color: var(--accent-on-primary-effective, #FFFFFF);
}

html.dark .ea-book-ctrl-pill {
  border-color: rgba(71, 85, 105, 0.85);
  background: #111C31;
  color: #E2E8F0;
}

html.dark .ea-book-ctrl-pill:hover,
html.dark .ea-book-ctrl-pill.is-active {
  border-color: var(--accent-primary-effective, #029CE2);
  background: var(--accent-primary-effective, #029CE2);
  color: var(--accent-on-primary-effective, #FFFFFF);
}

.ea-book-slot {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  transform-style: preserve-3d;
}

.ea-book-stage {
  position: absolute;
  inset: 0;
  text-align: left;
  display: grid;
  place-items: center;
  perspective: 1150px;
}

.ea-book-shadow {
  position: absolute;
  bottom: 9cqh;
  width: 48cqh;
  height: 8cqh;
  border-radius: 50%;
  background: radial-gradient(closest-side, rgb(15 23 42 / 0.34), transparent);
  filter: blur(5px);
}

html.dark .ea-book-shadow {
  background: radial-gradient(closest-side, rgb(2 6 23 / 0.72), transparent);
}

.ea-book-3d {
  --ea-book-depth: 10cqh;
  position: relative;
  display: block;
  height: 70cqh;
  aspect-ratio: 0.72;
  transform-style: preserve-3d;
}

.ea-book-3d > span { position: absolute; }

/* Woven Bookbinding Linen Hardcover Back */
.ea-book-back {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  inset: 0;
  padding: 13% 11% 11%;
  border-radius: 5px 2px 2px 5px;
  background-color: #0F172A;
  background-image:
    url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='bc'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='1.15' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23bc)' opacity='0.11'/%3E%3C/svg%3E"),
    repeating-linear-gradient(45deg, rgba(255, 255, 255, 0.03) 0 1px, transparent 1px 3px),
    repeating-linear-gradient(-45deg, rgba(0, 0, 0, 0.14) 0 1px, transparent 1px 3px),
    linear-gradient(160deg, #0F172A 0%, #1E293B 100%);
  color: #F8FAFC;
  border: 1px solid rgba(255, 255, 255, 0.14);
  box-shadow:
    inset 0 4px 0 var(--ea-spine, #475569),
    inset -8px 0 10px -8px rgba(0, 0, 0, 0.65),
    inset -3px 0 0 rgba(255, 255, 255, 0.08);
  transform: translateZ(calc(var(--ea-book-depth) / -2)) rotateY(180deg);
  backface-visibility: visible;
}

.ea-book-back-brand {
  font-size: 3.6cqh;
  font-weight: 900;
  letter-spacing: 0.14em;
  color: #029CE2;
}

.ea-book-back-text {
  color: #E2E8F0;
  font-size: 3.15cqh;
  line-height: 1.6;
}

.ea-book-back-meta {
  color: #94A3B8;
  font-size: 2.5cqh;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  padding-top: 6%;
  border-top: 1px solid rgba(148, 163, 184, 0.24);
}

/* Layered Stacked Page-Edge Paper Striations */
.ea-book-top {
  display: block;
  top: 0;
  left: 2%;
  width: 96%;
  height: var(--ea-book-depth);
  background:
    repeating-linear-gradient(
      to bottom,
      #FAF8F3 0 1.2px,
      #E2DFD7 1.2px 2.1px,
      #F5F3EC 2.1px 3.1px,
      #CBD5E1 3.1px 3.7px
    );
  box-shadow: inset 0 0 6px rgba(15, 23, 42, 0.16);
  transform: translateY(-50%) rotateX(90deg);
}

.ea-book-bottom {
  display: block;
  bottom: 0;
  left: 2%;
  width: 96%;
  height: var(--ea-book-depth);
  background:
    repeating-linear-gradient(
      to bottom,
      #F3F0E8 0 1.2px,
      #D6D3CB 1.2px 2.2px,
      #FAF8F3 2.2px 3.2px,
      #CBD5E1 3.2px 3.8px
    );
  box-shadow: inset 0 0 6px rgba(15, 23, 42, 0.2);
  transform: translateY(50%) rotateX(-90deg);
}

.ea-book-edge {
  display: block;
  top: 2%;
  right: 0;
  width: var(--ea-book-depth);
  height: 96%;
  background:
    repeating-linear-gradient(
      to right,
      #FAF8F3 0 1.2px,
      #DCD8CE 1.2px 2.2px,
      #F4F2EB 2.2px 3.3px,
      #CBD5E1 3.3px 3.9px
    );
  box-shadow: inset 0 0 6px rgba(15, 23, 42, 0.14);
  transform: translateX(50%) rotateY(90deg);
}

/* Embossed Cloth Spine with Raised Binding Bands */
.ea-book-spine {
  top: 0;
  left: 0;
  width: var(--ea-book-depth);
  height: 100%;
  display: grid;
  place-items: center;
  overflow: hidden;
  background-color: var(--ea-spine, var(--color-ea-accent));
  background-image:
    url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='90' height='90'%3E%3Cfilter id='sp'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='1.2' numOctaves='3'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23sp)' opacity='0.14'/%3E%3C/svg%3E"),
    linear-gradient(to bottom, transparent 10%, rgba(255, 255, 255, 0.22) 11%, rgba(0, 0, 0, 0.28) 12%, transparent 13.5%, transparent 86.5%, rgba(255, 255, 255, 0.22) 87.5%, rgba(0, 0, 0, 0.28) 88.5%, transparent 90%),
    linear-gradient(90deg, rgba(0, 0, 0, 0.28) 0%, transparent 25%, rgba(255, 255, 255, 0.18) 50%, transparent 75%, rgba(0, 0, 0, 0.3) 100%);
  transform: translateX(-50%) rotateY(-90deg);
}

.ea-book-spine > span {
  color: #FFFFFF;
  font-size: 3.1cqh;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  white-space: nowrap;
  transform: rotate(90deg);
}

/* Warm Ivory Cotton Paper Inner Pages & Turning Leaf */
.ea-book-page {
  inset: 2% 3% 2% 0;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 2.4cqh;
  padding: 0 12% 8% 15%;
  background-color: #FCFBF7;
  background-image:
    url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140'%3E%3Cfilter id='bp'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23bp)' opacity='0.06'/%3E%3C/svg%3E"),
    linear-gradient(to right, rgb(15 23 42 / 0.22), rgb(15 23 42 / 0.05) 14%, transparent 26%);
  transform: translateZ(calc(var(--ea-book-depth) / 2 - 2px));
}

.ea-book-leaf {
  inset: 2% 4% 2% 0;
  background-color: #F7F5EE;
  background-image:
    url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140'%3E%3Cfilter id='bl'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.92' numOctaves='2'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23bl)' opacity='0.065'/%3E%3C/svg%3E"),
    linear-gradient(to left, rgb(15 23 42 / 0.1), transparent 22%);
  border-radius: 0 2px 2px 0;
  transform-origin: left center;
  transform: translateZ(calc(var(--ea-book-depth) / 2 - 1px));
  pointer-events: none;
  backface-visibility: hidden;
}

.ea-book-page-chapter {
  color: #334155;
  font-size: 3cqh;
  font-weight: 700;
}

.ea-book-page-text {
  color: #0F172A;
  font-size: 3.15cqh;
  line-height: 1.58;
}

.ea-book-folio {
  position: absolute;
  bottom: 6%;
  left: 0;
  right: 0;
  color: #475569;
  font-family: var(--font-ea-mono);
  font-size: 3cqh;
  font-weight: 600;
  text-align: center;
}

.ea-book-hinge {
  inset: 0;
  transform: translateZ(calc(var(--ea-book-depth) / 2));
  transform-style: preserve-3d;
}

.ea-book-cover {
  position: absolute;
  inset: 0;
  transform-origin: left center;
  transform-style: preserve-3d;
}

.ea-book-cover-front,
.ea-book-cover-inside {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  backface-visibility: hidden;
}

/* Woven Linen Hardcover Front + Hinged Groove Crease */
.ea-book-cover-front {
  justify-content: space-between;
  padding: 11% 10% 9%;
  border-radius: 2px 5px 5px 2px;
  overflow: hidden;
  background-color: var(--ea-cover, var(--color-ea-ink));
  color: var(--ea-cover-type, var(--color-ea-page));
  box-shadow:
    inset 3px 0 0 rgb(255 255 255 / 0.25),
    inset 11px 0 12px -9px rgba(0, 0, 0, 0.55),
    inset 14px 0 0 -13px rgba(255, 255, 255, 0.24),
    inset -1px 0 0 rgb(0 0 0 / 0.22);
}

.ea-book-cover-front::after {
  content: '';
  position: absolute;
  inset: 0;
  pointer-events: none;
  background-image:
    url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140'%3E%3Cfilter id='cf'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='1.15' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23cf)' opacity='0.14'/%3E%3C/svg%3E"),
    repeating-linear-gradient(45deg, rgba(255, 255, 255, 0.04) 0 1px, transparent 1px 3px),
    repeating-linear-gradient(-45deg, rgba(0, 0, 0, 0.07) 0 1px, transparent 1px 3px);
  mix-blend-mode: overlay;
  opacity: 0.72;
}

.ea-book-glare {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: radial-gradient(
    circle at var(--ea-glare-x, 35%) var(--ea-glare-y, 35%),
    rgba(255, 255, 255, 0.55) 0%,
    rgba(255, 255, 255, 0.14) 32%,
    transparent 65%
  );
  opacity: var(--ea-glare-opacity, 0.18);
  mix-blend-mode: soft-light;
  transition: opacity 0.2s ease;
}

.ea-book-cover-inside {
  justify-content: center;
  gap: 2.5cqh;
  padding: 0 12%;
  border-radius: 5px 2px 2px 5px;
  background-color: #FCFBF7;
  background-image:
    url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140'%3E%3Cfilter id='ci'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.88' numOctaves='3'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23ci)' opacity='0.06'/%3E%3C/svg%3E"),
    linear-gradient(to left, rgb(15 23 42 / 0.16), transparent 18%);
  transform: rotateY(180deg);
}

.ea-book-inside-title {
  color: #0F172A;
  font-size: 5.8cqh;
  font-weight: 800;
  line-height: 1.25;
}

.ea-book-inside-rule {
  display: block;
  width: 28%;
  height: 2px;
  background: var(--color-ea-accent);
  border-radius: 999px;
}

.ea-book-title {
  font-size: 9.2cqh;
  font-weight: 900;
  line-height: 0.92;
  letter-spacing: -0.02em;
  text-transform: uppercase;
}

.ea-book-title.is-compact {
  font-size: 6.7cqh;
  line-height: 1;
  letter-spacing: -0.025em;
}

.ea-book-byline {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  font-size: 2.7cqh;
  font-weight: 700;
  letter-spacing: 0.18em;
  text-transform: uppercase;
}

.ea-book-art {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  border-radius: inherit;
}

.ea-book-title,
.ea-book-byline { position: relative; }

@keyframes ea-breathe {
  0% { opacity: 0.55; transform: scale(1); }
  70%, 100% { opacity: 0; transform: scale(3); }
}

@media (prefers-reduced-motion: reduce) {
  .ea-nav-status-dot::after,
  .ea-letter-caret { animation: none; }
  .ea-book-frame,
  .ea-book:hover .ea-book-frame,
  .ea-pad-inner,
  .ea-pad:hover .ea-pad-inner,
  .ea-letter-sheet {
    transition: none;
    transform: none;
  }
}
`;

export function EliasHero({
  siteTheme,
  onToggleTheme,
  onOpenAdvancedCheckout,
  onOpenVslModal,
  onOpenAdmin,
  onOpenLogin,
  onNavigate,
  hideNavbar = false,
}: QeshawyEliasHeroProps) {
  const { content } = useSiteContent();

  const rawPortrait = content.media.heroStudio?.trim();
  const isLegacyHeroDefault =
    !rawPortrait ||
    rawPortrait === MEDIA_ASSETS.heroStudio ||
    rawPortrait === LEGACY_HERO_CUTOUT_URL ||
    rawPortrait === '/src/assets/hero-studio.png';
  const portraitSrc = isLegacyHeroDefault
    ? HERO_PORTRAIT_URL
    : sanitizeUrl(rawPortrait, HERO_PORTRAIT_URL);

  const socialItems: EliasSocialLink[] = content.social.links
    .slice(0, 4)
    .map((s) => ({
      label: s.name,
      href: sanitizeUrl(s.url, 'https://youtube.com/@qeshawy'),
    }));

  const value: EliasContextValue = {
    BRAND: { name: content.general.brandName || 'QESHAWY', href: '/' },
    NAV_LINKS: {
      left: [{ label: 'الكورسات والدبلومة', href: '/' }],
      right: [{ label: 'عن م. أحمد القيشاوي', href: '/about', active: true }],
    },
    NAV_CTA: {
      label: 'تصفح الكورسات',
      onClick: () => {
        trackEvent('ViewContent', { source: 'elias_hero_nav_cta' });
        if (onNavigate) {
          onNavigate('/#pricing');
        } else {
          onOpenAdvancedCheckout();
        }
      },
    },
    NAV_STATUS: {
      label: content.general.navStatusLabel || 'الدفعة التطبيقية 2026',
      detail: content.general.navStatusDetail || 'القاهرة · الرياض · دبي',
    },
    NAME: {
      first: content.general.heroFirst || 'AHMED',
      last: content.general.heroLast || 'QESHAWY',
    },
    INTRO: {
      roles: content.general.heroRoles,
      headline: content.general.heroHeadlineLines,
      description: content.general.heroDescription,
    },
    IMAGES: {
      portrait: {
        src: portraitSrc,
        alt: content.media.heroPortraitAlt || 'م. أحمد عمر القيشاوي',
        width: portraitSrc === HERO_PORTRAIT_URL ? 1080 : 1072,
        height: portraitSrc === HERO_PORTRAIT_URL ? 1920 : 1336,
      },
    },
    BOOKS: content.courses.playbooks,
    BOOK_CARD: {
      href: '#courses',
      open: 'افتح معاينة',
      close: 'أغلق وانتقل للتالي',
      folio: '01',
    },
    LETTER: {
      eyebrow: content.general.letterEyebrow || 'مذكرة مختبر القيشاوي',
      greeting: content.general.letterGreeting || 'رسالة لمسوّق الغد،',
      stamp: 'معتمد\nللنشر',
      postmark: 'QESHAWY',
      seal: 'Q',
      sealing: 'تجهيز للدفعة القادمة',
      messages: content.general.letterMessages,
      counter: 'LAB NOTE',
    },
    SOCIAL_LINKS: socialItems,
    MOTION: DEFAULT_MOTION,
    SPLASH: DEFAULT_SPLASH,
    REDUCED: undefined,
    onOpenVslModal,
    onOpenAdmin,
    onOpenLogin,
    onNavigate,
    hideNavbar,
    siteTheme,
    onToggleTheme,
    vslDuration: content.videos.vslDuration || '18:45',
    KPI_METRICS: content.general.kpiMetrics,
  };

  return (
    <EliasContext.Provider value={value}>
      <LazyMotion features={domAnimation}>
        <style>{BLOCK_CSS}</style>
        <div data-slot="elias" className="bg-ea-page w-full">
          <HeroSectionInner />
        </div>
      </LazyMotion>
    </EliasContext.Provider>
  );
}
