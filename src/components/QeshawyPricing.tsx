import React, {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent as ReactMouseEvent,
} from 'react';
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'framer-motion';
import { ArrowLeft, ArrowRight, Check, Loader2, MessageCircle, Sparkles } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import {
  DEFAULT_PRICING_CONFIG,
  computeMaxSavePercent,
  computePlanSavePercent,
  formatPlanPriceDisplay,
  sanitizePricingUrl,
  type QeshawyPaymentMode,
  type QeshawyPlan,
} from '../types/pricing';

export interface QeshawyPricingProps {
  eyebrow?: string;
  title?: string;
  description?: string;
  currency?: string;
  defaultOneTime?: boolean;
  tilt?: number;
  water?: boolean;
  image?: string;
  enterpriseUrl?: string;
  plans?: QeshawyPlan[];
  onSelect?: (plan: QeshawyPlan, mode: QeshawyPaymentMode) => void;
  onPaymentModeChange?: (mode: QeshawyPaymentMode) => void;
}

const EASE_OUT: [number, number, number, number] = [0.16, 1, 0.3, 1];
const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

const SCOPED_STYLES = `
@property --qp-angle {
  syntax: "<angle>";
  initial-value: 0deg;
  inherits: false;
}

@keyframes qp-rim-spin {
  to {
    --qp-angle: 360deg;
  }
}

@keyframes qp-shimmer {
  0% {
    transform: translateX(135%);
  }
  100% {
    transform: translateX(-135%);
  }
}

@keyframes qp-sweep {
  0% {
    opacity: 0;
    transform: translate3d(130%, -18%, 0) skewX(-24deg);
  }
  30% {
    opacity: 0.9;
  }
  100% {
    opacity: 0;
    transform: translate3d(-150%, 18%, 0) skewX(-24deg);
  }
}

@keyframes qp-ripple {
  0% {
    transform: translate(-50%, -50%) scale(0);
    opacity: 0.52;
  }
  100% {
    transform: translate(-50%, -50%) scale(2.8);
    opacity: 0;
  }
}

.qp-section {
  position: relative;
  overflow-x: clip;
  background-color: #0F172A !important;
  color: #F8FAFC;
  font-family: "IBM Plex Sans Arabic", system-ui, sans-serif;
  isolation: isolate;
}

.qp-water-caustic {
  position: absolute;
  inset: -10%;
  pointer-events: none;
  z-index: 2;
  background:
    radial-gradient(ellipse 56% 32% at 24% 12%, rgba(248, 250, 252, 0.14), transparent 65%),
    radial-gradient(ellipse 46% 38% at 84% 88%, rgba(16, 185, 129, 0.14), transparent 68%),
    radial-gradient(ellipse 42% 30% at 16% 74%, rgba(14, 165, 233, 0.12), transparent 66%);
  mix-blend-mode: screen;
  opacity: 0.72;
  transition: opacity 0.35s ease, transform 0.45s cubic-bezier(0.16, 1, 0.3, 1);
}

.qp-card:hover .qp-water-caustic {
  opacity: 1;
}

.qp-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 24px;
  align-items: stretch;
}

@media (max-width: 1080px) and (min-width: 861px) {
  .qp-grid {
    gap: 18px;
  }
}

@media (max-width: 860px) {
  .qp-grid {
    display: grid;
    grid-template-columns: none;
    grid-auto-flow: column;
    grid-auto-columns: min(86vw, 352px);
    gap: 16px;
    overflow-x: auto;
    scroll-snap-type: x mandatory;
    scroll-padding-inline: 20px;
    padding: 16px 20px 24px;
    margin-inline: -16px;
    scrollbar-width: none;
    -ms-overflow-style: none;
  }
  .qp-grid::-webkit-scrollbar {
    display: none;
  }
  .qp-card-slot {
    scroll-snap-align: center;
  }
}

.qp-card {
  position: relative;
  border-radius: 26px;
  background: rgba(15, 23, 42, 0.52) !important;
  border: 1px solid rgba(248, 250, 252, 0.16) !important;
  box-shadow:
    0 24px 56px -22px rgba(2, 6, 23, 0.78),
    0 8px 20px -10px rgba(2, 6, 23, 0.55),
    inset 0 1px 0 rgba(248, 250, 252, 0.24),
    inset 0 -1px 0 rgba(16, 185, 129, 0.08) !important;
  overflow: hidden;
  transition: border-color 0.25s ease, box-shadow 0.3s ease;
}

.qp-card-popular {
  background: linear-gradient(
    165deg,
    rgba(16, 185, 129, 0.12) 0%,
    rgba(15, 23, 42, 0.58) 42%,
    rgba(14, 165, 233, 0.10) 100%
  ) !important;
  border-color: rgba(16, 185, 129, 0.36) !important;
  box-shadow:
    0 32px 72px -22px rgba(2, 6, 23, 0.88),
    0 0 0 1px rgba(16, 185, 129, 0.18),
    0 18px 44px -20px rgba(16, 185, 129, 0.32),
    inset 0 1px 0 rgba(248, 250, 252, 0.32) !important;
}

.qp-rim {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  padding: 1px;
  pointer-events: none;
  background: conic-gradient(
    from var(--qp-angle, 0deg),
    rgba(16, 185, 129, 0.08) 0deg,
    rgba(16, 185, 129, 0.85) 70deg,
    rgba(248, 250, 252, 0.92) 128deg,
    rgba(14, 165, 233, 0.85) 186deg,
    rgba(15, 23, 42, 0.04) 265deg,
    rgba(16, 185, 129, 0.08) 360deg
  );
  -webkit-mask:
    linear-gradient(#000 0 0) content-box,
    linear-gradient(#000 0 0);
  -webkit-mask-composite: xor;
  mask:
    linear-gradient(#000 0 0) content-box,
    linear-gradient(#000 0 0);
  mask-composite: exclude;
  opacity: 0.24;
  transition: opacity 0.35s ease;
  animation: qp-rim-spin 8.5s linear infinite;
}

.qp-card:hover .qp-rim,
.qp-card:focus-within .qp-rim {
  opacity: 0.78;
}

.qp-card-popular .qp-rim {
  padding: 1.5px;
  opacity: 0.92;
  animation-duration: 6.5s;
}

.qp-sweep-beam {
  position: absolute;
  inset: -15% -35%;
  pointer-events: none;
  z-index: 6;
  background: linear-gradient(
    90deg,
    transparent 0%,
    rgba(16, 185, 129, 0.22) 32%,
    rgba(248, 250, 252, 0.34) 50%,
    rgba(14, 165, 233, 0.24) 68%,
    transparent 100%
  );
  animation: qp-sweep 0.82s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}

.qp-popular-badge {
  position: absolute;
  top: 20px;
  left: 20px;
  z-index: 10;
  overflow: hidden;
  border-radius: 9999px;
  border: 1px solid rgba(16, 185, 129, 0.55);
  background: linear-gradient(135deg, rgba(16, 185, 129, 0.24), rgba(14, 165, 233, 0.16));
  color: #ECFDF5;
  padding: 5px 12px;
  font-size: 11.5px;
  font-weight: 700;
  letter-spacing: 0.01em;
  box-shadow: 0 6px 18px -6px rgba(16, 185, 129, 0.55);
}

.qp-popular-badge::after {
  content: "";
  position: absolute;
  inset: 0;
  background: linear-gradient(
    105deg,
    transparent 20%,
    rgba(248, 250, 252, 0.45) 50%,
    transparent 80%
  );
  animation: qp-shimmer 3.2s ease-in-out infinite;
}

.qp-cta-ripple {
  position: absolute;
  width: 110px;
  height: 110px;
  border-radius: 9999px;
  background: radial-gradient(circle, rgba(248, 250, 252, 0.65) 0%, transparent 70%);
  pointer-events: none;
  animation: qp-ripple 0.55s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}

.qp-enterprise-strip {
  background: rgba(15, 23, 42, 0.54) !important;
  border: 1px solid rgba(248, 250, 252, 0.14) !important;
  box-shadow:
    0 20px 44px -22px rgba(2, 6, 23, 0.72),
    inset 0 1px 0 rgba(248, 250, 252, 0.18) !important;
}

@media (prefers-reduced-motion: reduce) {
  .qp-rim,
  .qp-popular-badge::after,
  .qp-sweep-beam,
  .qp-cta-ripple {
    animation: none !important;
  }
}

@media (prefers-contrast: more), (forced-colors: active) {
  .qp-card,
  .qp-card-popular,
  .qp-enterprise-strip {
    background: #0F172A !important;
    border: 2px solid #F8FAFC !important;
    backdrop-filter: none !important;
    -webkit-backdrop-filter: none !important;
  }
  .qp-rim {
    display: none !important;
  }
}
`;

function useIsChromium(): boolean {
  return useMemo(() => {
    if (typeof navigator === 'undefined') return false;
    const ua = navigator.userAgent;
    return /Chrome|Chromium|Edg\//.test(ua) && !/Firefox|OPR/.test(ua);
  }, []);
}

function useFinePointer(): boolean {
  const [fine, setFine] = useState(false);
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(pointer: fine)');
    const update = () => setFine(mq.matches);
    update();
    mq.addEventListener?.('change', update);
    return () => mq.removeEventListener?.('change', update);
  }, []);
  return fine;
}

/* ── Price Odometer (rolling 0–9 digit columns in IBM Plex Mono) ──────────── */
function OdometerDigit({
  char,
  reducedMotion,
}: {
  char: string;
  reducedMotion: boolean;
}) {
  const isDigit = char >= '0' && char <= '9';
  if (!isDigit) {
    return (
      <span className="inline-block select-none" aria-hidden="true">
        {char}
      </span>
    );
  }
  const digitVal = Number(char);

  return (
    <span
      className="relative inline-block h-[1.12em] w-[0.64em] overflow-hidden align-top"
      aria-hidden="true"
    >
      <motion.span
        className="flex flex-col items-center leading-[1.12em]"
        initial={reducedMotion ? false : { y: '0em' }}
        animate={{ y: `${-digitVal * 1.12}em` }}
        transition={
          reducedMotion
            ? { duration: 0 }
            : { type: 'spring', stiffness: 210, damping: 24, mass: 0.7 }
        }
      >
        {DIGITS.map((d) => (
          <span key={d} className="block h-[1.12em] leading-[1.12em]">
            {d}
          </span>
        ))}
      </motion.span>
    </span>
  );
}

function PriceOdometer({
  amount,
  currency,
  reducedMotion,
  testId,
}: {
  amount: number;
  currency: string;
  reducedMotion: boolean;
  testId: string;
}) {
  const parts = useMemo(
    () => formatPlanPriceDisplay(amount, currency),
    [amount, currency]
  );

  return (
    <span
      dir="ltr"
      data-testid={testId}
      aria-label={parts.full}
      className="font-mono-num inline-flex items-baseline gap-1 font-bold tracking-tight text-[#F8FAFC] tabular-nums"
      style={{ fontFamily: "'IBM Plex Mono', monospace" }}
    >
      {parts.prefix && (
        <span
          className="text-2xl font-semibold sm:text-[28px]"
          style={{ color: '#10B981' }}
        >
          {parts.prefix}
        </span>
      )}
      <span className="inline-flex text-4xl leading-none sm:text-[46px]">
        {parts.digits.split('').map((ch, idx) => (
          <OdometerDigit
            key={`${idx}-${parts.digits.length}`}
            char={ch}
            reducedMotion={reducedMotion}
          />
        ))}
      </span>
      {parts.suffix && (
        <span className="text-base font-semibold text-[#38BDF8] sm:text-lg">
          {parts.suffix}
        </span>
      )}
    </span>
  );
}

/* ── Tactile RTL CTA Button ───────────────────────────────────────────────── */
function TactileRtlCta({
  label,
  popular,
  phase,
  reducedMotion,
  finePointer,
  testId,
  onClick,
}: {
  label: string;
  popular: boolean;
  phase: 'idle' | 'loading' | 'done';
  reducedMotion: boolean;
  finePointer: boolean;
  testId: string;
  onClick: () => void;
}) {
  const { isEn } = useLanguage();
  const DirectionalArrow = isEn ? ArrowRight : ArrowLeft;
  const btnRef = useRef<HTMLButtonElement | null>(null);
  const [hovered, setHovered] = useState(false);
  const [ripples, setRipples] = useState<Array<{ id: number; x: number; y: number }>>(
    []
  );

  const magX = useMotionValue(0);
  const magY = useMotionValue(0);
  const springX = useSpring(magX, { stiffness: 320, damping: 24 });
  const springY = useSpring(magY, { stiffness: 320, damping: 24 });

  const handleMouseMove = (e: ReactMouseEvent<HTMLButtonElement>) => {
    if (reducedMotion || !finePointer || !btnRef.current) return;
    const rect = btnRef.current.getBoundingClientRect();
    const dx = ((e.clientX - rect.left) / rect.width - 0.5) * 8;
    const dy = ((e.clientY - rect.top) / rect.height - 0.5) * 6;
    magX.set(dx);
    magY.set(dy);
  };

  const handleMouseLeave = () => {
    setHovered(false);
    magX.set(0);
    magY.set(0);
  };

  const handleClick = (e: ReactMouseEvent<HTMLButtonElement>) => {
    if (!reducedMotion && btnRef.current) {
      const rect = btnRef.current.getBoundingClientRect();
      const id = Date.now() + Math.random();
      const x = e.clientX > 0 ? e.clientX - rect.left : rect.width / 2;
      const y = e.clientY > 0 ? e.clientY - rect.top : rect.height / 2;
      setRipples((prev) => [...prev.slice(-2), { id, x, y }]);
      window.setTimeout(() => {
        setRipples((prev) => prev.filter((r) => r.id !== id));
      }, 600);
    }
    onClick();
  };

  const isActiveFill = popular || hovered || phase !== 'idle';

  return (
    <motion.button
      ref={btnRef}
      type="button"
      data-testid={testId}
      data-cta-phase={phase}
      onClick={handleClick}
      onMouseEnter={() => setHovered(true)}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={
        reducedMotion
          ? undefined
          : {
              x: springX,
              y: springY,
            }
      }
      whileTap={reducedMotion ? undefined : { scale: 0.985 }}
      className={`group relative flex h-[52px] w-full cursor-pointer items-center justify-center overflow-hidden rounded-full border pl-14 pr-6 text-sm font-bold transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#10B981] ${
        popular || phase === 'done'
          ? 'border-emerald-300/40 text-[#041310] shadow-[0_14px_34px_-12px_rgba(16,185,129,0.72)]'
          : 'border-slate-100/20 text-[#F8FAFC] hover:border-emerald-300/45 hover:text-[#041310]'
      }`}
    >
      {/* Emerald-to-sky active gradient layer */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: isActiveFill ? 1 : 0,
          background:
            phase === 'done'
              ? 'linear-gradient(90deg, #10B981 0%, #34D399 100%)'
              : 'linear-gradient(90deg, #0EA5E9 0%, #10B981 100%)',
        }}
      />
      {/* Idle subtle translucent surface for non-popular cards */}
      {!popular && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-white/[0.06] transition-opacity duration-300"
          style={{ opacity: isActiveFill ? 0 : 1 }}
        />
      )}

      {/* Click ripples */}
      {ripples.map((r) => (
        <span
          key={r.id}
          aria-hidden="true"
          className="qp-cta-ripple"
          style={{ left: r.x, top: r.y }}
        />
      ))}

      {/* Flipping label text */}
      <span className="relative z-10 inline-flex h-7 items-center overflow-hidden leading-7">
        <AnimatePresence mode="wait" initial={false}>
          {phase === 'loading' ? (
            <motion.span
              key="loading"
              initial={reducedMotion ? false : { y: 12, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={reducedMotion ? undefined : { y: -12, opacity: 0 }}
              transition={{ duration: 0.16, ease: EASE_OUT }}
              className="whitespace-nowrap"
            >
              {isEn ? 'Preparing plan…' : 'جارٍ تجهيز الباقة…'}
            </motion.span>
          ) : phase === 'done' ? (
            <motion.span
              key="done"
              initial={reducedMotion ? false : { y: 12, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={reducedMotion ? undefined : { y: -12, opacity: 0 }}
              transition={{ duration: 0.18, ease: EASE_OUT }}
              className="whitespace-nowrap"
            >
              {isEn ? 'Plan selected' : 'تم اختيار الباقة'}
            </motion.span>
          ) : (
            <motion.span
              key="idle-label"
              initial={reducedMotion ? false : { y: 8, opacity: 0.8 }}
              animate={{ y: 0, opacity: 1 }}
              exit={reducedMotion ? undefined : { y: -8, opacity: 0.8 }}
              transition={{ duration: 0.16, ease: EASE_OUT }}
              className="whitespace-nowrap"
            >
              {label}
            </motion.span>
          )}
        </AnimatePresence>
      </span>

      {/* Circular icon chip anchored on the trailing edge */}
      <span
        aria-hidden="true"
        className={`absolute end-[6px] top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full transition-colors duration-300 ${
          isActiveFill
            ? 'bg-[#0F172A]/90 text-[#F8FAFC]'
            : 'bg-white/12 text-[#F8FAFC]'
        }`}
      >
        {phase === 'loading' ? (
          <Loader2 className="h-4 w-4 animate-spin text-[#10B981]" />
        ) : phase === 'done' ? (
          <Check className="h-4 w-4 text-[#10B981]" />
        ) : (
          <motion.span
            className="inline-flex"
            animate={
              reducedMotion
                ? undefined
                : { x: hovered ? (isEn ? 3 : -3) : 0 }
            }
            transition={{ type: 'spring', stiffness: 360, damping: 22 }}
          >
            <DirectionalArrow className="h-4 w-4" />
          </motion.span>
        )}
      </span>
    </motion.button>
  );
}

/* ── Individual Water-Glass Pricing Card ──────────────────────────────────── */
function QeshawyPricingCard({
  plan,
  index,
  mode,
  currency,
  tilt,
  water,
  filterId,
  isChromium,
  finePointer,
  reducedMotion,
  sweepKey,
  cardRef,
  onSelect,
}: {
  plan: QeshawyPlan;
  index: number;
  mode: QeshawyPaymentMode;
  currency: string;
  tilt: number;
  water: boolean;
  filterId: string;
  isChromium: boolean;
  finePointer: boolean;
  reducedMotion: boolean;
  sweepKey: number;
  cardRef?: (el: HTMLDivElement | null) => void;
  onSelect: (plan: QeshawyPlan, mode: QeshawyPaymentMode) => void;
}) {
  const { isEn } = useLanguage();
  const localRef = useRef<HTMLDivElement | null>(null);
  const [ctaPhase, setCtaPhase] = useState<'idle' | 'loading' | 'done'>('idle');
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((t) => window.clearTimeout(t));
    };
  }, []);

  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const rawLiftY = useMotionValue(0);
  const rotateX = useSpring(rawRotateX, { stiffness: 190, damping: 20, mass: 0.65 });
  const rotateY = useSpring(rawRotateY, { stiffness: 190, damping: 20, mass: 0.65 });
  const liftY = useSpring(rawLiftY, { stiffness: 210, damping: 22 });

  const glareX = useMotionValue(72);
  const glareY = useMotionValue(24);
  const glareOpacity = useMotionValue(0);
  const springGlareOpacity = useSpring(glareOpacity, {
    stiffness: 190,
    damping: 24,
  });

  const glareBg = useMotionTemplate`radial-gradient(400px circle at ${glareX}% ${glareY}%, rgba(248, 250, 252, 0.16), rgba(16, 185, 129, 0.24) 26%, rgba(14, 165, 233, 0.16) 52%, transparent 76%)`;

  const clampedTilt = Math.max(0, Math.min(24, Number(tilt) || 0));

  const handleCardMove = (e: ReactMouseEvent<HTMLDivElement>) => {
    if (reducedMotion || !finePointer || !localRef.current || clampedTilt <= 0) {
      return;
    }
    const rect = localRef.current.getBoundingClientRect();
    const px = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const py = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    // RTL-natural 3D tilt: pressing leading right edge or left edge feels physically grounded
    rawRotateX.set((0.5 - py) * clampedTilt);
    rawRotateY.set((px - 0.5) * clampedTilt);
    rawLiftY.set(-6);
    glareX.set(px * 100);
    glareY.set(py * 100);
    glareOpacity.set(1);
  };

  const handleCardLeave = () => {
    rawRotateX.set(0);
    rawRotateY.set(0);
    rawLiftY.set(0);
    glareOpacity.set(0);
  };

  const handleCtaClick = () => {
    if (ctaPhase === 'loading') return;
    timersRef.current.forEach((t) => window.clearTimeout(t));
    timersRef.current = [];

    setCtaPhase('loading');
    const t1 = window.setTimeout(() => {
      setCtaPhase('done');
      onSelect(plan, mode);
    }, reducedMotion ? 40 : 320);
    const t2 = window.setTimeout(() => {
      setCtaPhase('idle');
    }, 2800);
    timersRef.current.push(t1, t2);
  };

  const activePrice =
    mode === 'onetime' ? plan.oneTimePrice : plan.installmentPrice;
  const planSavePct = computePlanSavePercent(plan);
  const fullOneTimeDisplay = formatPlanPriceDisplay(plan.oneTimePrice, currency).full;
  const fullInstallmentTotal = formatPlanPriceDisplay(
    plan.installmentPrice * plan.installmentsCount,
    currency
  ).full;

  const backdropStyle: CSSProperties =
    water && isChromium && !reducedMotion
      ? {
          backdropFilter: `url(#${filterId}) blur(14px) saturate(165%)`,
          WebkitBackdropFilter: 'blur(16px) saturate(160%)',
        }
      : {
          backdropFilter: 'blur(16px) saturate(160%)',
          WebkitBackdropFilter: 'blur(16px) saturate(160%)',
        };

  const setCombinedRef = useCallback(
    (node: HTMLDivElement | null) => {
      localRef.current = node;
      cardRef?.(node);
    },
    [cardRef]
  );

  const badgeText =
    plan.badge?.trim() || (plan.popular ? (isEn ? 'Most Popular' : 'الأكثر طلباً') : '');

  return (
    <motion.div
      ref={setCombinedRef}
      data-testid={`pricing-card-${plan.id}`}
      data-popular={plan.popular ? 'true' : 'false'}
      initial={reducedMotion ? false : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{ duration: 0.55, delay: index * 0.08, ease: EASE_OUT }}
      onMouseMove={handleCardMove}
      onMouseLeave={handleCardLeave}
      style={{
        transformPerspective: 1100,
        rotateX: reducedMotion ? 0 : rotateX,
        rotateY: reducedMotion ? 0 : rotateY,
        y: reducedMotion ? 0 : liftY,
        transformStyle: 'preserve-3d',
      }}
      className={`qp-card-slot flex flex-col ${
        plan.popular ? 'lg:-translate-y-4' : 'lg:my-2'
      }`}
    >
      <div
        style={{
          ...backdropStyle,
          transformStyle: 'preserve-3d',
        }}
        className={`qp-card flex h-full flex-col justify-between p-6 sm:p-7 ${
          plan.popular ? 'qp-card-popular lg:py-9' : ''
        }`}
      >
        {/* Iridescent conic rotating rim */}
        <span aria-hidden="true" className="qp-rim" />

        {/* Subtle liquid water-glass specular caustic reflection */}
        {water && !reducedMotion && (
          <span aria-hidden="true" className="qp-water-caustic" />
        )}

        {/* Cursor-following emerald/sky radial glare */}
        {!reducedMotion && finePointer && (
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[2]"
            style={{
              background: glareBg,
              opacity: springGlareOpacity,
            }}
          />
        )}

        {/* Payment-mode toggle diagonal light sweep */}
        {sweepKey > 0 && !reducedMotion && (
          <span
            key={sweepKey}
            aria-hidden="true"
            className="qp-sweep-beam"
            style={{ animationDelay: `${index * 90}ms` }}
          />
        )}

        {/* Popular badge anchored top-left */}
        {badgeText && (
          <div
            data-testid={`pricing-badge-${plan.id}`}
            className="qp-popular-badge inline-flex items-center gap-1.5"
          >
            <Sparkles className="h-3 w-3 text-[#34D399]" aria-hidden="true" />
            <span>{badgeText}</span>
          </div>
        )}

        <div
          className="relative z-[4]"
          style={reducedMotion ? undefined : { transform: 'translateZ(12px)' }}
        >
          {/* Subtitle & Name */}
          <div className={badgeText ? 'pt-9 pe-4' : ''}>
            <p
              dir="auto"
              className="text-xs font-semibold tracking-wide text-[#38BDF8]"
            >
              {plan.subtitle}
            </p>
            <h3 className="mt-2 text-xl font-bold leading-snug text-[#F8FAFC] sm:text-[22px]">
              {plan.name}
            </h3>
          </div>

          {/* Price Odometer + Cadence */}
          <div
            className="mt-6 flex flex-wrap items-baseline gap-x-2.5 gap-y-1"
            style={reducedMotion ? undefined : { transform: 'translateZ(18px)' }}
          >
            <PriceOdometer
              amount={activePrice}
              currency={currency}
              reducedMotion={reducedMotion}
              testId={`pricing-amount-${plan.id}`}
            />
            <span className="text-xs font-medium text-slate-300">
              {mode === 'onetime'
                ? isEn
                  ? 'One-time payment'
                  : 'دفع مرة واحدة'
                : isEn
                  ? `/ mo × ${plan.installmentsCount}`
                  : `/ شهر × ${plan.installmentsCount}`}
            </span>
          </div>

          {/* Secondary billing clarity line */}
          <p className="mt-2 text-xs text-slate-400">
            {mode === 'onetime' ? (
              planSavePct > 0 ? (
                <>
                  {isEn ? 'Save ' : 'وفر '}
                  <span
                    dir="ltr"
                    className="font-mono-num font-semibold text-[#34D399] tabular-nums"
                  >
                    {planSavePct}%
                  </span>{' '}
                  {isEn ? 'vs. installments (' : 'مقارنة بالتقسيط ('}
                  <span dir="ltr" className="font-mono-num tabular-nums">
                    {fullInstallmentTotal}
                  </span>
                  )
                </>
              ) : isEn ? (
                'Full & instant access to lessons and tools'
              ) : (
                'وصول كامل وفوري للمحتوى والأدوات'
              )
            ) : (
              <>
                {isEn ? 'Installment total ' : 'إجمالي التقسيط '}
                <span
                  dir="ltr"
                  className="font-mono-num font-semibold text-slate-200 tabular-nums"
                >
                  {fullInstallmentTotal}
                </span>{' '}
                {isEn ? '· or ' : '· أو '}
                <span
                  dir="ltr"
                  className="font-mono-num font-semibold text-[#34D399] tabular-nums"
                >
                  {fullOneTimeDisplay}
                </span>{' '}
                {isEn ? 'one-time' : 'كاش'}
              </>
            )}
          </p>

          {/* RTL Horizontal Divider Rule (draws right -> left) */}
          <motion.div
            aria-hidden="true"
            initial={reducedMotion ? false : { scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{
              duration: 0.65,
              delay: 0.14 + index * 0.08,
              ease: EASE_OUT,
            }}
            style={{ transformOrigin: '100% 50%' }}
            className="my-6 h-px w-full bg-gradient-to-l from-[#10B981]/60 via-slate-200/20 to-transparent"
          />

          {/* Features List (checkmarks pop in from the right) */}
          <ul className="space-y-3.5 text-sm leading-relaxed text-slate-100/95">
            {plan.features.map((feat, fIdx) => (
              <motion.li
                key={`${plan.id}-f-${fIdx}`}
                initial={reducedMotion ? false : { opacity: 0, x: 14 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{
                  duration: 0.38,
                  delay: 0.18 + index * 0.06 + fIdx * 0.045,
                  ease: EASE_OUT,
                }}
                className="flex items-start gap-2.5"
              >
                <span
                  aria-hidden="true"
                  className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                    plan.popular
                      ? 'border-[#10B981]/50 bg-[#10B981]/20 text-[#34D399]'
                      : 'border-emerald-400/30 bg-emerald-500/12 text-[#10B981]'
                  }`}
                >
                  <Check className="h-3 w-3" strokeWidth={2.6} />
                </span>
                <span>{feat}</span>
              </motion.li>
            ))}
          </ul>
        </div>

        {/* Tactile RTL CTA Button */}
        <div
          className="relative z-[4] mt-8 pt-2"
          style={reducedMotion ? undefined : { transform: 'translateZ(16px)' }}
        >
          <TactileRtlCta
            label={plan.ctaLabel}
            popular={Boolean(plan.popular)}
            phase={ctaPhase}
            reducedMotion={reducedMotion}
            finePointer={finePointer}
            testId={`pricing-cta-${plan.id}`}
            onClick={handleCtaClick}
          />
        </div>
      </div>
    </motion.div>
  );
}

/* ── Main QeshawyPricing Section ──────────────────────────────────────────── */
export function QeshawyPricing({
  eyebrow = DEFAULT_PRICING_CONFIG.eyebrow,
  title = DEFAULT_PRICING_CONFIG.title,
  description = DEFAULT_PRICING_CONFIG.description,
  currency = DEFAULT_PRICING_CONFIG.currency,
  defaultOneTime = DEFAULT_PRICING_CONFIG.defaultOneTime,
  tilt = DEFAULT_PRICING_CONFIG.tilt,
  water = DEFAULT_PRICING_CONFIG.water,
  image = DEFAULT_PRICING_CONFIG.backdropImage,
  enterpriseUrl = DEFAULT_PRICING_CONFIG.enterpriseUrl,
  plans = DEFAULT_PRICING_CONFIG.plans,
  onSelect,
  onPaymentModeChange,
}: QeshawyPricingProps) {
  const { dir, isEn } = useLanguage();
  const prefersReduced = Boolean(useReducedMotion());
  const isChromium = useIsChromium();
  const finePointer = useFinePointer();
  const rawUid = useId();
  const filterId = useMemo(
    () => `qp-water-filter-${rawUid.replace(/[^a-zA-Z0-9_-]/g, '')}`,
    [rawUid]
  );

  const [mode, setMode] = useState<QeshawyPaymentMode>(
    defaultOneTime ? 'onetime' : 'installment'
  );
  const [sweepKey, setSweepKey] = useState(0);
  const [imageFailed, setImageFailed] = useState(false);

  // Sync defaultOneTime when changed live from Admin Dashboard
  useEffect(() => {
    setMode(defaultOneTime ? 'onetime' : 'installment');
  }, [defaultOneTime]);

  useEffect(() => {
    setImageFailed(false);
  }, [image]);

  // Cursor-responsive ambient orb parallax
  const sectionRef = useRef<HTMLElement | null>(null);
  const orbX = useMotionValue(0);
  const orbY = useMotionValue(0);
  const springOrbX = useSpring(orbX, { stiffness: 70, damping: 24 });
  const springOrbY = useSpring(orbY, { stiffness: 70, damping: 24 });
  const orbNegX = useSpring(
    useMotionValue(0),
    { stiffness: 70, damping: 24 }
  );
  const orbNegY = useSpring(
    useMotionValue(0),
    { stiffness: 70, damping: 24 }
  );

  const handleSectionMouseMove = (e: ReactMouseEvent<HTMLElement>) => {
    if (prefersReduced || !finePointer || !sectionRef.current) return;
    const rect = sectionRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    orbX.set(nx * 34);
    orbY.set(ny * 26);
    orbNegX.set(-nx * 28);
    orbNegY.set(-ny * 22);
  };

  // Mobile swipe carousel auto-center on popular card (<= 860px)
  const carouselRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<Record<string, HTMLDivElement | null>>({});

  useEffect(() => {
    if (typeof window === 'undefined' || window.innerWidth > 860) return;
    const scroller = carouselRef.current;
    const popularPlan = plans.find((p) => p.popular) ?? plans[1] ?? plans[0];
    if (!scroller || !popularPlan) return;
    const targetCard = cardRefs.current[popularPlan.id];
    if (!targetCard) return;

    const rafId = window.requestAnimationFrame(() => {
      const targetLeft =
        targetCard.offsetLeft -
        (scroller.clientWidth - targetCard.clientWidth) / 2;
      scroller.scrollTo({
        left: targetLeft,
        behavior: 'auto',
      });
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [plans]);

  const maxSavePercent = useMemo(() => computeMaxSavePercent(plans), [plans]);
  const primaryInstallmentsCount = useMemo(
    () => plans.find((p) => p.popular)?.installmentsCount ?? plans[0]?.installmentsCount ?? 3,
    [plans]
  );

  const handleModeSwitch = (nextMode: QeshawyPaymentMode) => {
    if (nextMode === mode) return;
    setMode(nextMode);
    setSweepKey((k) => k + 1);
    onPaymentModeChange?.(nextMode);
  };

  const handlePlanSelect = useCallback(
    (plan: QeshawyPlan, activeMode: QeshawyPaymentMode) => {
      onSelect?.(plan, activeMode);
    },
    [onSelect]
  );

  const safeBackdropImage = sanitizePricingUrl(image, '');
  const safeEnterpriseUrl =
    sanitizePricingUrl(enterpriseUrl, 'https://wa.me/201060623482') ||
    'https://wa.me/201060623482';

  return (
    <section
      ref={sectionRef}
      id="pricing"
      dir={dir}
      data-testid="qeshawy-glass-pricing"
      data-water-refraction={water ? 'on' : 'off'}
      data-payment-mode={mode}
      onMouseMove={handleSectionMouseMove}
      className="qp-section scroll-mt-24 border-t border-slate-800/80 py-20 lg:py-28"
    >
      <style>{SCOPED_STYLES}</style>

      {/* Inline SVG Water-Glass Refraction Filter (Chromium backdrop-filter) */}
      <svg
        aria-hidden="true"
        width="0"
        height="0"
        className="pointer-events-none absolute h-0 w-0 overflow-hidden"
      >
        <defs>
          <filter
            id={filterId}
            x="-12%"
            y="-12%"
            width="124%"
            height="124%"
            colorInterpolationFilters="sRGB"
          >
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.011 0.016"
              numOctaves="2"
              seed="7"
              result="noise"
            />
            <feGaussianBlur in="noise" stdDeviation="1.4" result="softNoise" />
            <feDisplacementMap
              in="SourceGraphic"
              in2="softNoise"
              scale="18"
              xChannelSelector="R"
              yChannelSelector="G"
              result="refracted"
            />
            <feColorMatrix
              in="refracted"
              type="saturate"
              values="1.25"
            />
          </filter>
        </defs>
      </svg>

      {/* Modern Growth Lab Architectural Backdrop (pure CSS, zero stock photo URLs) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      >
        {safeBackdropImage && !imageFailed && (
          <>
            <img
              src={safeBackdropImage}
              alt=""
              referrerPolicy="no-referrer"
              onError={() => setImageFailed(true)}
              className="h-full w-full object-cover opacity-30"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#0F172A]/85 via-[#0F172A]/72 to-[#0F172A]/92" />
          </>
        )}

        {/* Smooth atmospheric water-glass ambient orbs (zero grid lines) */}
        <motion.div
          style={prefersReduced ? undefined : { x: springOrbX, y: springOrbY }}
          className="absolute -right-24 -top-24 h-[460px] w-[460px] rounded-full bg-[#10B981]/24 blur-[124px]"
        />

        {/* Sky blue ambient orb (bottom-left) with opposite parallax drift */}
        <motion.div
          style={prefersReduced ? undefined : { x: orbNegX, y: orbNegY }}
          className="absolute -bottom-28 -left-24 h-[460px] w-[460px] rounded-full bg-[#0EA5E9]/22 blur-[128px]"
        />

        {/* Subtle center emerald-sky refraction horizon */}
        <div
          className="absolute left-1/2 top-1/2 h-[300px] w-[760px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-20 blur-[130px]"
          style={{
            background:
              'linear-gradient(90deg, rgba(14,165,233,0.45) 0%, rgba(16,185,129,0.5) 100%)',
          }}
        />
      </div>

      {/* Foreground Content Container */}
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="mx-auto max-w-3xl text-center">
          <div className="inline-flex items-center justify-center">
            <span
              dir="auto"
              className="font-mono-num inline-flex items-center rounded-full px-4 py-1.5 text-xs font-semibold"
              style={{
                fontFamily: "'IBM Plex Mono', 'IBM Plex Sans Arabic', monospace",
                border: '1px solid rgba(16, 185, 129, 0.42)',
                backgroundColor: 'rgba(16, 185, 129, 0.14)',
                color: '#34D399',
              }}
            >
              {eyebrow}
            </span>
          </div>

          <h2 className="mt-5 text-balance text-3xl font-bold tracking-tight text-[#F8FAFC] sm:text-4xl lg:text-[44px] lg:leading-[1.15]">
            {title}
          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
            {description}
          </p>

          {/* Course Payment Mode Switch (دفع مرة واحدة vs تقسيط 3 دفعات) */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <div
              role="group"
              aria-label={isEn ? 'Select payment mode' : 'اختيار نظام الدفع'}
              className="inline-flex items-center gap-1 rounded-full border border-slate-100/15 bg-slate-900/75 p-1.5 backdrop-blur-md"
            >
              <button
                type="button"
                data-testid="pricing-mode-onetime"
                aria-pressed={mode === 'onetime'}
                onClick={() => handleModeSwitch('onetime')}
                style={
                  mode === 'onetime'
                    ? {
                        backgroundColor: '#10B981',
                        color: '#041310',
                        boxShadow: '0 8px 22px -6px rgba(16, 185, 129, 0.75)',
                      }
                    : undefined
                }
                className={`relative rounded-full px-5 py-2 text-xs font-bold transition-colors sm:text-sm cursor-pointer whitespace-nowrap ${
                  mode === 'onetime'
                    ? ''
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {isEn ? 'One-Time Payment' : 'دفع مرة واحدة'}
              </button>
              <button
                type="button"
                data-testid="pricing-mode-installment"
                aria-pressed={mode === 'installment'}
                onClick={() => handleModeSwitch('installment')}
                style={
                  mode === 'installment'
                    ? {
                        backgroundColor: '#0EA5E9',
                        color: '#041310',
                        boxShadow: '0 8px 22px -6px rgba(14, 165, 233, 0.75)',
                      }
                    : undefined
                }
                className={`relative rounded-full px-5 py-2 text-xs font-bold transition-colors sm:text-sm cursor-pointer whitespace-nowrap ${
                  mode === 'installment'
                    ? ''
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {isEn
                  ? `${primaryInstallmentsCount} Installments`
                  : `تقسيط ${primaryInstallmentsCount} دفعات`}
              </button>
            </div>

            {maxSavePercent > 0 && (
              <span
                data-testid="pricing-save-pill"
                style={{
                  border: '1px solid rgba(16, 185, 129, 0.45)',
                  backgroundColor: 'rgba(16, 185, 129, 0.16)',
                  color: '#34D399',
                }}
                className="inline-flex items-center rounded-full px-3.5 py-1.5 text-xs font-bold whitespace-nowrap"
              >
                {isEn ? 'Save up to' : 'وفر حتى'}{' '}
                <span
                  dir="ltr"
                  className="font-mono-num mx-1 tabular-nums"
                  style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                >
                  {maxSavePercent}%
                </span>
              </span>
            )}
          </div>
        </div>

        {/* 3-Card Glass Grid (Mobile <=860px becomes horizontal snap carousel centered on popular) */}
        <div
          ref={carouselRef}
          data-testid="pricing-cards-grid"
          className="qp-grid mt-12 lg:mt-16"
        >
          {plans.map((plan, idx) => (
            <QeshawyPricingCard
              key={plan.id}
              plan={plan}
              index={idx}
              mode={mode}
              currency={currency}
              tilt={tilt}
              water={water}
              filterId={filterId}
              isChromium={isChromium}
              finePointer={finePointer}
              reducedMotion={prefersReduced}
              sweepKey={sweepKey}
              cardRef={(el) => {
                cardRefs.current[plan.id] = el;
              }}
              onSelect={handlePlanSelect}
            />
          ))}
        </div>

        {/* Corporate / 1:1 Inquiry Strip Below Cards */}
        <motion.div
          data-testid="pricing-enterprise-strip"
          initial={prefersReduced ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.5, delay: 0.15, ease: EASE_OUT }}
          className="qp-enterprise-strip mt-10 flex flex-col items-start justify-between gap-5 rounded-[22px] p-6 backdrop-blur-xl sm:flex-row sm:items-center sm:px-8 sm:py-6"
        >
          <div className="max-w-2xl">
            <h3 className="text-base font-bold text-[#F8FAFC] sm:text-lg">
              {isEn
                ? 'Need marketing team training, PMO governance, or 1:1 mentorship?'
                : 'هل تحتاج تدريب فريق تسويق، بناء PMO، أو استشارة 1:1؟'}
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-300 sm:text-sm">
              {isEn
                ? 'Custom corporate and executive programs across Cairo, Riyadh & Dubai.'
                : 'برامج مخصصة للشركات ورواد الأعمال في القاهرة، الرياض، ودبي.'}
            </p>
          </div>

          <a
            href={safeEnterpriseUrl}
            target="_blank"
            rel="noopener noreferrer"
            data-testid="pricing-enterprise-whatsapp"
            className="inline-flex h-12 shrink-0 items-center justify-center gap-2.5 rounded-full border border-[#10B981]/45 bg-[#10B981]/18 px-6 text-sm font-bold text-[#ECFDF5] transition-all duration-200 hover:border-[#10B981] hover:bg-[#10B981] hover:text-[#041310] whitespace-nowrap"
          >
            <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{isEn ? 'Contact via WhatsApp' : 'تواصل عبر واتساب'}</span>
          </a>
        </motion.div>
      </div>
    </section>
  );
}

export default QeshawyPricing;
