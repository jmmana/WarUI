/** A hotkey definition resolved for a specific platform. */
export interface ParsedHotkey {
  readonly alt: boolean;
  readonly ctrl: boolean;
  readonly meta: boolean;
  readonly shift: boolean;
  /** Lower-case key value, for example `k` or `/`. */
  readonly key: string;
}

export type HotkeyEvent = Pick<
  KeyboardEvent,
  'key' | 'code' | 'altKey' | 'ctrlKey' | 'metaKey' | 'shiftKey'
>;

/** Returns true for platforms where `Mod` means Meta (Cmd). */
export function isApplePlatform(platform: string): boolean {
  return /mac|iphone|ipad|ipod/i.test(platform);
}

/** Parses a definition such as `Mod+Shift+P`. `Mod` is Meta on Apple platforms and Control elsewhere. */
export function parseHotkey(hotkey: string, apple: boolean): ParsedHotkey {
  const parts = hotkey.split('+').map((part) => part.trim());
  const key = parts.at(-1);
  if (!key) throw new TypeError('Hotkey requires a key');
  const aliases: Record<string, string> = {
    mod: apple ? 'meta' : 'ctrl',
    control: 'ctrl',
    cmd: 'meta',
    option: 'alt',
  };
  const flags = new Set<string>();
  for (const part of parts.slice(0, -1)) {
    const lower = part.toLowerCase();
    const resolved = aliases[lower] ?? lower;
    if (!['alt', 'ctrl', 'meta', 'shift'].includes(resolved))
      throw new TypeError(`Unknown modifier: ${part}`);
    flags.add(resolved);
  }
  return {
    alt: flags.has('alt'),
    ctrl: flags.has('ctrl'),
    meta: flags.has('meta'),
    shift: flags.has('shift'),
    key: key.toLowerCase(),
  };
}

/**
 * Tests an event against a parsed hotkey. Modifiers must match exactly. A Latin
 * letter hotkey falls back to the physical key code when the active layout
 * produces a non-Latin character (or a dead character, such as Option+K on macOS).
 */
export function matchesHotkey(
  event: HotkeyEvent,
  hotkey: ParsedHotkey,
): boolean {
  if (
    event.altKey !== hotkey.alt ||
    event.ctrlKey !== hotkey.ctrl ||
    event.metaKey !== hotkey.meta ||
    event.shiftKey !== hotkey.shift
  )
    return false;
  const key = event.key.toLowerCase();
  if (key === hotkey.key) return true;
  return (
    /^[a-z]$/.test(hotkey.key) &&
    !/^[a-z]$/.test(key) &&
    event.code === `Key${hotkey.key.toUpperCase()}`
  );
}