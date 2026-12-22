export interface BookAngles {
  rotateY: number;
  rotateX: number;
}

export interface BookGlare {
  xPct: number;
  yPct: number;
  opacity: number;
}

export const BOOK_3D_REST: BookAngles = {
  rotateY: -26,
  rotateX: 8,
};

export const BOOK_3D_OPEN_REST: BookAngles = {
  rotateY: -4,
  rotateX: 4,
};

export const BOOK_3D_LIMITS = {
  minRotateY: -175,
  maxRotateY: 175,
  minRotateX: -36,
  maxRotateX: 36,
} as const;

export const BOOK_CLICK_DRAG_THRESHOLD_PX = 6;

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function clampBookAngles(rotateY: number, rotateX: number): BookAngles {
  return {
    rotateY: clamp(
      Number.isFinite(rotateY) ? rotateY : BOOK_3D_REST.rotateY,
      BOOK_3D_LIMITS.minRotateY,
      BOOK_3D_LIMITS.maxRotateY
    ),
    rotateX: clamp(
      Number.isFinite(rotateX) ? rotateX : BOOK_3D_REST.rotateX,
      BOOK_3D_LIMITS.minRotateX,
      BOOK_3D_LIMITS.maxRotateX
    ),
  };
}

export function applyBookDragDelta(
  origin: BookAngles,
  deltaX: number,
  deltaY: number,
  sensitivity = 0.55
): BookAngles {
  const safeSensitivity = Number.isFinite(sensitivity) && sensitivity > 0 ? sensitivity : 0.55;
  return clampBookAngles(
    origin.rotateY + deltaX * safeSensitivity,
    origin.rotateX - deltaY * (safeSensitivity * 0.65)
  );
}

export function computeBookGlare(rotateY: number, rotateX: number): BookGlare {
  const clamped = clampBookAngles(rotateY, rotateX);
  const xPct = clamp(50 + clamped.rotateY * 0.8, 0, 100);
  const yPct = clamp(50 - clamped.rotateX * 1.1, 0, 100);
  const tiltMagnitude = Math.min(
    1,
    Math.hypot(clamped.rotateY / 60, clamped.rotateX / 30)
  );
  return {
    xPct: Math.round(xPct * 10) / 10,
    yPct: Math.round(yPct * 10) / 10,
    opacity: Math.round((0.12 + tiltMagnitude * 0.28) * 100) / 100,
  };
}

export function stepPlaybookIndex(
  current: number,
  delta: number,
  total: number
): number {
  if (!Number.isFinite(total) || total <= 0) return 0;
  const safeCurrent = Math.trunc(Number.isFinite(current) ? current : 0);
  const safeDelta = Math.trunc(Number.isFinite(delta) ? delta : 0);
  return ((safeCurrent + safeDelta) % total + total) % total;
}

export function shouldTreatAsBookClick(
  dragDistancePx: number,
  thresholdPx = BOOK_CLICK_DRAG_THRESHOLD_PX
): boolean {
  if (!Number.isFinite(dragDistancePx)) return false;
  return Math.abs(dragDistancePx) < Math.max(0, thresholdPx);
}

export function isBookBackFacing(rotateY: number): boolean {
  return Math.abs(rotateY) > 95;
}

export interface BookShadowOffset {
  xPx: number;
  yPx: number;
  blurPx: number;
  opacity: number;
}

export interface GyroBaseline {
  beta: number;
  gamma: number;
}

export function normalizePointerToStage(
  clientX: number,
  clientY: number,
  rect: { left: number; top: number; width: number; height: number }
): { nx: number; ny: number } {
  if (
    !Number.isFinite(rect.width) ||
    !Number.isFinite(rect.height) ||
    rect.width <= 0 ||
    rect.height <= 0
  ) {
    return { nx: 0, ny: 0 };
  }
  const nx = clamp(((clientX - rect.left) / rect.width) * 2 - 1, -1, 1);
  const ny = clamp(((clientY - rect.top) / rect.height) * 2 - 1, -1, 1);
  return {
    nx: Number.isFinite(nx) ? nx : 0,
    ny: Number.isFinite(ny) ? ny : 0,
  };
}

export function computeMouseTiltAngles(
  nx: number,
  ny: number,
  base: BookAngles = BOOK_3D_REST,
  maxYaw = 22,
  maxPitch = 14
): BookAngles {
  const safeNx = clamp(Number.isFinite(nx) ? nx : 0, -1, 1);
  const safeNy = clamp(Number.isFinite(ny) ? ny : 0, -1, 1);
  return clampBookAngles(
    base.rotateY + safeNx * Math.max(0, maxYaw),
    base.rotateX - safeNy * Math.max(0, maxPitch)
  );
}

export function computeGyroTiltAngles(
  beta: number | null | undefined,
  gamma: number | null | undefined,
  baseline: GyroBaseline = { beta: 45, gamma: 0 },
  base: BookAngles = BOOK_3D_REST,
  maxYaw = 28,
  maxPitch = 18
): BookAngles {
  const safeBeta = typeof beta === 'number' && Number.isFinite(beta) ? beta : baseline.beta;
  const safeGamma = typeof gamma === 'number' && Number.isFinite(gamma) ? gamma : baseline.gamma;
  // Normalize phone tilt relative to natural reading angle (dead-zone of 1.5° avoids micro-jitter)
  const rawDeltaGamma = safeGamma - baseline.gamma;
  const rawDeltaBeta = safeBeta - baseline.beta;
  const deltaGamma = Math.abs(rawDeltaGamma) < 1.5 ? 0 : rawDeltaGamma;
  const deltaBeta = Math.abs(rawDeltaBeta) < 1.5 ? 0 : rawDeltaBeta;
  const normX = clamp(deltaGamma / 28, -1, 1);
  const normY = clamp(deltaBeta / 24, -1, 1);
  return clampBookAngles(
    base.rotateY + normX * Math.max(0, maxYaw),
    base.rotateX - normY * Math.max(0, maxPitch)
  );
}

export function lerpBookAngles(
  current: BookAngles,
  target: BookAngles,
  alpha = 0.18
): BookAngles {
  const safeAlpha = clamp(Number.isFinite(alpha) ? alpha : 0.18, 0.01, 1);
  return clampBookAngles(
    current.rotateY + (target.rotateY - current.rotateY) * safeAlpha,
    current.rotateX + (target.rotateX - current.rotateX) * safeAlpha
  );
}

export function computeBookShadowOffset(
  rotateY: number,
  rotateX: number
): BookShadowOffset {
  const clamped = clampBookAngles(rotateY, rotateX);
  const xPx = Math.round(clamp(-clamped.rotateY * 0.24, -20, 20) * 10) / 10;
  const yPx = Math.round(clamp(clamped.rotateX * 0.18, -8, 10) * 10) / 10;
  const tilt = Math.min(1, Math.hypot(clamped.rotateY / 80, clamped.rotateX / 36));
  return {
    xPx,
    yPx,
    blurPx: Math.round((5 + tilt * 5) * 10) / 10,
    opacity: Math.round((0.36 - tilt * 0.1) * 100) / 100,
  };
}

export const BOOK_FULLSCREEN_ZOOM = {
  min: 0.75,
  max: 1.4,
  default: 1.05,
  step: 0.1,
} as const;

export function clampBookZoom(zoom: number): number {
  const safe = Number.isFinite(zoom) ? zoom : BOOK_FULLSCREEN_ZOOM.default;
  return Math.round(clamp(safe, BOOK_FULLSCREEN_ZOOM.min, BOOK_FULLSCREEN_ZOOM.max) * 100) / 100;
}

export function computeResponsiveDragSensitivity(viewportWidth: number): number {
  if (!Number.isFinite(viewportWidth) || viewportWidth <= 0) return 0.72;
  if (viewportWidth < 640) return 0.92;
  if (viewportWidth < 1024) return 0.8;
  return 0.68;
}


