import { jsPDF } from 'jspdf';

export type AnalyticsExportScope = 'all' | 'video' | 'social';
export type AnalyticsChartId = 'gauge' | 'audience' | 'heatmap' | 'channels';
export type AnalyticsExportFormat = 'png' | 'svg';

export interface AnalyticsChannelSlice {
  label: string;
  value: number;
}

export interface AnalyticsPlatformRow {
  platformId: string;
  displayName: string;
  connected: boolean;
  accountName?: string;
  followers: number;
  views: number;
  postsCount: number;
  engagementRate: number;
}

import type { AnalyticsDateRange } from './adminAnalyticsRange';

export interface AnalyticsReportSnapshot {
  reportTitle: string;
  generatedAtIso: string;
  ownerName: string;
  scope: AnalyticsExportScope;
  scopeLabel: string;
  dateRange?: AnalyticsDateRange;
  dateRangeLabel?: string;
  periodCaption?: string;
  chartTitle?: string;
  hasForecast?: boolean;
  year: number;
  isCurrentYear: boolean;
  currentMonthIndex: number;
  activeLearners: number;
  connectedAccountsCount: number;
  growthScore: number;
  growthScoreDelta: number;
  kpis: {
    totalFollowers: number;
    totalViews: number;
    publishedAssets: number;
    engagementRatePct: number;
    salesRevenueUsd?: number;
    salesOrders?: number;
  };
  months: string[];
  monthlySeriesK: number[];
  prevMonthlySeriesK: number[];
  days: string[];
  dayparts: string[];
  heatmapMatrix: number[][];
  channelParts: AnalyticsChannelSlice[];
  channelTotal: number;
  channelDelta: number;
  platforms: AnalyticsPlatformRow[];
  executiveNotes?: string;
}

export interface AnalyticsPdfOptions {
  includeKpis: boolean;
  includeGauge: boolean;
  includeAudience: boolean;
  includeChannels: boolean;
  includeHeatmap: boolean;
  includePlatformsTable: boolean;
}

export const DEFAULT_PDF_OPTIONS: AnalyticsPdfOptions = {
  includeKpis: true,
  includeGauge: true,
  includeAudience: true,
  includeChannels: true,
  includeHeatmap: true,
  includePlatformsTable: true,
};

const CHANNEL_COLORS = ['#059669', '#0EA5E9', '#10B981', '#F59E0B', '#6366F1'];

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function formatCompact(n: number): string {
  if (!Number.isFinite(n)) return '0';
  if (Math.abs(n) >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (Math.abs(n) >= 1000) return `${(n / 1000).toFixed(1)}k`;
  return String(Math.round(n));
}

function formatNumber(n: number): string {
  return Math.round(Number.isFinite(n) ? n : 0).toLocaleString('en-US');
}

export function sanitizeExportFilename(raw: string, fallback = 'qeshawy-analytics'): string {
  const cleaned = raw
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 64);
  return cleaned || fallback;
}

/**
 * Strips characters outside printable Latin/punctuation for standard jsPDF Helvetica fonts
 * while keeping readable ASCII summaries when Arabic notes are entered.
 */
function toPdfSafeText(text: string, fallback = '-'): string {
  const normalized = text
    .replace(/[–—]/g, '-')
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/·/g, ' | ')
    .replace(/[^\x20-\x7E\n]/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
  return normalized || fallback;
}

function getThemeTokens(theme: 'light' | 'dark') {
  if (theme === 'dark') {
    return {
      bg: '#0F172A',
      surface: '#111C31',
      border: '#1E293B',
      grid: '#1E293B',
      text: '#F8FAFC',
      muted: '#CBD5E1',
      faint: '#94A3B8',
      primary: '#10B981',
      primaryBar: '#34D399',
      accent: '#38BDF8',
      forecast: '#F59E0B',
      well: '#1E293B',
      heat: ['#1E293B', '#064E3B', '#047857', '#10B981', '#34D399'],
    };
  }
  return {
    bg: '#FFFFFF',
    surface: '#F8FAFC',
    border: '#E2E8F0',
    grid: '#E2E8F0',
    text: '#0F172A',
    muted: '#475569',
    faint: '#64748B',
    primary: '#059669',
    primaryBar: '#10B981',
    accent: '#0284C7',
    forecast: '#D97706',
    well: '#E2E8F0',
    heat: ['#E2E8F0', '#D1FAE5', '#6EE7B7', '#10B981', '#047857'],
  };
}

/* ============================================================================
   1. STANDALONE REAL-TIME SVG CHART BUILDERS (PNG / SVG / PDF READY)
   ============================================================================ */

export function buildAudienceChartSvg(
  snapshot: AnalyticsReportSnapshot,
  theme: 'light' | 'dark' = 'light'
): { svg: string; width: number; height: number } {
  const width = 920;
  const height = 420;
  const t = getThemeTokens(theme);
  const data = snapshot.monthlySeriesK;
  const showForecast =
    snapshot.hasForecast !== undefined
      ? snapshot.hasForecast
      : snapshot.isCurrentYear;
  const isForecast = (idx: number) =>
    showForecast && idx > snapshot.currentMonthIndex;

  const done = data.filter((_, idx) => !isForecast(idx));
  const avg = done.reduce((a, b) => a + b, 0) / Math.max(1, done.length);
  const totalViews = Math.round(done.reduce((a, b) => a + b, 0) * 1000);
  const peak = Math.max(...data, 2) * 1.15;
  const step =
    [0.5, 1, 2, 3, 5, 10, 15, 20, 25, 30, 40, 50, 75, 100, 150].find(
      (s) => s * 4 >= peak
    ) ?? 100;
  const maxVal = step * 4;

  const padLeft = 72;
  const padRight = 34;
  const padTop = 94;
  const padBottom = 68;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const gridLines = Array.from({ length: 5 }, (_, i) => {
    const val = maxVal * (1 - i / 4);
    const y = padTop + (plotH * i) / 4;
    const label =
      val < 0.05
        ? '0'
        : val < 10 && val % 1 !== 0
          ? `${val.toFixed(1)}k`
          : `${Math.round(val)}k`;
    return `
      <line x1="${padLeft}" y1="${y.toFixed(1)}" x2="${width - padRight}" y2="${y.toFixed(1)}" stroke="${t.grid}" stroke-dasharray="4 4" stroke-width="1" />
      <text x="${padLeft - 12}" y="${(y + 4).toFixed(1)}" text-anchor="end" fill="${t.faint}" font-size="11" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">${label}</text>
    `;
  }).join('');

  const avgY = padTop + plotH * (1 - Math.min(1, avg / maxVal));

  const slotW = plotW / Math.max(1, snapshot.months.length);
  const barW = Math.min(40, slotW * 0.5);

  const bars = snapshot.months
    .map((label, i) => {
      const val = data[i] ?? 0;
      const ratio = Math.min(1, Math.max(0, val / maxVal));
      const bh = Math.max(6, plotH * ratio);
      const cx = padLeft + slotW * i + slotW / 2;
      const bx = cx - barW / 2;
      const by = padTop + plotH - bh;
      const fc = isForecast(i);
      const isCurrent = i === snapshot.currentMonthIndex;
      const fill = fc ? t.forecast : isCurrent ? t.text : t.primaryBar;
      const fillOpacity = fc ? '0.32' : isCurrent ? '0.96' : '0.86';
      const stroke = fc ? t.forecast : 'none';

      return `
        <rect x="${bx.toFixed(1)}" y="${by.toFixed(1)}" width="${barW.toFixed(1)}" height="${bh.toFixed(1)}" rx="8" fill="${fill}" fill-opacity="${fillOpacity}" ${fc ? `stroke="${stroke}" stroke-width="1.5" stroke-dasharray="4 3"` : ''} />
        <text x="${cx.toFixed(1)}" y="${(by - 8).toFixed(1)}" text-anchor="middle" fill="${isCurrent ? t.text : t.faint}" font-size="10.5" font-weight="${isCurrent ? '700' : '600'}" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">${val.toFixed(1)}k</text>
        <text x="${cx.toFixed(1)}" y="${height - padBottom + 24}" text-anchor="middle" fill="${isCurrent ? t.text : t.faint}" font-size="11.5" font-weight="${isCurrent ? '700' : '500'}" font-family="system-ui, -apple-system, Segoe UI, sans-serif">${escapeXml(label)}</text>
      `;
    })
    .join('');

  const timestamp = snapshot.generatedAtIso.slice(0, 16).replace('T', ' ') + ' UTC';
  const heading = snapshot.chartTitle || 'Monthly Audience & Reach';
  const rangeSummary = snapshot.dateRangeLabel
    ? `${snapshot.dateRangeLabel}${snapshot.periodCaption ? ` (${snapshot.periodCaption})` : ''}`
    : `${snapshot.year}${snapshot.isCurrentYear ? ' YTD' : ''}`;
  const salesSuffix =
    typeof snapshot.kpis.salesRevenueUsd === 'number'
      ? ` · $${formatNumber(snapshot.kpis.salesRevenueUsd)} sales`
      : '';

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
    <rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="20" fill="${t.bg}" stroke="${t.border}" stroke-width="1" />
    <text x="32" y="38" fill="${t.text}" font-size="18" font-weight="700" font-family="system-ui, -apple-system, Segoe UI, sans-serif">${escapeXml(heading)}</text>
    <text x="32" y="59" fill="${t.muted}" font-size="12" font-family="system-ui, -apple-system, Segoe UI, sans-serif">${escapeXml(snapshot.scopeLabel)} · ${escapeXml(rangeSummary)} · ${escapeXml(formatNumber(totalViews))} views${escapeXml(salesSuffix)}</text>

    <g transform="translate(${width - 310}, 26)">
      <rect x="0" y="2" width="10" height="10" rx="3" fill="${t.primaryBar}" />
      <text x="16" y="11" fill="${t.muted}" font-size="11" font-family="system-ui, sans-serif">Actual</text>
      <rect x="70" y="2" width="10" height="10" rx="3" fill="${t.text}" />
      <text x="86" y="11" fill="${t.muted}" font-size="11" font-family="system-ui, sans-serif">Latest</text>
      ${
        showForecast
          ? `<rect x="148" y="2" width="10" height="10" rx="3" fill="${t.forecast}" fill-opacity="0.35" stroke="${t.forecast}" stroke-width="1.2" />
      <text x="164" y="11" fill="${t.muted}" font-size="11" font-family="system-ui, sans-serif">Forecast</text>`
          : ''
      }
    </g>

    ${gridLines}
    ${bars}

    <line x1="${padLeft}" y1="${avgY.toFixed(1)}" x2="${width - padRight}" y2="${avgY.toFixed(1)}" stroke="${t.forecast}" stroke-width="1.6" stroke-dasharray="5 4" />
    <rect x="${width - padRight - 84}" y="${(avgY - 22).toFixed(1)}" width="84" height="18" rx="6" fill="${t.surface}" stroke="${t.border}" />
    <text x="${width - padRight - 42}" y="${(avgY - 9).toFixed(1)}" text-anchor="middle" fill="${t.accent}" font-size="10.5" font-weight="700" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">avg ${avg.toFixed(1)}k</text>

    <text x="32" y="${height - 16}" fill="${t.faint}" font-size="10.5" font-family="system-ui, sans-serif">Qeshawy Modern Growth Lab · Live Analytics Export</text>
    <text x="${width - 32}" y="${height - 16}" text-anchor="end" fill="${t.faint}" font-size="10.5" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">${escapeXml(timestamp)}</text>
  </svg>`;

  return { svg, width, height };
}

export function buildHeatmapSvg(
  snapshot: AnalyticsReportSnapshot,
  theme: 'light' | 'dark' = 'light'
): { svg: string; width: number; height: number } {
  const width = 820;
  const height = 340;
  const t = getThemeTokens(theme);
  const matrix = snapshot.heatmapMatrix;
  const flat = matrix.flat();
  const maxVal = Math.max(...flat, 1);

  const levelOf = (v: number) => (v <= 0 ? 0 : Math.max(1, Math.min(4, Math.ceil((v / maxVal) * 4))));

  const padLeft = 128;
  const padRight = 32;
  const padTop = 92;
  const padBottom = 46;
  const cols = snapshot.days.length;
  const rows = snapshot.dayparts.length;
  const gap = 8;
  const cellW = (width - padLeft - padRight - gap * (cols - 1)) / Math.max(1, cols);
  const cellH = (height - padTop - padBottom - gap * (rows - 1)) / Math.max(1, rows);

  const colHeaders = snapshot.days
    .map((day, c) => {
      const x = padLeft + c * (cellW + gap) + cellW / 2;
      return `<text x="${x.toFixed(1)}" y="${padTop - 14}" text-anchor="middle" fill="${t.faint}" font-size="11.5" font-weight="600" font-family="system-ui, sans-serif">${escapeXml(day)}</text>`;
    })
    .join('');

  const gridCells = matrix
    .map((row, r) => {
      const y = padTop + r * (cellH + gap);
      const rowLabel = `<text x="${padLeft - 14}" y="${(y + cellH / 2 + 4).toFixed(1)}" text-anchor="end" fill="${t.muted}" font-size="11" font-family="system-ui, sans-serif">${escapeXml(snapshot.dayparts[r] ?? '')}</text>`;
      const cells = row
        .map((val, c) => {
          const x = padLeft + c * (cellW + gap);
          const lvl = levelOf(val);
          const fill = t.heat[lvl] ?? t.heat[0];
          const labelColor = lvl >= 3 ? '#FFFFFF' : t.text;
          return `
            <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${cellW.toFixed(1)}" height="${cellH.toFixed(1)}" rx="9" fill="${fill}" />
            <text x="${(x + cellW / 2).toFixed(1)}" y="${(y + cellH / 2 + 4).toFixed(1)}" text-anchor="middle" fill="${labelColor}" font-size="10.5" font-weight="600" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">${escapeXml(formatCompact(val))}</text>
          `;
        })
        .join('');
      return rowLabel + cells;
    })
    .join('');

  const legendBoxes = [0, 1, 2, 3, 4]
    .map(
      (lvl, idx) =>
        `<rect x="${idx * 18}" y="0" width="14" height="14" rx="4" fill="${t.heat[lvl]}" />`
    )
    .join('');

  const timestamp = snapshot.generatedAtIso.slice(0, 16).replace('T', ' ') + ' UTC';

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
    <rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="20" fill="${t.bg}" stroke="${t.border}" stroke-width="1" />
    <text x="32" y="38" fill="${t.text}" font-size="18" font-weight="700" font-family="system-ui, -apple-system, Segoe UI, sans-serif">Audience Peak Hours</text>
    <text x="32" y="58" fill="${t.muted}" font-size="12" font-family="system-ui, -apple-system, Segoe UI, sans-serif">Cairo · Riyadh · Dubai Engagement Density · ${escapeXml(snapshot.scopeLabel)}</text>

    <g transform="translate(${width - 178}, 28)">
      <text x="-10" y="11" text-anchor="end" fill="${t.faint}" font-size="10.5" font-family="ui-monospace, monospace">0</text>
      ${legendBoxes}
      <text x="98" y="11" fill="${t.faint}" font-size="10.5" font-family="ui-monospace, monospace">${escapeXml(formatCompact(maxVal))}+</text>
    </g>

    ${colHeaders}
    ${gridCells}

    <text x="32" y="${height - 14}" fill="${t.faint}" font-size="10.5" font-family="system-ui, sans-serif">Qeshawy Modern Growth Lab · Live Analytics Export</text>
    <text x="${width - 32}" y="${height - 14}" text-anchor="end" fill="${t.faint}" font-size="10.5" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">${escapeXml(timestamp)}</text>
  </svg>`;

  return { svg, width, height };
}

function describeDonutArc(
  cx: number,
  cy: number,
  radius: number,
  startDeg: number,
  endDeg: number
): string {
  const rad = (deg: number) => ((deg - 90) * Math.PI) / 180;
  const sx = cx + radius * Math.cos(rad(startDeg));
  const sy = cy + radius * Math.sin(rad(startDeg));
  const ex = cx + radius * Math.cos(rad(endDeg));
  const ey = cy + radius * Math.sin(rad(endDeg));
  const largeArc = endDeg - startDeg > 180 ? 1 : 0;
  return `M ${sx.toFixed(2)} ${sy.toFixed(2)} A ${radius} ${radius} 0 ${largeArc} 1 ${ex.toFixed(2)} ${ey.toFixed(2)}`;
}

export function buildChannelDonutSvg(
  snapshot: AnalyticsReportSnapshot,
  theme: 'light' | 'dark' = 'light'
): { svg: string; width: number; height: number } {
  const width = 640;
  const height = 340;
  const t = getThemeTokens(theme);
  const parts = snapshot.channelParts;
  const safeTotal = Math.max(1, snapshot.channelTotal);

  const topPart = parts.reduce(
    (best, cur) => (cur.value > best.value ? cur : best),
    parts[0] ?? { label: 'Channels', value: 0 }
  );
  const topPct = Math.round((topPart.value / safeTotal) * 100);

  const cx = 486;
  const cy = 178;
  const r = 76;
  let angleAcc = 0;
  const gapDeg = 3;

  const arcs = parts
    .map((part, idx) => {
      const sweep = (part.value / safeTotal) * 360;
      const start = angleAcc + gapDeg / 2;
      const end = angleAcc + Math.max(gapDeg + 1, sweep) - gapDeg / 2;
      angleAcc += sweep;
      const color = CHANNEL_COLORS[idx % CHANNEL_COLORS.length];
      if (sweep < 2) return '';
      return `<path d="${describeDonutArc(cx, cy, r, start, Math.min(start + 357, end))}" fill="none" stroke="${color}" stroke-width="24" stroke-linecap="butt" />`;
    })
    .join('');

  const legend = parts
    .map((part, idx) => {
      const y = 148 + idx * 32;
      const color = CHANNEL_COLORS[idx % CHANNEL_COLORS.length];
      const share = Math.round((part.value / safeTotal) * 100);
      return `
        <rect x="32" y="${y - 10}" width="11" height="11" rx="3" fill="${color}" />
        <text x="52" y="${y}" fill="${t.text}" font-size="12.5" font-weight="600" font-family="system-ui, sans-serif">${escapeXml(part.label)}</text>
        <text x="278" y="${y}" text-anchor="end" fill="${t.text}" font-size="12.5" font-weight="700" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">${escapeXml(formatCompact(part.value))}</text>
        <text x="324" y="${y}" text-anchor="end" fill="${t.faint}" font-size="11.5" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">${share}%</text>
      `;
    })
    .join('');

  const deltaSign = snapshot.channelDelta >= 0 ? '+' : '-';
  const deltaPct = `${deltaSign}${(Math.abs(snapshot.channelDelta) * 100).toFixed(1)}% vs last month`;
  const timestamp = snapshot.generatedAtIso.slice(0, 16).replace('T', ' ') + ' UTC';

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
    <rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="20" fill="${t.bg}" stroke="${t.border}" stroke-width="1" />
    <text x="32" y="38" fill="${t.text}" font-size="18" font-weight="700" font-family="system-ui, -apple-system, Segoe UI, sans-serif">Channel Reach Split</text>
    <text x="32" y="76" fill="${t.text}" font-size="28" font-weight="800" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">${escapeXml(formatNumber(snapshot.channelTotal))}</text>
    <text x="32" y="98" fill="${t.primary}" font-size="12" font-weight="600" font-family="system-ui, sans-serif">${escapeXml(deltaPct)}</text>

    ${legend}

    <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${t.well}" stroke-width="24" />
    ${arcs}
    <text x="${cx}" y="${cy + 4}" text-anchor="middle" fill="${t.text}" font-size="26" font-weight="800" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">${topPct}%</text>
    <text x="${cx}" y="${cy + 24}" text-anchor="middle" fill="${t.faint}" font-size="11.5" font-family="system-ui, sans-serif">${escapeXml(topPart.label.slice(0, 18))}</text>

    <text x="32" y="${height - 14}" fill="${t.faint}" font-size="10.5" font-family="system-ui, sans-serif">Qeshawy Modern Growth Lab · Live Analytics Export</text>
    <text x="${width - 32}" y="${height - 14}" text-anchor="end" fill="${t.faint}" font-size="10.5" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">${escapeXml(timestamp)}</text>
  </svg>`;

  return { svg, width, height };
}

export function buildGrowthGaugeSvg(
  snapshot: AnalyticsReportSnapshot
): { svg: string; width: number; height: number } {
  const width = 560;
  const height = 340;
  const score = Math.max(0, Math.min(100, Math.round(snapshot.growthScore)));
  const cx = 280;
  const cy = 210;
  const r = 108;
  const theta = Math.PI - (score / 100) * Math.PI;
  const kx = cx + r * Math.cos(theta);
  const ky = cy - r * Math.sin(theta);

  const ticks = Array.from({ length: 25 }, (_, i) => {
    const a = Math.PI - (i / 24) * Math.PI;
    const lit = i <= Math.round((score / 100) * 24);
    const x1 = cx + 128 * Math.cos(a);
    const y1 = cy - 128 * Math.sin(a);
    const x2 = cx + 140 * Math.cos(a);
    const y2 = cy - 140 * Math.sin(a);
    return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#34D399" stroke-width="2.4" stroke-linecap="round" opacity="${lit ? '0.9' : '0.18'}" />`;
  }).join('');

  const arcBg = `M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`;
  const arcVal = `M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${kx.toFixed(2)} ${ky.toFixed(2)}`;
  const deltaText = `${snapshot.growthScoreDelta >= 0 ? '+' : '-'}${Math.abs(snapshot.growthScoreDelta)} pts`;
  const timestamp = snapshot.generatedAtIso.slice(0, 16).replace('T', ' ') + ' UTC';

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
    <defs>
      <linearGradient id="qshGaugeGrad" x1="0" x2="1" y1="0" y2="0">
        <stop offset="0%" stop-color="#38BDF8" />
        <stop offset="55%" stop-color="#10B981" />
        <stop offset="100%" stop-color="#34D399" />
      </linearGradient>
    </defs>
    <rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="20" fill="#0F172A" stroke="#1E293B" stroke-width="1" />
    <text x="32" y="38" fill="#F8FAFC" font-size="18" font-weight="700" font-family="system-ui, -apple-system, Segoe UI, sans-serif">Growth Lab Readiness</text>
    <text x="32" y="58" fill="#94A3B8" font-size="12" font-family="system-ui, sans-serif">${snapshot.connectedAccountsCount} live OAuth channel(s) · ${escapeXml(snapshot.scopeLabel)}</text>

    ${ticks}
    <path d="${arcBg}" fill="none" stroke="#1E293B" stroke-width="20" stroke-linecap="round" />
    <path d="${arcVal}" fill="none" stroke="url(#qshGaugeGrad)" stroke-width="20" stroke-linecap="round" />
    <circle cx="${kx.toFixed(2)}" cy="${ky.toFixed(2)}" r="12" fill="#0F172A" stroke="#34D399" stroke-width="3.5" />
    <circle cx="${kx.toFixed(2)}" cy="${ky.toFixed(2)}" r="4.5" fill="#34D399" />

    <text x="${cx}" y="${cy - 18}" text-anchor="middle" fill="#FFFFFF" font-size="46" font-weight="800" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">${score}</text>
    <text x="${cx}" y="${cy + 34}" text-anchor="middle" fill="#34D399" font-size="13" font-weight="700" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">${escapeXml(deltaText)} · of 100 Growth Index</text>

    <text x="32" y="${height - 16}" fill="#64748B" font-size="10.5" font-family="system-ui, sans-serif">Qeshawy Modern Growth Lab · Live Analytics Export</text>
    <text x="${width - 32}" y="${height - 16}" text-anchor="end" fill="#64748B" font-size="10.5" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">${escapeXml(timestamp)}</text>
  </svg>`;

  return { svg, width, height };
}

export function buildChartSvgById(
  chartId: AnalyticsChartId,
  snapshot: AnalyticsReportSnapshot,
  theme: 'light' | 'dark' = 'light'
): { svg: string; width: number; height: number; baseFilename: string } {
  const scopeSlug = sanitizeExportFilename(snapshot.scope);
  const rangeSlug = sanitizeExportFilename(
    snapshot.dateRange && snapshot.dateRange !== 'ytd'
      ? snapshot.dateRange
      : String(snapshot.year)
  );
  if (chartId === 'gauge') {
    const res = buildGrowthGaugeSvg(snapshot);
    return {
      ...res,
      baseFilename: `qeshawy-growth-readiness-${scopeSlug}-${rangeSlug}`,
    };
  }
  if (chartId === 'audience') {
    const res = buildAudienceChartSvg(snapshot, theme);
    return {
      ...res,
      baseFilename: `qeshawy-monthly-audience-${scopeSlug}-${rangeSlug}`,
    };
  }
  if (chartId === 'heatmap') {
    const res = buildHeatmapSvg(snapshot, theme);
    return {
      ...res,
      baseFilename: `qeshawy-peak-hours-${scopeSlug}-${rangeSlug}`,
    };
  }
  const res = buildChannelDonutSvg(snapshot, theme);
  return {
    ...res,
    baseFilename: `qeshawy-channel-split-${scopeSlug}-${rangeSlug}`,
  };
}

/* ============================================================================
   2. BROWSER RASTERIZATION & FILE DOWNLOAD UTILITIES
   ============================================================================ */

export async function rasterizeSvgToDataUrl(
  svgString: string,
  width: number,
  height: number,
  options: {
    scale?: number;
    mime?: 'image/png' | 'image/jpeg';
    quality?: number;
    backgroundColor?: string;
  } = {}
): Promise<string> {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    throw new Error('SVG rasterization requires a browser environment');
  }
  const {
    scale = 2,
    mime = 'image/png',
    quality = 0.94,
    backgroundColor,
  } = options;

  const encoded = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgString)}`;
  const img = new Image();
  img.decoding = 'async';

  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = () => reject(new Error('Failed to load SVG into image'));
    img.src = encoded;
  });

  const canvas = document.createElement('canvas');
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context unavailable');
  }
  ctx.scale(scale, scale);
  if (backgroundColor || mime === 'image/jpeg') {
    ctx.fillStyle = backgroundColor || '#FFFFFF';
    ctx.fillRect(0, 0, width, height);
  }
  ctx.drawImage(img, 0, 0, width, height);
  return mime === 'image/jpeg'
    ? canvas.toDataURL('image/jpeg', quality)
    : canvas.toDataURL('image/png');
}

export async function rasterizeSvgToPngDataUrl(
  svgString: string,
  width: number,
  height: number,
  scale = 2
): Promise<string> {
  return rasterizeSvgToDataUrl(svgString, width, height, {
    scale,
    mime: 'image/png',
  });
}

function dataUrlToBlob(dataUrl: string): Blob {
  const [header, base64] = dataUrl.split(',');
  const mimeMatch = header.match(/data:([^;]+);base64/);
  const mime = mimeMatch ? mimeMatch[1] : 'image/png';
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: mime });
}

function triggerBlobDownload(blob: Blob, filename: string): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export async function exportDashboardChart(
  chartId: AnalyticsChartId,
  format: AnalyticsExportFormat,
  snapshot: AnalyticsReportSnapshot,
  theme: 'light' | 'dark' = 'light'
): Promise<string> {
  const { svg, width, height, baseFilename } = buildChartSvgById(
    chartId,
    snapshot,
    theme
  );

  if (format === 'svg') {
    const filename = `${baseFilename}.svg`;
    triggerBlobDownload(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }), filename);
    return filename;
  }

  const pngDataUrl = await rasterizeSvgToPngDataUrl(svg, width, height, 2);
  const blob = dataUrlToBlob(pngDataUrl);
  const filename = `${baseFilename}.png`;
  triggerBlobDownload(blob, filename);
  return filename;
}

/* ============================================================================
   3. EXECUTIVE MULTI-PAGE PDF REPORT GENERATOR (jsPDF)
   ============================================================================ */

export function buildAnalyticsPdfDocument(
  snapshot: AnalyticsReportSnapshot,
  options: AnalyticsPdfOptions = DEFAULT_PDF_OPTIONS,
  chartImages: Partial<Record<AnalyticsChartId, string>> = {}
): jsPDF {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'pt',
    format: 'a4',
    compress: true,
  });

  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const margin = 36;
  const contentW = pageW - margin * 2;
  let y = 0;

  const drawFooter = (pageNum: number) => {
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.75);
    doc.line(margin, pageH - 36, pageW - margin, pageH - 36);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(100, 116, 139);
    doc.text(
      'Qeshawy Modern Growth Lab | Special Course Academy | Cairo - Riyadh - Dubai',
      margin,
      pageH - 22
    );
    doc.text(`Page ${pageNum}`, pageW - margin, pageH - 22, { align: 'right' });
  };

  let currentPage = 1;

  const ensureSpace = (neededHeight: number) => {
    if (y + neededHeight <= pageH - 52) return;
    drawFooter(currentPage);
    doc.addPage();
    currentPage += 1;
    y = margin;
  };

  // --- PAGE 1 EXECUTIVE HEADER BANNER ---
  doc.setFillColor(15, 23, 42); // #0F172A
  doc.rect(0, 0, pageW, 108, 'F');
  doc.setFillColor(16, 185, 129); // #10B981
  doc.rect(0, 104, pageW, 4, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(52, 211, 153);
  doc.text('QESHAWY MODERN GROWTH LAB  |  EXECUTIVE ANALYTICS REPORT', margin, 32);

  doc.setFontSize(19);
  doc.setTextColor(255, 255, 255);
  const safeTitle = toPdfSafeText(
    snapshot.reportTitle,
    'Growth & Social Analytics Report'
  );
  doc.text(safeTitle.slice(0, 56), margin, 58);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(203, 213, 225);
  const generatedLabel = snapshot.generatedAtIso.slice(0, 16).replace('T', ' ') + ' UTC';
  const periodLabel = snapshot.dateRangeLabel
    ? snapshot.dateRangeLabel
    : `${snapshot.year}${snapshot.isCurrentYear ? ' YTD' : ''}`;
  doc.text(
    `Scope: ${toPdfSafeText(snapshot.scopeLabel)}  |  Range: ${toPdfSafeText(periodLabel)}  |  Prepared by: ${toPdfSafeText(snapshot.ownerName, 'Admin')}`,
    margin,
    80
  );
  doc.text(`Generated: ${generatedLabel}`, pageW - margin, 80, { align: 'right' });

  y = 128;

  // --- EXECUTIVE NOTES (IF PROVIDED) ---
  const notesSafe = snapshot.executiveNotes?.trim()
    ? toPdfSafeText(snapshot.executiveNotes, '')
    : '';
  if (notesSafe) {
    const lines = doc.splitTextToSize(notesSafe, contentW - 24) as string[];
    const boxH = Math.max(44, 24 + lines.length * 13);
    ensureSpace(boxH + 14);
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(margin, y, contentW, boxH, 8, 8, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(5, 150, 105);
    doc.text('EXECUTIVE COMMENTARY', margin + 12, y + 16);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(51, 65, 85);
    doc.text(lines, margin + 12, y + 31);
    y += boxH + 14;
  }

  // --- 4 KPI SUMMARY CARDS ---
  if (options.includeKpis) {
    ensureSpace(88);
    const cardGap = 10;
    const cardW = (contentW - cardGap * 3) / 4;
    const cardH = 72;
    const hasSales = typeof snapshot.kpis.salesRevenueUsd === 'number';
    const kpiItems = [
      {
        label: snapshot.dateRange && snapshot.dateRange !== 'ytd' ? 'NEW FOLLOWERS' : 'TOTAL FOLLOWERS',
        value: formatNumber(snapshot.kpis.totalFollowers),
        sub: toPdfSafeText(snapshot.periodCaption || '+14.8% vs prior'),
      },
      {
        label: 'TOTAL VIEWS & REACH',
        value: formatNumber(snapshot.kpis.totalViews),
        sub: '+21.4% vs prior',
      },
      hasSales
        ? {
            label: 'COURSE SALES REVENUE',
            value: `$${formatNumber(snapshot.kpis.salesRevenueUsd ?? 0)}`,
            sub: `${formatNumber(snapshot.kpis.salesOrders ?? 0)} enrollments`,
          }
        : {
            label: 'PUBLISHED ASSETS',
            value: formatNumber(snapshot.kpis.publishedAssets),
            sub: `${snapshot.connectedAccountsCount}/5 OAuth live`,
          },
      {
        label: 'ENGAGEMENT RATE',
        value: `${snapshot.kpis.engagementRatePct.toFixed(1)}%`,
        sub: `Growth Index ${snapshot.growthScore}/100`,
      },
    ];

    kpiItems.forEach((item, idx) => {
      const cx = margin + idx * (cardW + cardGap);
      doc.setFillColor(248, 250, 252);
      doc.setDrawColor(226, 232, 240);
      doc.roundedRect(cx, y, cardW, cardH, 8, 8, 'FD');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.5);
      doc.setTextColor(100, 116, 139);
      doc.text(item.label, cx + 10, y + 18);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(16);
      doc.setTextColor(15, 23, 42);
      doc.text(item.value, cx + 10, y + 42);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(5, 150, 105);
      doc.text(item.sub, cx + 10, y + 58);
    });

    y += cardH + 18;
  }

  const pdfImageFormat = (dataUrl: string): 'JPEG' | 'PNG' =>
    dataUrl.startsWith('data:image/jpeg') ? 'JPEG' : 'PNG';

  // --- MONTHLY AUDIENCE & REACH CHART ---
  if (options.includeAudience) {
    const imgH = (contentW * 420) / 920;
    ensureSpace(imgH + 22);
    if (chartImages.audience) {
      doc.addImage(
        chartImages.audience,
        pdfImageFormat(chartImages.audience),
        margin,
        y,
        contentW,
        imgH
      );
      y += imgH + 16;
    } else {
      doc.setFillColor(248, 250, 252);
      doc.setDrawColor(226, 232, 240);
      doc.roundedRect(margin, y, contentW, 56, 8, 8, 'FD');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.setTextColor(15, 23, 42);
      doc.text(
        `Monthly Audience & Reach (${snapshot.year}): ${snapshot.months
          .slice(0, 6)
          .map((m, i) => `${m} ${snapshot.monthlySeriesK[i] ?? 0}k`)
          .join(' | ')}`,
        margin + 12,
        y + 32
      );
      y += 70;
    }
  }

  // --- GROWTH READINESS GAUGE + CHANNEL SPLIT SIDE BY SIDE ---
  if (options.includeGauge || options.includeChannels) {
    const pairGap = 12;
    const both = options.includeGauge && options.includeChannels;
    const rowH = both ? 168 : 210;
    ensureSpace(rowH + 18);

    if (both) {
      const leftW = contentW * 0.44;
      const rightW = contentW - leftW - pairGap;
      if (chartImages.gauge) {
        doc.addImage(
          chartImages.gauge,
          pdfImageFormat(chartImages.gauge),
          margin,
          y,
          leftW,
          rowH
        );
      }
      if (chartImages.channels) {
        doc.addImage(
          chartImages.channels,
          pdfImageFormat(chartImages.channels),
          margin + leftW + pairGap,
          y,
          rightW,
          rowH
        );
      }
      y += rowH + 16;
    } else if (options.includeGauge && chartImages.gauge) {
      const w = Math.min(contentW, 340);
      doc.addImage(
        chartImages.gauge,
        pdfImageFormat(chartImages.gauge),
        margin,
        y,
        w,
        (w * 340) / 560
      );
      y += (w * 340) / 560 + 16;
    } else if (options.includeChannels && chartImages.channels) {
      const w = Math.min(contentW, 420);
      doc.addImage(
        chartImages.channels,
        pdfImageFormat(chartImages.channels),
        margin,
        y,
        w,
        (w * 340) / 640
      );
      y += (w * 340) / 640 + 16;
    }
  }

  // --- AUDIENCE PEAK HOURS HEATMAP ---
  if (options.includeHeatmap) {
    const imgH = (contentW * 340) / 820;
    ensureSpace(imgH + 18);
    if (chartImages.heatmap) {
      doc.addImage(
        chartImages.heatmap,
        pdfImageFormat(chartImages.heatmap),
        margin,
        y,
        contentW,
        imgH
      );
      y += imgH + 16;
    }
  }

  // --- CONNECTED SOCIAL PLATFORMS TABLE ---
  if (options.includePlatformsTable) {
    const tableH = 38 + snapshot.platforms.length * 24 + 14;
    ensureSpace(tableH);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11.5);
    doc.setTextColor(15, 23, 42);
    doc.text('Connected Social Media Accounts & Channel Performance', margin, y + 12);
    y += 22;

    // Header row
    doc.setFillColor(15, 23, 42);
    doc.roundedRect(margin, y, contentW, 24, 5, 5, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(255, 255, 255);

    const cols = [
      { label: 'Platform', x: margin + 10 },
      { label: 'Status', x: margin + 132 },
      { label: 'Account', x: margin + 206 },
      { label: 'Followers', x: margin + 332 },
      { label: 'Views', x: margin + 402 },
      { label: 'Posts', x: margin + 458 },
      { label: 'Eng. %', x: margin + 494 },
    ];
    cols.forEach((c) => doc.text(c.label, c.x, y + 15));
    y += 26;

    snapshot.platforms.forEach((p, idx) => {
      if (idx % 2 === 0) {
        doc.setFillColor(248, 250, 252);
        doc.rect(margin, y, contentW, 22, 'F');
      }
      doc.setDrawColor(226, 232, 240);
      doc.line(margin, y + 22, margin + contentW, y + 22);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.setTextColor(15, 23, 42);
      doc.text(toPdfSafeText(p.displayName), cols[0].x, y + 14);

      doc.setFont('helvetica', 'bold');
      if (p.connected) {
        doc.setTextColor(5, 150, 105);
      } else {
        doc.setTextColor(100, 116, 139);
      }
      doc.text(p.connected ? 'Live OAuth' : 'Standby', cols[1].x, y + 14);

      doc.setFont('helvetica', 'normal');
      doc.setTextColor(71, 85, 105);
      doc.text(
        toPdfSafeText(p.accountName || 'Not linked', '-').slice(0, 20),
        cols[2].x,
        y + 14
      );
      doc.text(formatCompact(p.followers), cols[3].x, y + 14);
      doc.text(formatCompact(p.views), cols[4].x, y + 14);
      doc.text(String(p.postsCount), cols[5].x, y + 14);
      doc.text(`${p.engagementRate.toFixed(1)}%`, cols[6].x, y + 14);
      y += 22;
    });
  }

  drawFooter(currentPage);
  return doc;
}

export async function generateAndDownloadAnalyticsPdf(
  snapshot: AnalyticsReportSnapshot,
  options: AnalyticsPdfOptions = DEFAULT_PDF_OPTIONS
): Promise<string> {
  const chartImages: Partial<Record<AnalyticsChartId, string>> = {};

  const chartJobs: Array<{ id: AnalyticsChartId; enabled: boolean }> = [
    { id: 'gauge', enabled: options.includeGauge },
    { id: 'audience', enabled: options.includeAudience },
    { id: 'channels', enabled: options.includeChannels },
    { id: 'heatmap', enabled: options.includeHeatmap },
  ];

  await Promise.all(
    chartJobs
      .filter((job) => job.enabled)
      .map(async (job) => {
        const { svg, width, height } = buildChartSvgById(
          job.id,
          snapshot,
          'light'
        );
        // Embed crisp 2x JPEG images directly into jsPDF (zero JS PNG re-encoding overhead)
        chartImages[job.id] = await rasterizeSvgToDataUrl(svg, width, height, {
          scale: 2,
          mime: 'image/jpeg',
          quality: 0.94,
          backgroundColor: '#FFFFFF',
        });
      })
  );

  const doc = buildAnalyticsPdfDocument(snapshot, options, chartImages);
  const rangeSlug =
    snapshot.dateRange && snapshot.dateRange !== 'ytd'
      ? snapshot.dateRange
      : String(snapshot.year);
  const filename = `${sanitizeExportFilename(
    `qeshawy-analytics-report-${snapshot.scope}-${rangeSlug}`
  )}.pdf`;

  const blob = doc.output('blob');
  triggerBlobDownload(blob, filename);
  return filename;
}
