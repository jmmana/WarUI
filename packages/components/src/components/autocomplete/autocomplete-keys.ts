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
