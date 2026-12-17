import type { WarSliderShape } from './slider-option-types.js';

export interface ArcAngleRange {
  startDeg: number;
  endDeg: number;
  sweepDeg: number;
  isFullCircle: boolean;
}


/** Resolves start/end angles (degrees, 0 = 12 o'clock, clockwise positive) for arc or circular sliders. */
export function resolveArcAngles(
  shape: WarSliderShape,
  startAngle: number,
  endAngle: number | null,
): ArcAngleRange {
  const safeStart = Number.isFinite(startAngle) ? startAngle : -135;
  if (shape === 'circle') {
    const startDeg = Number.isFinite(startAngle) ? startAngle : 0;
    const rawEnd =
      endAngle !== null && Number.isFinite(endAngle) ? endAngle : startDeg + 360;
    const sweepDeg = Math.max(15, Math.min(360, Math.abs(rawEnd - startDeg)));
    const endDeg = startDeg + sweepDeg;
    return { startDeg, endDeg, sweepDeg, isFullCircle: sweepDeg >= 359.9 };
  }
  const rawEnd =
    endAngle !== null && Number.isFinite(endAngle) ? endAngle : 135;
  const diff = rawEnd - safeStart;
  const sweepDeg = Math.max(15, Math.min(360, diff > 0 ? diff : 270));
  const endDeg = safeStart + sweepDeg;
  return {
    startDeg: safeStart,
    endDeg,
    sweepDeg,
    isFullCircle: sweepDeg >= 359.9,
  };
}


/** Converts compass degrees (0 = top, clockwise positive) to SVG Cartesian coordinates. */
export function polarToCartesian(
  cx: number,
  cy: number,
  radius: number,
  angleDeg: number,
): { x: number; y: number } {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + radius * Math.cos(rad),
    y: cy + radius * Math.sin(rad),
  };
}


/** Builds an SVG arc path from `startDeg` to `endDeg` (clockwise). */
export function describeArcPath(
  cx: number,
  cy: number,
  radius: number,
  startDeg: number,
  endDeg: number,
): string {
  const sweep = endDeg - startDeg;
  if (Math.abs(sweep) < 0.01) return '';
  if (Math.abs(sweep) >= 359.9) {
    const midDeg = startDeg + 180;
    const p1 = polarToCartesian(cx, cy, radius, startDeg);
    const p2 = polarToCartesian(cx, cy, radius, midDeg);
    return `M ${p1.x.toFixed(2)} ${p1.y.toFixed(2)} A ${radius} ${radius} 0 1 1 ${p2.x.toFixed(2)} ${p2.y.toFixed(2)} A ${radius} ${radius} 0 1 1 ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`;
  }
  const start = polarToCartesian(cx, cy, radius, startDeg);
  const end = polarToCartesian(cx, cy, radius, endDeg);
  const largeArc = Math.abs(sweep) > 180 ? 1 : 0;
  const sweepFlag = sweep >= 0 ? 1 : 0;
  return `M ${start.x.toFixed(2)} ${start.y.toFixed(2)} A ${radius} ${radius} 0 ${largeArc} ${sweepFlag} ${end.x.toFixed(2)} ${end.y.toFixed(2)}`;
}


/** Maps a pointer coordinate onto `[0, 1]` along an arc/circle bounding box. */
export function pointerToArcRatio(
  clientX: number,
  clientY: number,
  rect: { left: number; top: number; width: number; height: number },
  startDeg: number,
  endDeg: number,
  reversed: boolean,
): number {
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  const dx = clientX - cx;
  const dy = clientY - cy;
  const rawDeg = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
  const sweep = Math.max(1, endDeg - startDeg);

  // Normalize angle relative to startDeg into [0, 360).
  const rel = (((rawDeg - startDeg) % 360) + 360) % 360;
  let ratio: number;
  if (sweep >= 359.9) {
    ratio = rel / 360;
  } else if (rel <= sweep) {
    ratio = rel / sweep;
  } else {
    // Inside the dead zone between endDeg and startDeg + 360: clamp to nearest endpoint.
    const deadZone = 360 - sweep;
    const distFromEnd = rel - sweep;
    ratio = distFromEnd < deadZone / 2 ? 1 : 0;
  }
  const clamped = Math.max(0, Math.min(1, ratio));
  return reversed ? 1 - clamped : clamped;
}


export interface ParsedTrackImage {
  kind: 'none' | 'hue' | 'opacity' | 'checkerboard' | 'url';
  url: string;
}


/** Classifies a `trackImage` attribute into a built-in preset or safe image URL. */
export function parseTrackImage(trackImage: string): ParsedTrackImage {
  const trimmed = (trackImage || '').trim();
  if (!trimmed) return { kind: 'none', url: '' };
  const lower = trimmed.toLowerCase();
  if (lower === 'hue' || lower === 'spectrum') {
    return { kind: 'hue', url: '' };
  }
  if (lower === 'opacity' || lower === 'alpha') {
    return { kind: 'opacity', url: '' };
  }
  if (lower === 'checkerboard') {
    return { kind: 'checkerboard', url: '' };
  }
  const urlMatch = /^url\(\s*['"]?([^'")]+)['"]?\s*\)$/i.exec(trimmed);
  const candidate = urlMatch ? urlMatch[1]!.trim() : trimmed;
  if (
    /^(https?:\/\/|\/|\.\/|\.\.\/|data:image\/)/i.test(candidate) &&
    !/["'()]/.test(candidate)
  ) {
    return { kind: 'url', url: candidate };
  }
  return { kind: 'none', url: '' };
}
