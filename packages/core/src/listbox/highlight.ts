/** A `[start, end)` range of UTF-16 code units. */
export type TextRange = [number, number];

import { mapRange, type NormalizedText } from './text-normalizer.js';

/**
 * Sorts ranges, drops empty ones and merges overlapping or adjacent ones. The result is a list
 * of sorted, non-overlapping `[start, end)` pairs.
 */
export function mergeRanges(
  ranges: readonly (readonly [number, number])[],
): TextRange[] {
  const sorted = ranges
    .filter(([start, end]) => end > start)
    .map(([start, end]): TextRange => [start, end])
    .sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const out: TextRange[] = [];
  for (const range of sorted) {
    const last = out[out.length - 1];
    if (last && range[0] <= last[1]) last[1] = Math.max(last[1], range[1]);
    else out.push(range);
  }
  return out;
}

/**
 * Maps ranges of normalized text back to the ORIGINAL text and merges them. Ranges snap to the
 * original cluster boundaries, so surrogate pairs and combining sequences are never split.
 * Returns an empty list when the normalization is not reversible (`item.exact === false`).
 */
export function mapRanges(
  item: NormalizedText,
  ranges: readonly (readonly [number, number])[],
): TextRange[] {
  if (!item.exact) return [];
  const mapped: TextRange[] = [];
  for (const [start, end] of ranges) {
    const original = mapRange(item, start, end);
    if (original) mapped.push(original);
  }
  return mergeRanges(mapped);
}

/** A piece of text that is either matched or not. Joining all pieces gives the original text. */
export interface RangeSegment {
  text: string;
  matched: boolean;
}

/** Splits text into matched and unmatched pieces. Ranges are clamped, sorted and merged. */
export function splitByRanges(
  text: string,
  ranges: readonly (readonly [number, number])[],
): RangeSegment[] {
  const merged = mergeRanges(
    ranges.map(
      ([start, end]): TextRange => [
        Math.max(0, start),
        Math.min(text.length, end),
      ],
    ),
  );
  const segments: RangeSegment[] = [];
  let cursor = 0;
  for (const [start, end] of merged) {
    if (start > cursor)
      segments.push({ text: text.slice(cursor, start), matched: false });
    segments.push({ text: text.slice(start, end), matched: true });
    cursor = end;
  }
  if (cursor < text.length)
    segments.push({ text: text.slice(cursor), matched: false });
  return segments;
}

export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** What a `renderHighlight` hook receives for every segment. `html` is `text`, HTML-escaped. */
export interface HighlightRenderInput {
  text: string;
  html: string;
  matched: boolean;
}

/** Returns the HTML for one segment. Use `html` (escaped), never raw `text`, inside markup. */
export type RenderHighlight = (segment: HighlightRenderInput) => string;

/** Default renderer: matched segments are wrapped in `<mark>`. */
export const defaultRenderHighlight: RenderHighlight = (segment) =>
  segment.matched ? `<mark>${segment.html}</mark>` : segment.html;

/** Renders text with highlighted ranges as an HTML string. */
export function renderHighlighted(
  text: string,
  ranges: readonly (readonly [number, number])[],
  render: RenderHighlight = defaultRenderHighlight,
): string {
  return splitByRanges(text, ranges)
    .map((segment) =>
      render({
        text: segment.text,
        html: escapeHtml(segment.text),
        matched: segment.matched,
      }),
    )
    .join('');
}