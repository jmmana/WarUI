import { normalize, type WarColorPickerColor } from './color.js';

/** Unrounded sRGB channels in the 0..1 range. */
export function rgbUnit(c: WarColorPickerColor): [number, number, number] {
  const { h, s, v } = normalize(c);
  const f = (n: number) => {
    const k = (n + h / 60) % 6;
    return (v / 100) * (1 - (s / 100) * Math.max(0, Math.min(k, 4 - k, 1)));
  };
  return [f(5), f(3), f(1)];
}
/** HSV colour from unrounded sRGB channels in 0..1 (values outside are clamped). */
export function fromRgbUnit(
  rgb: readonly number[],
  a = 1,
  hueHint = 0,
): WarColorPickerColor {
  const [r, g, b] = rgb.map((n) => Math.min(1, Math.max(0, n))) as [
    number,
    number,
    number,
  ];
  const max = Math.max(r, g, b),
    delta = max - Math.min(r, g, b);
  const h =
    delta === 0
      ? hueHint
      : 60 *
        (max === r
          ? ((g - b) / delta) % 6
          : max === g
            ? (b - r) / delta + 2
            : (r - g) / delta + 4);
  return normalize({
    h,
    s: max === 0 ? 0 : (delta / max) * 100,
    v: max * 100,
    a,
  });
}
export type Vec3 = [number, number, number];
const mul = (m: readonly number[], v: readonly number[]): Vec3 => [
  m[0]! * v[0]! + m[1]! * v[1]! + m[2]! * v[2]!,
  m[3]! * v[0]! + m[4]! * v[1]! + m[5]! * v[2]!,
  m[6]! * v[0]! + m[7]! * v[1]! + m[8]! * v[2]!,
];
export const toLinear = (n: number) =>
  Math.abs(n) <= 0.04045
    ? n / 12.92
    : Math.sign(n) * ((Math.abs(n) + 0.055) / 1.055) ** 2.4;
export const toGamma = (n: number) =>
  Math.abs(n) <= 0.0031308
    ? n * 12.92
    : Math.sign(n) * (1.055 * Math.abs(n) ** (1 / 2.4) - 0.055);
const RGB_TO_XYZ = [
  0.4123907992659595, 0.357584339383878, 0.1804807884018343,
  0.21263900587151036, 0.715168678767756, 0.07219231536073371,
  0.01933081871559185, 0.11919477979462599, 0.9505321522496606,
];
const XYZ_TO_RGB = [
  3.2409699419045226, -1.537383177570094, -0.4986107602930034,
  -0.9692436362808796, 1.8759675015077202, 0.04155505740717559,
  0.05563007969699366, -0.20397695888897652, 1.0569715142428786,
];
const D65_TO_D50 = [
  1.0479297925449969, 0.022946870601609652, -0.05019226628920524,
  0.02962780877005599, 0.9904344267538799, -0.017073799063418826,
  -0.009243040646204504, 0.015055191490298152, 0.7518742814281371,
];
const D50_TO_D65 = [
  0.955473421488075, -0.02309845494876471, 0.06325924320057072,
  -0.0283697093338637, 1.0099953980813041, 0.021041441191917323,
  0.012314014864481998, -0.020507649298898964, 1.330365926242124,
];
const D50 = [0.3457 / 0.3585, 1, (1 - 0.3457 - 0.3585) / 0.3585] as const;
export const srgbToXyz65 = (rgb: readonly number[]): Vec3 =>
  mul(RGB_TO_XYZ, rgb.map(toLinear));
export const xyz65ToSrgb = (xyz: readonly number[]): Vec3 =>
  mul(XYZ_TO_RGB, xyz).map(toGamma) as Vec3;
const EPS = 216 / 24389,
  KAPPA = 24389 / 27;
export function srgbToLab(rgb: readonly number[]): Vec3 {
  const xyz = mul(D65_TO_D50, srgbToXyz65(rgb));
  const f = xyz
    .map((v, i) => v / D50[i]!)
    .map((v) => (v > EPS ? Math.cbrt(v) : (KAPPA * v + 16) / 116));
  return [116 * f[1]! - 16, 500 * (f[0]! - f[1]!), 200 * (f[1]! - f[2]!)];
}
export function labToSrgb(lab: readonly number[]): Vec3 {
  const fy = (lab[0]! + 16) / 116,
    fx = lab[1]! / 500 + fy,
    fz = fy - lab[2]! / 200;
  const x = fx ** 3 > EPS ? fx ** 3 : (116 * fx - 16) / KAPPA;
  const y = lab[0]! > KAPPA * EPS ? fy ** 3 : lab[0]! / KAPPA;
  const z = fz ** 3 > EPS ? fz ** 3 : (116 * fz - 16) / KAPPA;
  return xyz65ToSrgb(mul(D50_TO_D65, [x * D50[0], y * D50[1], z * D50[2]]));
}
export const toPolar = (a: number, b: number): [number, number] => {
  const c = Math.hypot(a, b);
  return [c, c < 1e-7 ? NaN : ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360];
};
export const fromPolar = (c: number, h: number): [number, number] => {
  const r = (h * Math.PI) / 180;
  return [c * Math.cos(r), c * Math.sin(r)];
};
export function srgbToOklab(rgb: readonly number[]): Vec3 {
  const [r, g, b] = rgb.map(toLinear) as Vec3;
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b),
    m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b),
    s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}
export function oklabToSrgb(lab: readonly number[]): Vec3 {
  const [L, a, b] = lab as Vec3;
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3,
    m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3,
    s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ].map(toGamma) as Vec3;
}
export function cmykFromRgb(
  rgb: readonly number[],
): [number, number, number, number] {
  const k = 1 - Math.max(...rgb);
  if (k >= 1) return [0, 0, 0, 1];
  return [...rgb.map((n) => (1 - n - k) / (1 - k)), k] as [
    number,
    number,
    number,
    number,
  ];
}
export const rgbFromCmyk = (c: readonly number[]): Vec3 =>
  [0, 1, 2].map((i) => (1 - c[i]!) * (1 - c[3]!)) as Vec3;
export function hwbFromColor(c: WarColorPickerColor): Vec3 {
  const n = normalize(c);
  return [n.h, ((100 - n.s) * n.v) / 100, 100 - n.v];
}
export function colorFromHwb(
  h: number,
  w: number,
  b: number,
  a = 1,
): WarColorPickerColor {
  const sum = w + b;
  if (sum >= 100) {
    const gray = w / sum;
    return normalize({ h, s: 0, v: gray * 100, a });
  }
  const v = 100 - b;
  return normalize({ h, s: v === 0 ? 0 : 100 * (1 - w / v), v, a });
}
/** Gamut test with epsilon tolerance for float error. */
export const inSrgbGamut = (rgb: readonly number[], eps = 1e-6) =>
  rgb.every((n) => n >= -eps && n <= 1 + eps);

const inv3 = (m: readonly number[]): number[] => {
  const [a, b, c, d, e, f, g, h, i] = m as [
    number,
    number,
    number,
    number,
    number,
    number,
    number,
    number,
    number,
  ];
  const det = a * (e * i - f * h) - b * (d * i - f * g) + c * (d * h - e * g);
  return [
    (e * i - f * h) / det,
    (c * h - b * i) / det,
    (b * f - c * e) / det,
    (f * g - d * i) / det,
    (a * i - c * g) / det,
    (c * d - a * f) / det,
    (d * h - e * g) / det,
    (b * g - a * h) / det,
    (a * e - b * d) / det,
  ];
};
const P3 = [
  0.4865709486482162, 0.26566769316909306, 0.1982172852343625,
  0.2289745640697488, 0.6917385218365064, 0.079286914093745, 0,
  0.04511338185890264, 1.043944368900976,
];
const A98 = [
  0.5766690429101305, 0.1855582379065463, 0.1882286462349947,
  0.29734497525053605, 0.6273635662554661, 0.0752914584939978,
  0.02703136138641234, 0.07068885253582723, 0.9913375368376388,
];
const R2020 = [
  0.6369580483012914, 0.14461690358620832, 0.1688809751641721,
  0.2627002120112671, 0.6779980715188708, 0.05930171646986196, 0,
  0.028072693049087428, 1.060985057710791,
];
const PRO = [
  0.7977604896723027, 0.13518583717574031, 0.0313493495815248,
  0.2880711282292934, 0.7118432178101014, 0.00008565396060525902, 0, 0,
  0.8251046025104601,
];
const pow = (e: number) => (n: number) => Math.sign(n) * Math.abs(n) ** e;
const rec2020 = (n: number) => {
  const a = 1.09929682680944,
    b = 0.018053968510807;
  return Math.abs(n) < b * 4.5
    ? n / 4.5
    : Math.sign(n) * ((Math.abs(n) + a - 1) / a) ** (1 / 0.45);
};
const prophoto = (n: number) =>
  Math.abs(n) <= 16 / 512 ? n / 16 : pow(1.8)(n);
const fromXyz65 = (xyz: Vec3) => xyz65ToSrgb(xyz);
/** Predefined colour spaces of CSS `color()`: channels in, gamma-encoded sRGB (unclamped) out. */
export const PREDEFINED_SPACES: Record<string, (c: Vec3) => Vec3> = {
  srgb: (c) => c,
  'srgb-linear': (c) => c.map(toGamma) as Vec3,
  'display-p3': (c) => fromXyz65(mul(P3, c.map(toLinear))),
  'a98-rgb': (c) => fromXyz65(mul(A98, c.map(pow(563 / 256)))),
  rec2020: (c) => fromXyz65(mul(R2020, c.map(rec2020))),
  'prophoto-rgb': (c) => fromXyz65(mul(D50_TO_D65, mul(PRO, c.map(prophoto)))),
  'xyz-d65': (c) => fromXyz65(c),
  xyz: (c) => fromXyz65(c),
  'xyz-d50': (c) => fromXyz65(mul(D50_TO_D65, c)),
};
/** Inverse of the display-p3 conversion, used to write colour(display-p3 ...) output. */
export const srgbToP3 = (rgb: readonly number[]): Vec3 =>
  mul(inv3(P3), srgbToXyz65(rgb)).map(toGamma) as Vec3;
