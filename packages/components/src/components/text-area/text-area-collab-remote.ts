import { getClampedSelectionIndex } from './text-area-helpers.js';
import type {
  WarTextAreaCursorSegment,
  WarTextAreaRemoteChange,
  WarTextAreaRemoteCursor,
} from './text-area-collab-types.js';
import { computeTextEditDelta } from './text-area-collab-drafts-annotations.js';

/** The text and selection that result from applying a remote edit. */
interface RemoteEditResult {
  value: string;
  selectionStart: number;
  selectionEnd: number;
  appliedStart: number;
  appliedEnd: number;
  insertedLength: number;
}

/** Applies a remote edit that carries the whole next value, found by diffing against the current one. */
function applyRemoteValueEdit(
  currentValue: string,
  nextValue: string,
  safeSelStart: number,
  safeSelEnd: number,
): RemoteEditResult {
  const { start, oldEnd, newEnd, delta } = computeTextEditDelta(
    currentValue,
    nextValue,
  );
  const adjusted = getAdjustSelectionAroundEdit(
    safeSelStart,
    safeSelEnd,
    start,
    oldEnd,
    newEnd - start,
    delta,
    nextValue.length,
  );
  return {
    value: nextValue,
    selectionStart: adjusted.start,
    selectionEnd: adjusted.end,
    appliedStart: start,
    appliedEnd: oldEnd,
    insertedLength: newEnd - start,
  };
}

/** Applies a remote edit that replaces a range with text. */
function applyRemoteRangeEdit(
  currentValue: string,
  change: WarTextAreaRemoteChange,
  safeSelStart: number,
  safeSelEnd: number,
): RemoteEditResult {
  const start = getClampedSelectionIndex(change.start, currentValue.length);
  const end = Math.max(start, getClampedSelectionIndex(change.end, currentValue.length), );
  const inserted = change.text ?? '';
  const nextValue =
    currentValue.slice(0, start) + inserted + currentValue.slice(end);
  const delta = inserted.length - (end - start);
  const adjusted = getAdjustSelectionAroundEdit(
    safeSelStart,
    safeSelEnd,
    start,
    end,
    inserted.length,
    delta,
    nextValue.length,
  );

  return {
    value: nextValue,
    selectionStart: adjusted.start,
    selectionEnd: adjusted.end,
    appliedStart: start,
    appliedEnd: end,
    insertedLength: inserted.length,
  };
}

/** Applies a remote edit while preserving the local caret/selection as stably as possible. */
export function applyRemoteEditToText(
  currentValue: string,
  selStart: number,
  selEnd: number,
  change: WarTextAreaRemoteChange,
): RemoteEditResult {
  const safeSelStart = getClampedSelectionIndex(selStart, currentValue.length);
  const safeSelEnd = Math.max(
    safeSelStart, getClampedSelectionIndex(selEnd, currentValue.length),
  );
  if (typeof change.value === 'string') {
    return applyRemoteValueEdit(currentValue, change.value, safeSelStart, safeSelEnd);
  }
  return applyRemoteRangeEdit(currentValue, change, safeSelStart, safeSelEnd);
}

function getAdjustSelectionAroundEdit(
  selStart: number,
  selEnd: number,
  editStart: number,
  editEnd: number,
  insertedLength: number,
  delta: number,
  maxLen: number,
): { start: number; end: number } {
  let nextStart = selStart;
  let nextEnd = selEnd;

  if (editEnd <= selStart) {
    nextStart = selStart + delta;
    nextEnd = selEnd + delta;
  } else if (editStart >= selEnd) {
    // Strictly after local selection: keep unchanged.
  } else if (selStart === selEnd) {
    // Collapsed caret inside conflicted range: place at end of remote insertion if caret was after editStart.
    nextStart = editStart + insertedLength;
    nextEnd = nextStart;
  } else {
    // Non-collapsed selection overlapping edit.
    nextStart = selStart <= editStart ? selStart : editStart + insertedLength;
    nextEnd = selEnd >= editEnd ? selEnd + delta : editStart + insertedLength;
  }

  nextStart = getClampedSelectionIndex(nextStart, maxLen);
  nextEnd = Math.max(nextStart, getClampedSelectionIndex(nextEnd, maxLen));
  return { start: nextStart, end: nextEnd };
}

/** Builds backdrop segments containing remote cursor flags and selection highlights. */
export function createRemoteCursorSegments(
  text: string,
  cursors: readonly WarTextAreaRemoteCursor[],
): WarTextAreaCursorSegment[] {
  const normalized = cursors.map((c) => {
    const idx = getClampedSelectionIndex(c.index, text.length);
    const end =
      c.selectionEnd !== undefined
        ? Math.max(idx, getClampedSelectionIndex(c.selectionEnd, text.length))
        : idx;
    return { ...c, index: idx, selectionEnd: end };
  });

  const boundaries = new Set<number>([0, text.length]);
  for (const c of normalized) {
    boundaries.add(c.index);
    boundaries.add(c.selectionEnd);
  }
  const sorted = [...boundaries].sort((a, b) => a - b);
  const segments: WarTextAreaCursorSegment[] = [];

  for (let i = 0; i < sorted.length; i += 1) {
    const pos = sorted[i]!;
    const cursorsAtPos = normalized.filter((c) => c.index === pos);
    const nextPos = sorted[i + 1];
    const segText = nextPos !== undefined ? text.slice(pos, nextPos) : '';
    const selectedBy =
      nextPos !== undefined && nextPos > pos
        ? normalized.filter((c) => c.index <= pos && c.selectionEnd >= nextPos)
        : [];
    if (cursorsAtPos.length > 0 || segText.length > 0) {
      segments.push({
        text: segText,
        cursors: cursorsAtPos,
        selectedBy,
      });
    }
  }
  return segments;
}
