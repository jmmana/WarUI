/** Inline mark configuration: keymap resolution, shortcut labels and HTML tag choices. */

/** True for a CSS value that cannot smuggle other declarations, URLs or script. */
export function isSafeCssValue(value: unknown): boolean {
  if (value === '' || value === undefined) return true;
  if (typeof value !== 'string' || value.length > 200) return false;
  return !/[;{}<>\\]|url\s*\(|expression\s*\(|javascript:|@import|\/\*/i.test(
    value,
  );
}

export interface RichTextPaletteEntry {
  /** Accessible name of the entry. */
  name: string;
  /** CSS color value. */
  color: string;
}
export const richTextDefaultHighlightPalette: readonly RichTextPaletteEntry[] =
  [
    { name: 'Marker', color: 'Mark' },
    { name: 'Selection', color: 'Highlight' },
    { name: 'Accent', color: 'AccentColor' },
    { name: 'Link', color: 'LinkText' },
  ];

export type RichTextPlatform = 'mac' | 'windows' | 'linux';

/** Default shortcut per command. `Mod` is Cmd on macOS and Ctrl elsewhere. */
export const richTextDefaultKeymap: Readonly<Record<string, string>> = {
  bold: 'Mod-b',
  italic: 'Mod-i',
  underline: 'Mod-u',
  strike: 'Mod-Shift-x',
  code: 'Mod-e',
  subscript: 'Mod-,',
  superscript: 'Mod-.',
  clearFormatting: 'Mod-\\',
};

/** Detects the platform from the browser, defaulting to Windows. */
export function detectPlatform(): RichTextPlatform {
  const nav = typeof navigator === 'undefined' ? undefined : navigator;
  const p = `${nav?.platform ?? ''} ${nav?.userAgent ?? ''}`;
  if (/mac|iphone|ipad/i.test(p)) return 'mac';
  if (/linux|x11/i.test(p)) return 'linux';
  return 'windows';
}

interface ParsedBinding {
  mod: boolean;
  ctrl: boolean;
  alt: boolean;
  shift: boolean;
  key: string;
}
/** Executes parseBinding. */
export function parseBinding(binding: string): ParsedBinding {
  const parts = binding.split(/-(?=.)/);
  const key = (parts.pop() ?? '').toLowerCase();
  const has = (n: string): boolean =>
    parts.some((p) => p.toLowerCase() === n.toLowerCase());
  return {
    mod: has('Mod'),
    ctrl: has('Ctrl'),
    alt: has('Alt'),
    shift: has('Shift'),
    key,
  };
}

/** True when the keyboard event triggers the binding on the platform. */
export function bindingMatches(
  event: Pick<
    KeyboardEvent,
    'key' | 'code' | 'ctrlKey' | 'metaKey' | 'altKey' | 'shiftKey'
  >,
  binding: string,
  platform: RichTextPlatform,
): boolean {
  const b = parseBinding(binding);
  const mac = platform === 'mac';
  const wantCtrl = b.ctrl || (b.mod && !mac);
  const wantMeta = b.mod && mac;
  if (event.ctrlKey !== wantCtrl || event.metaKey !== wantMeta) return false;
  if (event.altKey !== b.alt) return false;
  const k = event.key.toLowerCase();
  // Shift changes the produced character, so compare it only for letters.
  if (b.key.length === 1 && /[a-z0-9]/.test(b.key))
    return k === b.key && event.shiftKey === b.shift;
  return k === b.key && event.shiftKey === b.shift;
}

/** The value of `aria-keyshortcuts` for a binding, for example `Control+Shift+X`. */
export function ariaShortcut(
  binding: string,
  platform: RichTextPlatform,
): string {
  const b = parseBinding(binding);
  const out: string[] = [];
  if (b.ctrl || (b.mod && platform !== 'mac')) out.push('Control');
  if (b.mod && platform === 'mac') out.push('Meta');
  if (b.alt) out.push('Alt');
  if (b.shift) out.push('Shift');
  out.push(b.key.length === 1 ? b.key.toUpperCase() : b.key);
  return out.join('+');
}

/** The default keymap with the host overrides applied; `false` disables a binding. */
export function resolveKeymap(
  override: Record<string, string | false> | undefined,
): Record<string, string> {
  const out: Record<string, string> = { ...richTextDefaultKeymap };
  for (const [name, value] of Object.entries(override ?? {})) {
    if (value === false) delete out[name];
    else out[name] = value;
  }
  return out;
}
