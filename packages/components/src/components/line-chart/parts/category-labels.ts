/** Lays out category labels that would not fit: turned, wrapped, cut or skipped. */
import { getExtent } from '../../../base/get-extent.js';

const LINE_HEIGHT = 14;
const GAP = 4;
const ROTATED_WIDTH = 90;

/** The room the labels have. */
export interface CategoryPlace {
  width: number;
  left: number;
  plot: number;
}

export interface CategoryLabelOptions {
  overflow?: 'auto' | 'rotate' | 'wrap' | 'truncate' | 'hide' | undefined;
  rotation?: number | undefined;
  maxWidth?: number | undefined;
  maxLines?: number | undefined;
  autoSkip?: boolean | undefined;
}

export interface CategoryLayout {
  rotation: number;
  height: number;
  items: { index: number; lines: string[]; full?: string }[];
}

/** The estimated width of one character in pixels. */
function getCharWidth(char: string): number {
  const code = char.codePointAt(0)!;
  if (code >= 0x1f000) return 13;
  return code >= 0x2e80 ? 11.5 : 6.6;
}

/** The estimated width of a text in pixels. */
function getTextWidth(text: string): number {
  return Array.from(text).reduce((sum, char) => sum + getCharWidth(char), 0);
}

/** The text cut with an ellipsis to `width` pixels, never through a character. */
function formatCutText(text: string, width: number): string {
  if (getTextWidth(text) <= width) return text;
  let out = '';
  for (const char of Array.from(text)) {
    if (getTextWidth(out + char) + 8 > width) break;
    out += char;
  }
  return `${out.trimEnd()}…`;
}

/** Words on at most `most` lines of `width` pixels; the last one is cut. */
function formatWrappedText(text: string, width: number, most: number) {
  const lines: string[] = [];
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const next = lines.length ? `${lines.at(-1)} ${word}` : word;
    if (lines.length && getTextWidth(next) <= width)
      lines[lines.length - 1] = next;
    else if (lines.length < most) lines.push(word);
    else lines[lines.length - 1] = next;
  }
  return lines.map((line) => formatCutText(line, width));
}

/** Every `step`th index, always with the first and the last. */
function getKeptIndexes(count: number, step: number): number[] {
  if (count < 1) return [];
  const out: number[] = [];
  for (let i = 0; i < count; i += step) out.push(i);
  const last = count - 1;
  if (out.at(-1) !== last) {
    if (out.length > 1 && last - out.at(-1)! < step) out.pop();
    out.push(last);
  }
  return out;
}

/** The upright layout: one or several lines under each kept position. */
function getUprightLayout(
  texts: readonly string[],
  place: CategoryPlace,
  options: CategoryLabelOptions,
  shape: { step: number; lines: number },
): CategoryLayout {
  const slot = place.plot / Math.max(1, texts.length);
  const kept = getKeptIndexes(texts.length, shape.step);
  const items = kept.map((index) => {
    const x = place.left + (index + 0.5) * slot;
    const edge = 2 * Math.min(x, place.width - x);
    const room = Math.min(
      shape.step * slot - GAP,
      edge,
      options.maxWidth ?? Infinity,
    );
    const text = texts[index]!;
    const lines =
      shape.lines > 1
        ? formatWrappedText(text, room, shape.lines)
        : [formatCutText(text, room)];
    const isCut = lines.some((line) => line.endsWith('…'));
    return { index, lines, ...(isCut && { full: text }) };
  });
  const most = items.reduce((n, item) => Math.max(n, item.lines.length), 1);
  return { rotation: 0, height: most * LINE_HEIGHT + 4, items };
}

/** The turned layout: one cut line per kept position. */
function getRotatedLayout(
  texts: readonly string[],
  place: CategoryPlace,
  options: CategoryLabelOptions,
): CategoryLayout {
  const rotation = options.rotation || -45;
  const rad = (Math.abs(rotation) * Math.PI) / 180;
  const sin = Math.max(Math.sin(rad), 0.1);
  const slot = place.plot / Math.max(1, texts.length);
  const step =
    options.autoSkip === false ? 1 : Math.ceil(LINE_HEIGHT / (slot * sin));
  const widest = options.maxWidth ?? ROTATED_WIDTH;
  let used = 0;
  const items = getKeptIndexes(texts.length, Math.max(1, step)).map((index) => {
    const x = place.left + (index + 0.5) * slot;
    const side = rotation < 0 ? x : place.width - x;
    const room = Math.min(widest, side / Math.max(Math.cos(rad), 0.1));
    const text = texts[index]!;
    const line = formatCutText(text, room);
    used = Math.max(used, getTextWidth(line));
    return { index, lines: [line], ...(line !== text && { full: text }) };
  });
  return { rotation, height: Math.ceil(used * sin) + LINE_HEIGHT + 4, items };
}

/** How many positions one label must span to be `width` pixels wide. */
function getSkipStep(
  width: number,
  slot: number,
  options: CategoryLabelOptions,
): number {
  if (options.autoSkip === false) return 1;
  return Math.max(1, Math.ceil((width + GAP) / slot));
}

/** The mode `auto` picks: none, then turned, then wrapped, then skipped. */
function getAutoLayout(
  texts: readonly string[],
  place: CategoryPlace,
  options: CategoryLabelOptions,
): CategoryLayout {
  const slot = place.plot / Math.max(1, texts.length);
  const room = Math.min(slot - GAP, options.maxWidth ?? Infinity);
  const upright = { step: 1, lines: 1 };
  if (texts.every((text) => getTextWidth(text) <= room))
    return getUprightLayout(texts, place, options, upright);
  if (slot * Math.SQRT1_2 >= LINE_HEIGHT)
    return getRotatedLayout(texts, place, options);
  const most = options.maxLines ?? 2;
  const wrapped = getUprightLayout(texts, place, options, {
    step: 1,
    lines: most,
  });
  if (wrapped.items.every((item) => !item.full)) return wrapped;
  const widest = Math.min(
    options.maxWidth ?? Infinity,
    getExtent(texts.map(getTextWidth))[1],
  );
  const step = getSkipStep(widest, slot, options);
  return getUprightLayout(texts, place, options, { step, lines: 1 });
}

/** The labels to draw, their lines, their turn and the height they take. */
export function getCategoryLayout(
  texts: readonly string[],
  place: CategoryPlace,
  options: CategoryLabelOptions,
): CategoryLayout {
  const { overflow = 'auto', maxWidth } = options;
  const slot = place.plot / Math.max(1, texts.length);
  if (overflow === 'auto') return getAutoLayout(texts, place, options);
  if (overflow === 'rotate') return getRotatedLayout(texts, place, options);
  if (overflow === 'hide') {
    const widest = Math.max(0, getExtent(texts.map(getTextWidth))[1]);
    const step = getSkipStep(
      Math.min(widest, maxWidth ?? widest),
      slot,
      options,
    );
    return getUprightLayout(texts, place, options, { step, lines: 1 });
  }
  // Below about three characters a cut label says nothing.
  const step = getSkipStep(24, slot, options);
  const lines = overflow === 'wrap' ? (options.maxLines ?? 2) : 1;
  return getUprightLayout(texts, place, options, { step, lines });
}
