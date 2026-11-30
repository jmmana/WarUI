export type WarPlatform = 'mac' | 'windows' | 'linux';
export type WarPlatformOverride = WarPlatform | 'auto';
export type ShortcutModifier = 'alt' | 'ctrl' | 'meta' | 'shift';

const APPLE = /mac|iphone|ipad|ipod/i;
const MODIFIERS: readonly string[] = ['alt', 'ctrl', 'meta', 'shift'];

/** Returns true when a platform string (for example navigator.platform) is an Apple platform. */
export function isApplePlatform(platform: string): boolean {
  return APPLE.test(platform);
}

/** Detects the platform from the window, falling back to Linux when unknown. */
export function detectPlatform(win?: Window | null): WarPlatform {
  const text = win?.navigator.platform || win?.navigator.userAgent || '';
  if (isApplePlatform(text)) return 'mac';
  if (/win/i.test(text)) return 'windows';
  return 'linux';
}

/** Resolves an explicit override (for tests or embedded environments) or detects the platform. */
export function resolvePlatform(
  override: WarPlatformOverride = 'auto',
  win?: Window | null,
): WarPlatform {
  return override === 'auto' ? detectPlatform(win) : override;
}

/**
 * Parses a shortcut such as "Mod+Shift+P". "Mod" resolves to Meta on Apple
 * platforms and Control elsewhere. Modifiers are de-duplicated and sorted.
 */
export function parseShortcut(
  shortcut: string,
  apple: boolean,
): { modifiers: ShortcutModifier[]; key: string } {
  const parts = shortcut.split('+');
  const key = parts.at(-1)?.trim();
  if (!key) throw new TypeError('Shortcut requires a key');
  const aliases: Record<string, string> = {
    mod: apple ? 'meta' : 'ctrl',
    control: 'ctrl',
    cmd: 'meta',
    option: 'alt',
  };
  const flags = parts.slice(0, -1).map((flag) => {
    const lower = flag.trim().toLowerCase();
    const resolved = aliases[lower] ?? lower;
    if (!MODIFIERS.includes(resolved))
      throw new TypeError(`Unknown modifier: ${flag}`);
    return resolved as ShortcutModifier;
  });
  return { modifiers: [...new Set(flags)].sort(), key: key.toLowerCase() };
}

const DISPLAY_ORDER: readonly ShortcutModifier[] = [
  'ctrl',
  'alt',
  'shift',
  'meta',
];

function keyLabel(key: string, platform: WarPlatform): string {
  const special: Record<string, string> = {
    escape: platform === 'mac' ? '⎋' : 'Esc',
    enter: platform === 'mac' ? '↵' : 'Enter',
    arrowup: '↑',
    arrowdown: '↓',
    arrowleft: '←',
    arrowright: '→',
  };
  return special[key] ?? (key.length === 1 ? key.toUpperCase() : key);
}

/** Returns one display label per key, using glyphs on macOS. */
export function shortcutLabels(
  shortcut: string,
  platform: WarPlatform,
): string[] {
  const { modifiers, key } = parseShortcut(shortcut, platform === 'mac');
  const labels: Record<ShortcutModifier, string> =
    platform === 'mac'
      ? { ctrl: '⌃', alt: '⌥', shift: '⇧', meta: '⌘' }
      : {
          ctrl: 'Ctrl',
          alt: 'Alt',
          shift: 'Shift',
          meta: platform === 'windows' ? 'Win' : 'Super',
        };
  return [
    ...DISPLAY_ORDER.filter((modifier) => modifiers.includes(modifier)).map(
      (modifier) => labels[modifier],
    ),
    keyLabel(key, platform),
  ];
}

/** Formats a shortcut for display: "⌘K" on macOS, "Ctrl+K" elsewhere. */
export function formatShortcut(
  shortcut: string,
  platform: WarPlatform,
): string {
  return shortcutLabels(shortcut, platform).join(
    platform === 'mac' ? '' : '+',
  );
}

/** Formats a shortcut as an aria-keyshortcuts value, for example "Control+K". */
export function ariaKeyShortcuts(
  shortcut: string,
  platform: WarPlatform,
): string {
  const { modifiers, key } = parseShortcut(shortcut, platform === 'mac');
  const names: Record<ShortcutModifier, string> = {
    alt: 'Alt',
    ctrl: 'Control',
    meta: 'Meta',
    shift: 'Shift',
  };
  const keyName = key.charAt(0).toUpperCase() + key.slice(1);
  return [...modifiers.map((modifier) => names[modifier]), keyName].join('+');
}