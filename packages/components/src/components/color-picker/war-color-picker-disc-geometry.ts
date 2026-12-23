import type { PickerHost } from './features.js';

/** Hue in degrees for a vector from the centre; 0 is at the top, increasing clockwise. */
export function angleHue(dx: number, dy: number): number {
  return ((Math.atan2(dx, -dy) * 180) / Math.PI + 360) % 360;
}

const SIN60 = Math.sqrt(3) / 2;

/** Triangle corners for circumradius R: pure hue on top, white bottom-left, black bottom-right. */
export function triangleCorners(R: number) {
  return {
    pure: { x: 0, y: -R },
    white: { x: -SIN60 * R, y: R / 2 },
    black: { x: SIN60 * R, y: R / 2 },
  };
}

/** Barycentric weights [pure, white, black] of a point, clamped into the triangle. */
export function triangleWeights(
  x: number,
  y: number,
  R: number,
  clampInside = true,
): [number, number, number] {
  const { pure, white, black } = triangleCorners(R);
  const d =
    (white.y - black.y) * (pure.x - black.x) +
    (black.x - white.x) * (pure.y - black.y);
  const wp =
    ((white.y - black.y) * (x - black.x) +
      (black.x - white.x) * (y - black.y)) /
    d;
  const ww =
    ((black.y - pure.y) * (x - black.x) + (pure.x - black.x) * (y - black.y)) /
    d;
  let w: [number, number, number] = [wp, ww, 1 - wp - ww];
  if (clampInside) {
    w = [Math.max(0, w[0]), Math.max(0, w[1]), Math.max(0, w[2])];
    const sum = w[0] + w[1] + w[2] || 1;
    w = [w[0] / sum, w[1] / sum, w[2] / sum];
  }
  return w;
}

/** Maps triangle weights to saturation/value percentages (keeps `fallbackS` at zero value). */
export function weightsToSv(
  w: readonly [number, number, number],
  fallbackS: number,
): { s: number; v: number } {
  const v = (w[0] + w[1]) * 100;
  return {
    v,
    s: w[0] + w[1] > 1e-9 ? (w[0] / (w[0] + w[1])) * 100 : fallbackS,
  };
}

/** Position of a saturation/value pair inside the triangle. */
export function svToTriangle(s: number, v: number, R: number) {
  const { pure, white, black } = triangleCorners(R);
  const wp = (v / 100) * (s / 100),
    ww = (v / 100) * (1 - s / 100),
    wb = 1 - v / 100;
  return {
    x: wp * pure.x + ww * white.x + wb * black.x,
    y: wp * pure.y + ww * white.y + wb * black.y,
  };
}


/** Fractions of the disc box: ring thickness, inscribed square side, triangle circumradius. */
export function geometry(h: PickerHost) {
  const width = h.size === 'compact' ? 180 : h.size === 'expanded' ? 320 : 240;
  const thickness = Number.isFinite(h.ringThickness) ? h.ringThickness : 28;
  const ring = Math.min(60, Math.max(24, thickness)) / width;
  const inner = 0.5 - ring;
  return {
    ring,
    square: inner * 2 * Math.SQRT1_2 * 0.96,
    triangle: inner * 0.92,
    rotation: h.triangleRotation === 'fixed' ? 0 : h.color.h,
  };
}


export function thumbs(h: PickerHost) {
  const g = geometry(h),
    c = h.color;
  const rad = (c.h * Math.PI) / 180;
  const wheel = {
    x: 50 + Math.sin(rad) * (c.s / 100) * 50,
    y: 50 - Math.cos(rad) * (c.s / 100) * 50,
  };
  const mid = (0.5 - g.ring / 2) * 100;
  const ring = { x: 50 + Math.sin(rad) * mid, y: 50 - Math.cos(rad) * mid };
  const inner = {
    x: ((1 - g.square) / 2 + (c.s / 100) * g.square) * 100,
    y: ((1 - g.square) / 2 + (1 - c.v / 100) * g.square) * 100,
  };
  const t = svToTriangle(c.s, c.v, g.triangle);
  const r = (g.rotation * Math.PI) / 180;
  const tri = {
    x: (0.5 + t.x * Math.cos(r) - t.y * Math.sin(r)) * 100,
    y: (0.5 + t.x * Math.sin(r) + t.y * Math.cos(r)) * 100,
  };
  return { wheel, ring, inner, tri };
}
