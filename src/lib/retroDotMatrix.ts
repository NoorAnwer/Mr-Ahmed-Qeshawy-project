/**
 * Pure retro dot-matrix engine for the live "QESHAWY" footer wordmark.
 * Uses a crisp 7x7 bitmap matrix per character so every dot can be rendered
 * with retro Bayer-like dither shading, ambient wave shimmer, and cursor glow.
 */

export interface DotMatrixPoint {
  /** Column index in the full word grid (0..totalCols-1) */
  col: number;
  /** Row index in the full word grid (0..totalRows-1) */
  row: number;
  /** Normalized horizontal position [0..1] */
  nx: number;
  /** Normalized vertical position [0..1] */
  ny: number;
  /** Whether this pixel belongs to an active character glyph (1) or background dither field (0) */
  active: boolean;
  /** Character index inside the word, or -1 for spacing/background */
  charIndex: number;
}

export interface DotMatrixLayout {
  text: string;
  totalCols: number;
  totalRows: number;
  activeCount: number;
  points: DotMatrixPoint[];
}

/**
 * Crisp 7-row × 7-col retro bitmap glyphs for uppercase letters used in "QESHAWY"
 * (plus digits/spaces/fallback so any future uppercase brand wordmark works cleanly).
 */
const GLYPH_7X7: Record<string, string[]> = {
  Q: [
    '.#####.',
    '##...##',
    '##...##',
    '##.#.##',
    '##..###',
    '.#####.',
    '.....##',
  ],
  E: [
    '#######',
    '##.....',
    '##.....',
    '######.',
    '##.....',
    '##.....',
    '#######',
  ],
  S: [
    '.######',
    '##.....',
    '##.....',
    '.#####.',
    '.....##',
    '.....##',
    '######.',
  ],
  H: [
    '##...##',
    '##...##',
    '##...##',
    '#######',
    '##...##',
    '##...##',
    '##...##',
  ],
  A: [
    '..###..',
    '.##.##.',
    '##...##',
    '#######',
    '##...##',
    '##...##',
    '##...##',
  ],
  W: [
    '##...##',
    '##...##',
    '##...##',
    '##.#.##',
    '#######',
    '###.###',
    '##...##',
  ],
  Y: [
    '##...##',
    '##...##',
    '.##.##.',
    '..###..',
    '...#...',
    '...#...',
    '...#...',
  ],
  ' ': [
    '...',
    '...',
    '...',
    '...',
    '...',
    '...',
    '...',
  ],
};

const FALLBACK_GLYPH: string[] = [
  '.#####.',
  '##...##',
  '....##.',
  '...##..',
  '...##..',
  '.......',
  '...##..',
];

/**
 * Build a complete dot-matrix layout for a word (defaults to "QESHAWY").
 * Includes a subtle decorative padding frame of ambient dots so the wordmark
 * blends seamlessly with the retro dithered ridgeline aesthetic.
 */
export function buildRetroDotMatrix(
  rawText = 'QESHAWY',
  options: {
    letterGap?: number;
    padX?: number;
    padY?: number;
  } = {}
): DotMatrixLayout {
  const text = (rawText || 'QESHAWY').toUpperCase().trim() || 'QESHAWY';
  const letterGap = Math.max(1, Math.round(options.letterGap ?? 2));
  const padX = Math.max(0, Math.round(options.padX ?? 3));
  const padY = Math.max(0, Math.round(options.padY ?? 2));

  const glyphs = Array.from(text).map((ch) => GLYPH_7X7[ch] || FALLBACK_GLYPH);
  const glyphHeight = 7;

  let innerCols = 0;
  glyphs.forEach((g, idx) => {
    innerCols += g[0].length;
    if (idx < glyphs.length - 1) innerCols += letterGap;
  });

  const totalCols = innerCols + padX * 2;
  const totalRows = glyphHeight + padY * 2;

  const activeMap = new Int16Array(totalCols * totalRows).fill(-1);

  let cursorX = padX;
  glyphs.forEach((glyph, charIndex) => {
    const w = glyph[0].length;
    for (let r = 0; r < glyphHeight; r++) {
      const rowStr = glyph[r];
      for (let c = 0; c < w; c++) {
        if (rowStr[c] === '#') {
          const gridCol = cursorX + c;
          const gridRow = padY + r;
          activeMap[gridRow * totalCols + gridCol] = charIndex;
        }
      }
    }
    cursorX += w + letterGap;
  });

  const points: DotMatrixPoint[] = [];
  let activeCount = 0;

  for (let row = 0; row < totalRows; row++) {
    for (let col = 0; col < totalCols; col++) {
      const charIndex = activeMap[row * totalCols + col];
      const active = charIndex >= 0;
      if (active) activeCount += 1;
      points.push({
        col,
        row,
        nx: totalCols > 1 ? col / (totalCols - 1) : 0.5,
        ny: totalRows > 1 ? row / (totalRows - 1) : 0.5,
        active,
        charIndex,
      });
    }
  }

  return {
    text,
    totalCols,
    totalRows,
    activeCount,
    points,
  };
}

/**
 * Compute deterministic live animation intensity [0..1] for a dot at time `tSec`
 * with optional normalized pointer coordinates `(pointerNx, pointerNy)`.
 */
export function computeDotIntensity(
  point: Pick<DotMatrixPoint, 'nx' | 'ny' | 'active'>,
  tSec: number,
  pointer?: { nx: number; ny: number; strength: number }
): number {
  const wave =
    0.5 +
    0.5 *
      Math.sin(point.nx * Math.PI * 3.2 - tSec * 2.1 + point.ny * 1.45);
  const pulse =
    0.5 +
    0.5 * Math.cos(point.nx * 9.5 + tSec * 1.35 - point.ny * 4.2);

  let proximity = 0;
  if (pointer && pointer.strength > 0.001) {
    const dx = (point.nx - pointer.nx) * 2.8;
    const dy = point.ny - pointer.ny;
    const dist = Math.hypot(dx, dy);
    proximity = Math.max(0, 1 - dist / 0.55) * pointer.strength;
  }

  if (point.active) {
    const base = 0.72 + wave * 0.18 + pulse * 0.1 + proximity * 0.28;
    return Math.min(1, Math.max(0.55, base));
  }

  // Subtle retro dithered background dot field
  const bg = 0.06 + wave * 0.09 + proximity * 0.34;
  return Math.min(0.65, Math.max(0.03, bg));
}
