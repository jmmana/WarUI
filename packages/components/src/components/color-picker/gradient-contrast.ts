import { apcaContrast, contrastRatio } from './intel.js';
import { rgbUnit, fromRgbUnit } from './spaces.js';
import { normalize } from './color.js';
import type { WarColorPickerGradient, Full } from './gradient-types.js';
import { colorAt, flatStops } from './gradient-color-mix.js';
import { clampN } from './gradient-model.js';

/* ---------- contrast over a gradient ---------- */
export interface WarColorPickerGradientContrast {
  min: number;
  max: number;
  /** Gradient position (0..1) where the minimum occurs. */
  at: number;
  samples: number;
}

/** Worst-case contrast of text over a gradient: at least 64 samples plus every stop. */
export function gradientContrast(
  foreground: WarColorPickerGradient | Full,
  background: WarColorPickerGradient | Full,
  algorithm: 'wcag2' | 'apca' = 'wcag2',
  backdrop: Full = { h: 0, s: 0, v: 100, a: 1 },
  samples = 64,
): WarColorPickerGradientContrast {
  const range = (x: WarColorPickerGradient | Full) =>
    'stops' in x
      ? ([x.stops[0]!.position, x.stops[x.stops.length - 1]!.position] as const)
      : ([0, 100] as const);
  const at = (x: WarColorPickerGradient | Full, t: number) => {
    if (!('stops' in x)) return x;
    const [lo, hi] = range(x);
    return colorAt(x, lo + (hi - lo) * t);
  };
  const ts = new Set<number>();
  for (let i = 0; i < samples; i++) ts.add(i / (samples - 1));
  for (const x of [foreground, background])
    if ('stops' in x) {
      const [lo, hi] = range(x);
      for (const s of flatStops(x))
        ts.add(hi === lo ? 0 : clampN((s.position - lo) / (hi - lo), 0, 1));
    }
  let min = Infinity,
    max = -Infinity,
    where = 0;
  for (const t of [...ts].sort((a, b) => a - b)) {
    const fg = at(foreground, t),
      bg = at(background, t);
    const r =
      algorithm === 'apca'
        ? Math.abs(apcaContrast(fg, composite(bg, backdrop)))
        : contrastRatio(fg, bg, 'composite', backdrop);
    if (r < min) {
      min = r;
      where = t;
    }
    if (r > max) max = r;
  }
  return { min, max, at: where, samples: ts.size };
}

function composite(c: Full, backdrop: Full): Full {
  const [r, g, b] = rgbUnit(c),
    [br, bg, bb] = rgbUnit(backdrop);
  return normalize(
    fromRgbUnit(
      [
        r * c.a + br * (1 - c.a),
        g * c.a + bg * (1 - c.a),
        b * c.a + bb * (1 - c.a),
      ],
      1,
    ),
  );
}
