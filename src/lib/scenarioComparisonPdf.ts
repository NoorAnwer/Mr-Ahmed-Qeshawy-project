import { jsPDF } from 'jspdf';
import { CurrencyCode, formatCurrencyAmount } from './pricing';
import type {
  BudgetScenarioSlot,
  ScenarioComparisonAnalysis,
} from './growthLabTools';
import { sanitizeExportFilename } from './adminAnalyticsExport';

export interface ScenarioPdfExportOptions {
  preparedFor?: string;
  generatedAtIso?: string;
  chartImageDataUrl?: string;
  includeRecommendations?: boolean;
}

export interface ScenarioPdfSummaryData {
  filename: string;
  scenarioALabel: string;
  scenarioBLabel: string;
  verdictHeadline: string;
  verdictDetail: string;
  recommendations: string[];
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function formatCompactTick(value: number): string {
  const abs = Math.abs(value);
  const sign = value < 0 ? '-' : '';
  if (abs >= 1_000_000) return `${sign}${(abs / 1_000_000).toFixed(1)}M`;
  if (abs >= 1_000) return `${sign}${Math.round(abs / 1_000)}k`;
  return `${sign}${Math.round(abs)}`;
}

/**
 * Formats currency values cleanly in pure ASCII for standard jsPDF Helvetica fonts
 * (e.g. "USD 3,500", "SAR 25,000", "EGP 55,000", "AED 18,000").
 */
export function formatPdfCurrency(
  amount: number,
  currency: CurrencyCode,
  signed = false
): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  const rounded = Math.round(Math.abs(safe)).toLocaleString('en-US');
  const sign = safe < -0.5 ? '-' : signed && safe > 0.5 ? '+' : '';
  if (currency === 'USD') {
    return `${sign}$${rounded}`;
  }
  return `${sign}${currency} ${rounded}`;
}

export function formatPdfPercentDelta(pct: number | null): string {
  if (pct === null || !Number.isFinite(pct)) return 'N/A';
  const rounded = Math.round(pct);
  if (rounded === 0) return '0%';
  return `${rounded > 0 ? '+' : ''}${rounded}%`;
}

/**
 * Produces a clean, PDF-safe label for Scenario A or B, translating common Arabic
 * preset keywords into executive English labels while preserving custom Latin text.
 */
export function toScenarioPdfLabel(
  slot: 'A' | 'B',
  rawName: string
): string {
  const trimmed = rawName.trim();
  const knownHints: Array<[RegExp, string]> = [
    [/التجارة الإلكترونية|E-?com/i, 'E-Commerce'],
    [/توليد عملاء|B2B/i, 'B2B Lead Gen'],
    [/البرمجيات السحابية|SaaS/i, 'SaaS'],
    [/القاهرة|Cairo/i, 'Cairo'],
    [/الرياض|Riyadh/i, 'Riyadh'],
    [/دبي|Dubai/i, 'Dubai'],
    [/توسيع|التوسع|Scaling/i, 'Scaling Plan'],
    [/الحملة الحالية|Baseline/i, 'Current Campaign'],
    [/نسخة من/i, 'Cloned Baseline'],
    [/مخصّصة|Custom/i, 'Custom Budget'],
  ];

  // Check if the user typed a meaningful custom ASCII name (beyond just "A"/"B")
  const asciiOnly = trimmed
    .replace(/[–—]/g, '-')
    .replace(/×/g, 'x')
    .replace(/[^\x20-\x7E]/g, '')
    .replace(/^[-:|/\s]+|[-:|/\s]+$/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim();

  const matchedTags = knownHints
    .filter(([pattern]) => pattern.test(trimmed))
    .map(([, label]) => label);

  if (matchedTags.length > 0) {
    const multMatch = trimmed.match(/[x×]\s*([0-9]+(?:\.[0-9]+)?)/i);
    const multSuffix = multMatch ? ` (x${multMatch[1]})` : '';
    return `Scenario ${slot} - ${matchedTags.slice(0, 2).join(' ')}${multSuffix}`;
  }

  if (asciiOnly.length >= 3 && !/^[AB]$/i.test(asciiOnly)) {
    const hasPrefix = new RegExp(`^Scenario\\s+${slot}\\b`, 'i').test(asciiOnly);
    return hasPrefix ? asciiOnly.slice(0, 42) : `Scenario ${slot} - ${asciiOnly.slice(0, 32)}`;
  }

  return slot === 'A' ? 'Scenario A - Baseline Budget' : 'Scenario B - Comparison Budget';
}

function toAsciiSafe(text: string, fallback = '-'): string {
  const cleaned = text
    .replace(/[–—]/g, '-')
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/×/g, 'x')
    .replace(/·/g, ' | ')
    .replace(/[^\x20-\x7E]/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
  return cleaned || fallback;
}

/**
 * Generates executive English verdict & actionable media buying recommendations
 * derived deterministically from the two saved ROAS scenarios.
 */
export function buildScenarioExecutiveNarrative(
  scenarioA: BudgetScenarioSlot,
  scenarioB: BudgetScenarioSlot,
  analysis: ScenarioComparisonAnalysis
): ScenarioPdfSummaryData {
  const cur = analysis.displayCurrency;
  const labelA = toScenarioPdfLabel('A', scenarioA.name);
  const labelB = toScenarioPdfLabel('B', scenarioB.name);
  const absProfitDiff = formatPdfCurrency(Math.abs(analysis.netProfitDelta), cur);

  let verdictHeadline: string;
  let verdictDetail: string;

  if (analysis.winner === 'B') {
    verdictHeadline = `${labelB} outperforms by +${absProfitDiff} Net Profit`;
    verdictDetail =
      analysis.roasDelta >= 0
        ? `Scenario B delivers higher net profit (${formatPdfCurrency(scenarioB.result.netProfit, scenarioB.input.currency)}) alongside stronger ROAS (${scenarioB.result.roas.toFixed(2)}x vs ${scenarioA.result.roas.toFixed(2)}x), making it the optimal allocation.`
        : `Even with slightly lower ROAS (${scenarioB.result.roas.toFixed(2)}x vs ${scenarioA.result.roas.toFixed(2)}x), Scenario B's budget scale captures +${absProfitDiff} more actual bottom-line profit.`;
  } else if (analysis.winner === 'A') {
    verdictHeadline = `${labelA} outperforms by +${absProfitDiff} Net Profit`;
    verdictDetail =
      analysis.adSpendDelta > 0
        ? `Scaling spend in Scenario B eroded contribution margin through higher CAC pressure. Protect Scenario A's ${scenarioA.result.roas.toFixed(2)}x efficiency before increasing daily budgets.`
        : `Scenario A generates superior net profit (${formatPdfCurrency(scenarioA.result.netProfit, scenarioA.input.currency)}) with healthier capital efficiency.`;
  } else {
    verdictHeadline = 'Both Media Buying Budgets Perform Equally on Net Profit';
    verdictDetail =
      'Bottom-line profitability is nearly identical. Favor the scenario with lower CAC, stronger break-even ROAS headroom, or higher LTV:CAC payback velocity.';
  }

  const winnerSlot =
    analysis.winner === 'B' ? scenarioB : scenarioA;
  const recommendations: string[] = [];

  // 1. Break-even ROAS headroom insight
  const roasHeadroom = winnerSlot.result.roas - winnerSlot.result.breakEvenRoas;
  if (roasHeadroom >= 0.75) {
    recommendations.push(
      `Strong Scaling Headroom: ${winnerSlot.slot === 'A' ? 'Scenario A' : 'Scenario B'} beats break-even ROAS (${winnerSlot.result.breakEvenRoas.toFixed(2)}x) by +${roasHeadroom.toFixed(2)}x. Increase budget in 15%-20% weekly increments while monitoring CPA.`
    );
  } else if (roasHeadroom >= 0) {
    recommendations.push(
      `Tight Break-Even Margin: ROAS (${winnerSlot.result.roas.toFixed(2)}x) sits close to break-even (${winnerSlot.result.breakEvenRoas.toFixed(2)}x). Test new creative hooks and raise AOV via bundles before scaling ad spend.`
    );
  } else {
    recommendations.push(
      `Negative Contribution Alert: Current ROAS (${winnerSlot.result.roas.toFixed(2)}x) is below break-even (${winnerSlot.result.breakEvenRoas.toFixed(2)}x). Pause unprofitable ad sets and audit landing page conversion rate immediately.`
    );
  }

  // 2. CAC vs Max Allowable CAC insight
  if (winnerSlot.result.maxAllowableCac > 0) {
    const cacRatio = (winnerSlot.result.cac / winnerSlot.result.maxAllowableCac) * 100;
    recommendations.push(
      `CAC Ceiling Discipline: Actual CAC (${formatPdfCurrency(winnerSlot.result.cac, winnerSlot.input.currency)}) uses ${Math.round(cacRatio)}% of your max allowable CAC (${formatPdfCurrency(winnerSlot.result.maxAllowableCac, winnerSlot.input.currency)}). Set automated ad rules to pause ad sets exceeding this threshold.`
    );
  }

  // 3. LTV:CAC insight
  if (winnerSlot.result.ltvToCac >= 3) {
    recommendations.push(
      `Healthy LTV:CAC Ratio (${winnerSlot.result.ltvToCac.toFixed(2)}x): Unit economics exceed the 3.0x growth benchmark, enabling confident customer acquisition reinvestment across Meta, TikTok, and Google Ads.`
    );
  } else {
    recommendations.push(
      `LTV Expansion Opportunity (${winnerSlot.result.ltvToCac.toFixed(2)}x): Strengthen post-purchase WhatsApp/email retention flows to lift repeat orders and push LTV:CAC above the 3.0x target.`
    );
  }

  const filename = `${sanitizeExportFilename(
    `qeshawy-roas-comparison-${cur.toLowerCase()}`,
    'qeshawy-roas-comparison'
  )}.pdf`;

  return {
    filename,
    scenarioALabel: labelA,
    scenarioBLabel: labelB,
    verdictHeadline,
    verdictDetail,
    recommendations,
  };
}

/**
 * Builds a crisp standalone SVG Grouped Bar Chart comparing Scenario A vs Scenario B
 * across Ad Spend, Revenue, Gross Profit, and Net Profit (for high-res PDF embedding).
 */
export function buildScenarioComparisonChartSvg(
  scenarioA: BudgetScenarioSlot,
  scenarioB: BudgetScenarioSlot,
  analysis: ScenarioComparisonAnalysis
): { svg: string; width: number; height: number } {
  const width = 920;
  const height = 380;
  const cur = analysis.displayCurrency;
  const rowLabels: Record<string, string> = {
    adSpend: 'Ad Spend',
    revenue: 'Revenue',
    grossProfit: 'Gross Profit',
    netProfit: 'Net Profit',
  };

  const rows = analysis.chartRows.map((r) => ({
    label: rowLabels[r.id] ?? r.id,
    a: r.scenarioA,
    b: r.scenarioB,
  }));

  const allVals = rows.flatMap((r) => [r.a, r.b, 0]);
  const rawMax = Math.max(...allVals, 100);
  const rawMin = Math.min(...allVals, 0);
  const rangeSpan = Math.max(100, rawMax - rawMin);
  const maxVal = rawMax + rangeSpan * 0.14;
  const minVal = rawMin < 0 ? rawMin - rangeSpan * 0.12 : 0;
  const totalSpan = Math.max(1, maxVal - minVal);

  const padLeft = 78;
  const padRight = 32;
  const padTop = 74;
  const padBottom = 56;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const yOf = (val: number) => padTop + plotH * (1 - (val - minVal) / totalSpan);
  const zeroY = yOf(0);

  const gridLines = Array.from({ length: 5 }, (_, idx) => {
    const val = minVal + (totalSpan * (4 - idx)) / 4;
    const y = yOf(val);
    return `
      <line x1="${padLeft}" y1="${y.toFixed(1)}" x2="${width - padRight}" y2="${y.toFixed(1)}" stroke="#E2E8F0" stroke-dasharray="4 4" stroke-width="1" />
      <text x="${padLeft - 12}" y="${(y + 4).toFixed(1)}" text-anchor="end" fill="#64748B" font-size="11" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">${escapeXml(formatCompactTick(val))}</text>
    `;
  }).join('');

  const groupW = plotW / Math.max(1, rows.length);
  const barW = Math.min(48, groupW * 0.28);
  const barGap = 10;

  const barsSvg = rows
    .map((row, idx) => {
      const centerX = padLeft + groupW * idx + groupW / 2;
      const ax = centerX - barGap / 2 - barW;
      const bx = centerX + barGap / 2;

      const ayVal = yOf(row.a);
      const ay = Math.min(ayVal, zeroY);
      const ah = Math.max(3, Math.abs(zeroY - ayVal));

      const byVal = yOf(row.b);
      const by = Math.min(byVal, zeroY);
      const bh = Math.max(3, Math.abs(zeroY - byVal));

      const aTextY = row.a >= 0 ? ay - 7 : ay + ah + 13;
      const bTextY = row.b >= 0 ? by - 7 : by + bh + 13;

      const bFill = row.b < 0 ? '#D97706' : '#10B981';

      return `
        <rect x="${ax.toFixed(1)}" y="${ay.toFixed(1)}" width="${barW.toFixed(1)}" height="${ah.toFixed(1)}" rx="6" fill="#0F172A" />
        <text x="${(ax + barW / 2).toFixed(1)}" y="${aTextY.toFixed(1)}" text-anchor="middle" fill="#0F172A" font-size="10.5" font-weight="700" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">${escapeXml(formatCompactTick(row.a))}</text>
        <rect x="${bx.toFixed(1)}" y="${by.toFixed(1)}" width="${barW.toFixed(1)}" height="${bh.toFixed(1)}" rx="6" fill="${bFill}" />
        <text x="${(bx + barW / 2).toFixed(1)}" y="${bTextY.toFixed(1)}" text-anchor="middle" fill="${row.b < 0 ? '#B45309' : '#059669'}" font-size="10.5" font-weight="700" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">${escapeXml(formatCompactTick(row.b))}</text>
        <text x="${centerX.toFixed(1)}" y="${height - 20}" text-anchor="middle" fill="#334155" font-size="12.5" font-weight="700" font-family="system-ui, -apple-system, Segoe UI, sans-serif">${escapeXml(row.label)}</text>
      `;
    })
    .join('');

  const labelA = toScenarioPdfLabel('A', scenarioA.name);
  const labelB = toScenarioPdfLabel('B', scenarioB.name);

  const legendA = labelA.length > 32 ? `${labelA.slice(0, 31).trimEnd()}...` : labelA;
  const legendB = labelB.length > 32 ? `${labelB.slice(0, 31).trimEnd()}...` : labelB;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <rect width="${width}" height="${height}" rx="16" fill="#FFFFFF" />
  <rect x="0.75" y="0.75" width="${width - 1.5}" height="${height - 1.5}" rx="15.5" fill="none" stroke="#E2E8F0" stroke-width="1.5" />
  <text x="28" y="34" fill="#0F172A" font-size="17" font-weight="700" font-family="system-ui, -apple-system, Segoe UI, sans-serif">Financial Flow Comparison (${escapeXml(cur)})</text>
  <text x="28" y="53" fill="#64748B" font-size="11.5" font-family="system-ui, -apple-system, Segoe UI, sans-serif">Ad Spend vs Revenue, Gross Profit &amp; Net Profit after Ads</text>
  <g transform="translate(${width - 470}, 22)">
    <rect x="0" y="2" width="12" height="12" rx="3" fill="#0F172A" />
    <text x="18" y="12" fill="#0F172A" font-size="11" font-weight="600" font-family="system-ui, -apple-system, Segoe UI, sans-serif">${escapeXml(legendA)}</text>
    <rect x="228" y="2" width="12" height="12" rx="3" fill="#10B981" />
    <text x="246" y="12" fill="#059669" font-size="11" font-weight="600" font-family="system-ui, -apple-system, Segoe UI, sans-serif">${escapeXml(legendB)}</text>
  </g>
  ${gridLines}
  <line x1="${padLeft}" y1="${zeroY.toFixed(1)}" x2="${width - padRight}" y2="${zeroY.toFixed(1)}" stroke="#94A3B8" stroke-width="1.4" />
  ${barsSvg}
</svg>`;

  return { svg, width, height };
}

/**
 * Rasterizes the comparison SVG chart to a 2x JPEG data URL in the browser
 * for crisp jsPDF embedding without external font/image latency.
 */
async function rasterizeSvgToJpegDataUrl(
  svgMarkup: string,
  width: number,
  height: number,
  scale = 2
): Promise<string | undefined> {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return undefined;
  }
  return new Promise((resolve) => {
    const svgBlob = new Blob([svgMarkup], {
      type: 'image/svg+xml;charset=utf-8',
    });
    const url = URL.createObjectURL(svgBlob);
    const img = new Image();
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(width * scale);
        canvas.height = Math.round(height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          URL.revokeObjectURL(url);
          resolve(undefined);
          return;
        }
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.scale(scale, scale);
        ctx.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.94);
        URL.revokeObjectURL(url);
        resolve(dataUrl);
      } catch {
        URL.revokeObjectURL(url);
        resolve(undefined);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(undefined);
    };
    img.src = url;
  });
}

/**
 * Pure, deterministic A4 Executive PDF Builder for Saved ROAS Scenario Comparisons (A vs B).
 * Works cleanly in both Node.js (unit tests) and Browser (downloads).
 */
export function buildScenarioComparisonPdfDocument(
  scenarioA: BudgetScenarioSlot,
  scenarioB: BudgetScenarioSlot,
  analysis: ScenarioComparisonAnalysis,
  options: ScenarioPdfExportOptions = {}
): jsPDF {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  const pageW = doc.internal.pageSize.getWidth(); // 210mm
  const pageH = doc.internal.pageSize.getHeight(); // 297mm
  const margin = 14;
  const contentW = pageW - margin * 2; // 182mm

  const narrative = buildScenarioExecutiveNarrative(scenarioA, scenarioB, analysis);
  const generatedIso = options.generatedAtIso ?? new Date().toISOString();
  const timestamp = `${generatedIso.slice(0, 16).replace('T', ' ')} UTC`;
  const preparedFor = toAsciiSafe(options.preparedFor || 'Growth Lab Guest', 'Growth Lab Guest');
  const cur = analysis.displayCurrency;

  // ─── 1. BRANDED EXECUTIVE HEADER BAND ───────────────────────────────────────
  doc.setFillColor(15, 23, 42); // #0F172A
  doc.rect(0, 0, pageW, 30, 'F');
  doc.setFillColor(16, 185, 129); // #10B981 accent bar
  doc.rect(0, 30, pageW, 1.4, 'F');

  doc.setTextColor(52, 211, 153);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.text('QESHAWY MODERN GROWTH LAB  |  ROAS & CAC SCENARIO COMPARISON REPORT', margin, 9.8);

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(15.5);
  doc.text('Media Buying Budget Comparison (A vs B)', margin, 18.8);

  doc.setTextColor(148, 163, 184);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.text(
    `Prepared for: ${preparedFor}   |   Currency: ${cur}${analysis.mixedCurrency ? ' (Normalized)' : ''}   |   Generated: ${timestamp}`,
    margin,
    25.8
  );

  let y = 35.5;

  // ─── 2. EXECUTIVE VERDICT & DELTA STRIP ─────────────────────────────────────
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(16, 185, 129);
  doc.setLineWidth(0.45);
  doc.roundedRect(margin, y, contentW, 21, 2.8, 2.8, 'FD');

  // Winner pill
  const winnerBadgeText =
    analysis.winner === 'tie' ? 'TIE RESULT' : `WINNER: SCENARIO ${analysis.winner}`;
  doc.setFillColor(16, 185, 129);
  doc.roundedRect(margin + 3.5, y + 3.2, 34, 5.2, 1.5, 1.5, 'F');
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.2);
  doc.text(winnerBadgeText, margin + 20.5, y + 6.8, { align: 'center' });

  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.text(narrative.verdictHeadline.slice(0, 82), margin + 40.5, y + 7);

  doc.setTextColor(71, 85, 105);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  const verdictLines = doc.splitTextToSize(narrative.verdictDetail, contentW - 8);
  doc.text(verdictLines.slice(0, 2), margin + 3.5, y + 12.8);

  y += 24.5;

  // 4 Executive Delta KPI Tiles
  const tileGap = 3.5;
  const tileW = (contentW - tileGap * 3) / 4;
  const deltaTiles = [
    {
      label: 'Budget Delta (B - A)',
      value: formatPdfCurrency(analysis.adSpendDelta, cur, true),
      sub: formatPdfPercentDelta(analysis.adSpendDeltaPct),
      accent: [15, 23, 42] as [number, number, number],
    },
    {
      label: 'ROAS Delta',
      value: `${analysis.roasDelta >= 0 ? '+' : ''}${analysis.roasDelta.toFixed(2)}x`,
      sub:
        analysis.betterRoasSlot === 'tie'
          ? 'Equal ROAS'
          : `Higher: Scenario ${analysis.betterRoasSlot}`,
      accent: (analysis.roasDelta >= 0 ? [5, 150, 105] : [180, 83, 9]) as [number, number, number],
    },
    {
      label: 'CAC Delta',
      value: formatPdfCurrency(analysis.cacDelta, cur, true),
      sub: formatPdfPercentDelta(analysis.cacDeltaPct),
      accent: (analysis.cacDelta <= 0 ? [5, 150, 105] : [180, 83, 9]) as [number, number, number],
    },
    {
      label: 'Net Profit Delta',
      value: formatPdfCurrency(analysis.netProfitDelta, cur, true),
      sub: formatPdfPercentDelta(analysis.netProfitDeltaPct),
      accent: (analysis.netProfitDelta >= 0 ? [5, 150, 105] : [180, 83, 9]) as [number, number, number],
    },
  ];

  deltaTiles.forEach((tile, idx) => {
    const tx = margin + idx * (tileW + tileGap);
    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.3);
    doc.roundedRect(tx, y, tileW, 17.5, 2.5, 2.5, 'FD');

    doc.setTextColor(100, 116, 139);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7);
    doc.text(tile.label, tx + 3.2, y + 5);

    doc.setTextColor(tile.accent[0], tile.accent[1], tile.accent[2]);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11.5);
    doc.text(tile.value, tx + 3.2, y + 11.2);

    doc.setTextColor(100, 116, 139);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.2);
    doc.text(tile.sub, tx + 3.2, y + 15.5);
  });

  y += 21;

  // ─── 3. SIDE-BY-SIDE SCENARIO CARDS (A vs B) ────────────────────────────────
  const cardGap = 4;
  const cardW = (contentW - cardGap) / 2;
  const cardConfigs = [
    {
      slot: scenarioA,
      label: narrative.scenarioALabel,
      badgeFill: [15, 23, 42] as [number, number, number],
      isWinner: analysis.winner === 'A',
    },
    {
      slot: scenarioB,
      label: narrative.scenarioBLabel,
      badgeFill: [5, 150, 105] as [number, number, number],
      isWinner: analysis.winner === 'B',
    },
  ];

  cardConfigs.forEach((cfg, idx) => {
    const cx = margin + idx * (cardW + cardGap);
    doc.setFillColor(cfg.isWinner ? 240 : 255, cfg.isWinner ? 253 : 255, cfg.isWinner ? 248 : 255);
    doc.setDrawColor(cfg.isWinner ? 16 : 226, cfg.isWinner ? 185 : 232, cfg.isWinner ? 129 : 240);
    doc.setLineWidth(cfg.isWinner ? 0.5 : 0.3);
    doc.roundedRect(cx, y, cardW, 29.5, 2.8, 2.8, 'FD');

    // Slot badge
    doc.setFillColor(cfg.badgeFill[0], cfg.badgeFill[1], cfg.badgeFill[2]);
    doc.roundedRect(cx + 3.2, y + 3, 6.5, 6.5, 1.5, 1.5, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.text(cfg.slot.slot, cx + 6.45, y + 7.4, { align: 'center' });

    doc.setTextColor(15, 23, 42);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.text(cfg.label.slice(0, 36), cx + 12, y + 6.8);

    doc.setTextColor(100, 116, 139);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.2);
    const statusText =
      cfg.slot.result.status === 'profitable'
        ? 'Profitable / Scalable'
        : cfg.slot.result.status === 'breakeven'
          ? 'Near Break-Even'
          : 'Below Break-Even';
    doc.text(
      `Currency: ${cfg.slot.input.currency}  |  Status: ${statusText}`,
      cx + 12,
      y + 10.6
    );

    const sCur = cfg.slot.input.currency;
    const stats = [
      ['Ad Spend', formatPdfCurrency(cfg.slot.input.adSpend, sCur)],
      ['Orders / AOV', `${cfg.slot.input.orders} / ${formatPdfCurrency(cfg.slot.input.aov, sCur)}`],
      ['ROAS / BE', `${cfg.slot.result.roas.toFixed(2)}x / ${cfg.slot.result.breakEvenRoas.toFixed(2)}x`],
      ['Net Profit', formatPdfCurrency(cfg.slot.result.netProfit, sCur)],
    ];

    stats.forEach(([k, v], sIdx) => {
      const col = sIdx % 2;
      const row = Math.floor(sIdx / 2);
      const sx = cx + 3.5 + col * (cardW / 2 - 1.5);
      const sy = y + 16 + row * 6.8;
      doc.setTextColor(100, 116, 139);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(6.8);
      doc.text(k, sx, sy);
      doc.setTextColor(15, 23, 42);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.2);
      doc.text(v, sx, sy + 3.4);
    });
  });

  y += 33;

  // ─── 4. EMBEDDED FINANCIAL FLOW GROUPED BAR CHART ───────────────────────────
  const chartBoxH = 56;
  if (options.chartImageDataUrl) {
    doc.addImage(
      options.chartImageDataUrl,
      'JPEG',
      margin,
      y,
      contentW,
      chartBoxH,
      undefined,
      'FAST'
    );
  } else {
    // Pure vector fallback for headless/Node environments (ensures chart always renders!)
    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.35);
    doc.roundedRect(margin, y, contentW, chartBoxH, 3, 3, 'FD');

    doc.setTextColor(15, 23, 42);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.text(`Financial Flow Comparison (${cur})`, margin + 5, y + 7);

    const maxBar = Math.max(
      ...analysis.chartRows.flatMap((r) => [Math.abs(r.scenarioA), Math.abs(r.scenarioB)]),
      1
    );
    const baseLineY = y + chartBoxH - 10;
    const maxPlotH = chartBoxH - 24;
    const labelsMap: Record<string, string> = {
      adSpend: 'Ad Spend',
      revenue: 'Revenue',
      grossProfit: 'Gross Profit',
      netProfit: 'Net Profit',
    };
    const slotWidth = (contentW - 16) / analysis.chartRows.length;

    doc.setDrawColor(203, 213, 225);
    doc.line(margin + 6, baseLineY, margin + contentW - 6, baseLineY);

    analysis.chartRows.forEach((row, idx) => {
      const gx = margin + 8 + idx * slotWidth + slotWidth / 2;
      const bw = 11;
      const ah = Math.max(2, (Math.max(0, row.scenarioA) / maxBar) * maxPlotH);
      const bh = Math.max(2, (Math.max(0, row.scenarioB) / maxBar) * maxPlotH);

      doc.setFillColor(15, 23, 42);
      doc.roundedRect(gx - bw - 1.5, baseLineY - ah, bw, ah, 1, 1, 'F');
      doc.setFillColor(row.scenarioB < 0 ? 217 : 16, row.scenarioB < 0 ? 119 : 185, row.scenarioB < 0 ? 6 : 129);
      doc.roundedRect(gx + 1.5, baseLineY - bh, bw, bh, 1, 1, 'F');

      doc.setTextColor(71, 85, 105);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.2);
      doc.text(labelsMap[row.id] ?? row.id, gx, baseLineY + 5, { align: 'center' });
    });
  }

  y += chartBoxH + 4;

  // ─── 5. COMPLETE SIDE-BY-SIDE METRIC DELTA MATRIX TABLE ─────────────────────
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('Complete Unit Economics & Delta Matrix (B vs A)', margin, y + 2.8);
  y += 5;

  const colWidths = [56, 40, 40, 46];
  const colX = [
    margin,
    margin + colWidths[0],
    margin + colWidths[0] + colWidths[1],
    margin + colWidths[0] + colWidths[1] + colWidths[2],
  ];

  // Header row
  doc.setFillColor(15, 23, 42);
  doc.roundedRect(margin, y, contentW, 6.8, 1.5, 1.5, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.8);
  doc.text('Metric', colX[0] + 3, y + 4.6);
  doc.text('Scenario A', colX[1] + colWidths[1] - 3, y + 4.6, { align: 'right' });
  doc.text('Scenario B', colX[2] + colWidths[2] - 3, y + 4.6, { align: 'right' });
  doc.text(`Delta (B - A, ${cur})`, colX[3] + colWidths[3] - 3, y + 4.6, { align: 'right' });
  y += 6.8;

  const curA = scenarioA.input.currency;
  const curB = scenarioB.input.currency;
  const tableRows: Array<{
    metric: string;
    aVal: string;
    bVal: string;
    delta: string;
    tone: 'neutral' | 'positive' | 'negative';
    highlight?: boolean;
  }> = [
    {
      metric: 'Monthly Ad Spend',
      aVal: formatPdfCurrency(scenarioA.input.adSpend, curA),
      bVal: formatPdfCurrency(scenarioB.input.adSpend, curB),
      delta: `${formatPdfCurrency(analysis.adSpendDelta, cur, true)} (${formatPdfPercentDelta(analysis.adSpendDeltaPct)})`,
      tone: 'neutral',
    },
    {
      metric: 'Orders / Conversions',
      aVal: scenarioA.input.orders.toLocaleString('en-US'),
      bVal: scenarioB.input.orders.toLocaleString('en-US'),
      delta: `${analysis.ordersDelta > 0 ? '+' : ''}${analysis.ordersDelta.toLocaleString('en-US')}`,
      tone: analysis.ordersDelta > 0 ? 'positive' : analysis.ordersDelta < 0 ? 'negative' : 'neutral',
    },
    {
      metric: 'Average Order Value (AOV)',
      aVal: formatPdfCurrency(scenarioA.input.aov, curA),
      bVal: formatPdfCurrency(scenarioB.input.aov, curB),
      delta: `${scenarioA.input.grossMarginPct}% vs ${scenarioB.input.grossMarginPct}% GM`,
      tone: 'neutral',
    },
    {
      metric: 'Total Revenue',
      aVal: formatPdfCurrency(scenarioA.result.revenue, curA),
      bVal: formatPdfCurrency(scenarioB.result.revenue, curB),
      delta: formatPdfCurrency(analysis.revenueDelta, cur, true),
      tone: analysis.revenueDelta > 0 ? 'positive' : analysis.revenueDelta < 0 ? 'negative' : 'neutral',
    },
    {
      metric: 'Actual ROAS (vs Break-Even)',
      aVal: `${scenarioA.result.roas.toFixed(2)}x (${scenarioA.result.breakEvenRoas.toFixed(2)}x)`,
      bVal: `${scenarioB.result.roas.toFixed(2)}x (${scenarioB.result.breakEvenRoas.toFixed(2)}x)`,
      delta: `${analysis.roasDelta >= 0 ? '+' : ''}${analysis.roasDelta.toFixed(2)}x`,
      tone: analysis.roasDelta > 0.01 ? 'positive' : analysis.roasDelta < -0.01 ? 'negative' : 'neutral',
    },
    {
      metric: 'Acquisition Cost (CAC)',
      aVal: formatPdfCurrency(scenarioA.result.cac, curA),
      bVal: formatPdfCurrency(scenarioB.result.cac, curB),
      delta: `${formatPdfCurrency(analysis.cacDelta, cur, true)} (${formatPdfPercentDelta(analysis.cacDeltaPct)})`,
      tone: analysis.cacDelta < -0.01 ? 'positive' : analysis.cacDelta > 0.01 ? 'negative' : 'neutral',
    },
    {
      metric: 'Max Allowable CAC',
      aVal: formatPdfCurrency(scenarioA.result.maxAllowableCac, curA),
      bVal: formatPdfCurrency(scenarioB.result.maxAllowableCac, curB),
      delta: 'Contribution Cap',
      tone: 'neutral',
    },
    {
      metric: 'LTV : CAC Ratio',
      aVal: `${scenarioA.result.ltvToCac.toFixed(2)}x`,
      bVal: `${scenarioB.result.ltvToCac.toFixed(2)}x`,
      delta: `${analysis.ltvToCacDelta >= 0 ? '+' : ''}${analysis.ltvToCacDelta.toFixed(2)}x`,
      tone: analysis.ltvToCacDelta > 0.01 ? 'positive' : analysis.ltvToCacDelta < -0.01 ? 'negative' : 'neutral',
    },
    {
      metric: 'Net Profit After Ads',
      aVal: formatPdfCurrency(scenarioA.result.netProfit, curA),
      bVal: formatPdfCurrency(scenarioB.result.netProfit, curB),
      delta: `${formatPdfCurrency(analysis.netProfitDelta, cur, true)} (${formatPdfPercentDelta(analysis.netProfitDeltaPct)})`,
      tone: analysis.netProfitDelta >= 0 ? 'positive' : 'negative',
      highlight: true,
    },
    {
      metric: 'Net Profit Margin %',
      aVal: `${scenarioA.result.profitMarginAfterAdsPct.toFixed(1)}%`,
      bVal: `${scenarioB.result.profitMarginAfterAdsPct.toFixed(1)}%`,
      delta: `${analysis.profitMarginDeltaPct >= 0 ? '+' : ''}${analysis.profitMarginDeltaPct.toFixed(1)} pt`,
      tone: analysis.profitMarginDeltaPct > 0.05 ? 'positive' : analysis.profitMarginDeltaPct < -0.05 ? 'negative' : 'neutral',
    },
  ];

  const rowH = 5.6;
  tableRows.forEach((row, idx) => {
    if (row.highlight) {
      doc.setFillColor(236, 253, 245);
    } else if (idx % 2 === 1) {
      doc.setFillColor(248, 250, 252);
    } else {
      doc.setFillColor(255, 255, 255);
    }
    doc.rect(margin, y, contentW, rowH, 'F');
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.18);
    doc.line(margin, y + rowH, margin + contentW, y + rowH);

    doc.setTextColor(15, 23, 42);
    doc.setFont('helvetica', row.highlight ? 'bold' : 'normal');
    doc.setFontSize(7.6);
    doc.text(row.metric, colX[0] + 3, y + 3.9);
    doc.text(row.aVal, colX[1] + colWidths[1] - 3, y + 3.9, { align: 'right' });
    doc.text(row.bVal, colX[2] + colWidths[2] - 3, y + 3.9, { align: 'right' });

    if (row.tone === 'positive') {
      doc.setTextColor(5, 150, 105);
    } else if (row.tone === 'negative') {
      doc.setTextColor(180, 83, 9);
    } else {
      doc.setTextColor(71, 85, 105);
    }
    doc.setFont('helvetica', 'bold');
    doc.text(row.delta, colX[3] + colWidths[3] - 3, y + 3.9, { align: 'right' });

    y += rowH;
  });

  // ─── 6. ACTIONABLE MEDIA BUYING RECOMMENDATIONS ─────────────────────────────
  if (options.includeRecommendations !== false) {
    y += 3.5;
    if (y > pageH - 47) {
      doc.addPage();
      y = 18;
    }

    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.3);
    doc.roundedRect(margin, y, contentW, 34, 2.5, 2.5, 'FD');

    doc.setTextColor(15, 23, 42);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.8);
    doc.text('Executive Media Buying Action Plan', margin + 4, y + 5.6);

    let ry = y + 10.2;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.4);
    narrative.recommendations.forEach((rec, rIdx) => {
      doc.setTextColor(5, 150, 105);
      doc.setFont('helvetica', 'bold');
      doc.text(`${rIdx + 1}.`, margin + 4, ry);

      doc.setTextColor(51, 65, 85);
      doc.setFont('helvetica', 'normal');
      const wrapped = doc.splitTextToSize(rec, contentW - 12);
      doc.text(wrapped.slice(0, 2), margin + 8.5, ry);
      ry += wrapped.slice(0, 2).length * 3.4 + 1.4;
    });
  }

  // ─── 7. FOOTER ACROSS ALL PAGES ─────────────────────────────────────────────
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p += 1) {
    doc.setPage(p);
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.25);
    doc.line(margin, pageH - 12, pageW - margin, pageH - 12);

    doc.setTextColor(100, 116, 139);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.text(
      `Qeshawy Modern Growth Lab  |  Special Course Academy  |  Prepared for ${preparedFor}`,
      margin,
      pageH - 7.5
    );
    doc.text(`Page ${p} of ${totalPages}`, pageW - margin, pageH - 7.5, {
      align: 'right',
    });
  }

  // Keep reference to formatCurrencyAmount to guarantee module consistency when mixed currencies appear
  void formatCurrencyAmount;

  return doc;
}

/**
 * Generates the high-resolution chart image in the browser, builds the formatted A4 PDF,
 * and triggers an instant browser download.
 */
export async function exportScenarioComparisonPdf(
  scenarioA: BudgetScenarioSlot,
  scenarioB: BudgetScenarioSlot,
  analysis: ScenarioComparisonAnalysis,
  options: Omit<ScenarioPdfExportOptions, 'chartImageDataUrl'> = {}
): Promise<ScenarioPdfSummaryData> {
  const summary = buildScenarioExecutiveNarrative(scenarioA, scenarioB, analysis);
  const { svg, width, height } = buildScenarioComparisonChartSvg(
    scenarioA,
    scenarioB,
    analysis
  );
  const chartImageDataUrl = await rasterizeSvgToJpegDataUrl(svg, width, height, 2);

  const doc = buildScenarioComparisonPdfDocument(scenarioA, scenarioB, analysis, {
    ...options,
    chartImageDataUrl,
  });

  doc.save(summary.filename);
  return summary;
}
