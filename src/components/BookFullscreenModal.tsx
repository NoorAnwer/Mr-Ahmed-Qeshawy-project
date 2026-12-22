import React, {
  Fragment,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ComponentType,
  type PointerEvent as ReactPointerEvent,
  type SVGProps,
} from 'react';
import { createPortal } from 'react-dom';
import {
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
} from 'framer-motion';
import {
  ArrowUpRight,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Compass,
  Minus,
  Plus,
  RotateCcw,
  RotateCw,
  X,
} from 'lucide-react';
import type { HeroPlaybookCard } from '../lib/siteContent';
import {
  BOOK_3D_OPEN_REST,
  BOOK_3D_REST,
  BOOK_FULLSCREEN_ZOOM,
  applyBookDragDelta,
  clampBookAngles,
  clampBookZoom,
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
import { trackEvent } from '../lib/tracking';

type CoverArtMap = Record<
  HeroPlaybookCard['art'],
  ComponentType<SVGProps<SVGSVGElement>>
>;

interface BookFullscreenModalProps {
  isOpen: boolean;
  books: HeroPlaybookCard[];
  initialIndex: number;
  authorName: string;
  curriculumHref: string;
  coverArtMap: CoverArtMap;
  onClose: () => void;
  onSyncIndex?: (index: number) => void;
}

const TURN_SPRING = { stiffness: 135, damping: 20, mass: 0.72 };
const OPEN_SPRING = { stiffness: 95, damping: 18, mass: 0.85 };

type GyroState = 'off' | 'on' | 'unavailable';

interface DeviceOrientationEventWithPermission {
  requestPermission?: () => Promise<'granted' | 'denied'>;
}

export function BookFullscreenModal({
  isOpen,
  books,
  initialIndex,
  authorName,
  curriculumHref,
  coverArtMap,
  onClose,
  onSyncIndex,
}: BookFullscreenModalProps) {
  const reduceMotion = Boolean(useReducedMotion());
  const [index, setIndex] = useState(initialIndex);
  const [open, setOpen] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [backFacing, setBackFacing] = useState(false);
  const [manualLocked, setManualLocked] = useState(false);
  const [gyroState, setGyroState] = useState<GyroState>('off');
  const [zoom, setZoom] = useState<number>(BOOK_FULLSCREEN_ZOOM.default);

  const book3dRef = useRef<HTMLSpanElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const baseAnglesRef = useRef<BookAngles>({ ...BOOK_3D_REST });
  const backFacingRef = useRef(false);
  const suppressClickRef = useRef(false);
  const gyroBaselineRef = useRef<GyroBaseline | null>(null);
  const gyroSmoothedRef = useRef<BookAngles>({ ...BOOK_3D_REST });
  const dragRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    origin: BookAngles;
    distance: number;
  } | null>(null);

  const safeIndex = books.length > 0 ? index % books.length : 0;
  const book = books[safeIndex] ?? books[0];

  const yawTarget = useMotionValue(BOOK_3D_REST.rotateY);
  const pitchTarget = useMotionValue(BOOK_3D_REST.rotateX);
  const openness = useMotionValue(0);

  const shadowXTarget = useMotionValue(0);
  const shadowYTarget = useMotionValue(0);
  const shadowBlurTarget = useMotionValue(6);
  const shadowOpacityTarget = useMotionValue(0.42);

  const rotateY = useSpring(yawTarget, TURN_SPRING);
  const rotateX = useSpring(pitchTarget, TURN_SPRING);
  const springOpen = useSpring(openness, OPEN_SPRING);
  const shadowX = useSpring(shadowXTarget, TURN_SPRING);
  const shadowY = useSpring(shadowYTarget, TURN_SPRING);
  const shadowFilter = useMotionTemplate`blur(${shadowBlurTarget}px)`;

  const coverRotate = useTransform(springOpen, [0, 1], [0, -158]);
  const leafRotate = useTransform(springOpen, [0, 0.2, 1], [0, 0, -138]);
  const shiftX = useTransform(springOpen, [0, 1], ['0%', '40%']);
  const openScale = useTransform(springOpen, [0, 1], [1, 0.94]);
  const shadowScale = useTransform(springOpen, [0, 1], [1, 1.5]);

  const setBookAngles = useCallback(
    (next: BookAngles, immediate = false) => {
      const clamped = clampBookAngles(next.rotateY, next.rotateX);
      baseAnglesRef.current = clamped;
      yawTarget.set(clamped.rotateY);
      pitchTarget.set(clamped.rotateX);

      const shadow = computeBookShadowOffset(clamped.rotateY, clamped.rotateX);
      shadowXTarget.set(shadow.xPx * 1.4);
      shadowYTarget.set(shadow.yPx * 1.4);
      shadowBlurTarget.set(shadow.blurPx * 1.3);
      shadowOpacityTarget.set(shadow.opacity);

      if (immediate || reduceMotion) {
        rotateY.jump(clamped.rotateY);
        rotateX.jump(clamped.rotateX);
        shadowX.jump(shadow.xPx * 1.4);
        shadowY.jump(shadow.yPx * 1.4);
      }

      const nextBack = isBookBackFacing(clamped.rotateY);
      if (nextBack !== backFacingRef.current) {
        backFacingRef.current = nextBack;
        setBackFacing(nextBack);
      }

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

  // Sync index when modal opens
  useEffect(() => {
    if (!isOpen) return;
    setIndex(initialIndex);
    setOpen(false);
    openness.set(0);
    if (reduceMotion) springOpen.jump(0);
    setManualLocked(false);
    setZoom(BOOK_FULLSCREEN_ZOOM.default);
    setBookAngles(BOOK_3D_REST, true);
  }, [isOpen, initialIndex, openness, reduceMotion, setBookAngles, springOpen]);

  // Lock body scroll when fullscreen modal is open
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  const stepBook = useCallback(
    (delta: number) => {
      if (open) {
        setOpen(false);
        openness.set(0);
        if (reduceMotion) springOpen.jump(0);
      }
      setIndex((curr) => {
        const next = stepPlaybookIndex(curr, delta, books.length);
        onSyncIndex?.(next);
        return next;
      });
      setManualLocked(false);
      setBookAngles(BOOK_3D_REST);
    },
    [books.length, onSyncIndex, open, openness, reduceMotion, setBookAngles, springOpen]
  );

  const toggleOpen = useCallback(() => {
    if (!open) {
      setOpen(true);
      openness.set(1);
      if (reduceMotion) springOpen.jump(1);
      setBookAngles(BOOK_3D_OPEN_REST);
      trackEvent('ViewContent', { book_fullscreen_action: 'open', book_title: book?.title });
    } else {
      setOpen(false);
      openness.set(0);
      if (reduceMotion) springOpen.jump(0);
      setBookAngles(BOOK_3D_REST);
    }
  }, [book?.title, open, openness, reduceMotion, setBookAngles, springOpen]);

  const handleToggleSpin = useCallback(() => {
    setManualLocked(true);
    if (open) {
      setOpen(false);
      openness.set(0);
      if (reduceMotion) springOpen.jump(0);
    }
    const targetYaw = isBookBackFacing(baseAnglesRef.current.rotateY)
      ? BOOK_3D_REST.rotateY
      : 154;
    if (targetYaw === BOOK_3D_REST.rotateY) setManualLocked(false);
    setBookAngles({ rotateY: targetYaw, rotateX: 8 });
  }, [open, openness, reduceMotion, setBookAngles, springOpen]);

  const handleReset = useCallback(() => {
    setManualLocked(false);
    gyroBaselineRef.current = null;
    setZoom(BOOK_FULLSCREEN_ZOOM.default);
    if (open) {
      setOpen(false);
      openness.set(0);
      if (reduceMotion) springOpen.jump(0);
    }
    setBookAngles(BOOK_3D_REST);
  }, [open, openness, reduceMotion, setBookAngles, springOpen]);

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
        const res = await ctor.requestPermission();
        if (res === 'denied') {
          setGyroState('unavailable');
          return;
        }
      } catch {
        // Fall through to live listener verification
      }
    }

    setManualLocked(false);
    if (open) {
      setOpen(false);
      openness.set(0);
      if (reduceMotion) springOpen.jump(0);
    }
    gyroBaselineRef.current = null;
    gyroSmoothedRef.current = { ...BOOK_3D_REST };
    setGyroState('on');
  }, [gyroState, manualLocked, open, openness, reduceMotion, setBookAngles, springOpen]);

  // Keyboard shortcuts
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        stepBook(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stepBook(-1);
      } else if (e.key === '+' || e.key === '=') {
        e.preventDefault();
        setZoom((z) => clampBookZoom(z + BOOK_FULLSCREEN_ZOOM.step));
      } else if (e.key === '-') {
        e.preventDefault();
        setZoom((z) => clampBookZoom(z - BOOK_FULLSCREEN_ZOOM.step));
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose, stepBook]);

  // Gyro listener when active
  useEffect(() => {
    if (!isOpen || gyroState !== 'on' || reduceMotion || open || dragging) return;
    let received = false;
    const timeoutId = window.setTimeout(() => {
      if (!received) setGyroState('unavailable');
    }, 1800);

    const handleOrientation = (event: DeviceOrientationEvent) => {
      if (event.beta === null && event.gamma === null) return;
      received = true;
      window.clearTimeout(timeoutId);
      const beta = typeof event.beta === 'number' ? event.beta : 45;
      const gamma = typeof event.gamma === 'number' ? event.gamma : 0;
      if (!gyroBaselineRef.current) gyroBaselineRef.current = { beta, gamma };
      const target = computeGyroTiltAngles(beta, gamma, gyroBaselineRef.current, BOOK_3D_REST, 30, 20);
      const smoothed = lerpBookAngles(gyroSmoothedRef.current, target, 0.22);
      gyroSmoothedRef.current = smoothed;
      setBookAngles(smoothed);
    };

    window.addEventListener('deviceorientation', handleOrientation);
    return () => {
      window.clearTimeout(timeoutId);
      window.removeEventListener('deviceorientation', handleOrientation);
    };
  }, [dragging, gyroState, isOpen, open, reduceMotion, setBookAngles]);

  if (!isOpen || !book) return null;

  const CoverArt = coverArtMap[book.art] ?? coverArtMap.sunrise;
  const initialGlare = computeBookGlare(BOOK_3D_REST.rotateY, BOOK_3D_REST.rotateX);
  const coverStyle = {
    rotateY,
    rotateX,
    x: shiftX,
    scale: openScale,
    '--ea-cover': book.colors.cover,
    '--ea-cover-type': book.colors.type,
    '--ea-spine': book.colors.spine,
    '--ea-glare-x': `${initialGlare.xPct}%`,
    '--ea-glare-y': `${initialGlare.yPct}%`,
    '--ea-glare-opacity': String(initialGlare.opacity),
  } as MotionStyle;

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    suppressClickRef.current = false;
    try {
      event.currentTarget.setPointerCapture?.(event.pointerId);
    } catch {
      // Safe fallback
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
      const sensitivity = computeResponsiveDragSensitivity(
        typeof window !== 'undefined' ? window.innerWidth : 1280
      );
      setBookAngles(applyBookDragDelta(activeDrag.origin, dx, dy, sensitivity), true);
      return;
    }

    if (event.pointerType === 'touch' || reduceMotion || open || backFacing || manualLocked || gyroState === 'on') {
      return;
    }
    const rect = event.currentTarget.getBoundingClientRect();
    const { nx, ny } = normalizePointerToStage(event.clientX, event.clientY, rect);
    setBookAngles(computeMouseTiltAngles(nx, ny, BOOK_3D_REST, 28, 18));
  };

  const finishDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    const activeDrag = dragRef.current;
    if (!activeDrag || activeDrag.pointerId !== event.pointerId) return;
    try {
      event.currentTarget.releasePointerCapture?.(event.pointerId);
    } catch {
      // Safe fallback
    }
    const wasClick = shouldTreatAsBookClick(activeDrag.distance);
    dragRef.current = null;
    setDragging(false);
    if (wasClick) {
      suppressClickRef.current = true;
      toggleOpen();
    }
  };

  const modalContent = (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="book-fullscreen-title"
      data-testid="book-fullscreen-modal"
      dir="rtl"
      className="fixed inset-0 z-[90] flex flex-col bg-[#070D19]/97 text-white overflow-y-auto"
    >
      {/* Top Studio Toolbar */}
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-4 py-3.5 sm:px-8">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold text-[#029CE2]">
            عارض الكتاب ثلاثي الأبعاد بملء الشاشة · اسحب 360° أو اضغط لفتح الغلاف
          </p>
          <h2
            id="book-fullscreen-title"
            className="mt-0.5 truncate text-base font-bold text-white sm:text-lg"
          >
            {book.label} — {book.chapterTitle}
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <span
            dir="ltr"
            className="font-mono-num rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-bold text-slate-200"
          >
            {`${safeIndex + 1} / ${books.length}`}
          </span>
          <button
            type="button"
            data-testid="book-fullscreen-close"
            onClick={onClose}
            aria-label="إغلاق العرض بملء الشاشة"
            className="inline-flex h-10 items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-4 text-xs font-bold text-white transition-colors hover:bg-white/20 cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
            <span>إغلاق</span>
          </button>
        </div>
      </header>

      {/* Center Stage + Info Drawer */}
      <div className="mx-auto grid w-full max-w-7xl flex-1 grid-cols-1 gap-6 px-4 py-6 sm:px-8 lg:grid-cols-12 lg:items-center">
        {/* Large 3D Book Stage */}
        <div className="flex flex-col lg:col-span-8">
          <div
            ref={stageRef}
            role="button"
            tabIndex={0}
            aria-expanded={open}
            aria-label={`${open ? 'إغلاق' : 'فتح'} ${book.title} — اسحب للتدوير ثلاثي الأبعاد`}
            data-testid="book-fullscreen-stage"
            data-open={open ? 'true' : 'false'}
            data-back-facing={backFacing ? 'true' : 'false'}
            className={`relative w-full h-[360px] sm:h-[440px] lg:h-[520px] rounded-[28px] border border-white/10 bg-gradient-to-b from-[#0F172A] via-[#0B1324] to-[#070D19] overflow-hidden select-none touch-none ${
              dragging ? 'cursor-grabbing' : 'cursor-grab'
            }`}
            style={{ containerType: 'size' }}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={finishDrag}
            onPointerCancel={finishDrag}
            onDoubleClick={handleReset}
            onClick={() => {
              if (suppressClickRef.current) {
                suppressClickRef.current = false;
                return;
              }
              toggleOpen();
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                toggleOpen();
              }
            }}
          >
            {/* Subtle Radial Studio Lighting */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'radial-gradient(circle at 50% 44%, rgba(2, 156, 226, 0.14) 0%, rgba(148, 163, 184, 0.06) 38%, transparent 72%)',
              }}
            />

            <span aria-hidden="true" className="ea-book-stage" style={{ perspective: '1650px' }}>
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

              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  transform: `scale(${zoom})`,
                  transition: reduceMotion ? 'none' : 'transform 0.22s ease',
                  transformStyle: 'preserve-3d',
                }}
              >
                <AnimatePresence initial={false} mode="wait">
                  <m.span
                    key={safeIndex}
                    className="ea-book-slot"
                    initial={{ opacity: 0, x: '18%' }}
                    animate={{ opacity: 1, x: '0%' }}
                    exit={{ opacity: 0, x: '-18%' }}
                    transition={
                      reduceMotion
                        ? { duration: 0 }
                        : { duration: 0.4, ease: [0.16, 1, 0.3, 1] }
                    }
                  >
                    <m.span
                      ref={book3dRef}
                      className="ea-book-3d"
                      style={coverStyle}
                    >
                      <span className="ea-book-back" dir="rtl">
                        <span className="ea-book-back-brand font-ea-display" dir="ltr">
                          QESHAWY
                        </span>
                        <span className="ea-book-back-text">{book.text}</span>
                        <span className="ea-book-back-meta" dir="ltr">
                          {book.topics.slice(0, 2).join(' · ')}
                        </span>
                      </span>

                      <span className="ea-book-top" />
                      <span className="ea-book-bottom" />
                      <span className="ea-book-edge" />

                      <span className="ea-book-spine">
                        <span>{book.title}</span>
                      </span>

                      <span className="ea-book-page" dir="rtl">
                        <span className="ea-book-page-text">{book.text}</span>
                        <span className="ea-book-folio" dir="ltr">
                          {`${String(safeIndex + 1).padStart(2, '0')} / ${String(books.length).padStart(2, '0')}`}
                        </span>
                      </span>

                      <m.span
                        className="ea-book-leaf"
                        style={{ rotateY: leafRotate }}
                      />

                      <span className="ea-book-hinge">
                        <m.span
                          className="ea-book-cover"
                          style={{ rotateY: coverRotate }}
                        >
                          <span className="ea-book-cover-front">
                            <CoverArt className="ea-book-art" />
                            <span className="ea-book-glare" />
                            <span
                              className={`ea-book-title font-ea-display ${
                                book.coverLines.some((l) => l.length >= 8)
                                  ? 'is-compact'
                                  : ''
                              }`}
                            >
                              {book.coverLines.map((line, idx) => (
                                <span key={`${line}-${idx}`} className="block whitespace-nowrap">
                                  {line}
                                </span>
                              ))}
                            </span>
                            <span className="ea-book-byline">
                              <span>{authorName}</span>
                            </span>
                          </span>
                          <span className="ea-book-cover-inside" dir="rtl">
                            <span className="ea-book-page-chapter">{book.chapter}</span>
                            <span className="ea-book-inside-title">{book.chapterTitle}</span>
                            <span className="ea-book-inside-rule" />
                          </span>
                        </m.span>
                      </span>
                    </m.span>
                  </m.span>
                </AnimatePresence>
              </div>
            </span>

            {/* Corner Interactive Status Hint */}
            <span className="pointer-events-none absolute bottom-3 left-4 text-[11px] font-semibold text-slate-400">
              {open
                ? 'الكتاب مفتوح · اضغط للإغلاق أو اسحب لتغيير الزاوية'
                : backFacing
                  ? 'الوجه الخلفي · اسحب للعودة للغلاف الأمامي'
                  : 'اسحب في أي اتجاه للتدوير 360° · اضغط لفتح الغلاف'}
            </span>
          </div>

          {/* Interactive Fullscreen Controls Dock */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3">
            {/* Playbook Switcher */}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                data-testid="book-fs-prev"
                aria-label="الدليل السابق"
                onClick={() => stepBook(-1)}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white hover:bg-white/15 cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <span dir="ltr" className="font-mono-num px-2 text-xs font-bold text-slate-300">
                {`${safeIndex + 1}/${books.length}`}
              </span>
              <button
                type="button"
                data-testid="book-fs-next"
                aria-label="الدليل التالي"
                onClick={() => stepBook(1)}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white hover:bg-white/15 cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                data-testid="book-fs-toggle-open"
                onClick={toggleOpen}
                className={`inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-xs font-bold transition-colors cursor-pointer ${
                  open
                    ? 'border-[#029CE2] bg-[#029CE2] text-white'
                    : 'border-white/15 bg-white/5 text-white hover:border-[#029CE2]/60 hover:bg-white/15'
                }`}
              >
                <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{open ? 'إغلاق الغلاف' : 'فتح الكتاب'}</span>
              </button>

              <button
                type="button"
                data-testid="book-fs-flip"
                onClick={handleToggleSpin}
                className={`inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-xs font-bold transition-colors cursor-pointer ${
                  backFacing
                    ? 'border-[#029CE2] bg-[#029CE2] text-white'
                    : 'border-white/15 bg-white/5 text-white hover:border-[#029CE2]/60 hover:bg-white/15'
                }`}
              >
                <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{backFacing ? 'الغلاف الأمامي' : 'الوجه الخلفي'}</span>
              </button>

              <button
                type="button"
                data-testid="book-fs-gyro"
                aria-pressed={gyroState === 'on'}
                onClick={handleToggleGyro}
                className={`inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-xs font-bold transition-colors cursor-pointer ${
                  gyroState === 'on'
                    ? 'border-[#029CE2] bg-[#029CE2] text-white'
                    : 'border-white/15 bg-white/5 text-white hover:border-[#029CE2]/60 hover:bg-white/15'
                }`}
              >
                <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{gyroState === 'on' ? 'الجيروسكوب مفعّل' : 'حساس الحركة'}</span>
              </button>

              <button
                type="button"
                data-testid="book-fs-reset"
                onClick={handleReset}
                aria-label="إعادة ضبط الزاوية والتكبير"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-slate-200 hover:bg-white/15 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            {/* Zoom Controls */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                data-testid="book-fs-zoom-out"
                aria-label="تصغير الكتاب"
                onClick={() => setZoom((z) => clampBookZoom(z - BOOK_FULLSCREEN_ZOOM.step))}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/5 text-slate-200 hover:bg-white/15 cursor-pointer"
              >
                <Minus className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <span
                dir="ltr"
                data-testid="book-fs-zoom-value"
                className="font-mono-num tabular-nums w-11 text-center text-xs font-bold text-slate-200"
              >
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                data-testid="book-fs-zoom-in"
                aria-label="تكبير الكتاب"
                onClick={() => setZoom((z) => clampBookZoom(z + BOOK_FULLSCREEN_ZOOM.step))}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/5 text-slate-200 hover:bg-white/15 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* Side Executive Playbook Notes */}
        <aside className="flex flex-col justify-between gap-5 rounded-[24px] border border-white/10 bg-[#0F172A] p-6 lg:col-span-4">
          <div>
            <p className="text-xs font-semibold text-[#029CE2]">
              {book.chapter} · دليل تطبيقي معتمد
            </p>
            <h3 className="mt-1.5 text-xl font-bold text-white">
              {book.chapterTitle}
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              {book.text}
            </p>

            <div className="mt-5 border-t border-white/10 pt-4">
              <p className="text-[11px] font-semibold text-slate-400">
                المحاور المغطاة في هذا الدليل
              </p>
              <p dir="ltr" className="mt-2 font-mono-num text-xs font-semibold text-slate-200">
                {book.topics.map((topic, idx) => (
                  <Fragment key={`${topic}-${idx}`}>
                    {idx > 0 && <span className="mx-1.5 text-[#029CE2]">/</span>}
                    {topic}
                  </Fragment>
                ))}
              </p>
            </div>

            {/* Quick Playbook Selector List */}
            <div className="mt-5 border-t border-white/10 pt-4">
              <p className="text-[11px] font-semibold text-slate-400">
                أدلة مختبر النمو ({books.length})
              </p>
              <div className="mt-2.5 space-y-1.5">
                {books.map((item, idx) => {
                  const isCurrent = idx === safeIndex;
                  return (
                    <button
                      key={`${item.title}-${idx}`}
                      type="button"
                      onClick={() => {
                        setIndex(idx);
                        onSyncIndex?.(idx);
                        setOpen(false);
                        openness.set(0);
                        setBookAngles(BOOK_3D_REST);
                      }}
                      className={`flex w-full items-center justify-between rounded-xl border px-3 py-2 text-right text-xs font-semibold transition-colors cursor-pointer ${
                        isCurrent
                          ? 'border-[#029CE2]/80 bg-[#029CE2]/15 text-[#38BDF8]'
                          : 'border-white/10 bg-white/[0.03] text-slate-300 hover:border-white/25 hover:text-white'
                      }`}
                    >
                      <span>{item.label}</span>
                      <span dir="ltr" className="font-mono-num text-[11px] opacity-75">
                        0{idx + 1}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <a
            href={curriculumHref}
            onClick={onClose}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-[#029CE2] px-5 py-3 text-xs font-bold text-white transition-colors hover:bg-[#0284C7]"
          >
            <span>استعرض المنهج الكامل للدليل</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </aside>
      </div>
    </div>
  );

  const wrappedModal = <LazyMotion features={domAnimation}>{modalContent}</LazyMotion>;
  if (typeof document === 'undefined') return wrappedModal;
  return createPortal(wrappedModal, document.body);
}
