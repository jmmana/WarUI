/** Keyboard actions of the autocomplete and their default bindings. */
export type AutoCompleteKeyAction =
  | 'next'
  | 'previous'
  | 'first'
  | 'last'
  | 'pageNext'
  | 'pagePrevious'
  | 'commit'
  | 'close'
  | 'open'
  | 'closeAlt'
  | 'clear'
  | 'acceptInline';

export const autoCompleteDefaultKeys: Record<
  AutoCompleteKeyAction,
  readonly string[]
> = {
  next: ['ArrowDown'],
  previous: ['ArrowUp'],
  first: ['Home'],
  last: ['End'],
  pageNext: ['PageDown'],
  pagePrevious: ['PageUp'],
  commit: ['Enter'],
  close: ['Escape'],
  open: ['Alt+ArrowDown'],
  closeAlt: ['Alt+ArrowUp'],
  clear: [],
  acceptInline: ['ArrowRight', 'End'],
};

/** `Ctrl+Alt+Shift+Key` form of a keyboard event; modifiers only when pressed. */
export function autoCompleteKeyCombo(event: {
  key: string;
  ctrlKey?: boolean;
  altKey?: boolean;
  shiftKey?: boolean;
  metaKey?: boolean;
}): string {
  return (
    (event.ctrlKey ? 'Ctrl+' : '') +
    (event.metaKey ? 'Meta+' : '') +
    (event.altKey ? 'Alt+' : '') +
    (event.shiftKey && event.key.length > 1 ? 'Shift+' : '') +
    event.key
  );
}

/** The action bound to a key combination, if any. */
export function autoCompleteResolveKeyAction(
  combo: string,
  map: Readonly<Record<AutoCompleteKeyAction, readonly string[]>>,
): AutoCompleteKeyAction | undefined {
  const lower = combo.toLowerCase();
  for (const action of Object.keys(map) as AutoCompleteKeyAction[])
    if (map[action].some((k) => k.toLowerCase() === lower)) return action;
  return undefined;
}

/**
 * Type-to-jump for select-only fields: the index of the next label that starts with
 * `buffer` (or, in `word-prefix` mode, any word of it does). A buffer of one repeated
 * letter cycles through the labels that start with that letter.
 */
export function autoCompleteTypeToJump(
  labels: readonly string[],
  from: number,
  buffer: string,
  matcher: 'prefix' | 'word-prefix' = 'prefix',
  fold: (text: string) => string = (t) => t.toLowerCase(),
): number {
  const needle = fold(buffer);
  if (!needle || labels.length === 0) return -1;
  const repeated = [...needle].every((c) => c === needle[0]);
  const target = repeated && needle.length > 1 ? needle[0]! : needle;
  const hit = (label: string): boolean => {
    const text = fold(label);
    return matcher === 'prefix'
      ? text.startsWith(target)
      : text.split(/[\s\-_/]+/).some((w) => w.startsWith(target));
  };
  const start = repeated && needle.length > 1 ? from + 1 : from < 0 ? 0 : from;
  for (let i = 0; i < labels.length; i++) {
    const at = (start + i) % labels.length;
    if (hit(labels[at]!)) return at;
  }
  return -1;
}
