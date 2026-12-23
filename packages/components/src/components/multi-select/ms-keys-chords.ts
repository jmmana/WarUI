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
