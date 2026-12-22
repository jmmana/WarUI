import type { WarTextAreaLargeDataSummary } from './text-area-reliability-large-data.js';

/** Summarizes a large text with its leading and trailing slices. */
export function getHeadTailSummary(safeText: string, limit: number, totalChars: number, totalLines: number): WarTextAreaLargeDataSummary {
  const half = Math.max(1, Math.floor(limit / 2));
  const head = safeText.slice(0, half);
  const tail = safeText.slice(Math.max(half, totalChars - (limit - half)));
  const previewText = `${head}\n…\n${tail}`;
  const shownChars = Math.min(totalChars, limit);
  const shownLines = Math.min(totalLines, computeLinesFast(previewText));
  return {
    totalChars,
    totalLines,
    shownChars,
    shownLines,
    hiddenChars: Math.max(0, totalChars - shownChars),
    hiddenLines: Math.max(0, totalLines - shownLines),
    method: 'head-tail',
    summarized: true,
    previewText,
    windowStartOffset: 0,
    windowEndOffset: totalChars,
    accuracyRule:
      'Head-tail sampling preserves the leading and trailing slices up to maxPoints.',
  };
}

/** Summarizes a large text with every Nth character. */
export function getStrideSummary(safeText: string, limit: number, totalChars: number, totalLines: number): WarTextAreaLargeDataSummary {
  const step = Math.max(1, Math.ceil(totalChars / limit));
  let out = '';
  for (let i = 0; i < totalChars && out.length < limit; i += step) {
    out += safeText[i] ?? '';
  }
  const shownChars = out.length;
  const shownLines = Math.min(totalLines, computeLinesFast(out));
  return {
    totalChars,
    totalLines,
    shownChars,
    shownLines,
    hiddenChars: Math.max(0, totalChars - shownChars),
    hiddenLines: Math.max(0, totalLines - shownLines),
    method: 'stride',
    summarized: true,
    previewText: out,
    windowStartOffset: 0,
    windowEndOffset: totalChars,
    accuracyRule:
      'Uniform stride sampling selects every Nth character to bound DOM work.',
  };
}

/** Summarizes a large text with a short leading excerpt. */
export function getExcerptSummary(safeText: string, limit: number, totalChars: number, totalLines: number): WarTextAreaLargeDataSummary {
  const sampleSize = Math.min(limit, Math.min(240, totalChars));
  const previewText = safeText.slice(0, sampleSize);
  const shownLines = Math.min(totalLines, computeLinesFast(previewText));
  return {
    totalChars,
    totalLines,
    shownChars: sampleSize,
    shownLines,
    hiddenChars: Math.max(0, totalChars - sampleSize),
    hiddenLines: Math.max(0, totalLines - shownLines),
    method: 'summary',
    summarized: true,
    previewText,
    windowStartOffset: 0,
    windowEndOffset: sampleSize,
    accuracyRule:
      'Aggregate summary reports exact total counts while rendering a short excerpt.',
  };
}

/** Summarizes a large text with a window centered on the anchor offset. */
export function getWindowSummary(safeText: string, limit: number, totalChars: number, totalLines: number, anchorOffset: number | undefined): WarTextAreaLargeDataSummary {
  const anchor = Math.max(
    0,
    Math.min(totalChars, Math.floor(anchorOffset ?? 0)),
  );
  const halfWin = Math.floor(limit / 2);
  let start = Math.max(0, anchor - halfWin);
  const end = Math.min(totalChars, start + limit);
  if (end - start < limit) {
    start = Math.max(0, end - limit);
  }
  const slice = safeText.slice(start, end);
  const shownChars = slice.length;
  const shownLines = Math.min(totalLines, computeLinesFast(slice));
  return {
    totalChars,
    totalLines,
    shownChars,
    shownLines,
    hiddenChars: Math.max(0, totalChars - shownChars),
    hiddenLines: Math.max(0, totalLines - shownLines),
    method: 'windowing',
    summarized: true,
    previewText: slice,
    windowStartOffset: start,
    windowEndOffset: end,
    accuracyRule:
      'Viewport/caret windowing renders only maxPoints characters around the active position.',
  };
}

/** Counts the lines of a text quickly without splitting it. @exception default-path */
export function computeLinesFast(text: string): number {
  if (!text) return 0;
  let count = 1;
  for (let i = 0; i < text.length; i += 1) {
    if (text.charCodeAt(i) === 10) count += 1;
  }
  return count;
}

