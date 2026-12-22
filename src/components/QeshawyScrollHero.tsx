import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from 'framer-motion';
import {
  ArrowDownLeft,
  ArrowLeft,
  Award,
  CheckCircle2,
  Cpu,
  Layers,
  Target,
  TrendingUp,
  Wrench,
} from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';
import { computeDiplomaStats } from '../data/smartMarketerDiploma';
import { isSafeUrl } from '../lib/siteContent';

export interface QeshawyScrollHeroProps {
  videoUrl?: string;
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function easeOutCubic(t: number): number {
  const c = clamp01(t);
  return 1 - (1 - c) ** 3;
}

function easeInOutQuad(t: number): number {
  const c = clamp01(t);
  return c < 0.5 ? 2 * c * c : 1 - (-2 * c + 2) ** 2 / 2;
}

function rangeProgress(p: number, start: number, end: number): number {
  if (end <= start) return p >= end ? 1 : 0;
  return clamp01((p - start) / (end - start));
}

function createFilmGrainTile(): string {
  if (typeof document === 'undefined') return '';
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';
  const img = ctx.createImageData(size, size);
  const data = img.data;
  for (let i = 0; i < data.length; i += 4) {
    const shade = (Math.random() * 255) | 0;
    data[i] = shade;
    data[i + 1] = shade;
    data[i + 2] = shade;
    data[i + 3] = 28;
  }
  ctx.putImageData(img, 0, 0);
  return canvas.toDataURL('image/png');
}

function drawGrowthLabCanvas(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  p: number
) {
  ctx.clearRect(0, 0, w, h);

  // Base slate-navy depth gradient
  const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
  bgGrad.addColorStop(0, '#091020');
  bgGrad.addColorStop(0.55, '#0F172A');
  bgGrad.addColorStop(1, '#0F172A');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, w, h);

  // Soft scrubbed emerald & sky-blue light blooms
  const bloom1X = w * (0.22 + 0.52 * Math.sin(p * Math.PI * 1.15));
  const bloom1Y = h * (0.34 + 0.22 * Math.cos(p * Math.PI * 1.4));
  const emeraldBloom = ctx.createRadialGradient(
    bloom1X,
    bloom1Y,
    0,
    bloom1X,
    bloom1Y,
    Math.max(w, h) * 0.52
  );
  emeraldBloom.addColorStop(0, `rgba(16, 185, 129, ${0.19 + 0.08 * Math.sin(p * Math.PI)})`);
  emeraldBloom.addColorStop(0.5, 'rgba(16, 185, 129, 0.05)');
  emeraldBloom.addColorStop(1, 'rgba(15, 23, 42, 0)');
  ctx.fillStyle = emeraldBloom;
  ctx.fillRect(0, 0, w, h);

  const bloom2X = w * (0.78 - 0.44 * p);
  const bloom2Y = h * (0.62 - 0.26 * Math.sin(p * Math.PI));
  const skyBloom = ctx.createRadialGradient(
    bloom2X,
    bloom2Y,
    0,
    bloom2X,
    bloom2Y,
    Math.max(w, h) * 0.48
  );
  skyBloom.addColorStop(0, `rgba(14, 165, 233, ${0.16 + 0.09 * p})`);
  skyBloom.addColorStop(0.55, 'rgba(14, 165, 233, 0.04)');
  skyBloom.addColorStop(1, 'rgba(15, 23, 42, 0)');
  ctx.fillStyle = skyBloom;
  ctx.fillRect(0, 0, w, h);

  // Clean dark canvas without decorative grid lines

  // Rising ROAS / CAC telemetry curves scrubbed 0 -> 1
  const padX = w * 0.08;
  const spanW = w - padX * 2;
  const pointsCount = 42;
  const drawRatio = 0.18 + 0.82 * easeInOutQuad(p);
  const activePts = Math.max(2, Math.floor(pointsCount * drawRatio));

  // Primary Emerald ROAS curve
  ctx.save();
  ctx.beginPath();
  for (let i = 0; i <= activePts; i++) {
    const t = i / pointsCount;
    const x = padX + t * spanW;
    const wave =
      Math.sin(t * 7.5 + p * 4.2) * h * 0.025 +
      Math.cos(t * 3.2 - p * 2.1) * h * 0.018;
    const climb = Math.pow(t, 1.35) * h * (0.28 + p * 0.12);
    const y = h * 0.78 - climb + wave;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.strokeStyle = 'rgba(16, 185, 129, 0.52)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Secondary Sky Blue CAC / Efficiency curve
  ctx.beginPath();
  for (let i = 0; i <= activePts; i++) {
    const t = i / pointsCount;
    const x = padX + t * spanW;
    const wave = Math.sin(t * 6.0 - p * 3.5) * h * 0.02;
    const y = h * 0.66 - Math.pow(t, 0.95) * h * 0.15 + wave;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.strokeStyle = 'rgba(14, 165, 233, 0.36)';
  ctx.lineWidth = 1.5;
  ctx.setLineDash([5, 6]);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // Campaign node constellation (Meta / TikTok / Google / Snapchat / CAPI / AI)
  const nodes = [
    { x: 0.18, y: 0.32, color: '#10B981' },
    { x: 0.34, y: 0.44, color: '#0EA5E9' },
    { x: 0.52, y: 0.28, color: '#10B981' },
    { x: 0.68, y: 0.42, color: '#0EA5E9' },
    { x: 0.82, y: 0.30, color: '#10B981' },
    { x: 0.44, y: 0.62, color: '#0EA5E9' },
    { x: 0.64, y: 0.64, color: '#10B981' },
  ].map((n, idx) => ({
    cx: w * (n.x + Math.sin(p * Math.PI * 2 + idx) * 0.018),
    cy: h * (n.y + Math.cos(p * Math.PI * 1.6 + idx * 0.9) * 0.022),
    color: n.color,
  }));

  ctx.save();
  ctx.lineWidth = 1;
  for (let i = 0; i < nodes.length - 1; i++) {
    const a = nodes[i];
    const b = nodes[i + 1];
    ctx.strokeStyle = `rgba(148, 163, 184, ${0.09 + p * 0.09})`;
    ctx.beginPath();
    ctx.moveTo(a.cx, a.cy);
    ctx.lineTo(b.cx, b.cy);
    ctx.stroke();
  }

  for (let i = 0; i < nodes.length; i++) {
    const n = nodes[i];
    const pulse = 3 + Math.sin(p * 10 + i) * 1.4;
    ctx.fillStyle = n.color;
    ctx.globalAlpha = 0.25;
    ctx.beginPath();
    ctx.arc(n.cx, n.cy, pulse * 3.1, 0, Math.PI * 2);
    ctx.fill();

    ctx.globalAlpha = 0.85;
    ctx.beginPath();
    ctx.arc(n.cx, n.cy, pulse, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Bottom vignette blending smoothly into #0F172A below
  const bottomFade = ctx.createLinearGradient(0, h * 0.72, 0, h);
  bottomFade.addColorStop(0, 'rgba(15, 23, 42, 0)');
  bottomFade.addColorStop(1, 'rgba(15, 23, 42, 0.98)');
  ctx.fillStyle = bottomFade;
  ctx.fillRect(0, h * 0.72, w, h * 0.28);
}

interface StageMockupProps {
  index: number;
  graduationWeights: Array<{ labelAr: string; weightPercent: number }>;
}

function StageVisualCard({ index, graduationWeights }: StageMockupProps) {
  if (index === 0) {
    // Stage 01: Business diagnosis scorecard + Pixel & CAPI checklist + Media Plan preview
    return (
      <div
        dir="rtl"
        className="flex h-full w-full flex-col justify-between bg-[#0F172A] p-5 text-[#F8FAFC] sm:p-7"
      >
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div>
            <p className="font-mono-num text-[11px] uppercase tracking-[0.2em]" dir="ltr" style={{ color: '#0EA5E9' }}>
              STAGE 01 · DIAGNOSIS & TRACKING LAB
            </p>
            <p className="mt-1 text-base font-bold text-[#F8FAFC]">
              بطاقة تشخيص البيزنس &amp; Pixel / CAPI
            </p>
          </div>
          <span
            className="font-mono-num text-xs font-semibold"
            dir="ltr"
            style={{ color: '#10B981' }}
          >
            MODULES 01–03
          </span>
        </div>

        <div className="my-4 grid grid-cols-3 gap-2.5">
          {[
            { label: 'نقطة التعادل ROAS', val: '2.4x', accent: '#10B981' },
            { label: 'أقصى CPA مربح', val: '185 EGP', accent: '#0EA5E9' },
            { label: 'جودة المطابقة EMQ', val: '8.9 / 10', accent: '#10B981' },
          ].map((m) => (
            <div
              key={m.label}
              className="rounded-xl border border-slate-800 bg-[#1E293B]/75 p-3"
            >
              <p className="text-[11px] text-slate-400">{m.label}</p>
              <p
                className="font-mono-num mt-1.5 text-sm font-bold sm:text-base"
                dir="ltr"
                style={{ color: m.accent }}
              >
                {m.val}
              </p>
            </div>
          ))}
        </div>

        <div className="space-y-2 rounded-xl border border-slate-800 bg-[#131F35] p-3.5">
          <div className="flex items-center justify-between text-xs text-slate-300">
            <span className="font-semibold">قائمة فحص التتبع والخطة الإعلامية</span>
            <span className="font-mono-num text-[11px]" dir="ltr" style={{ color: '#10B981' }}>
              4 / 4 VERIFIED
            </span>
          </div>
          {[
            'Business Unit Economics & Margin Audit',
            'Meta Pixel + Conversions API Deduplication',
            'UTM Naming Convention & GA4 Events',
            'Media Plan Budget Allocation Sheet',
          ].map((item) => (
            <div
              key={item}
              className="flex items-center justify-between border-t border-slate-800/80 pt-2 text-xs text-slate-300"
            >
              <span className="font-mono-num text-[11px] text-slate-200" dir="ltr">
                {item}
              </span>
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" style={{ color: '#10B981' }} />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (index === 1) {
    // Stage 02: 2x2 mini campaign telemetry grid for Meta / TikTok / Google / Snapchat
    const platforms = [
      {
        name: 'META ADS',
        hours: '4.0h · 28 Lessons',
        metric: 'ROAS 4.2x',
        color: '#10B981',
        bars: [38, 52, 48, 66, 78, 92],
      },
      {
        name: 'TIKTOK ADS',
        hours: '2.0h · 14 Lessons',
        metric: 'Hook 36%',
        color: '#0EA5E9',
        bars: [42, 49, 64, 71, 69, 86],
      },
      {
        name: 'GOOGLE ADS',
        hours: '2.25h · 16 Lessons',
        metric: 'Conv 6.4%',
        color: '#10B981',
        bars: [46, 54, 60, 68, 79, 88],
      },
      {
        name: 'SNAPCHAT ADS',
        hours: '1.25h · 9 Lessons',
        metric: 'GCC CPA -28%',
        color: '#0EA5E9',
        bars: [34, 48, 56, 62, 74, 83],
      },
    ];
    return (
      <div
        dir="rtl"
        className="flex h-full w-full flex-col justify-between bg-[#0F172A] p-5 text-[#F8FAFC] sm:p-7"
      >
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div>
            <p className="font-mono-num text-[11px] uppercase tracking-[0.2em]" dir="ltr" style={{ color: '#0EA5E9' }}>
              STAGE 02 · 4-PLATFORM EXECUTION MATRIX
            </p>
            <p className="mt-1 text-base font-bold text-[#F8FAFC]">
              غرفة تطبيق المنصات الأربع (9.5 ساعة عملية)
            </p>
          </div>
          <span className="font-mono-num text-xs font-semibold" dir="ltr" style={{ color: '#10B981' }}>
            MODULES 04–07
          </span>
        </div>

        <div className="my-4 grid grid-cols-2 gap-3">
          {platforms.map((pl) => (
            <div
              key={pl.name}
              className="rounded-xl border border-slate-800 bg-[#1E293B]/75 p-3.5"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono-num text-[11px] font-bold text-[#F8FAFC]" dir="ltr">
                  {pl.name}
                </span>
                <span
                  className="font-mono-num text-[11px] font-semibold"
                  dir="ltr"
                  style={{ color: pl.color }}
                >
                  {pl.metric}
                </span>
              </div>
              <p className="font-mono-num mt-1 text-[10px] text-slate-400" dir="ltr">
                {pl.hours}
              </p>
              <div className="mt-3 flex h-10 items-end gap-1.5" dir="ltr">
                {pl.bars.map((val, bIdx) => (
                  <div
                    key={bIdx}
                    className="flex-1 rounded-t-sm"
                    style={{
                      height: `${val}%`,
                      backgroundColor: pl.color,
                      opacity: 0.35 + (bIdx / pl.bars.length) * 0.65,
                    }}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-[#131F35] px-4 py-2.5 text-xs text-slate-300">
          <span>3 حالات بيزنس: براند ملابس · أكاديمية تعليمية · شركة أبواب سعودية</span>
          <TrendingUp className="h-4 w-4 shrink-0" style={{ color: '#10B981' }} />
        </div>
      </div>
    );
  }

  if (index === 2) {
    // Stage 03: ROAS / Break-even / CPA decision rules dashboard + reusable AI prompt card
    return (
      <div
        dir="rtl"
        className="flex h-full w-full flex-col justify-between bg-[#0F172A] p-5 text-[#F8FAFC] sm:p-7"
      >
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div>
            <p className="font-mono-num text-[11px] uppercase tracking-[0.2em]" dir="ltr" style={{ color: '#0EA5E9' }}>
              STAGE 03 · OPS ROOM &amp; AI ASSISTANT
            </p>
            <p className="mt-1 text-base font-bold text-[#F8FAFC]">
              قواعد اتخاذ القرار + مساعد الـ AI للميديا باير
            </p>
          </div>
          <span className="font-mono-num text-xs font-semibold" dir="ltr" style={{ color: '#10B981' }}>
            MODULES 08–09
          </span>
        </div>

        <div className="my-3.5 space-y-2.5">
          {[
            {
              rule: 'IF ROAS >= 3.2x & CPA <= Break-even',
              action: 'SCALE +20% / 48h',
              color: '#10B981',
            },
            {
              rule: 'IF Hook Rate < 22% & CTR < 0.9%',
              action: 'ROTATE CREATIVE HOOK',
              color: '#0EA5E9',
            },
            {
              rule: 'IF ATC High & Checkout Drop > 65%',
              action: 'AUDIT LANDING & OFFER',
              color: '#F59E0B',
            },
          ].map((r) => (
            <div
              key={r.rule}
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-[#1E293B]/75 px-3.5 py-2.5"
            >
              <span className="font-mono-num text-[11px] text-slate-200" dir="ltr">
                {r.rule}
              </span>
              <span
                className="font-mono-num text-[11px] font-bold"
                dir="ltr"
                style={{ color: r.color }}
              >
                {r.action}
              </span>
            </div>
          ))}
        </div>

        <div className="rounded-xl border border-slate-700/80 bg-[#131F35] p-3.5">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-xs font-semibold text-[#F8FAFC]">
              <Cpu className="h-3.5 w-3.5" style={{ color: '#0EA5E9' }} />
              AI Media Buyer Diagnostic Prompt
            </span>
            <span className="font-mono-num text-[10px]" dir="ltr" style={{ color: '#10B981' }}>
              REUSABLE WORKFLOW
            </span>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-slate-300">
            «حلّل بيانات آخر 7 أيام لبراند الملابس (ROAS، تكلفة السلة، معدل التكرار) واقترح 3 قرارات إيقاف وتوسّع مع زوايا إعلانية بديلة.»
          </p>
        </div>
      </div>
    );
  }

  // Stage 04: Graded Capstone Evaluation rubric + verified certificate preview
  const rubric =
    graduationWeights.length >= 4
      ? graduationWeights
      : [
          { labelAr: 'فهم البيزنس والاستراتيجية', weightPercent: 25 },
          { labelAr: 'خطة التنفيذ والتتبع وإدارة الميزانية', weightPercent: 30 },
          { labelAr: 'تحليل الأداء وتبرير القرارات', weightPercent: 30 },
          { labelAr: 'وضوح التقرير والعرض المهني', weightPercent: 15 },
        ];

  return (
    <div
      dir="rtl"
      className="flex h-full w-full flex-col justify-between bg-[#0F172A] p-5 text-[#F8FAFC] sm:p-7"
    >
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div>
          <p className="font-mono-num text-[11px] uppercase tracking-[0.2em]" dir="ltr" style={{ color: '#0EA5E9' }}>
            STAGE 04 · CAPSTONE RUBRIC &amp; CERTIFICATE
          </p>
          <p className="mt-1 text-base font-bold text-[#F8FAFC]">
            تقييم مشروع التخرج والشهادة الموثّقة
          </p>
        </div>
        <span className="font-mono-num text-xs font-semibold" dir="ltr" style={{ color: '#10B981' }}>
          MODULE 10
        </span>
      </div>

      <div className="my-3.5 space-y-2.5">
        {rubric.map((c, idx) => (
          <div key={c.labelAr} className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-200">{c.labelAr}</span>
              <span
                className="font-mono-num font-bold"
                dir="ltr"
                style={{ color: idx % 2 === 0 ? '#10B981' : '#0EA5E9' }}
              >
                {c.weightPercent}%
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full rounded-full"
                style={{
                  width: `${Math.min(100, c.weightPercent * 2.6)}%`,
                  backgroundColor: idx % 2 === 0 ? '#10B981' : '#0EA5E9',
                }}
              />
            </div>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between rounded-xl border border-slate-700/80 bg-[#131F35] p-3.5">
        <div>
          <p className="font-mono-num text-[10px] uppercase tracking-[0.18em]" dir="ltr" style={{ color: '#10B981' }}>
            VERIFIED DIPLOMA CREDENTIAL
          </p>
          <p className="mt-0.5 text-sm font-bold text-[#F8FAFC]">
            شهادة إتمام دبلومة المسوق الذكي — بورتفوليو عملي معتمد
          </p>
        </div>
        <Award className="h-7 w-7 shrink-0" style={{ color: '#10B981' }} />
      </div>
    </div>
  );
}

interface StackedSheetCardProps {
  index: number;
  total: number;
  smoothProgress: MotionValue<number>;
  graduationWeights: Array<{ labelAr: string; weightPercent: number }>;
}

function StackedSheetCard({
  index,
  total,
  smoothProgress,
  graduationWeights,
}: StackedSheetCardProps) {
  const seg = 1 / Math.max(1, total - 1);
  const enterStart = (index - 1) * seg;
  const enterEnd = index * seg;
  const exitStart = index * seg;
  const exitEnd = (index + 1) * seg;

  const yPercent = useTransform(smoothProgress, (val) => {
    if (index === 0) {
      if (val <= exitStart) return '0%';
      const t = rangeProgress(val, exitStart, exitEnd);
      return `${(-14 * t).toFixed(2)}%`;
    }
    if (val < enterStart) return '100%';
    if (val <= enterEnd) {
      const t = easeOutCubic(rangeProgress(val, enterStart, enterEnd));
      return `${(100 * (1 - t)).toFixed(2)}%`;
    }
    if (index < total - 1 && val > exitStart) {
      const t = rangeProgress(val, exitStart, exitEnd);
      return `${(-14 * t).toFixed(2)}%`;
    }
    return '0%';
  });

  const dimOpacity = useTransform(smoothProgress, (val) => {
    if (index >= total - 1 || val <= exitStart) return 1;
    const t = rangeProgress(val, exitStart, exitEnd);
    return Number((1 - t * 0.42).toFixed(3));
  });

  return (
    <motion.div
      style={{
        y: yPercent,
        opacity: dimOpacity,
        zIndex: index + 1,
      }}
      className="absolute inset-0 overflow-hidden rounded-2xl border border-slate-700/80 shadow-2xl"
    >
      <StageVisualCard index={index} graduationWeights={graduationWeights} />
    </motion.div>
  );
}

export const QeshawyScrollHero: React.FC<QeshawyScrollHeroProps> = ({
  videoUrl,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const { content } = useSiteContent();
  const diploma = content.diploma;
  const stats = useMemo(() => computeDiplomaStats(diploma), [diploma]);

  const scrollTrackRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const progressReadoutRef = useRef<HTMLSpanElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);

  // Beat DOM refs for zero-re-render 60fps style-write cached scrubbing
  const beat0Ref = useRef<HTMLDivElement>(null);
  const beat0LinesRef = useRef<Array<HTMLSpanElement | null>>([]);
  const beat1Ref = useRef<HTMLDivElement>(null);
  const beat1LinesRef = useRef<Array<HTMLSpanElement | null>>([]);
  const beat2Ref = useRef<HTMLDivElement>(null);
  const beat3Ref = useRef<HTMLDivElement>(null);
  const beat3WordsRef = useRef<Array<HTMLDivElement | null>>([]);
  const beat4Ref = useRef<HTMLDivElement>(null);
  const beat4LinesRef = useRef<Array<HTMLSpanElement | null>>([]);
  const beat5Ref = useRef<HTMLDivElement>(null);
  const beat5MaskRef = useRef<HTMLDivElement>(null);

  const [grainTile, setGrainTile] = useState('');
  const [activeStageIdx, setActiveStageIdx] = useState(0);

  const pillarsRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: pillarsProgress } = useScroll({
    target: pillarsRef,
    offset: ['start start', 'end end'],
  });
  const smoothPillars = useSpring(pillarsProgress, {
    stiffness: 170,
    damping: 32,
    mass: 0.4,
  });

  useEffect(() => {
    setGrainTile(createFilmGrainTile());
  }, []);

  useEffect(() => {
    const unsub = smoothPillars.on('change', (v) => {
      const idx = Math.min(3, Math.max(0, Math.round(v * 3)));
      setActiveStageIdx((prev) => (prev === idx ? prev : idx));
    });
    return unsub;
  }, [smoothPillars]);

  const validVideoUrl = useMemo(() => {
    if (!videoUrl || !isSafeUrl(videoUrl)) return '';
    return videoUrl.trim();
  }, [videoUrl]);

  // Core 60fps scroll-scrubbed engine with rate-independent smoothing & style-write caching
  useEffect(() => {
    if (prefersReducedMotion) return;
    const track = scrollTrackRef.current;
    if (!track) return;

    let inView = true;
    let rafId = 0;
    let lastTs = performance.now();
    let targetP = 0;
    let smoothP = 0;
    let lastDrawnP = -1;
    let forceRedraw = true;
    const styleCache = new Map<HTMLElement, string>();

    const applyStyle = (
      el: HTMLElement | null | undefined,
      key: string,
      apply: (node: HTMLElement) => void
    ) => {
      if (!el) return;
      if (styleCache.get(el) === key) return;
      styleCache.set(el, key);
      apply(el);
    };

    const resizeCanvas = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = Math.max(1, canvas.clientWidth);
      const h = Math.max(1, canvas.clientHeight);
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
        forceRedraw = true;
      }
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas, { passive: true });

    const computeTarget = () => {
      const rect = track.getBoundingClientRect();
      const totalScrollable = Math.max(1, rect.height - window.innerHeight);
      targetP = clamp01(-rect.top / totalScrollable);
    };

    computeTarget();
    window.addEventListener('scroll', computeTarget, { passive: true });

    const io = new IntersectionObserver(
      (entries) => {
        inView = entries.some((e) => e.isIntersecting);
      },
      { rootMargin: '35% 0px' }
    );
    io.observe(track);

    const applyMaskedLines = (
      container: HTMLElement | null,
      lines: Array<HTMLSpanElement | null>,
      p: number,
      start: number,
      end: number
    ) => {
      if (!container) return;
      const enterDur = (end - start) * 0.34;
      const exitStart = end - (end - start) * 0.24;
      const visible = p >= start - 0.025 && p <= end + 0.03;

      const exitT = rangeProgress(p, exitStart, end);
      const containerOpacity = !visible ? 0 : 1 - easeInOutQuad(exitT);
      const exitY = -8 * easeInOutQuad(exitT);
      const exitBlur = 1.5 * easeInOutQuad(exitT);

      const cKey = `${containerOpacity.toFixed(3)}|${exitY.toFixed(1)}|${exitBlur.toFixed(2)}`;
      applyStyle(container, cKey, (node) => {
        node.style.opacity = containerOpacity.toFixed(3);
        node.style.transform = `translate3d(0, ${exitY.toFixed(1)}px, 0)`;
        node.style.filter = exitBlur > 0.05 ? `blur(${exitBlur.toFixed(2)}px)` : 'none';
        node.style.pointerEvents = containerOpacity > 0.25 ? 'auto' : 'none';
      });

      lines.forEach((lineEl, idx) => {
        const lineStart = start + idx * 0.006;
        const enterT = easeOutCubic(rangeProgress(p, lineStart, lineStart + enterDur));
        const translateY = (1 - enterT) * 112;
        const lKey = `${translateY.toFixed(1)}|${enterT.toFixed(3)}`;
        applyStyle(lineEl, lKey, (node) => {
          node.style.transform = `translate3d(0, ${translateY.toFixed(1)}%, 0)`;
          node.style.opacity = enterT.toFixed(3);
        });
      });
    };

    const tick = (now: number) => {
      const dt = Math.min(64, Math.max(1, now - lastTs));
      lastTs = now;

      if (inView) {
        const alpha = 1 - Math.pow(1 - 0.12, dt / 16.7);
        smoothP += (targetP - smoothP) * alpha;
        if (Math.abs(targetP - smoothP) < 0.0001) {
          smoothP = targetP;
        }

        const dirty = forceRedraw || Math.abs(smoothP - lastDrawnP) > 0.0002;
        if (dirty) {
          lastDrawnP = smoothP;
          forceRedraw = false;

          // Scrub canvas or optional video
          if (validVideoUrl && videoRef.current) {
            const vid = videoRef.current;
            if (Number.isFinite(vid.duration) && vid.duration > 0) {
              const desired = smoothP * vid.duration;
              if (Math.abs(vid.currentTime - desired) > 0.03) {
                vid.currentTime = desired;
              }
            }
          } else if (canvasRef.current) {
            const canvas = canvasRef.current;
            const ctx = canvas.getContext('2d');
            if (ctx) {
              drawGrowthLabCanvas(ctx, canvas.width, canvas.height, smoothP);
            }
          }
        }

        // Progress mono indicator
        const pct = Math.round(smoothP * 100);
        if (progressReadoutRef.current) {
          const txt = `${String(pct).padStart(2, '0')}%`;
          if (progressReadoutRef.current.textContent !== txt) {
            progressReadoutRef.current.textContent = txt;
          }
        }
        applyStyle(progressBarRef.current, `${pct}`, (node) => {
          node.style.transform = `scaleX(${smoothP.toFixed(4)})`;
        });

        // Beat 0 (0.03–0.17) — visible gently at p=0 too so opening viewport is immediately strong!
        const b0EffectiveP = Math.max(smoothP, 0.065);
        applyMaskedLines(beat0Ref.current, beat0LinesRef.current, b0EffectiveP, 0.03, 0.17);

        // Beat 1 (0.255–0.35)
        applyMaskedLines(beat1Ref.current, beat1LinesRef.current, smoothP, 0.255, 0.35);

        // Beat 2 (0.385–0.475) — Quiet Label
        if (beat2Ref.current) {
          const enter = easeOutCubic(rangeProgress(smoothP, 0.385, 0.415));
          const exit = easeInOutQuad(rangeProgress(smoothP, 0.445, 0.475));
          const op = enter * (1 - exit);
          const y = (1 - enter) * 14 - exit * 8;
          const blur = exit * 1.5;
          applyStyle(beat2Ref.current, `${op.toFixed(3)}|${y.toFixed(1)}`, (node) => {
            node.style.opacity = op.toFixed(3);
            node.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0)`;
            node.style.filter = blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : 'none';
          });
        }

        // Beat 3 (0.49–0.66) — 3-Word Gathering Row with Damping
        if (beat3Ref.current) {
          const b3Enter = easeOutCubic(rangeProgress(smoothP, 0.49, 0.51));
          const b3Exit = easeInOutQuad(rangeProgress(smoothP, 0.635, 0.66));
          const b3Op = b3Enter * (1 - b3Exit);
          const b3Y = -8 * b3Exit;
          const b3Blur = 1.5 * b3Exit;
          applyStyle(beat3Ref.current, `${b3Op.toFixed(3)}|${b3Y.toFixed(1)}`, (node) => {
            node.style.opacity = b3Op.toFixed(3);
            node.style.transform = `translate3d(0, ${b3Y.toFixed(1)}px, 0)`;
            node.style.filter = b3Blur > 0.05 ? `blur(${b3Blur.toFixed(2)}px)` : 'none';
          });

          const w1In = easeOutCubic(rangeProgress(smoothP, 0.49, 0.525));
          const w2In = easeOutCubic(rangeProgress(smoothP, 0.535, 0.57));
          const w3In = easeOutCubic(rangeProgress(smoothP, 0.575, 0.605));
          const gatherAll = easeInOutQuad(rangeProgress(smoothP, 0.608, 0.632));

          // Word 1 dims to 0.3 when Word 2 arrives, lifts back to 1.0 on gatherAll
          const w1Op = w1In * (1 - 0.7 * w2In + 0.7 * gatherAll);
          // Word 2 dims to 0.3 when Word 3 arrives, lifts back to 1.0 on gatherAll
          const w2Op = w2In * (1 - 0.7 * w3In + 0.7 * gatherAll);
          // Word 3 arrives cleanly to 1.0
          const w3Op = w3In;

          const wordStates = [
            { op: clamp01(w1Op), y: (1 - w1In) * 28 },
            { op: clamp01(w2Op), y: (1 - w2In) * 28 },
            { op: clamp01(w3Op), y: (1 - w3In) * 28 },
          ];
          wordStates.forEach((st, idx) => {
            const el = beat3WordsRef.current[idx];
            applyStyle(el, `${st.op.toFixed(3)}|${st.y.toFixed(1)}`, (node) => {
              node.style.opacity = st.op.toFixed(3);
              node.style.transform = `translate3d(0, ${st.y.toFixed(1)}px, 0)`;
            });
          });
        }

        // Beat 4 (0.785–0.865) — Impact Beat
        applyMaskedLines(beat4Ref.current, beat4LinesRef.current, smoothP, 0.785, 0.865);

        // Beat 5 (0.93–1.0) — Mask-Rise Finale with clip-path inset threshold
        if (beat5Ref.current && beat5MaskRef.current) {
          const finT = easeOutCubic(rangeProgress(smoothP, 0.895, 0.965));
          const insetBottom = (1 - finT) * 100;
          const riseY = (1 - finT) * 34;
          applyStyle(beat5Ref.current, `${finT.toFixed(3)}`, (node) => {
            node.style.opacity = finT > 0.01 ? '1' : '0';
            node.style.pointerEvents = finT > 0.5 ? 'auto' : 'none';
          });
          applyStyle(beat5MaskRef.current, `${insetBottom.toFixed(1)}|${riseY.toFixed(1)}`, (node) => {
            node.style.clipPath = `inset(0% 0% ${insetBottom.toFixed(1)}% 0%)`;
            node.style.transform = `translate3d(0, ${riseY.toFixed(1)}px, 0)`;
          });
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      io.disconnect();
      window.removeEventListener('scroll', computeTarget);
      window.removeEventListener('resize', resizeCanvas);
    };
  }, [prefersReducedMotion, validVideoUrl]);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    }
  };

  const verifiedFacts = [
    {
      icon: Target,
      title: 'المنصات الأربع',
      desc: `Meta وTikTok وGoogle وSnapchat بتطبيق عملي ${stats.platformsHours} ساعة`,
    },
    {
      icon: Layers,
      title: 'منهجية QESH',
      desc: 'اسأل وافهم، قيّم الأرقام، خطّط ونفّذ، ثم حسّن ووسّع',
    },
    {
      icon: Wrench,
      title: 'الأدوات والمهام',
      desc: 'قوالب Media Plan، حاسبة ROAS/CAC، ومشروع تخرج مقيّم',
    },
    {
      icon: Award,
      title: 'الأثر الموثّق',
      desc: '500+ متدرب و50+ شركة في القاهرة والرياض ودبي',
    },
  ];

  const stages = [
    {
      num: '01',
      title: 'التشخيص والأساس',
      modulesLabel: 'MODULES 01–03',
      copy: 'فهم البيزنس والـ Unit Economics وبناء القمع البيعي والتتبع قبل إنفاق أول جنيه.',
    },
    {
      num: '02',
      title: 'المنصات الأربع',
      modulesLabel: 'MODULES 04–07',
      copy: 'تطبيق كامل على 3 حالات بيزنس حقيقية: تجارة إلكترونية، ليدز، وHigh-Ticket.',
    },
    {
      num: '03',
      title: 'غرفة العمليات والـ AI',
      modulesLabel: 'MODULES 08–09',
      copy: 'تشخيص نزيف الحملات، قواعد اتخاذ القرار، التوسّع، وبناء مساعد ذكاء اصطناعي للميديا باير.',
    },
    {
      num: '04',
      title: 'التخرج والبورتفوليو',
      modulesLabel: 'MODULE 10',
      copy: 'تسليم تحدي التخرج بتقييم مستقل لبناء بورتفوليو حقيقي قبل أول وظيفة أو عميل.',
    },
  ];

  const citiesMeta = content.general.navStatusDetail || 'القاهرة · الرياض · دبي';

  return (
    <div
      dir="rtl"
      data-testid="qeshawy-scroll-hero"
      className="ql-hero-scope relative w-full text-[#F8FAFC]"
      style={{ backgroundColor: '#0F172A' }}
    >
      {/* Subtle film grain tile overlaid cleanly across dark #0F172A sections */}
      {grainTile && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[2]"
          style={{
            backgroundImage: `url(${grainTile})`,
            backgroundRepeat: 'repeat',
            opacity: 0.045,
          }}
        />
      )}

      {/* ── PART 1: SCROLL-SCRUBBED HERO ENGINE ──────────────────────────────── */}
      {prefersReducedMotion ? (
        <section
          aria-label="Qeshawy Modern Growth Lab"
          className="relative flex min-h-[100svh] flex-col justify-between overflow-hidden px-5 py-8 sm:px-10"
          style={{
            background:
              'radial-gradient(circle at 20% 20%, rgba(16,185,129,0.18), transparent 50%), radial-gradient(circle at 80% 75%, rgba(14,165,233,0.16), transparent 50%), #0F172A',
          }}
        >
          <div className="mx-auto flex w-full max-w-6xl items-center justify-between">
            <div className="text-right">
              <div
                className="font-mono-num text-lg font-extrabold tracking-tight"
                dir="ltr"
                style={{ color: '#029ce2' }}
              >
                QESHAWY<span style={{ color: '#10B981' }}>.</span>
              </div>
              <div className="text-[11px] text-slate-400">مختبر النمو الحديث</div>
            </div>
            <div className="text-xs font-medium text-slate-300">{citiesMeta}</div>
          </div>

          <div className="mx-auto my-12 max-w-4xl text-center">
            <p className="font-mono-num text-xs font-semibold tracking-wider" dir="ltr" style={{ color: '#0EA5E9' }}>
              {diploma.overview.titleAr} · {stats.totalHours} ساعة · {stats.totalLessons} دروس
            </p>
            <h1 className="mt-4 text-4xl font-extrabold leading-[1.15] text-[#F8FAFC] sm:text-6xl">
              مبني على الأرقام.
              <br />
              مش على التخمين.
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
              مع القيشاوي… التسويق أسهل لما تمشيه صح: أدوات جاهزة ومهام عملية مقيّمة.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
              <button
                type="button"
                onClick={() => scrollToSection('qeshawy-diploma-details')}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full px-6 py-3 text-sm font-bold text-[#0F172A] transition"
                style={{ backgroundColor: '#10B981' }}
              >
                استكشف نظام الدبلومة
                <ArrowDownLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('curriculum')}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-slate-700 px-6 py-3 text-sm font-semibold text-[#F8FAFC]"
              >
                تصفّح منهج الدبلومة
                <ArrowLeft className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="mx-auto flex w-full max-w-6xl items-center justify-center gap-6 text-xs text-slate-400">
            <span className="font-mono-num" dir="ltr" style={{ color: '#0EA5E9' }}>
              META · TIKTOK · GOOGLE · SNAPCHAT
            </span>
          </div>
        </section>
      ) : (
        <div
          ref={scrollTrackRef}
          className="relative h-[620svh] sm:h-[780svh]"
          style={{ backgroundColor: '#0F172A' }}
        >
          <div className="sticky top-0 flex h-[100svh] w-full flex-col justify-between overflow-hidden px-5 py-6 sm:px-10 sm:py-8">
            {/* Scroll-scrubbed Growth Lab background canvas (or optional studio video) */}
            {validVideoUrl ? (
              <video
                ref={videoRef}
                src={validVideoUrl}
                muted
                playsInline
                preload="auto"
                className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-55"
              />
            ) : (
              <canvas
                ref={canvasRef}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full"
              />
            )}

            {/* Top persistent HUD bar */}
            <header className="relative z-20 mx-auto flex w-full max-w-6xl items-center justify-between gap-3">
              <div className="text-right">
                <div
                  className="font-mono-num text-base font-extrabold tracking-tight sm:text-lg"
                  dir="ltr"
                  style={{ color: '#029ce2' }}
                >
                  QESHAWY<span style={{ color: '#10B981' }}>.</span>
                </div>
                <div className="text-[11px] font-medium text-slate-400">
                  مختبر النمو الحديث
                </div>
              </div>

              <div className="hidden text-xs font-medium tracking-wide text-slate-300 sm:block">
                {citiesMeta}
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => scrollToSection('qeshawy-main-content')}
                  className="cursor-pointer text-[11px] font-medium text-slate-300 underline-offset-4 transition hover:text-[#F8FAFC] hover:underline"
                >
                  تخطي للمحتوى
                </button>
                <span
                  ref={progressReadoutRef}
                  className="font-mono-num text-xs font-semibold text-slate-300"
                  dir="ltr"
                >
                  00%
                </span>
              </div>
            </header>

            {/* Center Stage — Scroll-Scrubbed Narrative Beats */}
            <div className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 items-center justify-center">
              {/* Beat 0 — Opening (0.03–0.17) */}
              <div
                ref={beat0Ref}
                className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center"
              >
                <p className="font-mono-num mb-4 text-[11px] uppercase tracking-[0.22em]" dir="ltr" style={{ color: '#10B981' }}>
                  MODERN GROWTH LAB · SMART MARKETER
                </p>
                <h1 className="text-4xl font-extrabold leading-[1.15] tracking-tight text-[#F8FAFC] sm:text-6xl lg:text-7xl">
                  <span className="ql-z block">
                    <span
                      ref={(el) => {
                        beat0LinesRef.current[0] = el;
                      }}
                      className="inline-block"
                    >
                      مبني على الأرقام.
                    </span>
                  </span>
                  <span className="ql-z block">
                    <span
                      ref={(el) => {
                        beat0LinesRef.current[1] = el;
                      }}
                      className="inline-block"
                      style={{ color: '#10B981' }}
                    >
                      مش على التخمين.
                    </span>
                  </span>
                </h1>
              </div>

              {/* Beat 1 — Curriculum Promise (0.255–0.35) */}
              <div
                ref={beat1Ref}
                style={{ opacity: 0 }}
                className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center"
              >
                <p className="font-mono-num mb-4 text-xs font-semibold tracking-wider text-slate-400">
                  <span dir="ltr" style={{ color: '#10B981' }}>01</span> / المنهج
                </p>
                <div className="text-3xl font-extrabold leading-[1.2] text-[#F8FAFC] sm:text-5xl lg:text-6xl">
                  {['منهجية واحدة.', 'أربع منصات إعلانية', 'ونتيجة قابلة للقياس.'].map(
                    (line, idx) => (
                      <span key={line} className="ql-z block">
                        <span
                          ref={(el) => {
                            beat1LinesRef.current[idx] = el;
                          }}
                          className="inline-block"
                        >
                          {line}
                        </span>
                      </span>
                    )
                  )}
                </div>
                <p
                  className="font-mono-num mt-6 text-xs font-semibold tracking-[0.24em] sm:text-sm"
                  dir="ltr"
                  style={{ color: '#0EA5E9' }}
                >
                  META · TIKTOK · GOOGLE · SNAPCHAT
                </p>
              </div>

              {/* Beat 2 — Quiet Label (0.385–0.475) */}
              <div
                ref={beat2Ref}
                style={{ opacity: 0 }}
                className="pointer-events-none absolute inset-0 flex items-center justify-center text-center"
              >
                <div className="space-y-3">
                  <div className="mx-auto h-px w-12" style={{ backgroundColor: '#10B981' }} />
                  <p className="text-lg font-semibold tracking-wide text-[#F8FAFC] sm:text-2xl">
                    <span className="font-mono-num ml-2" dir="ltr" style={{ color: '#0EA5E9' }}>
                      02
                    </span>
                    / منهجية QESH
                  </p>
                </div>
              </div>

              {/* Beat 3 — 3-Word Gathering Row with Damping (0.49–0.66) */}
              <div
                ref={beat3Ref}
                style={{ opacity: 0 }}
                className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center"
              >
                <p className="mb-8 text-xs font-semibold tracking-wider text-slate-400 sm:text-sm">
                  <span className="font-mono-num ml-1.5" dir="ltr" style={{ color: '#10B981' }}>
                    03
                  </span>
                  / أركان الميديا باير
                </p>
                <div className="grid w-full max-w-4xl grid-cols-1 gap-6 sm:grid-cols-3 sm:gap-8">
                  {[
                    { ar: 'فكّر', en: 'Question · Evaluate' },
                    { ar: 'نفّذ', en: 'Tools · Assignments' },
                    { ar: 'حلّل', en: 'Hone · Scale' },
                  ].map((word, idx) => (
                    <div
                      key={word.ar}
                      ref={(el) => {
                        beat3WordsRef.current[idx] = el;
                      }}
                      className="flex flex-col items-center"
                    >
                      <span className="text-4xl font-extrabold text-[#F8FAFC] sm:text-6xl">
                        {word.ar}
                      </span>
                      <span
                        className="font-mono-num mt-2 text-xs tracking-wider"
                        dir="ltr"
                        style={{ color: idx === 1 ? '#0EA5E9' : '#10B981' }}
                      >
                        {word.en}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Beat 4 — Impact Beat (0.785–0.865) */}
              <div
                ref={beat4Ref}
                style={{ opacity: 0 }}
                className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center"
              >
                <p className="mb-4 text-xs font-semibold tracking-wider text-slate-400">
                  <span className="font-mono-num ml-1.5" dir="ltr" style={{ color: '#10B981' }}>
                    04
                  </span>
                  / الأثر
                </p>
                <div className="text-4xl font-extrabold leading-[1.18] text-[#F8FAFC] sm:text-6xl lg:text-7xl">
                  <span className="ql-z block">
                    <span
                      ref={(el) => {
                        beat4LinesRef.current[0] = el;
                      }}
                      className="inline-block"
                    >
                      بين الفكرة
                    </span>
                  </span>
                  <span className="ql-z block">
                    <span
                      ref={(el) => {
                        beat4LinesRef.current[1] = el;
                      }}
                      className="inline-block"
                      style={{ color: '#0EA5E9' }}
                    >
                      وقرار التوسّع.
                    </span>
                  </span>
                </div>
              </div>

              {/* Beat 5 — Held Mask-Rise Finale (0.93–1.0) */}
              <div
                ref={beat5Ref}
                style={{ opacity: 0, pointerEvents: 'none' }}
                className="absolute inset-0 flex flex-col items-center justify-center text-center"
              >
                <div ref={beat5MaskRef} className="flex flex-col items-center">
                  <p
                    className="font-mono-num text-xs font-semibold tracking-wider sm:text-sm"
                    style={{ color: '#0EA5E9' }}
                  >
                    {diploma.overview.titleAr} ·{' '}
                    <span dir="ltr">{stats.totalHours}</span> ساعة ·{' '}
                    <span dir="ltr">{stats.totalLessons}</span> دروس
                  </p>
                  <h2 className="mt-4 text-4xl font-extrabold leading-[1.15] text-[#F8FAFC] sm:text-6xl lg:text-7xl">
                    تعلّم بالتنفيذ.
                    <br />
                    <span style={{ color: '#10B981' }}>مش بالمشاهدة.</span>
                  </h2>
                  <p className="mt-4 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
                    مع القيشاوي… التسويق أسهل لما تمشيه صح: أدوات جاهزة ومهام عملية مقيّمة.
                  </p>

                  {/* Rotating Circular Emerald CTA Badge */}
                  <button
                    type="button"
                    data-testid="scroll-hero-cta-badge"
                    onClick={() => scrollToSection('qeshawy-diploma-details')}
                    aria-label="الانتقال إلى تفاصيل دبلومة المسوق الذكي"
                    className="group relative mt-8 flex h-28 w-28 cursor-pointer items-center justify-center rounded-full border border-emerald-500/40 bg-[#0F172A]/80 transition hover:scale-105"
                  >
                    <svg
                      viewBox="0 0 120 120"
                      className="animate-spin-slow h-24 w-24"
                      aria-hidden="true"
                    >
                      <defs>
                        <path
                          id="qlCircleBadgePath"
                          d="M 60, 60 m -43, 0 a 43,43 0 1,1 86,0 a 43,43 0 1,1 -86,0"
                        />
                      </defs>
                      <text
                        fill="#10B981"
                        fontSize="8.8"
                        fontWeight="700"
                        letterSpacing="2.3"
                        className="font-mono-num"
                      >
                        <textPath href="#qlCircleBadgePath">
                          SMART MARKETER · QESHAWY LAB ·
                        </textPath>
                      </text>
                    </svg>
                    <span
                      className="absolute flex h-11 w-11 items-center justify-center rounded-full text-[#0F172A] transition group-hover:scale-110"
                      style={{ backgroundColor: '#10B981' }}
                    >
                      <ArrowDownLeft className="h-5 w-5" />
                    </span>
                  </button>
                </div>
              </div>
            </div>

            {/* Bottom Scroll Progress Track */}
            <div className="relative z-20 mx-auto flex w-full max-w-6xl items-center justify-between gap-4 pb-12 sm:pb-0 sm:pl-52">
              <span className="text-[11px] text-slate-400">
                اسحب للأسفل لاستكشاف المنهجية
              </span>
              <div className="h-[2px] flex-1 overflow-hidden bg-slate-800">
                <div
                  ref={progressBarRef}
                  className="h-full origin-right"
                  style={{
                    backgroundColor: '#10B981',
                    transform: 'scaleX(0)',
                  }}
                />
              </div>
              <span
                className="font-mono-num shrink-0 text-[11px]"
                dir="ltr"
                style={{ color: '#0EA5E9' }}
              >
                {stats.totalModules} MODULES · {stats.totalLessons} LESSONS
              </span>
            </div>
          </div>
        </div>
      )}

      {/* ── PART 2A: INTRO & 4-COLUMN VERIFIED FACTS GRID ────────────────────── */}
      <section
        id="qeshawy-diploma-details"
        className="relative z-10 border-t border-slate-800/80 px-5 py-20 sm:px-10 sm:py-28"
        style={{ backgroundColor: '#0F172A' }}
      >
        <div className="mx-auto max-w-6xl">
          <div className="grid grid-cols-1 items-end gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p
                className="font-mono-num text-xs font-semibold tracking-[0.18em]"
                style={{ color: '#10B981' }}
              >
                {diploma.overview.titleAr} · SMART MARKETER DIPLOMA
              </p>
              <h2 className="mt-4 text-3xl font-extrabold leading-[1.2] text-[#F8FAFC] sm:text-5xl">
                <span className="ql-z block">نظام عملي لصناعة ميديا باير</span>
                <span className="ql-z block text-slate-300">
                  يعرف يفكّر، ينفّذ، ويحلّل.
                </span>
              </h2>
            </div>
            <div className="lg:col-span-5">
              <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
                <span className="font-mono-num font-semibold text-[#F8FAFC]" dir="ltr">
                  {stats.totalModules}
                </span>{' '}
                أجزاء تعليمية و
                <span className="font-mono-num font-semibold text-[#F8FAFC]" dir="ltr">
                  {stats.totalLessons}
                </span>{' '}
                دروس قصيرة مبنية على 3 حالات بيزنس حقيقية (براند ملابس، أكاديمية تعليمية، وشركة أبواب سعودية)، مع أدوات عمل جاهزة ومهام تطبيقية مقيّمة وشهادة موثّقة بعد اجتياز مشروع التخرج.
              </p>
            </div>
          </div>

          <div className="mt-14 grid grid-cols-1 gap-6 border-t border-slate-800 pt-10 sm:grid-cols-2 lg:grid-cols-4">
            {verifiedFacts.map((fact) => {
              const Icon = fact.icon;
              return (
                <div
                  key={fact.title}
                  className="group flex flex-col justify-between border-r border-slate-800/90 pr-5 transition"
                >
                  <Icon className="h-6 w-6 text-slate-400 transition duration-300 group-hover:-translate-y-0.5 group-hover:text-[#10B981]" />
                  <h3 className="mt-5 text-base font-bold text-[#F8FAFC] transition group-hover:text-white">
                    {fact.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-400 transition group-hover:text-slate-200">
                    {fact.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── PART 2B: 4-STAGE STICKY-SHEET SHOWCASE ───────────────────────────── */}
      <section
        id="qeshawy-diploma-pillars"
        className="relative z-10 border-t border-slate-800/80 px-5 pb-24 pt-12 sm:px-10"
        style={{ backgroundColor: '#0F172A' }}
      >
        <div className="mx-auto max-w-6xl">
          {prefersReducedMotion ? (
            <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
              {stages.map((st, idx) => (
                <div
                  key={st.num}
                  className="flex flex-col overflow-hidden rounded-2xl border border-slate-800 bg-[#131F35]"
                >
                  <div className="min-h-[300px]">
                    <StageVisualCard
                      index={idx}
                      graduationWeights={diploma.graduationCriteria}
                    />
                  </div>
                  <div className="border-t border-slate-800 p-5">
                    <p
                      className="font-mono-num text-xs font-semibold"
                      dir="ltr"
                      style={{ color: '#0EA5E9' }}
                    >
                      {st.num} · {st.modulesLabel}
                    </p>
                    <h3 className="mt-1 text-xl font-bold text-[#F8FAFC]">
                      {st.title}
                    </h3>
                    <p className="mt-2 text-sm text-slate-300">{st.copy}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div ref={pillarsRef} className="relative lg:h-[320svh]">
              <div className="grid grid-cols-1 gap-10 lg:sticky lg:top-20 lg:grid-cols-12 lg:items-center">
                {/* Right Column (RTL): Active Stage Copy + Stage Index + Rolling Emerald CTA */}
                <div className="flex flex-col justify-between space-y-6 lg:col-span-5">
                  <div>
                    <p
                      className="font-mono-num text-xs font-semibold tracking-[0.2em]"
                      dir="ltr"
                      style={{ color: '#0EA5E9' }}
                    >
                      SYSTEM ARCHITECTURE · 01 — 04
                    </p>
                    <h3 className="mt-3 text-2xl font-extrabold text-[#F8FAFC] sm:text-3xl">
                      رحلة الميديا باير في 4 مراحل عملية
                    </h3>
                  </div>

                  <div className="space-y-3">
                    {stages.map((st, idx) => {
                      const isActive = idx === activeStageIdx;
                      return (
                        <button
                          key={st.num}
                          type="button"
                          onClick={() => setActiveStageIdx(idx)}
                          className={`w-full cursor-pointer rounded-xl border p-4 text-right transition ${
                            isActive
                              ? 'border-emerald-500/60 bg-slate-900/90'
                              : 'border-slate-800/80 bg-slate-900/30 opacity-65 hover:opacity-95'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-base font-bold text-[#F8FAFC]">
                              <span
                                className="font-mono-num ml-2 text-sm"
                                dir="ltr"
                                style={{ color: isActive ? '#10B981' : '#94A3B8' }}
                              >
                                {st.num}
                              </span>
                              {st.title}
                            </span>
                            <span
                              className="font-mono-num text-[11px]"
                              dir="ltr"
                              style={{ color: '#0EA5E9' }}
                            >
                              {st.modulesLabel}
                            </span>
                          </div>
                          <p className="mt-2 text-xs leading-relaxed text-slate-300 sm:text-sm">
                            {st.copy}
                          </p>
                        </button>
                      );
                    })}
                  </div>

                  <div>
                    <button
                      type="button"
                      data-testid="pillars-curriculum-cta"
                      onClick={() => scrollToSection('curriculum')}
                      className="group inline-flex cursor-pointer items-center gap-3 rounded-full px-6 py-3.5 text-sm font-bold text-[#0F172A] transition hover:brightness-110"
                      style={{ backgroundColor: '#10B981' }}
                    >
                      <span>تصفّح منهج الدبلومة</span>
                      <ArrowLeft className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-1" />
                    </button>
                  </div>
                </div>

                {/* Left Column (RTL): Stacked Sticky Visual Cards */}
                <div className="relative h-[400px] sm:h-[440px] lg:col-span-7 lg:h-[480px]">
                  {/* Desktop: Scroll-driven stacked sheets */}
                  <div className="relative hidden h-full w-full lg:block">
                    {stages.map((st, idx) => (
                      <StackedSheetCard
                        key={st.num}
                        index={idx}
                        total={stages.length}
                        smoothProgress={smoothPillars}
                        graduationWeights={diploma.graduationCriteria}
                      />
                    ))}
                  </div>
                  {/* Mobile/Tablet: Interactive active stage card */}
                  <div className="h-full w-full overflow-hidden rounded-2xl border border-slate-700/80 shadow-2xl lg:hidden">
                    <StageVisualCard
                      index={activeStageIdx}
                      graduationWeights={diploma.graduationCriteria}
                    />
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
