import { parseShortcut } from '../controllers/platform.js';

/** A shortcut resolved for one platform, ready for matching. */
export interface CompiledHotkey {
  modifiers: readonly string[];
  key: string;
}

/** The subset of KeyboardEvent used for matching, so it can be tested without a DOM. */
export type HotkeyEvent = Pick<
  KeyboardEvent,
  'key' | 'code' | 'altKey' | 'ctrlKey' | 'metaKey' | 'shiftKey'
>;

/**
 * Resolves shortcut strings such as "Mod+K" for a platform. Invalid shortcuts
 * are skipped and reported through onInvalid so one typo cannot break the rest.
 */
export function compileHotkeys(
  shortcuts: readonly string[],
  apple: boolean,
  onInvalid?: (shortcut: string, error: unknown) => void,
): CompiledHotkey[] {
  return shortcuts.flatMap((shortcut) => {
    try {
      return [parseShortcut(shortcut, apple)];
    } catch (error) {
      onInvalid?.(shortcut, error);
      return [];
    }
  });
}

/**
 * Returns the Latin key for the physical key position, but only when the
 * layout produced a non-ASCII character (for example Cyrillic). Latin layouts
 * such as Dvorak keep following the character they produce.
 */
function physicalKey(event: HotkeyEvent): string | undefined {
  if (!/[\u0080-\uffff]/.test(event.key)) return undefined;
  const match = /^(?:Key([A-Z])|Digit([0-9]))$/.exec(event.code);
  const found = match?.[1] ?? match?.[2];
  return found?.toLowerCase();
}

/** Returns true when the event matches one of the hotkeys exactly (modifiers included). */
export function matchesHotkey(
  event: HotkeyEvent,
  hotkeys: readonly CompiledHotkey[],
): boolean {
  if (!hotkeys.length) return false;
  const pressed = [
    ...(event.altKey ? ['alt'] : []),
    ...(event.ctrlKey ? ['ctrl'] : []),
    ...(event.metaKey ? ['meta'] : []),
    ...(event.shiftKey ? ['shift'] : []),
  ].join('+');
  const key = event.key.toLowerCase();
  const physical = physicalKey(event);
  return hotkeys.some(
    (hotkey) =>
      hotkey.modifiers.join('+') === pressed &&
      (hotkey.key === key || hotkey.key === physical),
  );
}