
import type { WarTextAreaHistoryEntry } from './text-area-editing-core.js';

export const HISTORY_GROUP_WINDOW_MS = 600;

export type WarTextAreaAutocorrect = 'on' | 'off';

export type WarTextAreaAutocapitalize =
  | 'off'
  | 'none'
  | 'sentences'
  | 'words'
  | 'characters';

/** Checks whether a rapid single-character edit should coalesce into the previous undo group. */
export function shouldCoalesceHistoryEdit(
  prev: WarTextAreaHistoryEntry | undefined,
  nextValue: string,
  nextCaret: number,
  now: number,
  nextKind: 'insert' | 'delete' | 'discrete',
): boolean {
  if (!prev || nextKind === 'discrete' || prev.groupKind !== nextKind) {
    return false;
  }
  if (now - prev.timestamp > HISTORY_GROUP_WINDOW_MS) {
    return false;
  }
  const delta = nextValue.length - prev.value.length;
  if (nextKind === 'insert' && delta === 1) {
    const inserted = nextValue.slice(
      Math.max(0, nextCaret - 1),
      nextCaret,
    );
    if (!inserted || /\s/.test(inserted)) return false;
    return nextCaret === prev.selectionEnd + 1;
  }
  if (nextKind === 'delete' && delta === -1) {
    return nextCaret === prev.selectionStart - 1 || nextCaret === prev.selectionStart;
  }
  return false;
}