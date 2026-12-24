import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ImageOff } from 'lucide-react';
import {
  computeScrollCountUpFrame,
  formatKpiFullText,
} from '../lib/kpiCountUp';

interface BlurFadeInProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  yOffset?: number;
}

export function BlurFadeIn({
  children,
  className = '',
  delay = 0,
  yOffset = 20,
}: BlurFadeInProps) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: yOffset, filter: 'blur(6px)' }}
      whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      viewport={{ once: true, amount: 'some' }}
      transition={{
        duration: 0.55,
        delay,
        ease: [0.16, 1, 0.3, 1],
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface CountUpKPIProps {
  target: number;
  suffix?: string;
  prefix?: string;
  decimals?: number;
  durationMs?: number;
  delayMs?: number;
  startOnMount?: boolean;
  showProgressBar?: boolean;
  accentAffix?: boolean;
  className?: string;
}

export function CountUpKPI({
  target,
  suffix = '',
  prefix = '',
  decimals = 0,
  durationMs = 1550,
  delayMs = 0,
  startOnMount = false,
  showProgressBar = false,
  accentAffix = false,
  className = '',
}: CountUpKPIProps) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const prefersReduced = useReducedMotion();
  const [hasEnteredView, setHasEnteredView] = useState<boolean>(
    Boolean(startOnMount || prefersReduced)
  );

  useEffect(() => {
    if (startOnMount || prefersReduced) {
      setHasEnteredView(true);
      return;
    }
    const el = ref.current;
    if (!el) return;

    if (typeof IntersectionObserver === 'undefined') {
      setHasEnteredView(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setHasEnteredView(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.2, rootMargin: '0px 0px -10px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [startOnMount, prefersReduced]);

  const initialFrame = computeScrollCountUpFrame({
    elapsedMs: prefersReduced ? durationMs + delayMs : 0,
    delayMs,
    durationMs,
    target,
    decimals,
    reducedMotion: Boolean(prefersReduced),
  });

  const [frame, setFrame] = useState(initialFrame);
  const shouldRun = startOnMount || hasEnteredView;

  useEffect(() => {
    if (prefersReduced) {
      setFrame(
        computeScrollCountUpFrame({
          elapsedMs: durationMs + delayMs,
          delayMs,
          durationMs,
          target,
          decimals,
          reducedMotion: true,
        })
      );
      return;
    }
    if (!shouldRun) return;

    let rafId = 0;
    const startedAt = performance.now();

    const tick = (now: number) => {
      const elapsedMs = now - startedAt;
      const next = computeScrollCountUpFrame({
        elapsedMs,
        delayMs,
        durationMs,
        target,
        decimals,
        reducedMotion: false,
      });
      setFrame(next);
      if (!next.settled) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [shouldRun, target, decimals, durationMs, delayMs, prefersReduced]);

  const accessibleText = formatKpiFullText({ target, prefix, suffix, decimals });

  return (
    <span
      ref={ref}
      aria-label={accessibleText}
      data-kpi-settled={frame.settled ? 'true' : 'false'}
      data-kpi-progress={Math.round(frame.rawProgress * 100)}
      className={`inline-flex flex-col ${showProgressBar ? 'w-full' : ''}`}
    >
      <motion.span
        dir="ltr"
        aria-hidden="true"
        initial={false}
        animate={
          prefersReduced
            ? undefined
            : {
                scale: frame.settled ? 1 : 0.985,
                y: frame.settled ? 0 : 1,
              }
        }
        transition={{ type: 'spring', stiffness: 260, damping: 24 }}
        className={`font-mono-num tabular-nums inline-flex items-baseline gap-0.5 ${className}`}
      >
        {prefix && (
          <span
            className={
              accentAffix
                ? 'text-[#029CE2] dark:text-[#38BDF8] transition-opacity duration-300'
                : ''
            }
          >
            {prefix}
          </span>
        )}
        <span>{frame.formatted}</span>
        {suffix && (
          <span
            className={
              accentAffix
                ? 'text-[#029CE2] dark:text-[#38BDF8] transition-transform duration-300'
                : ''
            }
            style={
              accentAffix && frame.settleGlow > 0
                ? { transform: `scale(${1 + frame.settleGlow * 0.08})` }
                : undefined
            }
          >
            {suffix}
          </span>
        )}
      </motion.span>
      {showProgressBar && (
        <span
          aria-hidden="true"
          className="mt-3 block h-[3px] w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-slate-800/90"
        >
          <span
            className="block h-full w-full origin-right rounded-full"
            style={{
              transform: `scaleX(${frame.barScaleX})`,
              background: 'linear-gradient(90deg, #029CE2 0%, #10B981 100%)',
            }}
          />
        </span>
      )}
    </span>
  );
}

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  style?: React.CSSProperties;
}

export function SafeImage({
  src,
  alt,
  className = '',
  fallbackTitle,
  style,
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-slate-100 via-slate-50 to-slate-200 text-slate-500 p-6 text-center ${className}`}
      >
        <ImageOff className="w-7 h-7 mb-2 text-slate-400" aria-hidden="true" />
        <span className="text-xs font-medium text-slate-600">{fallbackTitle || alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      style={style}
      className={className}
    />
  );
}
