import { normalize, type WarColorPickerColor } from './color.js';
import {
  fromPolar,
  fromRgbUnit,
  oklabToSrgb,
  rgbUnit,
  srgbToOklab,
  toLinear,
  toPolar,
  type Vec3,
} from './spaces.js';

/** Pure colour-intelligence helpers: contrast, harmonies, scales and vision simulation. */
export type WarColorPickerHarmony =
  'complementary' | 'analogous' | 'triadic' | 'tetradic';
export type WarColorPickerScaleKind = 'tints' | 'shades' | 'tones';
export type WarColorPickerCvdType =
  'protanopia' | 'deuteranopia' | 'tritanopia' | 'achromatopsia';
export type WarColorPickerContrastAlphaMode = 'ignore' | 'composite';

const full = (c: WarColorPickerColor): Required<WarColorPickerColor> =>
  normalize(c);
const clip = (rgb: readonly number[]): Vec3 =>
  rgb.map((n) => Math.min(1, Math.max(0, n))) as Vec3;

/** WCAG relative luminance of a colour (alpha ignored). */
export function relativeLuminance(c: WarColorPickerColor): number {
  const [r, g, b] = rgbUnit(full(c));
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}
/** Alpha compositing of a translucent foreground over an opaque backdrop. */
export function composite(
  fg: WarColorPickerColor,
  backdrop: WarColorPickerColor,
): Required<WarColorPickerColor> {
  const f = full(fg),
    b = full(backdrop);
  const [fr, fg2, fb] = rgbUnit(f),
    [br, bg, bb] = rgbUnit(b);
  const a = f.a;
  return full(
    fromRgbUnit(
      [fr * a + br * (1 - a), fg2 * a + bg * (1 - a), fb * a + bb * (1 - a)],
      1,
    ),
  );
}
/** WCAG 2.x contrast ratio, 1 to 21. A translucent colour is composited when asked to. */
export function contrastRatio(
  fg: WarColorPickerColor,
  bg: WarColorPickerColor,
  mode: WarColorPickerContrastAlphaMode = 'ignore',
  backdrop?: WarColorPickerColor,
): number {
  let back = full(bg);
  if (mode === 'composite' && backdrop && back.a < 1)
    back = composite(back, backdrop);
  const top = mode === 'composite' ? composite(fg, back) : full(fg);
  const a = relativeLuminance(top),
    b = relativeLuminance(back);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}
export interface WarColorPickerCompliance {
  ratio: number;
  AA: boolean;
  AAA: boolean;
  /** Non-text contrast (3:1). */
  nonText: boolean;
}
/** WCAG thresholds: 4.5 and 7 for normal text, 3 and 4.5 for large text. */
export function checkCompliance(
  ratio: number,
  size: 'normal' | 'large' = 'normal',
): WarColorPickerCompliance {
  const large = size === 'large';
  // The ratio is compared as shown, to the two decimals users read.
  const r = Math.round(ratio * 100) / 100;
  return {
    ratio,
    AA: r >= (large ? 3 : 4.5),
    AAA: r >= (large ? 4.5 : 7),
    nonText: r >= 3,
  };
}

const apcaY = (c: WarColorPickerColor) => {
  const [r, g, b] = rgbUnit(full(c)).map((n) => Math.max(0, n) ** 2.4) as Vec3;
  const y = 0.2126729 * r + 0.7151522 * g + 0.072175 * b;
  return y < 0.022 ? y + (0.022 - y) ** 1.414 : y;
};
/** APCA lightness contrast (Lc, 0.0.98G-4g constants): positive for dark text on light, negative for light on dark. */
export function apcaContrast(
  text: WarColorPickerColor,
  bg: WarColorPickerColor,
): number {
  const yt = apcaY(text),
    yb = apcaY(bg);
  if (Math.abs(yb - yt) < 0.0005) return 0;
  const sapc =
    yb > yt
      ? (yb ** 0.56 - yt ** 0.57) * 1.14
      : (yb ** 0.65 - yt ** 0.62) * 1.14;
  if (Math.abs(sapc) < 0.1) return 0;
  return (sapc > 0 ? sapc - 0.027 : sapc + 0.027) * 100;
}

const toOklch = (c: WarColorPickerColor): Vec3 => {
  const [l, a, b] = srgbToOklab(rgbUnit(full(c)));
  const [chroma, hue] = toPolar(a, b);
  return [
    l,
    Number.isFinite(chroma) ? chroma : 0,
    Number.isFinite(hue) ? hue : 0,
  ];
};
const fromOklch = (l: number, chroma: number, hue: number, alpha: number) => {
  const [a, b] = fromPolar(chroma, hue);
  return full(fromRgbUnit(clip(oklabToSrgb([l, a, b])), alpha));
};
const rotate = (
  c: WarColorPickerColor,
  degrees: number,
  space: 'hsl' | 'oklch',
): Required<WarColorPickerColor> => {
  const f = full(c);
  if (space === 'hsl') return full({ ...f, h: f.h + degrees });
  const [l, chroma, hue] = toOklch(f);
  return fromOklch(l, chroma, hue + degrees, f.a);
};
export interface WarColorPickerHarmonyOptions {
  space?: 'hsl' | 'oklch';
  analogousAngle?: number;
  analogousCount?: number;
  tetradicVariant?: 'square' | 'rectangle';
  tetradicOffset?: number;
}
/** Harmony colours of a base colour; the base itself is not part of the result. */
export function harmonyColors(
  color: WarColorPickerColor,
  type: WarColorPickerHarmony,
  o: WarColorPickerHarmonyOptions = {},
): Required<WarColorPickerColor>[] {
  const space = o.space ?? 'hsl';
  const angles = (() => {
    switch (type) {
      case 'complementary':
        return [180];
      case 'analogous': {
        const step = o.analogousAngle ?? 30,
          n = Math.max(1, Math.trunc(o.analogousCount ?? 2));
        return Array.from({ length: n }, (_, i) =>
          i % 2 === 0 ? -step * (i / 2 + 1) : step * ((i + 1) / 2),
        );
      }
      case 'triadic':
        return [120, 240];
      case 'tetradic': {
        const off = o.tetradicOffset ?? 60;
        return o.tetradicVariant === 'rectangle'
          ? [off, 180, 180 + off]
          : [90, 180, 270];
      }
    }
  })();
  return angles.map((a) => rotate(color, a, space));
}
const mix = (
  a: WarColorPickerColor,
  b: Vec3,
  t: number,
  space: 'srgb' | 'oklab',
): Required<WarColorPickerColor> => {
  const f = full(a);
  const from = rgbUnit(f);
  if (space === 'srgb')
    return full(
      fromRgbUnit(from.map((n, i) => n + (b[i]! - n) * t) as Vec3, f.a),
    );
  const x = srgbToOklab(from),
    y = srgbToOklab(b);
  return full(
    fromRgbUnit(
      clip(oklabToSrgb(x.map((n, i) => n + (y[i]! - n) * t) as Vec3)),
      f.a,
    ),
  );
};
/** Tints (towards white), shades (towards black) or tones (towards grey) in `steps` even steps. */
export function colorScale(
  color: WarColorPickerColor,
  kind: WarColorPickerScaleKind,
  steps = 5,
  space: 'srgb' | 'oklab' = 'oklab',
): Required<WarColorPickerColor>[] {
  const target: Vec3 =
    kind === 'tints'
      ? [1, 1, 1]
      : kind === 'shades'
        ? [0, 0, 0]
        : [0.5, 0.5, 0.5];
  const n = Math.max(1, Math.trunc(steps));
  return Array.from({ length: n }, (_, i) =>
    mix(color, target, (i + 1) / (n + 1), space),
  );
}

const CVD: Record<
  Exclude<WarColorPickerCvdType, 'achromatopsia'>,
  number[][]
> = {
  protanopia: [
    [0.152286, 1.052583, -0.204868],
    [0.114503, 0.786281, 0.099216],
    [-0.003882, -0.048116, 1.051998],
  ],
  deuteranopia: [
    [0.367322, 0.860646, -0.227968],
    [0.280085, 0.672501, 0.047413],
    [-0.01182, 0.04294, 0.968881],
  ],
  tritanopia: [
    [1.255528, -0.076749, -0.178779],
    [-0.078411, 0.930809, 0.147602],
    [0.004733, 0.691367, 0.3039],
  ],
};
const toGamma = (n: number) =>
  n <= 0.0031308 ? 12.92 * n : 1.055 * n ** (1 / 2.4) - 0.055;
/**
 * Colour-vision deficiency simulation in linear RGB (Machado et al. 2009
 * matrices); severity 0 to 1 blends from the original colour.
 */
export function simulateColorBlindness(
  color: WarColorPickerColor,
  type: WarColorPickerCvdType,
  severity = 1,
): Required<WarColorPickerColor> {
  const f = full(color);
  const lin = rgbUnit(f).map(toLinear);
  let sim: number[];
  if (type === 'achromatopsia') {
    const y = 0.2126 * lin[0]! + 0.7152 * lin[1]! + 0.0722 * lin[2]!;
    sim = [y, y, y];
  } else
    sim = CVD[type].map((row) =>
      row.reduce((sum, w, i) => sum + w * lin[i]!, 0),
    );
  const s = Math.min(1, Math.max(0, severity));
  const out = lin.map((n, i) =>
    toGamma(Math.min(1, Math.max(0, n + (sim[i]! - n) * s))),
  );
  return full(fromRgbUnit(out as Vec3, f.a));
}

/** Nearest colour (same hue and chroma, lightness moved) that reaches the target ratio, or undefined when none does. */
export function nearestCompliant(
  fg: WarColorPickerColor,
  bg: WarColorPickerColor,
  target = 4.5,
  direction: 'auto' | 'lighter' | 'darker' = 'auto',
): Required<WarColorPickerColor> | undefined {
  const f = full(fg);
  if (contrastRatio(f, bg) >= target) return f;
  const [l, chroma, hue] = toOklch(f);
  const search = (towards: number) => {
    let lo = 0,
      hi = 1;
    if (contrastRatio(fromOklch(towards, chroma, hue, f.a), bg) < target)
      return undefined;
    for (let i = 0; i < 24; i++) {
      const mid = (lo + hi) / 2;
      const candidate = l + (towards - l) * mid;
      if (contrastRatio(fromOklch(candidate, chroma, hue, f.a), bg) >= target)
        hi = mid;
      else lo = mid;
    }
    return fromOklch(l + (towards - l) * hi, chroma, hue, f.a);
  };
  const lighter = direction !== 'darker' ? search(1) : undefined;
  const darker = direction !== 'lighter' ? search(0) : undefined;
  if (lighter && darker)
    return Math.abs(toOklch(lighter)[0] - l) <= Math.abs(toOklch(darker)[0] - l)
      ? lighter
      : darker;
  return lighter ?? darker;
}
