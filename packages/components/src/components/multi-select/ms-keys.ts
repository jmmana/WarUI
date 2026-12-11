/** Keyboard contract of WarMultiSelect: chords, bindings, navigation steps and messages (pure). */
import { msInterpolate } from './ms-i18n.js';

export type MultiSelectKeyAction =
  | 'open'
  | 'close'
  | 'next'
  | 'prev'
  | 'first'
  | 'last'
  | 'pageUp'
  | 'pageDown'
  | 'toggle'
  | 'escape'
  | 'selectAll'
  | 'undo'
  | 'redo'
  | 'rangeNext'
  | 'rangePrev'
  | 'rangeSelect'
  | 'rangeToFirst'
  | 'rangeToLast'
  | 'tagsFocus'
  | 'help';

/** Action name to chords; `null` or an empty list unbinds the action. */
export type MultiSelectKeyBindings = Partial<
  Record<MultiSelectKeyAction, readonly string[] | null>
>;

/** Default chords. `Mod` is Ctrl, or Cmd on Apple platforms (F18). */
export const MULTI_SELECT_DEFAULT_KEYS: Record<
  MultiSelectKeyAction,
  readonly string[]
> = {
  open: ['Alt+ArrowDown'],
  close: ['Alt+ArrowUp'],
  next: ['ArrowDown'],
  prev: ['ArrowUp'],
  first: ['Home'],
  last: ['End'],
  pageUp: ['PageUp'],
  pageDown: ['PageDown'],
  toggle: ['Enter', 'Space'],
  escape: ['Escape'],
  selectAll: ['Mod+A'],
  undo: ['Mod+Z'],
  redo: ['Mod+Shift+Z'],
  rangeNext: ['Shift+ArrowDown'],
  rangePrev: ['Shift+ArrowUp'],
  rangeSelect: ['Shift+Space'],
  rangeToFirst: ['Mod+Shift+Home'],
  rangeToLast: ['Mod+Shift+End'],
  tagsFocus: ['ArrowLeft', 'ArrowRight'],
  help: ['Shift+?'],
};

const MODIFIER_ORDER = ['Mod', 'Alt', 'Shift'] as const;

/** True on Apple platforms, where Mod is Cmd. */
export function multiSelectIsApple(platform = ''): boolean {
  return /mac|iphone|ipad|ipod/i.test(platform);
}

function normaliseKey(key: string): string {
  if (key === ' ' || key.toLowerCase() === 'space') return 'Space';
  if (key.length === 1) return key.toUpperCase();
  return key;
}

function isLetterOrDigit(key: string): boolean {
  return /^[\p{L}\p{N}]$/u.test(key);
}

/** Canonical chord text, such as `Mod+Shift+A`; Shift is dropped for symbol keys like `?`. */
export function multiSelectCanonicalChord(chord: string): string {
  const parts = chord.split('+');
  const last = parts.pop() ?? '';
  // a literal plus key leaves an empty tail
  const key = normaliseKey(last === '' ? '+' : last);
  const mods = new Set(
    parts.map((p) => {
      const m = p.toLowerCase();
      if (m === 'mod' || m === 'ctrl' || m === 'cmd' || m === 'meta')
        return 'Mod';
      if (m === 'alt' || m === 'option') return 'Alt';
      return 'Shift';
    }),
  );
  if (key.length === 1 && !isLetterOrDigit(key)) mods.delete('Shift');
  const ordered = MODIFIER_ORDER.filter((m) => mods.has(m));
  return [...ordered, key].join('+');
}

export interface MultiSelectKeyLike {
  key: string;
  ctrlKey?: boolean;
  metaKey?: boolean;
  altKey?: boolean;
  shiftKey?: boolean;
}

/** Canonical chord of a keyboard event; `Mod` follows the platform (F18). */
export function multiSelectEventChord(
  event: MultiSelectKeyLike,
  apple = false,
): string {
  const mod = apple ? event.metaKey : event.ctrlKey;
  const parts: string[] = [];
  if (mod) parts.push('Mod');
  if (event.altKey) parts.push('Alt');
  if (event.shiftKey) parts.push('Shift');
  parts.push(normaliseKey(event.key));
  return multiSelectCanonicalChord(parts.join('+'));
}

/** Bindings after applying the developer overrides to the defaults. */
export function multiSelectMergeBindings(
  overrides: MultiSelectKeyBindings | undefined,
): Record<MultiSelectKeyAction, readonly string[]> {
  const merged = { ...MULTI_SELECT_DEFAULT_KEYS };
  for (const [action, chords] of Object.entries(overrides ?? {}))
    merged[action as MultiSelectKeyAction] = chords ?? [];
  return merged;
}

/** The action a keyboard event is bound to, or undefined. */
export function multiSelectResolveKey(
  event: MultiSelectKeyLike,
  overrides?: MultiSelectKeyBindings,
  apple = false,
): MultiSelectKeyAction | undefined {
  const chord = multiSelectEventChord(event, apple);
  const bindings = multiSelectMergeBindings(overrides);
  for (const action of Object.keys(bindings) as MultiSelectKeyAction[])
    if (bindings[action].some((c) => multiSelectCanonicalChord(c) === chord))
      return action;
  return undefined;
}

export interface MultiSelectKeyConflict {
  chord: string;
  actions: readonly MultiSelectKeyAction[];
}

/** Chords bound to more than one action (reported in development, F27). */
export function multiSelectBindingConflicts(
  overrides?: MultiSelectKeyBindings,
): MultiSelectKeyConflict[] {
  const seen = new Map<string, MultiSelectKeyAction[]>();
  const bindings = multiSelectMergeBindings(overrides);
  for (const action of Object.keys(bindings) as MultiSelectKeyAction[])
    for (const c of bindings[action]) {
      const chord = multiSelectCanonicalChord(c);
      seen.set(chord, [...(seen.get(chord) ?? []), action]);
    }
  return [...seen]
    .filter(([, actions]) => actions.length > 1)
    .map(([chord, actions]) => ({ chord, actions }));
}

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

/** Next enabled index from `from` in a direction; -1 when none. Wraps only when asked (F07). */
export function multiSelectStep(
  from: number,
  count: number,
  delta: 1 | -1,
  disabledAt: (index: number) => boolean,
  wrap = false,
): number {
  if (count <= 0) return -1;
  let next = from < 0 && delta === -1 ? count - 1 : from + delta;
  for (let i = 0; i < count; i++) {
    if (next < 0 || next >= count) {
      if (!wrap) return -1;
      next = (next + count) % count;
    }
    if (!disabledAt(next)) return next;
    next += delta;
  }
  return -1;
}

/** First or last enabled index (Home, End). */
export function multiSelectEdge(
  count: number,
  end: 'first' | 'last',
  disabledAt: (index: number) => boolean,
): number {
  for (let n = 0; n < count; n++) {
    const i = end === 'first' ? n : count - 1 - n;
    if (!disabledAt(i)) return i;
  }
  return -1;
}

/** Rows a page moves: the fixed size when set, else the visible rows (F04). */
export function multiSelectPageStep(
  pageSize: number,
  visibleRows: number,
): number {
  return pageSize > 0 ? Math.floor(pageSize) : Math.max(1, visibleRows - 1);
}

/** Index a page key lands on: clamped, then moved to the nearest enabled option. */
export function multiSelectPageTarget(
  from: number,
  count: number,
  step: number,
  direction: 1 | -1,
  disabledAt: (index: number) => boolean,
): number {
  if (count <= 0) return -1;
  const raw = Math.min(
    count - 1,
    Math.max(
      0,
      (from < 0 ? (direction === 1 ? -1 : count) : from) + step * direction,
    ),
  );
  for (let d = 0; d < count; d++) {
    for (const i of [raw - d * direction, raw + d * direction])
      if (i >= 0 && i < count && !disabledAt(i)) return i;
  }
  return -1;
}

export type MultiSelectEscapeStage =
  'close' | 'clear-filter' | 'clear-selection' | 'none';

/** Which layer one Escape press undoes (F08). */
export function multiSelectEscapeStage(state: {
  open: boolean;
  query: string;
  selected: number;
  clearsSelection: boolean;
}): MultiSelectEscapeStage {
  if (state.open) return 'close';
  if (state.query !== '') return 'clear-filter';
  if (state.clearsSelection && state.selected > 0) return 'clear-selection';
  return 'none';
}

export type MultiSelectTagMove =
  { to: 'tag'; index: number } | { to: 'input' } | { to: 'stay' };

/** Where Left/Right goes from the input (index -1) or a tag; mirrored in RTL (F10, F22). */
export function multiSelectTagMove(
  key: 'ArrowLeft' | 'ArrowRight',
  index: number,
  count: number,
  rtl = false,
): MultiSelectTagMove {
  if (count <= 0) return { to: 'stay' };
  const toStart = (key === 'ArrowLeft') !== rtl;
  if (index < 0)
    return toStart ? { to: 'tag', index: count - 1 } : { to: 'stay' };
  if (toStart) return { to: 'tag', index: Math.max(0, index - 1) };
  return index >= count - 1 ? { to: 'input' } : { to: 'tag', index: index + 1 };
}

/** Focus target after removing the tag at `index` from `remaining + 1` tags (F11). */
export function multiSelectFocusAfterRemoval(
  index: number,
  remaining: number,
): MultiSelectTagMove {
  if (remaining <= 0) return { to: 'input' };
  return { to: 'tag', index: Math.min(index, remaining - 1) };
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

/** Whether an element lays out right to left. */
export function multiSelectIsRtl(el: Element): boolean {
  const own = el.closest('[dir]')?.getAttribute('dir');
  if (own === 'rtl' || own === 'ltr') return own === 'rtl';
  return (
    typeof getComputedStyle === 'function' &&
    getComputedStyle(el).direction === 'rtl'
  );
}
