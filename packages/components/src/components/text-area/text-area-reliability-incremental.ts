import type { WarTextAreaEventSource } from './text-area-helpers.js';

// ---------------------------------------------------------------------------
// F03 — Incremental Updates & Animation
// ---------------------------------------------------------------------------

export interface WarTextAreaIncrementalUpdate {
  readonly value?: string;
  readonly append?: string;
  readonly start?: number;
  readonly end?: number;
  readonly text?: string;
  readonly source?: WarTextAreaEventSource;
}

export interface WarTextAreaIncrementalDiff {
  readonly start: number;
  readonly end: number;
  readonly inserted: string;
  readonly changed: boolean;
}

/** Computes the minimal changed range between two strings. */
export function computeIncrementalDiff(
  prev: string,
  next: string,
): WarTextAreaIncrementalDiff {
  if (prev === next) {
    return { start: 0, end: 0, inserted: '', changed: false };
  }
  let start = 0;
  const minLen = Math.min(prev.length, next.length);
  while (start < minLen && prev.charCodeAt(start) === next.charCodeAt(start)) {
    start += 1;
  }
  let prevEnd = prev.length;
  let nextEnd = next.length;
  while (
    prevEnd > start &&
    nextEnd > start &&
    prev.charCodeAt(prevEnd - 1) === next.charCodeAt(nextEnd - 1)
  ) {
    prevEnd -= 1;
    nextEnd -= 1;
  }
  return {
    start,
    end: nextEnd,
    inserted: next.slice(start, nextEnd),
    changed: true,
  };
}

/** Applies a string or structured incremental patch to `current`. */
export function applyIncrementalPatch(
  current: string,
  patch: string | WarTextAreaIncrementalUpdate,
): string {
  if (typeof patch === 'string') return patch;
  if (typeof patch.value === 'string') return patch.value;
  if (typeof patch.append === 'string') return `${current}${patch.append}`;
  if (typeof patch.text === 'string') {
    const start = Math.max(
      0,
      Math.min(current.length, patch.start ?? current.length),
    );
    const end = Math.max(start, Math.min(current.length, patch.end ?? start));
    return `${current.slice(0, start)}${patch.text}${current.slice(end)}`;
  }
  return current;
}
