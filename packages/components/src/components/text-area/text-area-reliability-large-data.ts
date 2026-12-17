// ---------------------------------------------------------------------------
// F02 — Large Data Sets (Aggregation, Sampling & Windowing)
// ---------------------------------------------------------------------------

export type WarTextAreaSamplingMode =
  'none' | 'head-tail' | 'stride' | 'summary';

export const DEFAULT_LARGE_DATA_THRESHOLD = 50_000;

export interface WarTextAreaLargeDataSummary {
  readonly totalChars: number;
  readonly totalLines: number;
  readonly shownChars: number;
  readonly shownLines: number;
  readonly hiddenChars: number;
  readonly hiddenLines: number;
  readonly method: WarTextAreaSamplingMode | 'windowing';
  readonly summarized: boolean;
  readonly previewText: string;
  readonly windowStartOffset: number;
  readonly windowEndOffset: number;
  readonly accuracyRule: string;
}

/** Normalizes the `sampling` attribute/property value. */
export function resolveSamplingMode(value: unknown): WarTextAreaSamplingMode {
  if (
    value === 'head-tail' ||
    value === 'stride' ||
    value === 'summary' ||
    value === 'none'
  ) {
    return value;
  }
  return 'none';
}

function computeLinesFast(text: string): number {
  if (!text) return 0;
  let count = 1;
  for (let i = 0; i < text.length; i += 1) {
    if (text.charCodeAt(i) === 10) count += 1;
  }
  return count;
}

/** Resolves the character budget and whether the caller set it explicitly. */
function getSummaryLimit(maxPoints: number | undefined): {
  limit: number;
  hasExplicitMax: boolean;
} {
  const hasExplicitMax =
    typeof maxPoints === 'number' && Number.isFinite(maxPoints) && maxPoints > 0;
  const limit = hasExplicitMax
    ? Math.max(1, Math.floor(maxPoints))
    : DEFAULT_LARGE_DATA_THRESHOLD;
  return { limit, hasExplicitMax };
}

/** The reduction settings accepted by the large text summary. */
type LargeTextOptions = {
  maxPoints?: number;
  sampling?: WarTextAreaSamplingMode;
  windowing?: boolean;
  anchorOffset?: number;
};

/** Creates the summary of a text that is shown whole, with nothing hidden. */
function createUnreducedSummary(
  text: string,
  totalLines: number,
  method: WarTextAreaSamplingMode | 'windowing',
  accuracyRule: string,
): WarTextAreaLargeDataSummary {
  return {
    totalChars: text.length,
    totalLines,
    shownChars: text.length,
    shownLines: totalLines,
    hiddenChars: 0,
    hiddenLines: 0,
    method,
    summarized: false,
    previewText: text,
    windowStartOffset: 0,
    windowEndOffset: text.length,
    accuracyRule,
  };
}

/**
 * Summarises, samples, or windows large text for auxiliary rendering layers
 * (gutter, highlights, previews) while reporting exact hidden counts and rules.
 */
export function getLargeTextSummary(
  text: string,
  options: LargeTextOptions = {},
): WarTextAreaLargeDataSummary {
  const safeText = typeof text === 'string' ? text : '';
  const totalChars = safeText.length;
  const totalLines = computeLinesFast(safeText);
  const { limit, hasExplicitMax } = getSummaryLimit(options.maxPoints);

  const requestedSampling = resolveSamplingMode(options.sampling);
  const useWindowing = Boolean(options.windowing);

  const needsReduction =
    totalChars > limit ||
    (hasExplicitMax && totalLines > limit) ||
    (requestedSampling !== 'none' && totalChars > limit);

  if (totalChars === 0 || (!needsReduction && !useWindowing)) {
    return createUnreducedSummary(
      safeText,
      totalLines,
      useWindowing ? 'windowing' : requestedSampling,
      'Exact mode: all characters and lines are rendered without reduction.',
    );
  }

  if (useWindowing && totalChars <= limit) {
    return createUnreducedSummary(
      safeText,
      totalLines,
      'windowing',
      'Windowing enabled: full dataset fits within maxPoints budget.',
    );
  }

  const effectiveMethod = useWindowing ? 'windowing' : requestedSampling;

  switch (effectiveMethod) {
    case 'head-tail':
      return getHeadTailSummary(safeText, limit, totalChars, totalLines);
    case 'stride':
      return getStrideSummary(safeText, limit, totalChars, totalLines);
    case 'summary':
      return getExcerptSummary(safeText, limit, totalChars, totalLines);
    default:
      return getWindowSummary(
        safeText,
        limit,
        totalChars,
        totalLines,
        options.anchorOffset,
      );
  }
}

/** Summarizes a large text with its leading and trailing slices. */
function getHeadTailSummary(safeText: string, limit: number, totalChars: number, totalLines: number): WarTextAreaLargeDataSummary {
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
function getStrideSummary(safeText: string, limit: number, totalChars: number, totalLines: number): WarTextAreaLargeDataSummary {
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
function getExcerptSummary(safeText: string, limit: number, totalChars: number, totalLines: number): WarTextAreaLargeDataSummary {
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
function getWindowSummary(safeText: string, limit: number, totalChars: number, totalLines: number, anchorOffset: number | undefined): WarTextAreaLargeDataSummary {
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

/** Windows a line list around `anchorLineIndex` when line count exceeds `maxLines`. */
export function getWindowLineSlice<T>(
  lines: readonly T[],
  maxLines: number,
  anchorLineIndex = 0,
): {
  readonly items: readonly T[];
  readonly startIndex: number;
  readonly endIndex: number;
  readonly total: number;
  readonly windowed: boolean;
} {
  const total = lines.length;
  if (maxLines <= 0 || total <= maxLines) {
    return {
      items: lines,
      startIndex: 0,
      endIndex: total,
      total,
      windowed: false,
    };
  }
  const safeAnchor = Math.max(0, Math.min(total - 1, anchorLineIndex));
  const half = Math.floor(maxLines / 2);
  let startIndex = Math.max(0, safeAnchor - half);
  const endIndex = Math.min(total, startIndex + maxLines);
  if (endIndex - startIndex < maxLines) {
    startIndex = Math.max(0, endIndex - maxLines);
  }
  return {
    items: lines.slice(startIndex, endIndex),
    startIndex,
    endIndex,
    total,
    windowed: true,
  };
}

export { getLargeTextSummary as summarizeLargeText };
