import { type WarColorPickerColor, normalize } from './color.js';
import type { WarColorPickerGradientStop, WarColorPickerGradient } from './gradient-types.js';

let nextId = 1;

export const stopId = () => nextId++;

export const clampN = (n: number, lo: number, hi: number) =>
  Math.min(hi, Math.max(lo, n));

export const mod360 = (n: number) => ((n % 360) + 360) % 360;

export const round = (n: number, p: number) => Number(n.toFixed(p));

export const makeStop = (
  color: WarColorPickerColor,
  position: number,
  extra: Partial<WarColorPickerGradientStop> = {},
): WarColorPickerGradientStop => ({
  id: stopId(),
  color: normalize(color),
  position,
  ...extra,
});

export const defaultGradient = (
  from: WarColorPickerColor,
  to: WarColorPickerColor,
): WarColorPickerGradient => ({
  type: 'linear',
  angle: 90,
  shape: 'ellipse',
  size: 'farthest-corner',
  center: { x: 50, y: 50 },
  fromAngle: 0,
  repeating: false,
  unit: '%',
  stops: [makeStop(from, 0), makeStop(to, 100)],
  hints: [undefined],
});

export const cloneGradient = (
  g: WarColorPickerGradient,
): WarColorPickerGradient => ({
  ...g,
  center: { ...g.center },
  stops: g.stops.map((s) => ({ ...s, color: { ...s.color } })),
  hints: [...g.hints],
});

/** Sorts stops by position (stable) and keeps each hint with its pair, clamped between the two stops. */
export const sortStops = (g: WarColorPickerGradient): void => {
  const keyed = new Map<string, number>();
  g.stops.forEach((s, i) => {
    const h = g.hints[i],
      n = g.stops[i + 1];
    if (h !== undefined && n) keyed.set(`${s.id}:${n.id}`, h);
  });
  g.stops.sort((a, b) => a.position - b.position);
  g.hints = g.stops.slice(1).map((n, i) => {
    const s = g.stops[i]!;
    const h = keyed.get(`${s.id}:${n.id}`);
    return h === undefined
      ? undefined
      : clampN(h, s.end ?? s.position, n.position);
  });
};
