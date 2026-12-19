import type { WarColorPickerColor } from './color.js';
import { rec, getMessage, str } from './war-color-picker-i18n.js';
import { srgbToLab, srgbToOklab } from './spaces.js';
import { type NameMatch, hexColor, active, entries, canonical, type Full, getNameFor } from './war-color-picker-i18n-names-dictionary.js';

/* ---- nearest name (COLO-A09-F10) ---- */
function deltaE2000(a: number[], b: number[]): number {
  const rad = Math.PI / 180;
  const [L1, a1, b1] = a as [number, number, number];
  const [L2, a2, b2] = b as [number, number, number];
  const C1 = Math.hypot(a1, b1);
  const C2 = Math.hypot(a2, b2);
  const Cm = (C1 + C2) / 2;
  const G = 0.5 * (1 - Math.sqrt(Cm ** 7 / (Cm ** 7 + 25 ** 7)));
  const ap1 = (1 + G) * a1;
  const ap2 = (1 + G) * a2;
  const Cp1 = Math.hypot(ap1, b1);
  const Cp2 = Math.hypot(ap2, b2);
  const hp = (y: number, x: number) =>
    x === 0 && y === 0 ? 0 : (((Math.atan2(y, x) / rad) % 360) + 360) % 360;
  const h1 = hp(b1, ap1);
  const h2 = hp(b2, ap2);
  const dL = L2 - L1;
  const dC = Cp2 - Cp1;
  let dh = 0;
  if (Cp1 * Cp2 !== 0) {
    dh = h2 - h1;
    if (dh > 180) dh -= 360;
    else if (dh < -180) dh += 360;
  }
  const dH = 2 * Math.sqrt(Cp1 * Cp2) * Math.sin((dh * rad) / 2);
  const Lm = (L1 + L2) / 2;
  const Cpm = (Cp1 + Cp2) / 2;
  let hm = h1 + h2;
  if (Cp1 * Cp2 !== 0)
    hm = Math.abs(h1 - h2) > 180 ? (hm + (hm < 360 ? 360 : -360)) / 2 : hm / 2;
  const T =
    1 -
    0.17 * Math.cos((hm - 30) * rad) +
    0.24 * Math.cos(2 * hm * rad) +
    0.32 * Math.cos((3 * hm + 6) * rad) -
    0.2 * Math.cos((4 * hm - 63) * rad);
  const SL = 1 + (0.015 * (Lm - 50) ** 2) / Math.sqrt(20 + (Lm - 50) ** 2);
  const SC = 1 + 0.045 * Cpm;
  const SH = 1 + 0.015 * Cpm * T;
  const RT =
    -2 *
    Math.sqrt(Cpm ** 7 / (Cpm ** 7 + 25 ** 7)) *
    Math.sin(60 * Math.exp(-(((hm - 275) / 25) ** 2)) * rad);
  return Math.sqrt(
    (dL / SL) ** 2 +
      (dC / SC) ** 2 +
      (dH / SH) ** 2 +
      RT * (dC / SC) * (dH / SH),
  );
}

const unitRgb = (hex: string): [number, number, number] => [
  parseInt(hex.slice(0, 2), 16) / 255,
  parseInt(hex.slice(2, 4), 16) / 255,
  parseInt(hex.slice(4, 6), 16) / 255,
];

/** Nearest dictionary name within nameMatchThreshold, or undefined when too far. */
export function getNearestColorName(
  host: object,
  color: WarColorPickerColor,
): NameMatch | undefined {
  const r = rec(host);
  const metric = r.distanceMetric === 'oklab' ? 'oklab' : 'deltaE2000';
  const limit = Number(r.nameMatchThreshold ?? 12);
  const hex = hexColor(color);
  const target = unitRgb(hex);
  const tLab = srgbToLab(target);
  const tOk = srgbToOklab(target);
  let best: NameMatch | undefined;
  for (const id of active(host))
    for (const e of entries(id)) {
      let d: number;
      if (metric === 'oklab') {
        e.ok ??= srgbToOklab(unitRgb(e.hex));
        d =
          Math.hypot(e.ok[0]! - tOk[0], e.ok[1]! - tOk[1], e.ok[2]! - tOk[2]) *
          100;
      } else {
        e.lab ??= srgbToLab(unitRgb(e.hex));
        d = deltaE2000(tLab, e.lab);
      }
      if (!best || d < best.distance)
        best = {
          name: e.name,
          dictionary: id,
          hex: e.hex,
          canonical: canonical(e.hex),
          exact: e.hex === hex,
          distance: d,
        };
    }
  return best && best.distance <= limit ? best : undefined;
}

/** Readout text: exact name, or "close to X" in the picker locale. */
export function describeName(host: object, color: Full): string | undefined {
  const r = rec(host);
  const near = r.nearestColorName
    ? getNearestColorName(host, color)
    : getNameFor(host, color);
  if (!near) return undefined;
  const text = near.exact
    ? near.name
    : getMessage(host, 'closeTo', { name: near.name });
  return r.showCanonicalKeyword && near.canonical !== near.name
    ? `${text} (${near.canonical})`
    : text;
}


/* ---- name input (COLO-A09-F11) ---- */
const fold = (mode: string, s: string): string => {
  if (mode === 'exact') return s.trim();
  const t = s.trim().toLowerCase();
  return mode === 'ignore-accents'
    ? t.normalize('NFD').replace(/\p{M}/gu, '')
    : t;
};

/** Resolves typed text to a name entry using the nameMatching mode. */
export function resolveColorName(
  host: object,
  text: string,
): NameMatch | undefined {
  const mode = str(rec(host).nameMatching, 'ignore-case');
  const want = fold(mode, text);
  if (!want) return undefined;
  for (const id of active(host)) {
    const e = entries(id).find((x) => fold(mode, x.name) === want);
    if (e)
      return {
        name: e.name,
        dictionary: id,
        hex: e.hex,
        canonical: canonical(e.hex),
        exact: true,
        distance: 0,
      };
  }
  return undefined;
}

/** Names that start with the typed text, in dictionary order, without duplicates. */
export function suggestColorNames(
  host: object,
  text: string,
  limit = 8,
): string[] {
  const mode = str(rec(host).nameMatching, 'ignore-case');
  const want = fold(mode, text);
  const out: string[] = [];
  if (!want) return out;
  for (const id of active(host))
    for (const e of entries(id))
      if (
        fold(mode, e.name).startsWith(want) &&
        !out.includes(e.name) &&
        out.length < limit
      )
        out.push(e.name);
  return out;
}
