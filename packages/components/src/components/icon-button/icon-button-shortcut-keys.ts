// Shortcut parsing and claims: only the `shortcut` feature needs them.

export interface ParsedShortcut {
  key: string;
  ctrl: boolean;
  meta: boolean;
  alt: boolean;
  shift: boolean;
}

/** Parses "Ctrl+Shift+K"; `Mod` means Ctrl or Cmd. Returns undefined for unusable text. */
export function parseShortcut(value: unknown): ParsedShortcut | undefined {
  if (typeof value !== 'string' || !value.trim() || value.length > 40)
    return undefined;
  const result: ParsedShortcut = {
    key: '',
    ctrl: false,
    meta: false,
    alt: false,
    shift: false,
  };
  for (const raw of value.split('+')) {
    const part = raw.trim().toLowerCase();
    if (!part) return undefined;
    if (part === 'ctrl' || part === 'control') result.ctrl = true;
    else if (part === 'cmd' || part === 'meta') result.meta = true;
    else if (part === 'mod') result.ctrl = true;
    else if (part === 'alt' || part === 'option') result.alt = true;
    else if (part === 'shift') result.shift = true;
    else if (result.key) return undefined;
    else result.key = part === 'esc' ? 'escape' : part;
  }
  return result.key ? result : undefined;
}

/** Tells whether a key press is the parsed shortcut. */
function isShortcutMatch(
  event: KeyboardEvent,
  shortcut: ParsedShortcut,
): boolean {
  const mod = shortcut.ctrl && !shortcut.meta;
  const ctrlOk = mod
    ? event.ctrlKey || event.metaKey
    : event.ctrlKey === shortcut.ctrl && event.metaKey === shortcut.meta;
  return (
    event.key.toLowerCase() === shortcut.key &&
    ctrlOk &&
    event.altKey === shortcut.alt &&
    event.shiftKey === shortcut.shift
  );
}

/** Canonical text used to detect two buttons claiming the same shortcut. */
function getShortcutId(shortcut: ParsedShortcut): string {
  return [
    shortcut.ctrl && 'c',
    shortcut.meta && 'm',
    shortcut.alt && 'a',
    shortcut.shift && 's',
    shortcut.key,
  ]
    .filter(Boolean)
    .join('+');
}

const registry = new WeakMap<Document, Map<string, object[]>>();

/** Registers an owner for a shortcut; returns the owners (first one wins) and a release function. */
function setShortcutClaim(
  doc: Document,
  id: string,
  owner: object,
): { owners: readonly object[]; release: () => void } {
  let map = registry.get(doc);
  if (!map) registry.set(doc, (map = new Map<string, object[]>()));
  const owners = map.get(id) ?? [];
  owners.push(owner);
  map.set(id, owners);
  return {
    owners,
    release: () => {
      const list = map.get(id);
      if (!list) return;
      const i = list.indexOf(owner);
      if (i >= 0) list.splice(i, 1);
      if (!list.length) map.delete(id);
    },
  };
}

export {
  isShortcutMatch as matchesShortcut,
  getShortcutId as shortcutId,
  setShortcutClaim as claimShortcut,
};
