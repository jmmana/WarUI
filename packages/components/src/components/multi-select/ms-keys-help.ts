import { msInterpolate } from './ms-i18n.js';
import { multiSelectCanonicalChord, multiSelectMergeBindings, type MultiSelectKeyAction, type MultiSelectKeyBindings } from './ms-keys-chords.js';

/** Chord shown to people: Cmd or Ctrl for Mod. */
export function multiSelectDisplayChord(chord: string, apple = false): string {
  return multiSelectCanonicalChord(chord)
    .split('+')
    .map((p) => (p === 'Mod' ? (apple ? 'Cmd' : 'Ctrl') : p))
    .join('+');
}

const ACTION_LABELS: Record<MultiSelectKeyAction, string> = {
  open: 'Open the list',
  close: 'Close the list',
  next: 'Next option',
  prev: 'Previous option',
  first: 'First option',
  last: 'Last option',
  pageUp: 'Page up',
  pageDown: 'Page down',
  toggle: 'Toggle the active option',
  escape: 'Close, clear text, then clear selection',
  selectAll: 'Select or deselect all',
  undo: 'Undo',
  redo: 'Redo',
  rangeNext: 'Extend selection down',
  rangePrev: 'Extend selection up',
  rangeSelect: 'Select from the anchor',
  rangeToFirst: 'Select to the first option',
  rangeToLast: 'Select to the last option',
  tagsFocus: 'Move into the tags',
  help: 'Show this help',
};

export interface MultiSelectHelpRow {
  action: MultiSelectKeyAction;
  label: string;
  keys: readonly string[];
}

/** Rows of the shortcut help: only active bindings, in the current platform's modifiers (F28). */
export function multiSelectHelpRows(
  overrides?: MultiSelectKeyBindings,
  apple = false,
): MultiSelectHelpRow[] {
  const bindings = multiSelectMergeBindings(overrides);
  return (Object.keys(bindings) as MultiSelectKeyAction[])
    .filter((a) => bindings[a].length > 0)
    .map((action) => ({
      action,
      label: ACTION_LABELS[action],
      keys: bindings[action].map((c) => multiSelectDisplayChord(c, apple)),
    }));
}

export type MultiSelectKeyMessageKey =
  | 'selected'
  | 'deselected'
  | 'removed'
  | 'range'
  | 'limit'
  | 'results'
  | 'allSelected'
  | 'allCleared';

export const MULTI_SELECT_KEY_MESSAGES: Record<
  MultiSelectKeyMessageKey,
  string
> = {
  selected: '{label} selected',
  deselected: '{label} deselected',
  removed: '{label} removed',
  range: '{n} options selected',
  limit: 'Maximum of {n} reached',
  results: '{n} results',
  allSelected: '{n} options selected',
  allCleared: 'Selection cleared',
};

/** Live-region text of a keyboard action; templates can be overridden (F25). */
export function multiSelectKeyMessage(
  key: MultiSelectKeyMessageKey,
  params: Record<string, string | number> = {},
  templates: Partial<Record<MultiSelectKeyMessageKey, string>> = {},
  locale = 'en',
): string {
  return msInterpolate(
    templates[key] ?? MULTI_SELECT_KEY_MESSAGES[key],
    params,
    locale,
  );
}
