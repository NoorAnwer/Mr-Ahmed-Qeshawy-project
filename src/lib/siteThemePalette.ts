export type WebsitePalettePresetId =
  | 'qeshawy'
  | 'growth'
  | 'indigo'
  | 'mono'
  | 'ocean'
  | 'sage'
  | 'custom';

export interface WebsitePaletteConfig {
  presetId: WebsitePalettePresetId;
  accentPrimary: string;
  accentDark: string;
  accentSecondary: string;
  canvasLight: string;
  canvasDark: string;
}

export interface WebsitePalettePreset {
  id: Exclude<WebsitePalettePresetId, 'custom'>;
  label: string;
  labelAr: string;
  swatches: [string, string, string];
  config: WebsitePaletteConfig;
}

export const DEFAULT_WEBSITE_PALETTE: WebsitePaletteConfig = {
  presetId: 'qeshawy',
  accentPrimary: '#029CE2',
  accentDark: '#0284C7',
  accentSecondary: '#38BDF8',
  canvasLight: '#F8FAFC',
  canvasDark: '#0F172A',
};

export const WEBSITE_PALETTE_PRESETS: WebsitePalettePreset[] = [
  {
    id: 'qeshawy',
    label: 'Qeshawy Cyan',
    labelAr: 'سيان القيشاوي (#029CE2 — #38BDF8)',
    swatches: ['#029CE2', '#38BDF8', '#0F172A'],
    config: { ...DEFAULT_WEBSITE_PALETTE },
  },
  {
    id: 'growth',
    label: 'Growth Emerald',
    labelAr: 'مختبر النمو (#10B981 — #0EA5E9)',
    swatches: ['#10B981', '#0EA5E9', '#0F172A'],
    config: {
      presetId: 'growth',
      accentPrimary: '#10B981',
      accentDark: '#059669',
      accentSecondary: '#0EA5E9',
      canvasLight: '#F8FAFC',
      canvasDark: '#0F172A',
    },
  },
  {
    id: 'indigo',
    label: 'Royal Indigo',
    labelAr: 'نيلي تنفيذي (#4F46E5 — #06B6D4)',
    swatches: ['#4F46E5', '#06B6D4', '#0F172A'],
    config: {
      presetId: 'indigo',
      accentPrimary: '#4F46E5',
      accentDark: '#4338CA',
      accentSecondary: '#06B6D4',
      canvasLight: '#F8FAFC',
      canvasDark: '#0B1024',
    },
  },
  {
    id: 'ocean',
    label: 'Ocean Blue',
    labelAr: 'أزرق محيطي تنفيذي',
    swatches: ['#0284C7', '#06B6D4', '#0F3A5C'],
    config: {
      presetId: 'ocean',
      accentPrimary: '#0284C7',
      accentDark: '#0369A1',
      accentSecondary: '#06B6D4',
      canvasLight: '#F0F9FF',
      canvasDark: '#071324',
    },
  },
  {
    id: 'sage',
    label: 'Sage Calm',
    labelAr: 'حكيم هادئ (Sage Calm)',
    swatches: ['#2F6B4F', '#4E8F72', '#ECE2A8'],
    config: {
      presetId: 'sage',
      accentPrimary: '#2F6B4F',
      accentDark: '#22523B',
      accentSecondary: '#4E8F72',
      canvasLight: '#F4F7F3',
      canvasDark: '#0B1612',
    },
  },
  {
    id: 'mono',
    label: 'Mono Ink',
    labelAr: 'حبر أحادي أنيق',
    swatches: ['#0F172A', '#475569', '#F8FAFC'],
    config: {
      presetId: 'mono',
      accentPrimary: '#0F172A',
      accentDark: '#1E293B',
      accentSecondary: '#475569',
      canvasLight: '#F8FAFC',
      canvasDark: '#0F172A',
    },
  },
];

const HEX_COLOR_RE = /^#[0-9A-Fa-f]{6}$/;

export function isValidHexColor(value: unknown): value is string {
  return typeof value === 'string' && HEX_COLOR_RE.test(value.trim());
}

export function sanitizeHexColor(value: unknown, fallback: string): string {
  if (isValidHexColor(value)) {
    return value.trim().toUpperCase();
  }
  return fallback;
}

export function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const safe = sanitizeHexColor(hex, '#029CE2');
  return {
    r: parseInt(safe.slice(1, 3), 16),
    g: parseInt(safe.slice(3, 5), 16),
    b: parseInt(safe.slice(5, 7), 16),
  };
}

function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return `#${[clamp(r), clamp(g), clamp(b)]
    .map((v) => v.toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase()}`;
}

/** Derives a darker hover/active shade from any 6-digit hex color. */
export function deriveDarkerAccent(hex: string, darkenRatio = 0.18): string {
  const { r, g, b } = hexToRgb(hex);
  const factor = Math.max(0.1, Math.min(1, 1 - darkenRatio));
  return rgbToHex(r * factor, g * factor, b * factor);
}

/** Mixes a 6-digit hex color toward white for soft tints / dark-mode highlights. */
export function deriveLighterAccent(hex: string, lightenRatio = 0.32): string {
  const { r, g, b } = hexToRgb(hex);
  const ratio = Math.max(0, Math.min(0.95, lightenRatio));
  return rgbToHex(
    r + (255 - r) * ratio,
    g + (255 - g) * ratio,
    b + (255 - b) * ratio
  );
}

function relativeLuminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  const linear = [r / 255, g / 255, b / 255].map((c) =>
    c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)
  );
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
}

/** Computes exact WCAG 2.1 contrast ratio between two 6-digit hex colors (1.0 - 21.0). */
export function computeContrastRatio(fgHex: string, bgHex: string): number {
  const l1 = relativeLuminance(fgHex);
  const l2 = relativeLuminance(bgHex);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return Math.round(((lighter + 0.05) / (darker + 0.05)) * 100) / 100;
}

export function evaluateContrastBadge(
  fgHex: string,
  bgHex: string
): { ratio: number; level: 'AAA' | 'AA' | 'AA Large' | 'Low' } {
  const ratio = computeContrastRatio(fgHex, bgHex);
  if (ratio >= 7) return { ratio, level: 'AAA' };
  if (ratio >= 4.5) return { ratio, level: 'AA' };
  if (ratio >= 3) return { ratio, level: 'AA Large' };
  return { ratio, level: 'Low' };
}

export function getWebsitePalettePreset(
  presetId: Exclude<WebsitePalettePresetId, 'custom'>
): WebsitePaletteConfig {
  const found = WEBSITE_PALETTE_PRESETS.find((p) => p.id === presetId);
  return found ? { ...found.config } : { ...DEFAULT_WEBSITE_PALETTE };
}

export function normalizeWebsitePalette(
  input?: Partial<WebsitePaletteConfig> | null
): WebsitePaletteConfig {
  if (!input || typeof input !== 'object') {
    return { ...DEFAULT_WEBSITE_PALETTE };
  }
  const presetId: WebsitePalettePresetId =
    input.presetId === 'qeshawy' ||
    input.presetId === 'growth' ||
    input.presetId === 'indigo' ||
    input.presetId === 'mono' ||
    input.presetId === 'ocean' ||
    input.presetId === 'sage' ||
    input.presetId === 'custom'
      ? input.presetId
      : 'qeshawy';

  const base =
    presetId === 'custom'
      ? DEFAULT_WEBSITE_PALETTE
      : getWebsitePalettePreset(presetId);

  return {
    presetId,
    accentPrimary: sanitizeHexColor(input.accentPrimary, base.accentPrimary),
    accentDark: sanitizeHexColor(input.accentDark, base.accentDark),
    accentSecondary: sanitizeHexColor(input.accentSecondary, base.accentSecondary),
    canvasLight: sanitizeHexColor(input.canvasLight, base.canvasLight),
    canvasDark: sanitizeHexColor(input.canvasDark, base.canvasDark),
  };
}

/** Computes accessible foreground ink (#090F1D or #FFFFFF) for a 6-digit hex fill using WCAG relative luminance. */
export function getContrastInkForHex(hex: string): '#090F1D' | '#FFFFFF' {
  const safe = sanitizeHexColor(hex, '#10B981');
  const lum = relativeLuminance(safe);
  return lum > 0.36 ? '#090F1D' : '#FFFFFF';
}

/** Builds dynamic CSS custom property overrides for the Admin Dashboard so custom Primary & Secondary accents apply live. */
export function buildAdminDashboardCssVars(
  rawPalette: Partial<WebsitePaletteConfig> | null | undefined,
  theme: 'light' | 'dark'
): Record<string, string> {
  const palette = normalizeWebsitePalette(rawPalette);
  const primaryRgb = hexToRgb(palette.accentPrimary);
  const secondaryRgb = hexToRgb(palette.accentSecondary);

  if (theme === 'dark') {
    const liftedPrimary = deriveLighterAccent(palette.accentPrimary, 0.2);
    const liftedSecondary = deriveLighterAccent(palette.accentSecondary, 0.25);
    return {
      '--cb-primary': liftedPrimary,
      '--cb-primary-2': liftedSecondary,
      '--cb-primary-ink': liftedPrimary,
      '--cb-primary-soft': `rgba(${primaryRgb.r}, ${primaryRgb.g}, ${primaryRgb.b}, 0.18)`,
      '--cb-secondary': liftedSecondary,
      '--cb-secondary-soft': `rgba(${secondaryRgb.r}, ${secondaryRgb.g}, ${secondaryRgb.b}, 0.16)`,
    };
  }

  return {
    '--cb-primary': palette.accentPrimary,
    '--cb-primary-2': palette.accentSecondary,
    '--cb-primary-ink': palette.accentDark,
    '--cb-primary-soft': `rgba(${primaryRgb.r}, ${primaryRgb.g}, ${primaryRgb.b}, 0.13)`,
    '--cb-secondary': palette.accentSecondary,
    '--cb-secondary-soft': `rgba(${secondaryRgb.r}, ${secondaryRgb.g}, ${secondaryRgb.b}, 0.14)`,
  };
}

export function applyWebsitePaletteToDocument(
  rawPalette?: Partial<WebsitePaletteConfig> | null
): WebsitePaletteConfig {
  const palette = normalizeWebsitePalette(rawPalette);
  if (typeof document !== 'undefined') {
    const root = document.documentElement;
    const primaryRgb = hexToRgb(palette.accentPrimary);
    const secondaryRgb = hexToRgb(palette.accentSecondary);
    root.dataset.sitePalette = palette.presetId;
    root.style.setProperty('--accent-primary', palette.accentPrimary);
    root.style.setProperty('--accent-primary-dark', palette.accentDark);
    root.style.setProperty('--accent-secondary', palette.accentSecondary);
    root.style.setProperty(
      '--accent-primary-rgb',
      `${primaryRgb.r}, ${primaryRgb.g}, ${primaryRgb.b}`
    );
    root.style.setProperty(
      '--accent-secondary-rgb',
      `${secondaryRgb.r}, ${secondaryRgb.g}, ${secondaryRgb.b}`
    );
    root.style.setProperty(
      '--accent-on-primary',
      getContrastInkForHex(palette.accentPrimary)
    );
    root.style.setProperty(
      '--accent-on-secondary',
      getContrastInkForHex(palette.accentSecondary)
    );
    root.style.setProperty('--site-canvas-light', palette.canvasLight);
    root.style.setProperty('--site-canvas-dark', palette.canvasDark);
  }
  return palette;
}
