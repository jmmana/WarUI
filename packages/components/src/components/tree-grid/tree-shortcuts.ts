export const RESERVED = new Set([
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'Home',
  'End',
  'PageUp',
  'PageDown',
  'Tab',
  'Enter',
  'Space',
  'Escape',
  '?',
]);


const isMac = (): boolean =>
  typeof navigator !== 'undefined' &&
  /mac|iphone|ipad/i.test(navigator.platform || navigator.userAgent || '');


/** Normalised shortcut: modifiers in a fixed order, then the key. */
export function treeParseShortcut(input: string): {
  mod: boolean;
  ctrl: boolean;
  alt: boolean;
  shift: boolean;
  meta: boolean;
  key: string;
} {
  const parts = input
    .split('+')
    .map((p) => p.trim())
    .filter(Boolean);
  const out = {
    mod: false,
    ctrl: false,
    alt: false,
    shift: false,
    meta: false,
    key: '',
  };
  for (const p of parts) {
    const l = p.toLowerCase();
    if (l === 'mod') out.mod = true;
    else if (l === 'ctrl' || l === 'control') out.ctrl = true;
    else if (l === 'alt' || l === 'option') out.alt = true;
    else if (l === 'shift') out.shift = true;
    else if (l === 'meta' || l === 'cmd') out.meta = true;
    else out.key = p.length === 1 ? p.toLowerCase() : p;
  }
  return out;
}

export function treeShortcutMatches(input: string, e: KeyboardEvent): boolean {
  const s = treeParseShortcut(input);
  const mac = isMac();
  const wantCtrl = s.ctrl || (s.mod && !mac);
  const wantMeta = s.meta || (s.mod && mac);
  const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  return (
    key === s.key &&
    e.ctrlKey === wantCtrl &&
    e.metaKey === wantMeta &&
    e.altKey === s.alt &&
    (e.key.length > 1 || e.shiftKey === s.shift)
  );
}

export function treeShortcutHint(input: string): string {
  const mac = isMac();
  return input
    .split('+')
    .map((p) => (p.toLowerCase() === 'mod' ? (mac ? '⌘' : 'Ctrl') : p))
    .join('+');
}

export function treeShortcutAria(input: string): string {
  const mac = isMac();
  return input
    .split('+')
    .map((p) => {
      const l = p.toLowerCase();
      if (l === 'mod') return mac ? 'Meta' : 'Control';
      if (l === 'ctrl') return 'Control';
      return p.length === 1 ? p.toUpperCase() : p;
    })
    .join('+');
}
