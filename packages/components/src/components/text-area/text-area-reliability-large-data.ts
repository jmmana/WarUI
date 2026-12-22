import {
  computeLinesFast,
  getExcerptSummary,
  getHeadTailSummary,
  getStrideSummary,
  getWindowSummary,
} from './text-area-reliability-sampling.js';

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

/** Normalizes the `sampling` attribute/property value. @exception default-path */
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

/** Resolves the character budget and whether the caller set it explicitly. @exception default-path */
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

/** Says whether the text exceeds the budget and must be reduced. @exception default-path */
function isReductionNeeded(
  totalChars: number,
  totalLines: number,
  limit: number,
  hasExplicitMax: boolean,
  requestedSampling: WarTextAreaSamplingMode,
): boolean {
  return (
    totalChars > limit ||
    (hasExplicitMax && totalLines > limit) ||
    (requestedSampling !== 'none' && totalChars > limit)
  );
}

/** Resolves the budget, sampling mode and whether the text must be reduced. @exception default-path */
function getReductionPlan(
  options: LargeTextOptions,
  totalChars: number,
  totalLines: number,
): {
  limit: number;
  requestedSampling: WarTextAreaSamplingMode;
  useWindowing: boolean;
  needsReduction: boolean;
} {
  const { limit, hasExplicitMax } = getSummaryLimit(options.maxPoints);
  const requestedSampling = resolveSamplingMode(options.sampling);
  const useWindowing = Boolean(options.windowing);
  const needsReduction = isReductionNeeded(
    totalChars,
    totalLines,
    limit,
    hasExplicitMax,
    requestedSampling,
  );
  return { limit, requestedSampling, useWindowing, needsReduction };
}

/** The reduction settings accepted by the large text summary. */
type LargeTextOptions = {
  maxPoints?: number;
  sampling?: WarTextAreaSamplingMode;
  windowing?: boolean;
  anchorOffset?: number;
};

/** Creates the summary of a text that is shown whole, with nothing hidden. @exception default-path */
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
 * @exception default-path
 */
export function getLargeTextSummary(
  text: string,
  options: LargeTextOptions = {},
): WarTextAreaLargeDataSummary {
  const safeText = typeof text === 'string' ? text : '';
  const totalChars = safeText.length;
  const totalLines = computeLinesFast(safeText);
  const { limit, requestedSampling, useWindowing, needsReduction } =
    getReductionPlan(options, totalChars, totalLines);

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
