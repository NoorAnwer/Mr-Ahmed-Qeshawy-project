import React, { useEffect, useState } from 'react';
import {
  ArrowLeftRight,
  BadgeCheck,
  Check,
  Eye,
  Moon,
  Palette,
  RotateCcw,
  Save,
  Sparkles,
  Star,
  Sun,
} from 'lucide-react';
import {
  DEFAULT_WEBSITE_PALETTE,
  WEBSITE_PALETTE_PRESETS,
  computeContrastRatio,
  deriveDarkerAccent,
  evaluateContrastBadge,
  getContrastInkForHex,
  isValidHexColor,
  normalizeWebsitePalette,
  type WebsitePaletteConfig,
} from '../lib/siteThemePalette';

export interface AdminColorSchemeCustomizerProps {
  palette: WebsitePaletteConfig;
  theme: 'light' | 'dark';
  saving?: boolean;
  onChangeDraft: (next: WebsitePaletteConfig) => void;
  onApplyPreset: (next: WebsitePaletteConfig, label: string) => void | Promise<void>;
  onPublish: (next: WebsitePaletteConfig, label: string) => void | Promise<void>;
  onResetDefault: () => void | Promise<void>;
  onThemeChange?: (nextTheme: 'light' | 'dark', triggerEl?: HTMLElement | null) => void;
}

const PRIMARY_SWATCHES = [
  { hex: '#029CE2', name: 'Qeshawy Cyan' },
  { hex: '#10B981', name: 'Growth Emerald' },
  { hex: '#4F46E5', name: 'Royal Indigo' },
  { hex: '#0284C7', name: 'Ocean Blue' },
  { hex: '#2F6B4F', name: 'Sage Forest' },
  { hex: '#E11D48', name: 'Crimson Rose' },
];

const SECONDARY_SWATCHES = [
  { hex: '#38BDF8', name: 'Sky Cyan' },
  { hex: '#0EA5E9', name: 'Electric Sky' },
  { hex: '#06B6D4', name: 'Teal Cyan' },
  { hex: '#F59E0B', name: 'Amber Gold' },
  { hex: '#8B5CF6', name: 'Violet Accent' },
  { hex: '#14B8A6', name: 'Mint Teal' },
];

function ContrastPill({
  fg,
  bg,
  surfaceLabel,
}: {
  fg: string;
  bg: string;
  surfaceLabel: string;
}) {
  const { ratio, level } = evaluateContrastBadge(fg, bg);
  const ok = level === 'AAA' || level === 'AA';
  return (
    <span className="inline-flex items-center gap-1.5 text-[11px] font-medium">
      <span className="opacity-70">{surfaceLabel}:</span>
      <span className="font-mono font-bold tabular-nums">{ratio.toFixed(1)}:1</span>
      <span
        className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold ${
          ok
            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
            : level === 'AA Large'
            ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
            : 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
        }`}
      >
        {level}
      </span>
    </span>
  );
}

export function AdminColorSchemeCustomizer({
  palette,
  theme,
  saving = false,
  onChangeDraft,
  onApplyPreset,
  onPublish,
  onResetDefault,
  onThemeChange,
}: AdminColorSchemeCustomizerProps) {
  const normalized = normalizeWebsitePalette(palette);
  const [primaryHexText, setPrimaryHexText] = useState(normalized.accentPrimary);
  const [secondaryHexText, setSecondaryHexText] = useState(normalized.accentSecondary);
  const [previewSurface, setPreviewSurface] = useState<'light' | 'dark'>(theme);
  const [showAdvancedSurfaces, setShowAdvancedSurfaces] = useState(false);

  useEffect(() => {
    setPrimaryHexText(normalized.accentPrimary);
  }, [normalized.accentPrimary]);

  useEffect(() => {
    setSecondaryHexText(normalized.accentSecondary);
  }, [normalized.accentSecondary]);

  const updatePrimary = (hex: string) => {
    const clean = hex.trim().toUpperCase();
    setPrimaryHexText(clean);
    if (!isValidHexColor(clean)) return;
    onChangeDraft({
      ...normalized,
      presetId: 'custom',
      accentPrimary: clean,
      accentDark: deriveDarkerAccent(clean, 0.18),
    });
  };

  const updateSecondary = (hex: string) => {
    const clean = hex.trim().toUpperCase();
    setSecondaryHexText(clean);
    if (!isValidHexColor(clean)) return;
    onChangeDraft({
      ...normalized,
      presetId: 'custom',
      accentSecondary: clean,
    });
  };

  const handleSwapAccents = () => {
    const nextPrimary = normalized.accentSecondary;
    const nextSecondary = normalized.accentPrimary;
    onChangeDraft({
      ...normalized,
      presetId: 'custom',
      accentPrimary: nextPrimary,
      accentDark: deriveDarkerAccent(nextPrimary, 0.18),
      accentSecondary: nextSecondary,
    });
  };

  const primaryInk = getContrastInkForHex(normalized.accentPrimary);
  const secondaryInk = getContrastInkForHex(normalized.accentSecondary);
  const buttonContrast = computeContrastRatio(primaryInk, normalized.accentPrimary);

  const previewBg =
    previewSurface === 'dark' ? normalized.canvasDark : normalized.canvasLight;
  const previewCardBg =
    previewSurface === 'dark'
      ? 'rgba(15, 23, 42, 0.78)'
      : 'rgba(255, 255, 255, 0.85)';
  const previewText = previewSurface === 'dark' ? '#F8FAFC' : '#0F172A';
  const previewMuted = previewSurface === 'dark' ? '#94A3B8' : '#475569';

  return (
    <div data-testid="admin-color-scheme-customizer" className="space-y-5">
      {/* Header Bar */}
      <div className="cb-pane flex flex-wrap items-center justify-between gap-4 p-5">
        <div className="flex items-start gap-3">
          <span
            className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl shadow-sm"
            style={{
              background: `linear-gradient(135deg, ${normalized.accentPrimary}, ${normalized.accentSecondary})`,
              color: primaryInk,
            }}
          >
            <Palette size={20} aria-hidden="true" />
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-[17px] font-bold tracking-[-0.02em]">
                Brand Color Scheme Customizer · تخصيص ألوان الهوية
              </h2>
              <span className="font-mono text-[11px] font-semibold opacity-70">
                {normalized.accentPrimary} / {normalized.accentSecondary}
              </span>
            </div>
            <p className="cb-muted mt-0.5 text-xs">
              Dynamically adjust Primary and Secondary brand accents across the live Qeshawy website, reviews carousel, CTAs, and Admin Dashboard.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {onThemeChange && (
            <div className="inline-flex items-center gap-1 rounded-full bg-[var(--cb-surface-2)] p-1 shadow-[inset_0_0_0_1px_var(--cb-line)]">
              <button
                type="button"
                onClick={(e) => onThemeChange('light', e.currentTarget)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  theme === 'light'
                    ? 'bg-[var(--cb-pill)] text-[var(--cb-on-pill)]'
                    : 'cb-muted hover:text-[var(--cb-text)]'
                }`}
              >
                <Sun size={13} aria-hidden="true" /> Light
              </button>
              <button
                type="button"
                onClick={(e) => onThemeChange('dark', e.currentTarget)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  theme === 'dark'
                    ? 'bg-[var(--cb-pill)] text-[var(--cb-on-pill)]'
                    : 'cb-muted hover:text-[var(--cb-text)]'
                }`}
              >
                <Moon size={13} aria-hidden="true" /> Dark
              </button>
            </div>
          )}

          <button
            type="button"
            data-testid="color-swap-accents-btn"
            onClick={handleSwapAccents}
            className="cb-btn cb-btn-sm"
            title="Swap Primary & Secondary accents"
          >
            <ArrowLeftRight size={13} aria-hidden="true" />
            <span>Swap Accents</span>
          </button>

          <button
            type="button"
            data-testid="color-reset-default-btn"
            onClick={() => void onResetDefault()}
            className="cb-btn cb-btn-sm"
          >
            <RotateCcw size={13} aria-hidden="true" />
            <span>Reset Default</span>
          </button>

          <button
            type="button"
            disabled={saving}
            data-testid="admin-publish-website-colors-btn"
            onClick={() =>
              void onPublish(
                normalized,
                normalized.presetId === 'custom'
                  ? `Custom (${normalized.accentPrimary} / ${normalized.accentSecondary})`
                  : normalized.presetId
              )
            }
            className="cb-btn cb-btn-sm"
            style={{
              backgroundColor: normalized.accentPrimary,
              color: primaryInk,
              borderColor: 'transparent',
            }}
          >
            <Save size={14} aria-hidden="true" />
            <span>{saving ? 'Saving…' : 'Apply & Publish Brand Colors'}</span>
          </button>
        </div>
      </div>

      {/* Main Split: Controls (7 cols) + Live Interactive Preview (5 cols) */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left: Primary & Secondary Brand Accent Controls + Presets */}
        <div className="space-y-5 lg:col-span-7">
          {/* Primary & Secondary Accent Pickers */}
          <div className="cb-pane space-y-5 p-5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold">Primary &amp; Secondary Brand Accents</h3>
                <p className="cb-faint text-xs">
                  Changes apply live immediately. Publish to save globally to Firestore.
                </p>
              </div>
              <span className="font-mono text-[11px] font-semibold text-[var(--cb-primary)]">
                Live Sync Active
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {/* Primary Brand Accent Card */}
              <div className="rounded-2xl bg-[var(--cb-surface-2)] p-4 shadow-[inset_0_0_0_1px_var(--cb-line)] space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <b className="block text-xs font-bold">Primary Brand Accent</b>
                    <small className="cb-faint text-[11px]">
                      CTAs, active tabs, verified badges
                    </small>
                  </div>
                  <span
                    className="h-6 w-6 rounded-lg border border-white/25 shadow-xs"
                    style={{ backgroundColor: normalized.accentPrimary }}
                  />
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    aria-label="Primary Brand Accent Color Picker"
                    data-testid="color-picker-primary"
                    value={normalized.accentPrimary}
                    onChange={(e) => updatePrimary(e.target.value)}
                    className="h-10 w-12 shrink-0 cursor-pointer rounded-xl border border-[var(--cb-line)] bg-transparent p-0.5"
                  />
                  <input
                    type="text"
                    aria-label="Primary Brand Accent Hex"
                    data-testid="color-hex-primary"
                    value={primaryHexText}
                    onChange={(e) => updatePrimary(e.target.value)}
                    maxLength={7}
                    placeholder="#029CE2"
                    className="cb-input font-mono text-xs font-bold uppercase tracking-wider"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {PRIMARY_SWATCHES.map((sw) => {
                    const active = normalized.accentPrimary === sw.hex;
                    return (
                      <button
                        key={sw.hex}
                        type="button"
                        title={`${sw.name} (${sw.hex})`}
                        aria-label={`Set Primary to ${sw.name} ${sw.hex}`}
                        onClick={() => updatePrimary(sw.hex)}
                        className="relative grid h-7 w-7 place-items-center rounded-full border border-white/30 transition-transform hover:scale-110 cursor-pointer"
                        style={{ backgroundColor: sw.hex }}
                      >
                        {active && (
                          <Check
                            size={13}
                            style={{ color: getContrastInkForHex(sw.hex) }}
                            aria-hidden="true"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--cb-line)] pt-2.5">
                  <ContrastPill
                    fg={normalized.accentPrimary}
                    bg="#FFFFFF"
                    surfaceLabel="On Light"
                  />
                  <ContrastPill
                    fg={normalized.accentPrimary}
                    bg="#0F172A"
                    surfaceLabel="On Dark"
                  />
                </div>
              </div>

              {/* Secondary Brand Accent Card */}
              <div className="rounded-2xl bg-[var(--cb-surface-2)] p-4 shadow-[inset_0_0_0_1px_var(--cb-line)] space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <b className="block text-xs font-bold">Secondary Brand Accent</b>
                    <small className="cb-faint text-[11px]">
                      Highlights, labels, gradient stops
                    </small>
                  </div>
                  <span
                    className="h-6 w-6 rounded-lg border border-white/25 shadow-xs"
                    style={{ backgroundColor: normalized.accentSecondary }}
                  />
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    aria-label="Secondary Brand Accent Color Picker"
                    data-testid="color-picker-secondary"
                    value={normalized.accentSecondary}
                    onChange={(e) => updateSecondary(e.target.value)}
                    className="h-10 w-12 shrink-0 cursor-pointer rounded-xl border border-[var(--cb-line)] bg-transparent p-0.5"
                  />
                  <input
                    type="text"
                    aria-label="Secondary Brand Accent Hex"
                    data-testid="color-hex-secondary"
                    value={secondaryHexText}
                    onChange={(e) => updateSecondary(e.target.value)}
                    maxLength={7}
                    placeholder="#38BDF8"
                    className="cb-input font-mono text-xs font-bold uppercase tracking-wider"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {SECONDARY_SWATCHES.map((sw) => {
                    const active = normalized.accentSecondary === sw.hex;
                    return (
                      <button
                        key={sw.hex}
                        type="button"
                        title={`${sw.name} (${sw.hex})`}
                        aria-label={`Set Secondary to ${sw.name} ${sw.hex}`}
                        onClick={() => updateSecondary(sw.hex)}
                        className="relative grid h-7 w-7 place-items-center rounded-full border border-white/30 transition-transform hover:scale-110 cursor-pointer"
                        style={{ backgroundColor: sw.hex }}
                      >
                        {active && (
                          <Check
                            size={13}
                            style={{ color: getContrastInkForHex(sw.hex) }}
                            aria-hidden="true"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--cb-line)] pt-2.5">
                  <ContrastPill
                    fg={normalized.accentSecondary}
                    bg="#FFFFFF"
                    surfaceLabel="On Light"
                  />
                  <ContrastPill
                    fg={normalized.accentSecondary}
                    bg="#0F172A"
                    surfaceLabel="On Dark"
                  />
                </div>
              </div>
            </div>

            {/* Optional Advanced Canvas & Hover Shade Controls */}
            <div className="border-t border-[var(--cb-line)] pt-3">
              <button
                type="button"
                onClick={() => setShowAdvancedSurfaces((v) => !v)}
                className="text-xs font-semibold text-[var(--cb-primary-ink)] hover:underline cursor-pointer"
              >
                {showAdvancedSurfaces
                  ? 'Hide hover shade & canvas surface overrides'
                  : 'Fine-tune hover shade & light/dark canvas backgrounds'}
              </button>

              {showAdvancedSurfaces && (
                <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  {(
                    [
                      ['accentDark', 'Primary Hover Shade'],
                      ['canvasLight', 'Light Page Canvas'],
                      ['canvasDark', 'Dark Page Canvas'],
                    ] as const
                  ).map(([field, label]) => {
                    const val = normalized[field];
                    return (
                      <label
                        key={field}
                        className="flex flex-col gap-1.5 rounded-xl bg-[var(--cb-surface-2)] p-2.5 shadow-[inset_0_0_0_1px_var(--cb-line)]"
                      >
                        <span className="text-[11px] font-semibold opacity-75">
                          {label}
                        </span>
                        <div className="flex items-center gap-2">
                          <input
                            type="color"
                            value={val}
                            onChange={(e) =>
                              onChangeDraft({
                                ...normalized,
                                presetId: 'custom',
                                [field]: e.target.value.toUpperCase(),
                              })
                            }
                            className="h-7 w-8 cursor-pointer rounded border-0 bg-transparent p-0"
                          />
                          <span className="font-mono text-xs font-bold">{val}</span>
                        </div>
                      </label>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Curated Brand Scheme Presets */}
          <div className="cb-pane space-y-3 p-5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold">Curated Brand Schemes</h3>
              <span className="cb-faint text-xs">One-click synchronized palettes</span>
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {WEBSITE_PALETTE_PRESETS.map((preset) => {
                const isSelected = normalized.presetId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    data-testid={`admin-palette-${preset.id}`}
                    onClick={() => void onApplyPreset(preset.config, preset.label)}
                    className={`flex flex-col gap-2 rounded-2xl p-3 text-left transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[var(--cb-pill)] text-[var(--cb-on-pill)] shadow-sm'
                        : 'bg-[var(--cb-surface-2)] shadow-[inset_0_0_0_1px_var(--cb-line)] hover:bg-[var(--cb-glass-3)]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex gap-1.5">
                        {preset.swatches.map((hex, i) => (
                          <span
                            key={`${preset.id}-${i}`}
                            className="h-4 w-4 rounded-full border border-white/30"
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                      </div>
                      {isSelected && <Check size={13} aria-hidden="true" />}
                    </div>
                    <div>
                      <span className="block text-xs font-bold">{preset.label}</span>
                      <span className="block truncate text-[10px] opacity-70">
                        {preset.config.accentPrimary} · {preset.config.accentSecondary}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Real-Time Brand Preview Sandbox */}
        <div className="lg:col-span-5">
          <div
            data-testid="color-scheme-live-preview"
            className="cb-pane flex h-full flex-col justify-between gap-4 p-5"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Eye size={16} className="text-[var(--cb-primary)]" aria-hidden="true" />
                <h3 className="text-sm font-bold">Live Website Preview</h3>
              </div>
              <div className="inline-flex rounded-xl bg-[var(--cb-surface-2)] p-0.5 text-[11px] font-semibold shadow-[inset_0_0_0_1px_var(--cb-line)]">
                <button
                  type="button"
                  onClick={() => setPreviewSurface('light')}
                  className={`rounded-lg px-2.5 py-1 cursor-pointer ${
                    previewSurface === 'light'
                      ? 'bg-[var(--cb-pill)] text-[var(--cb-on-pill)]'
                      : 'cb-muted'
                  }`}
                >
                  Light
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewSurface('dark')}
                  className={`rounded-lg px-2.5 py-1 cursor-pointer ${
                    previewSurface === 'dark'
                      ? 'bg-[var(--cb-pill)] text-[var(--cb-on-pill)]'
                      : 'cb-muted'
                  }`}
                >
                  Dark
                </button>
              </div>
            </div>

            {/* Preview Surface */}
            <div
              dir="rtl"
              className="relative overflow-hidden rounded-2xl border p-5 transition-colors duration-300"
              style={{
                backgroundColor: previewBg,
                borderColor:
                  previewSurface === 'dark'
                    ? 'rgba(148,163,184,0.22)'
                    : 'rgba(15,23,42,0.1)',
              }}
            >
              {/* Soft dual-accent ambient glow */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-12 -right-12 h-36 w-36 rounded-full blur-2xl opacity-25"
                style={{ backgroundColor: normalized.accentPrimary }}
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-12 -left-12 h-36 w-36 rounded-full blur-2xl opacity-25"
                style={{ backgroundColor: normalized.accentSecondary }}
              />

              <div className="relative space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <span
                    dir="ltr"
                    className="font-mono text-sm font-extrabold tracking-tight"
                    style={{ color: '#029CE2' }}
                  >
                    QESHAWY
                  </span>
                  <span
                    className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold"
                    style={{
                      backgroundColor: `${normalized.accentSecondary}22`,
                      color: normalized.accentSecondary,
                    }}
                  >
                    <Sparkles size={11} aria-hidden="true" />
                    مختبر النمو الحديث
                  </span>
                </div>

                <div>
                  <h4
                    className="text-base font-bold leading-snug"
                    style={{ color: previewText }}
                  >
                    تعلّم التسويق بالتنفيذ والأرقام
                  </h4>
                  <p className="mt-1 text-xs leading-relaxed" style={{ color: previewMuted }}>
                    معاينة مباشرة لتأثير اللون الأساسي والثانوي على الأزرار، التقييمات، ومؤشرات الأداء.
                  </p>
                </div>

                {/* Mini Verified Student Review Preview Card */}
                <div
                  className="rounded-xl border p-3.5"
                  style={{
                    backgroundColor: previewCardBg,
                    borderColor: `${normalized.accentPrimary}35`,
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-0.5 text-amber-400">
                      {[1, 2, 3, 4, 5].map((i) => (
                        <Star key={i} size={12} className="fill-amber-400" aria-hidden="true" />
                      ))}
                    </div>
                    <span
                      className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-bold"
                      style={{
                        backgroundColor: `${normalized.accentPrimary}1F`,
                        color: normalized.accentPrimary,
                      }}
                    >
                      <BadgeCheck size={11} aria-hidden="true" />
                      تسجيل موثّق
                    </span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed" style={{ color: previewText }}>
                    «قوالب الدبلومة وحاسبة ROAS غيرت طريقة إدارتنا للحملات بالكامل.»
                  </p>
                  <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-400/20">
                    <div
                      className="h-full w-4/5 rounded-full"
                      style={{
                        background: `linear-gradient(90deg, ${normalized.accentPrimary}, ${normalized.accentSecondary})`,
                      }}
                    />
                  </div>
                </div>

                {/* Primary & Secondary Action Buttons */}
                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  <span
                    className="inline-flex flex-1 items-center justify-center rounded-xl px-4 py-2.5 text-xs font-bold shadow-sm"
                    style={{
                      backgroundColor: normalized.accentPrimary,
                      color: primaryInk,
                    }}
                  >
                    ابدأ الدبلومة الآن
                  </span>
                  <span
                    className="inline-flex items-center justify-center rounded-xl border px-3.5 py-2.5 text-xs font-bold"
                    style={{
                      borderColor: `${normalized.accentSecondary}70`,
                      color: normalized.accentSecondary,
                    }}
                  >
                    استعرض المنهج
                  </span>
                </div>
              </div>
            </div>

            {/* Token Readout Footer */}
            <div className="grid grid-cols-2 gap-2 rounded-xl bg-[var(--cb-surface-2)] p-3 text-[11px] shadow-[inset_0_0_0_1px_var(--cb-line)]">
              <div>
                <span className="cb-faint block">CTA Ink Contrast</span>
                <b className="font-mono tabular-nums">
                  {buttonContrast.toFixed(1)}:1 ({primaryInk === '#FFFFFF' ? 'Light Ink' : 'Dark Ink'})
                </b>
              </div>
              <div>
                <span className="cb-faint block">Secondary Ink</span>
                <b className="font-mono tabular-nums">
                  {normalized.accentSecondary} ({secondaryInk === '#FFFFFF' ? 'Light' : 'Dark'})
                </b>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export { DEFAULT_WEBSITE_PALETTE };
