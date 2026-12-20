import {
  DEFAULT_MAX_VERSIONS,
  type WarTextAreaDiffChunk,
  type WarTextAreaDiffResult,
  type WarTextAreaVersion,
} from './text-area-collab-types.js';
import { computeTextEditDelta } from './text-area-collab-drafts-annotations.js';

const MAX_LCS_TOKENS = 700;

function getTokenizeForDiff(text: string): string[] {
  if (!text) return [];
  const tokens = text.match(/[^\s]+|\s+/g);
  if (tokens && tokens.length <= MAX_LCS_TOKENS) return tokens;
  return text.split(/(?<=\n)/);
}

function createDiffChunks(raw: WarTextAreaDiffChunk[]): WarTextAreaDiffChunk[] {
  const merged: WarTextAreaDiffChunk[] = [];
  for (const chunk of raw) {
    if (!chunk.text) continue;
    const prev = merged.at(-1);
    if (prev && prev.kind === chunk.kind) {
      prev.text += chunk.text;
    } else {
      merged.push({ ...chunk });
    }
  }
  return merged;
}

/** Builds the diff chunks of two token lists with a longest-common-subsequence table. */
function computeLcsChunks(
  fromTokens: readonly string[],
  toTokens: readonly string[],
): WarTextAreaDiffChunk[] {
  const n = fromTokens.length;
  const m = toTokens.length;
  const raw: WarTextAreaDiffChunk[] = [];
  const dp = new Int32Array((n + 1) * (m + 1));
  const cols = m + 1;
  for (let i = n - 1; i >= 0; i -= 1) {
    for (let j = m - 1; j >= 0; j -= 1) {
      dp[i * cols + j] =
        fromTokens[i] === toTokens[j]
          ? 1 + dp[(i + 1) * cols + (j + 1)]!
          : Math.max(dp[(i + 1) * cols + j]!, dp[i * cols + (j + 1)]!);
    }
  }
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (fromTokens[i] === toTokens[j]) {
      raw.push({ kind: 'equal', text: fromTokens[i]! });
      i += 1;
      j += 1;
    } else if (dp[(i + 1) * cols + j]! >= dp[i * cols + (j + 1)]!) {
      raw.push({ kind: 'delete', text: fromTokens[i]! });
      i += 1;
    } else {
      raw.push({ kind: 'insert', text: toTokens[j]! });
      j += 1;
    }
  }
  while (i < n) {
    raw.push({ kind: 'delete', text: fromTokens[i]! });
    i += 1;
  }
  while (j < m) {
    raw.push({ kind: 'insert', text: toTokens[j]! });
    j += 1;
  }
  return raw;
}

/** Builds the diff chunks of two large texts from their common prefix and suffix. */
function computePrefixSuffixChunks(
  fromValue: string,
  toValue: string,
): WarTextAreaDiffChunk[] {
  const { start, oldEnd, newEnd } = computeTextEditDelta(fromValue, toValue);
  return [
    { kind: 'equal', text: fromValue.slice(0, start) },
    { kind: 'delete', text: fromValue.slice(start, oldEnd) },
    { kind: 'insert', text: toValue.slice(start, newEnd) },
    { kind: 'equal', text: fromValue.slice(oldEnd) },
  ];
}

/** Computes a local diff between two text values, bounded for large documents. */
export function computeTextDiff(
  fromValue: string,
  toValue: string,
): WarTextAreaDiffResult {
  if (fromValue === toValue) {
    return {
      fromValue,
      toValue,
      chunks: fromValue ? [{ kind: 'equal', text: fromValue }] : [],
      addedCount: 0,
      removedCount: 0,
      summary: '0 added, 0 removed',
    };
  }

  const fromTokens = getTokenizeForDiff(fromValue);
  const toTokens = getTokenizeForDiff(toValue);
  const raw =
    fromTokens.length * toTokens.length <= 250_000
      ? computeLcsChunks(fromTokens, toTokens)
      : computePrefixSuffixChunks(fromValue, toValue);

  const chunks = createDiffChunks(raw);
  let addedCount = 0;
  let removedCount = 0;
  for (const chunk of chunks) {
    if (chunk.kind === 'insert') addedCount += chunk.text.length;
    else if (chunk.kind === 'delete') removedCount += chunk.text.length;
  }

  return {
    fromValue,
    toValue,
    chunks,
    addedCount,
    removedCount,
    summary: `${addedCount} added, ${removedCount} removed`,
  };
}

/** Keeps the most recent versions up to `limit`. */
export function getVersionsWithinLimit(
  versions: readonly WarTextAreaVersion[],
  limit = DEFAULT_MAX_VERSIONS,
): WarTextAreaVersion[] {
  const safeLimit = Math.max(1, Math.floor(limit));
  if (versions.length <= safeLimit) return [...versions];
  return versions.slice(versions.length - safeLimit);
}

export { getVersionsWithinLimit as trimVersionsToLimit };
