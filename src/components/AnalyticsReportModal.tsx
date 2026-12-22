import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  Download,
  FileText,
  Image as ImageIcon,
  Loader2,
  X,
} from 'lucide-react';
import {
  DEFAULT_PDF_OPTIONS,
  buildAudienceChartSvg,
  buildChannelDonutSvg,
  buildGrowthGaugeSvg,
  buildHeatmapSvg,
  exportDashboardChart,
  generateAndDownloadAnalyticsPdf,
  type AnalyticsChartId,
  type AnalyticsExportFormat,
  type AnalyticsExportScope,
  type AnalyticsPdfOptions,
  type AnalyticsReportSnapshot,
} from '../lib/adminAnalyticsExport';

import {
  DATE_RANGE_OPTIONS,
  type AnalyticsDateRange,
} from '../lib/adminAnalyticsRange';

interface AnalyticsReportModalProps {
  open: boolean;
  onClose: () => void;
  snapshot: AnalyticsReportSnapshot;
  theme: 'light' | 'dark';
  scope: AnalyticsExportScope;
  onScopeChange: (scope: AnalyticsExportScope) => void;
  dateRange: AnalyticsDateRange;
  onDateRangeChange: (range: AnalyticsDateRange) => void;
  yearKey: 'cur' | 'prev';
  onYearChange: (yearKey: 'cur' | 'prev') => void;
  currentYear: number;
  onNotify: (message: string) => void;
}

const SECTION_TOGGLES: Array<{
  key: keyof AnalyticsPdfOptions;
  label: string;
  desc: string;
}> = [
  {
    key: 'includeKpis',
    label: 'KPI Summary Cards',
    desc: 'Followers, views, assets & engagement rate',
  },
  {
    key: 'includeAudience',
    label: 'Monthly Audience & Reach',
    desc: '12-month bar chart with average & forecast',
  },
  {
    key: 'includeGauge',
    label: 'Growth Lab Readiness Gauge',
    desc: 'Composite OAuth & CMS readiness index',
  },
  {
    key: 'includeChannels',
    label: 'Channel Reach Split',
    desc: 'Donut breakdown across active platforms',
  },
  {
    key: 'includeHeatmap',
    label: 'Audience Peak Hours Heatmap',
    desc: 'Cairo · Riyadh · Dubai engagement density',
  },
  {
    key: 'includePlatformsTable',
    label: 'Connected Social Accounts Table',
    desc: 'Live OAuth status, reach & engagement rows',
  },
];

const QUICK_CHARTS: Array<{ id: AnalyticsChartId; label: string }> = [
  { id: 'audience', label: 'Monthly Reach' },
  { id: 'gauge', label: 'Readiness Gauge' },
  { id: 'channels', label: 'Channel Split' },
  { id: 'heatmap', label: 'Peak Hours' },
];

function svgToDataUri(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function formatNum(n: number): string {
  return Math.round(Number.isFinite(n) ? n : 0).toLocaleString('en-US');
}

export function AnalyticsReportModal({
  open,
  onClose,
  snapshot,
  theme,
  scope,
  onScopeChange,
  dateRange,
  onDateRangeChange,
  yearKey,
  onYearChange,
  currentYear,
  onNotify,
}: AnalyticsReportModalProps) {
  const [reportTitle, setReportTitle] = useState(snapshot.reportTitle);
  const [executiveNotes, setExecutiveNotes] = useState('');
  const [options, setOptions] = useState<AnalyticsPdfOptions>(DEFAULT_PDF_OPTIONS);
  const [generatingPdf, setGeneratingPdf] = useState(false);
  const [exportingChart, setExportingChart] = useState<string | null>(null);
  const [lastDownloaded, setLastDownloaded] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const effectiveSnapshot = useMemo<AnalyticsReportSnapshot>(
    () => ({
      ...snapshot,
      reportTitle: reportTitle.trim() || snapshot.reportTitle,
      executiveNotes: executiveNotes.trim() || undefined,
    }),
    [snapshot, reportTitle, executiveNotes]
  );

  // Live SVG data URIs rendered cleanly in the A4 report preview (light palette for PDF parity)
  const previewAssets = useMemo(() => {
    if (!open) return null;
    return {
      audience: svgToDataUri(buildAudienceChartSvg(effectiveSnapshot, 'light').svg),
      gauge: svgToDataUri(buildGrowthGaugeSvg(effectiveSnapshot).svg),
      channels: svgToDataUri(buildChannelDonutSvg(effectiveSnapshot, 'light').svg),
      heatmap: svgToDataUri(buildHeatmapSvg(effectiveSnapshot, 'light').svg),
    };
  }, [open, effectiveSnapshot]);

  const selectedCount = Object.values(options).filter(Boolean).length;

  const toggleOption = (key: keyof AnalyticsPdfOptions) => {
    setOptions((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleDownloadPdf = async () => {
    if (selectedCount === 0) {
      onNotify('Select at least one section to include in the PDF report.');
      return;
    }
    setGeneratingPdf(true);
    try {
      const filename = await generateAndDownloadAnalyticsPdf(
        effectiveSnapshot,
        options
      );
      setLastDownloaded(filename);
      onNotify(`Downloaded ${filename}`);
    } catch (err) {
      console.error('PDF export error:', err);
      onNotify('Could not generate PDF report. Please try again.');
    } finally {
      setGeneratingPdf(false);
    }
  };

  const handleQuickChartExport = async (
    chartId: AnalyticsChartId,
    format: AnalyticsExportFormat
  ) => {
    const busyKey = `${chartId}-${format}`;
    setExportingChart(busyKey);
    try {
      const filename = await exportDashboardChart(
        chartId,
        format,
        effectiveSnapshot,
        theme
      );
      setLastDownloaded(filename);
      onNotify(`Exported ${filename}`);
    } catch (err) {
      console.error('Chart export error:', err);
      onNotify('Chart export failed. Please try again.');
    } finally {
      setExportingChart(null);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="analytics-pdf-modal-title"
          data-testid="analytics-pdf-modal"
          className="fixed inset-0 z-[90] flex items-center justify-center p-3 sm:p-5"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <div
            className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm"
            onClick={onClose}
            aria-hidden="true"
          />

          <motion.div
            className="relative z-10 flex max-h-[92dvh] w-full max-w-[1060px] flex-col overflow-hidden rounded-[24px] border border-[var(--cb-line)] bg-[var(--cb-float)] text-[var(--cb-text)] shadow-2xl"
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          >
            {/* Modal Header */}
            <header className="flex items-center justify-between gap-3 border-b border-[var(--cb-line)] px-5 py-4">
              <div className="flex min-w-0 items-center gap-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[13px] bg-[var(--cb-pill)] text-[var(--cb-on-pill)]">
                  <FileText size={18} aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <h2
                    id="analytics-pdf-modal-title"
                    className="truncate text-[16px] font-bold tracking-[-0.015em]"
                  >
                    Executive Analytics PDF Report Builder
                  </h2>
                  <p className="cb-muted truncate text-xs">
                    Real-time charts &amp; live OAuth metrics · A4 PDF &amp; crisp 2x PNG / SVG exports
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close PDF Report Builder"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--cb-line)] bg-[var(--cb-surface-2)] text-[var(--cb-text)] transition-colors hover:bg-[var(--cb-well)]"
              >
                <X size={16} aria-hidden="true" />
              </button>
            </header>

            {/* Modal Body */}
            <div className="grid min-h-0 flex-1 grid-cols-1 overflow-y-auto lg:grid-cols-[348px_minmax(0,1fr)] lg:overflow-hidden">
              {/* Left Configuration Column */}
              <div className="flex flex-col gap-4 border-b border-[var(--cb-line)] p-5 lg:overflow-y-auto lg:border-b-0 lg:border-r">
                <label className="grid gap-1.5">
                  <span className="cb-faint text-xs font-semibold uppercase tracking-wide">
                    Report Title
                  </span>
                  <input
                    type="text"
                    data-testid="pdf-report-title-input"
                    className="cb-input"
                    value={reportTitle}
                    maxLength={80}
                    onChange={(e) => setReportTitle(e.target.value)}
                    placeholder="Qeshawy Growth & Social Analytics Report"
                  />
                </label>

                {/* Live Scope & Year Controls */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1">
                  <div className="grid gap-1.5">
                    <span className="cb-faint text-xs font-semibold uppercase tracking-wide">
                      Channel Scope (Live Sync)
                    </span>
                    <div className="grid grid-cols-3 gap-1 rounded-xl bg-[var(--cb-well)] p-1">
                      {(
                        [
                          { id: 'all', label: 'All' },
                          { id: 'video', label: 'Video' },
                          { id: 'social', label: 'Social' },
                        ] as const
                      ).map((item) => {
                        const active = scope === item.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => onScopeChange(item.id)}
                            className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                              active
                                ? 'bg-[var(--cb-pill)] text-[var(--cb-on-pill)]'
                                : 'text-[var(--cb-muted)] hover:text-[var(--cb-text)]'
                            }`}
                          >
                            {item.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid gap-1.5">
                    <span className="cb-faint text-xs font-semibold uppercase tracking-wide">
                      Date Range (Live Sync)
                    </span>
                    <div className="grid grid-cols-3 gap-1 rounded-xl bg-[var(--cb-well)] p-1">
                      {DATE_RANGE_OPTIONS.map((item) => {
                        const active = dateRange === item.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => onDateRangeChange(item.id)}
                            className={`rounded-lg px-2 py-1.5 text-xs font-semibold transition-colors ${
                              active
                                ? 'bg-[var(--cb-pill)] text-[var(--cb-on-pill)]'
                                : 'text-[var(--cb-muted)] hover:text-[var(--cb-text)]'
                            }`}
                          >
                            {item.shortLabel}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {dateRange === 'ytd' && (
                    <div className="grid gap-1.5">
                      <span className="cb-faint text-xs font-semibold uppercase tracking-wide">
                        Reporting Year
                      </span>
                      <div className="grid grid-cols-2 gap-1 rounded-xl bg-[var(--cb-well)] p-1">
                        {(
                          [
                            { id: 'prev', label: `${currentYear - 1} Full Year` },
                            { id: 'cur', label: `${currentYear} YTD` },
                          ] as const
                        ).map((item) => {
                          const active = yearKey === item.id;
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => onYearChange(item.id)}
                              className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                                active
                                  ? 'bg-[var(--cb-pill)] text-[var(--cb-on-pill)]'
                                  : 'text-[var(--cb-muted)] hover:text-[var(--cb-text)]'
                              }`}
                            >
                              {item.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                {/* Section Checkboxes */}
                <div className="grid gap-2">
                  <div className="flex items-center justify-between">
                    <span className="cb-faint text-xs font-semibold uppercase tracking-wide">
                      Included Report Sections
                    </span>
                    <span className="cb-faint text-[11px] font-semibold">
                      {selectedCount}/{SECTION_TOGGLES.length}
                    </span>
                  </div>
                  <div className="grid gap-1.5">
                    {SECTION_TOGGLES.map((sec) => {
                      const checked = options[sec.key];
                      return (
                        <button
                          key={sec.key}
                          type="button"
                          role="checkbox"
                          aria-checked={checked}
                          onClick={() => toggleOption(sec.key)}
                          className={`flex items-start gap-2.5 rounded-xl border px-3 py-2 text-left transition-colors ${
                            checked
                              ? 'border-[var(--cb-primary)] bg-[var(--cb-primary-soft)]/35'
                              : 'border-[var(--cb-line)] bg-[var(--cb-surface-2)] opacity-75 hover:opacity-100'
                          }`}
                        >
                          <span
                            className={`mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-[5px] border transition-colors ${
                              checked
                                ? 'border-[var(--cb-primary)] bg-[var(--cb-primary)] text-white'
                                : 'border-[var(--cb-line-2)] bg-transparent'
                            }`}
                          >
                            {checked && <Check size={11} strokeWidth={3} />}
                          </span>
                          <span className="min-w-0">
                            <b className="block text-xs font-semibold leading-tight">
                              {sec.label}
                            </b>
                            <span className="cb-faint block text-[11px] leading-snug">
                              {sec.desc}
                            </span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Executive Commentary */}
                <label className="grid gap-1.5">
                  <span className="cb-faint text-xs font-semibold uppercase tracking-wide">
                    Executive Commentary (Optional)
                  </span>
                  <textarea
                    rows={3}
                    data-testid="pdf-report-notes-input"
                    className="cb-textarea"
                    value={executiveNotes}
                    onChange={(e) => setExecutiveNotes(e.target.value)}
                    placeholder="Add Q4 campaign highlights, ROAS targets, or board notes..."
                  />
                </label>

                {/* Quick Individual Chart Exports */}
                <div className="grid gap-2 border-t border-[var(--cb-line)] pt-3">
                  <span className="cb-faint flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide">
                    <ImageIcon size={13} aria-hidden="true" />
                    Direct Single-Chart Export
                  </span>
                  <div className="grid gap-1.5">
                    {QUICK_CHARTS.map((c) => (
                      <div
                        key={c.id}
                        className="flex items-center justify-between gap-2 rounded-xl border border-[var(--cb-line)] bg-[var(--cb-surface-2)] px-3 py-2"
                      >
                        <span className="truncate text-xs font-semibold">
                          {c.label}
                        </span>
                        <div className="flex shrink-0 items-center gap-1.5">
                          <button
                            type="button"
                            disabled={exportingChart !== null}
                            onClick={() => void handleQuickChartExport(c.id, 'png')}
                            className="rounded-lg border border-[var(--cb-line)] bg-[var(--cb-float)] px-2 py-1 text-[11px] font-semibold transition-colors hover:bg-[var(--cb-well)]"
                          >
                            {exportingChart === `${c.id}-png` ? '…' : 'PNG'}
                          </button>
                          <button
                            type="button"
                            disabled={exportingChart !== null}
                            onClick={() => void handleQuickChartExport(c.id, 'svg')}
                            className="rounded-lg border border-[var(--cb-line)] bg-[var(--cb-float)] px-2 py-1 text-[11px] font-semibold transition-colors hover:bg-[var(--cb-well)]"
                          >
                            {exportingChart === `${c.id}-svg` ? '…' : 'SVG'}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right Live A4 Report Preview Pane */}
              <div className="bg-[var(--cb-well)]/60 p-4 sm:p-6 lg:overflow-y-auto">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <span className="cb-muted text-xs font-semibold">
                    Live A4 Report Preview
                  </span>
                  <span className="cb-faint font-mono text-[11px]">
                    {effectiveSnapshot.scopeLabel} ·{' '}
                    {effectiveSnapshot.dateRangeLabel ||
                      `${effectiveSnapshot.year}${effectiveSnapshot.isCurrentYear ? ' YTD' : ''}`}
                  </span>
                </div>

                <div className="mx-auto max-w-[660px] overflow-hidden rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-lg">
                  {/* PDF Banner Preview */}
                  <div className="border-b-4 border-emerald-500 bg-slate-900 px-5 py-4 text-white">
                    <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-emerald-400">
                      Qeshawy Modern Growth Lab · Executive Analytics Report
                    </p>
                    <h3 className="mt-1 truncate text-lg font-bold tracking-tight">
                      {effectiveSnapshot.reportTitle}
                    </h3>
                    <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-300">
                      <span>
                        Scope: {effectiveSnapshot.scopeLabel} · Range:{' '}
                        {effectiveSnapshot.dateRangeLabel ||
                          `${effectiveSnapshot.year}${effectiveSnapshot.isCurrentYear ? ' YTD' : ''}`}
                      </span>
                      <span className="font-mono text-[10.5px]">
                        {effectiveSnapshot.generatedAtIso.slice(0, 16).replace('T', ' ')} UTC
                      </span>
                    </div>
                  </div>

                  {/* PDF Content Body Preview */}
                  <div className="grid gap-4 p-5">
                    {effectiveSnapshot.executiveNotes && (
                      <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                          Executive Commentary
                        </p>
                        <p className="mt-1 whitespace-pre-wrap text-xs leading-relaxed text-slate-700">
                          {effectiveSnapshot.executiveNotes}
                        </p>
                      </div>
                    )}

                    {options.includeKpis && (
                      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                        <div className="rounded-xl border border-slate-200 bg-slate-50 p-2.5">
                          <span className="block text-[9.5px] font-bold uppercase text-slate-500">
                            {dateRange === 'ytd' ? 'Total Followers' : 'New Followers'}
                          </span>
                          <b className="mt-1 block font-mono text-base font-bold text-slate-900">
                            {formatNum(effectiveSnapshot.kpis.totalFollowers)}
                          </b>
                          <span className="text-[10px] font-semibold text-emerald-600">
                            {effectiveSnapshot.periodCaption || '+14.8% vs prior'}
                          </span>
                        </div>
                        <div className="rounded-xl border border-slate-200 bg-slate-50 p-2.5">
                          <span className="block text-[9.5px] font-bold uppercase text-slate-500">
                            Total Views
                          </span>
                          <b className="mt-1 block font-mono text-base font-bold text-slate-900">
                            {formatNum(effectiveSnapshot.kpis.totalViews)}
                          </b>
                          <span className="text-[10px] font-semibold text-emerald-600">
                            +21.4% vs prior
                          </span>
                        </div>
                        <div className="rounded-xl border border-slate-200 bg-slate-50 p-2.5">
                          <span className="block text-[9.5px] font-bold uppercase text-slate-500">
                            Course Sales
                          </span>
                          <b className="mt-1 block font-mono text-base font-bold text-slate-900">
                            ${formatNum(effectiveSnapshot.kpis.salesRevenueUsd ?? 0)}
                          </b>
                          <span className="text-[10px] font-semibold text-emerald-600">
                            {formatNum(effectiveSnapshot.kpis.salesOrders ?? 0)} enrollments
                          </span>
                        </div>
                        <div className="rounded-xl border border-slate-200 bg-slate-50 p-2.5">
                          <span className="block text-[9.5px] font-bold uppercase text-slate-500">
                            Engagement
                          </span>
                          <b className="mt-1 block font-mono text-base font-bold text-slate-900">
                            {effectiveSnapshot.kpis.engagementRatePct.toFixed(1)}%
                          </b>
                          <span className="text-[10px] font-semibold text-emerald-600">
                            Index {effectiveSnapshot.growthScore}/100
                          </span>
                        </div>
                      </div>
                    )}

                    {options.includeAudience && previewAssets && (
                      <img
                        src={previewAssets.audience}
                        alt="Monthly Audience and Reach chart preview"
                        className="w-full rounded-xl border border-slate-200"
                      />
                    )}

                    {(options.includeGauge || options.includeChannels) && previewAssets && (
                      <div
                        className={`grid gap-3 ${
                          options.includeGauge && options.includeChannels
                            ? 'grid-cols-1 sm:grid-cols-2'
                            : 'grid-cols-1'
                        }`}
                      >
                        {options.includeGauge && (
                          <img
                            src={previewAssets.gauge}
                            alt="Growth Lab Readiness gauge preview"
                            className="w-full rounded-xl border border-slate-800"
                          />
                        )}
                        {options.includeChannels && (
                          <img
                            src={previewAssets.channels}
                            alt="Channel Reach Split donut preview"
                            className="w-full rounded-xl border border-slate-200"
                          />
                        )}
                      </div>
                    )}

                    {options.includeHeatmap && previewAssets && (
                      <img
                        src={previewAssets.heatmap}
                        alt="Audience Peak Hours heatmap preview"
                        className="w-full rounded-xl border border-slate-200"
                      />
                    )}

                    {options.includePlatformsTable && (
                      <div className="overflow-hidden rounded-xl border border-slate-200">
                        <div className="bg-slate-900 px-3 py-2 text-[11px] font-bold text-white">
                          Connected Social Media Accounts ({effectiveSnapshot.platforms.length})
                        </div>
                        <div className="divide-y divide-slate-100 text-[11px]">
                          {effectiveSnapshot.platforms.length > 0 ? (
                            effectiveSnapshot.platforms.map((p) => (
                              <div
                                key={p.platformId}
                                className="flex items-center justify-between gap-2 px-3 py-2"
                              >
                                <span className="font-semibold text-slate-800">
                                  {p.displayName}
                                </span>
                                <span className="font-mono text-slate-500">
                                  {p.connected ? 'Live OAuth' : 'Standby'} ·{' '}
                                  {formatNum(p.followers)} flw · {p.engagementRate.toFixed(1)}%
                                </span>
                              </div>
                            ))
                          ) : (
                            <p className="px-3 py-2.5 text-slate-500">
                              Social OAuth channels will appear here once synced.
                            </p>
                          )}
                        </div>
                      </div>
                    )}

                    {selectedCount === 0 && (
                      <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-xs text-slate-500">
                        Select at least one report section from the left panel to preview and export.
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--cb-line)] px-5 py-3.5">
              <div
                data-testid="pdf-export-status"
                className="cb-faint flex items-center gap-2 text-xs font-medium"
              >
                {lastDownloaded ? (
                  <>
                    <Check size={14} className="text-[var(--cb-primary)]" />
                    <span>Last exported: {lastDownloaded}</span>
                  </>
                ) : (
                  <span>
                    {selectedCount} section{selectedCount === 1 ? '' : 's'} ready · A4 multi-page PDF
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="cb-btn cb-btn-sm"
                >
                  Close
                </button>
                <button
                  type="button"
                  disabled={generatingPdf || selectedCount === 0}
                  data-testid="download-pdf-report-btn"
                  onClick={() => void handleDownloadPdf()}
                  className="cb-btn cb-btn-emerald cb-btn-sm"
                >
                  {generatingPdf ? (
                    <>
                      <Loader2 size={14} className="animate-spin" aria-hidden="true" />
                      <span>Generating PDF…</span>
                    </>
                  ) : (
                    <>
                      <Download size={14} aria-hidden="true" />
                      <span>Download PDF Report</span>
                    </>
                  )}
                </button>
              </div>
            </footer>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
