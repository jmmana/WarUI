/**
 * GRID-A20-F13: text for the PDF writer. Arabic letters take their contextual
 * presentation forms (when the font has them), lines wrap at spaces and
 * around CJK characters, and each line is put in visual order with a compact
 * implementation of the Unicode bidirectional algorithm (no explicit
 * embeddings or isolates; mirrored brackets in right-to-left runs).
 */
import {
  helvetica,
  helveticaBold,
  winAnsiCode,
  type EmbeddedFont,
  type PdfFont,
} from './pdf-font.js';

export interface ShapedRun {
  readonly font: PdfFont;
  /** Draw with a stroke as well (bold for embedded fonts, which have one weight). */
  readonly fakeBold: boolean;
  /** Glyph ids (embedded fonts) or WinAnsi codes (standard fonts), in visual order. */
  readonly glyphs: readonly number[];
  /** Logical source text of each glyph, for ToUnicode maps. */
  readonly sources: readonly string[];
  readonly width: number;
}

export interface TextLine {
  readonly runs: readonly ShapedRun[];
  /** Width in points. */
  readonly width: number;
  /** The line in logical order. */
  readonly logical: string;
  /** True when the visual order or glyph forms differ from the logical text. */
  readonly reordered: boolean;
}

export interface TextStyle {
  readonly size: number;
  readonly bold: boolean;
}

interface Item {
  /** Code point to draw (possibly an Arabic presentation form). */
  cp: number;
  source: string;
  font: PdfFont;
  glyph: number;
  width: number;
  fakeBold: boolean;
}

// ------------------------------------------------------------ Arabic forms

// base: [isolated, final, initial, medial]; 0 means the form does not exist.
const arabicForms = new Map<number, readonly [number, number, number, number]>();
(
  [
    [0x621, 0xfe80, 0, 0, 0], [0x622, 0xfe81, 0xfe82, 0, 0], [0x623, 0xfe83, 0xfe84, 0, 0],
    [0x624, 0xfe85, 0xfe86, 0, 0], [0x625, 0xfe87, 0xfe88, 0, 0], [0x626, 0xfe89, 0xfe8a, 0xfe8b, 0xfe8c],
    [0x627, 0xfe8d, 0xfe8e, 0, 0], [0x628, 0xfe8f, 0xfe90, 0xfe91, 0xfe92], [0x629, 0xfe93, 0xfe94, 0, 0],
    [0x62a, 0xfe95, 0xfe96, 0xfe97, 0xfe98], [0x62b, 0xfe99, 0xfe9a, 0xfe9b, 0xfe9c],
    [0x62c, 0xfe9d, 0xfe9e, 0xfe9f, 0xfea0], [0x62d, 0xfea1, 0xfea2, 0xfea3, 0xfea4],
    [0x62e, 0xfea5, 0xfea6, 0xfea7, 0xfea8], [0x62f, 0xfea9, 0xfeaa, 0, 0], [0x630, 0xfeab, 0xfeac, 0, 0],
    [0x631, 0xfead, 0xfeae, 0, 0], [0x632, 0xfeaf, 0xfeb0, 0, 0], [0x633, 0xfeb1, 0xfeb2, 0xfeb3, 0xfeb4],
    [0x634, 0xfeb5, 0xfeb6, 0xfeb7, 0xfeb8], [0x635, 0xfeb9, 0xfeba, 0xfebb, 0xfebc],
    [0x636, 0xfebd, 0xfebe, 0xfebf, 0xfec0], [0x637, 0xfec1, 0xfec2, 0xfec3, 0xfec4],
    [0x638, 0xfec5, 0xfec6, 0xfec7, 0xfec8], [0x639, 0xfec9, 0xfeca, 0xfecb, 0xfecc],
    [0x63a, 0xfecd, 0xfece, 0xfecf, 0xfed0], [0x641, 0xfed1, 0xfed2, 0xfed3, 0xfed4],
    [0x642, 0xfed5, 0xfed6, 0xfed7, 0xfed8], [0x643, 0xfed9, 0xfeda, 0xfedb, 0xfedc],
    [0x644, 0xfedd, 0xfede, 0xfedf, 0xfee0], [0x645, 0xfee1, 0xfee2, 0xfee3, 0xfee4],
    [0x646, 0xfee5, 0xfee6, 0xfee7, 0xfee8], [0x647, 0xfee9, 0xfeea, 0xfeeb, 0xfeec],
    [0x648, 0xfeed, 0xfeee, 0, 0], [0x649, 0xfeef, 0xfef0, 0xfbe8, 0xfbe9],
    [0x64a, 0xfef1, 0xfef2, 0xfef3, 0xfef4], [0x67e, 0xfb56, 0xfb57, 0xfb58, 0xfb59],
    [0x686, 0xfb7a, 0xfb7b, 0xfb7c, 0xfb7d], [0x698, 0xfb8a, 0xfb8b, 0, 0],
    [0x6a9, 0xfb8e, 0xfb8f, 0xfb90, 0xfb91], [0x6af, 0xfb92, 0xfb93, 0xfb94, 0xfb95],
    [0x6cc, 0xfbfc, 0xfbfd, 0xfbfe, 0xfbff],
  ] as const
).forEach(([base, ...forms]) => arabicForms.set(base, forms));
const lamAlef: Readonly<Record<number, readonly [number, number]>> = {
  0x622: [0xfef5, 0xfef6],
  0x623: [0xfef7, 0xfef8],
  0x625: [0xfef9, 0xfefa],
  0x627: [0xfefb, 0xfefc],
};

const isTransparent = (cp: number) =>
  (cp >= 0x610 && cp <= 0x61a) ||
  (cp >= 0x64b && cp <= 0x65f) ||
  cp === 0x670 ||
  (cp >= 0x6d6 && cp <= 0x6dc) ||
  (cp >= 0x6df && cp <= 0x6e4) ||
  (cp >= 0x6e7 && cp <= 0x6e8) ||
  (cp >= 0x6ea && cp <= 0x6ed);
/** Joins to the following letter (dual-joining letters, tatweel, ZWJ). */
const joinsForward = (cp: number) => {
  const forms = arabicForms.get(cp);
  return cp === 0x640 || cp === 0x200d || (forms !== undefined && forms[2] !== 0);
};
/** Joins to the preceding letter. */
const joinsBackward = (cp: number) =>
  cp === 0x640 || cp === 0x200d || (arabicForms.has(cp) && cp !== 0x621);

/** Contextual Arabic forms. `has` says whether a presentation form is drawable. */
export function shapeArabic(
  codePoints: readonly number[],
  has: (cp: number) => boolean,
): { cp: number; source: string }[] {
  const out: { cp: number; source: string }[] = [];
  const neighbour = (from: number, step: number) => {
    for (let index = from + step; index >= 0 && index < codePoints.length; index += step) {
      const cp = codePoints[index]!;
      if (!isTransparent(cp)) return cp;
    }
    return undefined;
  };
  for (let index = 0; index < codePoints.length; index++) {
    const cp = codePoints[index]!;
    const forms = arabicForms.get(cp);
    if (!forms) {
      out.push({ cp, source: String.fromCodePoint(cp) });
      continue;
    }
    const previous = neighbour(index, -1);
    const joinsPrevious = previous !== undefined && joinsForward(previous);
    const next = codePoints[index + 1];
    const ligature = cp === 0x644 && next !== undefined ? lamAlef[next] : undefined;
    if (ligature) {
      const form = ligature[joinsPrevious ? 1 : 0];
      if (has(form)) {
        out.push({ cp: form, source: String.fromCodePoint(cp, next!) });
        index++;
        continue;
      }
    }
    const following = neighbour(index, 1);
    const joinsNext = forms[2] !== 0 && following !== undefined && joinsBackward(following);
    const wanted = joinsPrevious
      ? joinsNext
        ? forms[3]
        : forms[1]
      : joinsNext
        ? forms[2]
        : forms[0];
    out.push({ cp: wanted && has(wanted) ? wanted : cp, source: String.fromCodePoint(cp) });
  }
  return out;
}

// ------------------------------------------------------------ bidi

type BidiClass = 'L' | 'R' | 'AL' | 'EN' | 'AN' | 'ES' | 'ET' | 'CS' | 'NSM' | 'WS' | 'ON';

const letter = /[\p{L}\p{Nd}\p{Mc}]/u;
const mark = /\p{Mn}/u;
const space = /\p{Zs}/u;

export function bidiClass(cp: number): BidiClass {
  if (cp >= 0x30 && cp <= 0x39) return 'EN';
  if (cp >= 0x6f0 && cp <= 0x6f9) return 'EN';
  if ((cp >= 0x660 && cp <= 0x669) || cp === 0x66b || cp === 0x66c) return 'AN';
  if (cp === 0x2b || cp === 0x2d) return 'ES';
  if (cp === 0x23 || cp === 0x24 || cp === 0x25 || (cp >= 0xa2 && cp <= 0xa5) || cp === 0xb0 || cp === 0xb1 || cp === 0x2030 || cp === 0x66a || (cp >= 0x20a0 && cp <= 0x20cf))
    return 'ET';
  if (cp === 0x2c || cp === 0x2e || cp === 0x2f || cp === 0x3a || cp === 0xa0 || cp === 0x60c) return 'CS';
  if (cp === 0x200e) return 'L';
  if (cp === 0x200f) return 'R';
  if (isTransparent(cp) || (cp >= 0x591 && cp <= 0x5c7 && cp !== 0x5be && cp !== 0x5c0 && cp !== 0x5c3 && cp !== 0x5c6))
    return 'NSM';
  if ((cp >= 0x590 && cp <= 0x5ff) || (cp >= 0x7c0 && cp <= 0x85f) || (cp >= 0xfb1d && cp <= 0xfb4f) || (cp >= 0x10800 && cp <= 0x10fff))
    return 'R';
  if ((cp >= 0x600 && cp <= 0x7bf) || (cp >= 0x860 && cp <= 0x8ff) || (cp >= 0xfb50 && cp <= 0xfdff) || (cp >= 0xfe70 && cp <= 0xfeff))
    return 'AL';
  const character = String.fromCodePoint(cp);
  if (space.test(character) || cp === 0x09) return 'WS';
  if (mark.test(character)) return 'NSM';
  return letter.test(character) ? 'L' : 'ON';
}

/** Embedding level per character (rules W1-W7, N1-N2, I1-I2, L1). */
export function bidiLevels(classes: readonly BidiClass[], base: 0 | 1): number[] {
  const types = classes.slice();
  const count = types.length;
  const sos: BidiClass = base ? 'R' : 'L';
  for (let index = 0; index < count; index++)
    if (types[index] === 'NSM') types[index] = index ? types[index - 1]! : sos;
  let strong: BidiClass = sos;
  for (let index = 0; index < count; index++) {
    const type = types[index]!;
    if (type === 'L' || type === 'R' || type === 'AL') strong = type;
    else if (type === 'EN' && strong === 'AL') types[index] = 'AN';
  }
  for (let index = 0; index < count; index++) if (types[index] === 'AL') types[index] = 'R';
  for (let index = 1; index < count - 1; index++) {
    const before = types[index - 1];
    const after = types[index + 1];
    if (types[index] === 'ES' && before === 'EN' && after === 'EN') types[index] = 'EN';
    else if (types[index] === 'CS' && before === after && (before === 'EN' || before === 'AN'))
      types[index] = before!;
  }
  for (let index = 0; index < count; index++) {
    if (types[index] !== 'ET') continue;
    let end = index;
    while (end < count && types[end] === 'ET') end++;
    if (types[index - 1] === 'EN' || types[end] === 'EN') types.fill('EN', index, end);
    index = end;
  }
  for (let index = 0; index < count; index++) {
    const type = types[index];
    if (type === 'ES' || type === 'ET' || type === 'CS') types[index] = 'ON';
  }
  strong = sos;
  for (let index = 0; index < count; index++) {
    const type = types[index]!;
    if (type === 'L' || type === 'R') strong = type;
    else if (type === 'EN' && strong === 'L') types[index] = 'L';
  }
  const direction = (type: BidiClass | undefined): 'L' | 'R' =>
    type === 'L' ? 'L' : 'R';
  for (let index = 0; index < count; index++) {
    if (types[index] !== 'WS' && types[index] !== 'ON') continue;
    let end = index;
    while (end < count && (types[end] === 'WS' || types[end] === 'ON')) end++;
    const leading = index ? direction(types[index - 1]) : direction(sos);
    const trailing = end < count ? direction(types[end]) : direction(sos);
    types.fill(leading === trailing ? leading : base ? 'R' : 'L', index, end);
    index = end;
  }
  const levels = types.map((type) => {
    if (base === 0) return type === 'R' ? 1 : type === 'AN' || type === 'EN' ? 2 : 0;
    return type === 'L' || type === 'EN' || type === 'AN' ? 2 : 1;
  });
  for (let index = count - 1; index >= 0 && classes[index] === 'WS'; index--) levels[index] = base;
  return levels;
}

/** Visual order of logical indexes (rule L2). */
export function visualOrder(levels: readonly number[]): number[] {
  const order = levels.map((_, index) => index);
  const highest = Math.max(0, ...levels);
  const lowestOdd = Math.min(...levels.filter((level) => level % 2 === 1), highest + 1);
  for (let level = highest; level >= lowestOdd; level--) {
    for (let index = 0; index < order.length; index++) {
      if (levels[order[index]!]! < level) continue;
      let end = index;
      while (end < order.length && levels[order[end]!]! >= level) end++;
      const run = order.slice(index, end).reverse();
      order.splice(index, run.length, ...run);
      index = end;
    }
  }
  return order;
}

const mirrors: Readonly<Record<number, number>> = {
  0x28: 0x29, 0x29: 0x28, 0x3c: 0x3e, 0x3e: 0x3c, 0x5b: 0x5d, 0x5d: 0x5b,
  0x7b: 0x7d, 0x7d: 0x7b, 0xab: 0xbb, 0xbb: 0xab, 0x2039: 0x203a, 0x203a: 0x2039,
};

/** Paragraph level from the first strong character, else the fallback. */
export function paragraphLevel(text: string, fallback: 'ltr' | 'rtl'): 0 | 1 {
  for (const character of text) {
    const type = bidiClass(character.codePointAt(0)!);
    if (type === 'L') return 0;
    if (type === 'R' || type === 'AL') return 1;
  }
  return fallback === 'rtl' ? 1 : 0;
}

// ------------------------------------------------------------ layout

const isCjk = (cp: number) =>
  (cp >= 0x2e80 && cp <= 0x9fff) ||
  (cp >= 0xac00 && cp <= 0xd7af) ||
  (cp >= 0xf900 && cp <= 0xfaff) ||
  (cp >= 0xff00 && cp <= 0xffef) ||
  (cp >= 0x20000 && cp <= 0x3134f);

export interface TextShaper {
  /** Lays out text into lines no wider than `maxWidth` points (Infinity: one line per paragraph). */
  lines(text: string, maxWidth: number, style: TextStyle, direction: 'ltr' | 'rtl'): TextLine[];
  /** Width in points of the widest unbroken line of the text. */
  measure(text: string, style: TextStyle): number;
  /** Characters that no font could draw (replaced with `?`). */
  readonly missing: ReadonlySet<string>;
}

export function createTextShaper(embedded: readonly EmbeddedFont[]): TextShaper {
  const missing = new Set<string>();
  const drawable = (cp: number) =>
    embedded.some((font) => font.glyph(cp) !== 0) || winAnsiCode(cp) !== 0;
  const items = (text: string, style: TextStyle): Item[] => {
    const codePoints = [...text.replace(/\t/gu, ' ')].map((character) => character.codePointAt(0)!);
    const shaped = codePoints.some((cp) => cp >= 0x600 && cp <= 0x6ff)
      ? shapeArabic(codePoints, drawable)
      : codePoints.map((cp) => ({ cp, source: String.fromCodePoint(cp) }));
    return shaped.map(({ cp, source }) => {
      if (cp === 0x0a)
        return { cp, source, font: helvetica, glyph: 0, width: 0, fakeBold: false };
      for (const font of embedded) {
        const glyph = font.glyph(cp);
        if (glyph)
          return {
            cp,
            source,
            font,
            glyph,
            width: (font.advance(glyph) * style.size) / 1000,
            fakeBold: style.bold,
          };
      }
      const standard = style.bold ? helveticaBold : helvetica;
      let code = winAnsiCode(cp);
      if (!code) {
        // Zero-width and control characters are dropped; others become '?'.
        if (cp < 0x20 || (cp >= 0x200b && cp <= 0x200f) || cp === 0xfeff)
          return { cp, source, font: standard, glyph: 0, width: 0, fakeBold: false };
        missing.add(source);
        code = 0x3f;
      }
      return {
        cp,
        source,
        font: standard,
        glyph: code,
        width: (standard.advance(code) * style.size) / 1000,
        fakeBold: false,
      };
    });
  };

  const finish = (line: Item[], base: 0 | 1): TextLine => {
    let end = line.length;
    while (end > 0 && bidiClass(line[end - 1]!.cp) === 'WS') end--;
    const kept = line.slice(0, end).filter((item) => item.glyph !== 0);
    const logical = line.slice(0, end).map((item) => item.source).join('');
    const levels = bidiLevels(kept.map((item) => bidiClass(item.cp)), base);
    const order = visualOrder(levels);
    let reordered = kept.some((item, index) => order[index] !== index || item.source !== String.fromCodePoint(item.cp));
    const runs: { font: PdfFont; fakeBold: boolean; glyphs: number[]; sources: string[]; width: number }[] = [];
    for (const index of order) {
      let item = kept[index]!;
      if (levels[index]! % 2 === 1 && mirrors[item.cp] !== undefined) {
        const mirrored = mirrors[item.cp]!;
        const glyph = item.font.kind === 'standard' ? winAnsiCode(mirrored) : item.font.glyph(mirrored);
        if (glyph) {
          item = { ...item, glyph };
          reordered = true;
        }
      }
      const last = runs.at(-1);
      if (last && last.font === item.font && last.fakeBold === item.fakeBold) {
        last.glyphs.push(item.glyph);
        last.sources.push(item.source);
        last.width += item.width;
      } else
        runs.push({ font: item.font, fakeBold: item.fakeBold, glyphs: [item.glyph], sources: [item.source], width: item.width });
    }
    return {
      runs,
      width: runs.reduce((total, run) => total + run.width, 0),
      logical,
      reordered,
    };
  };

  return {
    missing,
    measure(text, style) {
      let widest = 0;
      let current = 0;
      for (const item of items(text, style)) {
        if (item.cp === 0x0a) {
          widest = Math.max(widest, current);
          current = 0;
        } else current += item.width;
      }
      return Math.max(widest, current);
    },
    lines(text, maxWidth, style, direction) {
      const all = items(text, style);
      const base = paragraphLevel(text, direction);
      const lines: TextLine[] = [];
      let line: Item[] = [];
      let width = 0;
      let breakAt = -1;
      for (let index = 0; index < all.length; index++) {
        const item = all[index]!;
        if (item.cp === 0x0a) {
          lines.push(finish(line, base));
          line = [];
          width = 0;
          breakAt = -1;
          continue;
        }
        const isSpace = bidiClass(item.cp) === 'WS';
        if (line.length && !isSpace && width + item.width > maxWidth + 0.001) {
          if (breakAt >= 0) {
            const rest = line.slice(breakAt + 1);
            lines.push(finish(line.slice(0, breakAt + 1), base));
            line = rest;
          } else {
            lines.push(finish(line, base));
            line = [];
          }
          while (line.length && bidiClass(line[0]!.cp) === 'WS') line.shift();
          width = line.reduce((total, entry) => total + entry.width, 0);
          breakAt = -1;
          line.forEach((entry, position) => {
            if (bidiClass(entry.cp) === 'WS' || isCjk(entry.cp)) breakAt = position;
          });
        }
        if (!line.length && isSpace) continue;
        line.push(item);
        width += item.width;
        const next = all[index + 1];
        if (isSpace || item.cp === 0x2d || item.cp === 0x2f || isCjk(item.cp) || (next !== undefined && isCjk(next.cp)))
          breakAt = line.length - 1;
      }
      lines.push(finish(line, base));
      return lines;
    },
  };
}
