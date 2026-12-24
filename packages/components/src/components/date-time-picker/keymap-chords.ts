import { type WarDateTimePickerCommand, type WarDateTimePickerKeyBindings, resolveKeymap } from './keymap.js';

/** `Ctrl+Shift+PageUp` style name of a key event; letters follow the typed character, not the key position. */
export function getChordOf(event: KeyboardEvent): string {
  if (event.isComposing || event.key === 'Process' || event.keyCode === 229)
    return '';
  // AltGr types a character; it is not Ctrl with Alt.
  const altGr =
    event.ctrlKey && event.altKey && event.getModifierState?.('AltGraph');
  const key =
    event.key === ' '
      ? 'Space'
      : event.key.length === 1
        ? event.key.toLowerCase()
        : event.key;
  return [
    event.ctrlKey && !altGr ? 'Ctrl' : '',
    event.metaKey ? 'Meta' : '',
    event.altKey && !altGr ? 'Alt' : '',
    event.shiftKey && event.key.length > 1 ? 'Shift' : '',
    key,
  ]
    .filter(Boolean)
    .join('+');
}

/** Whether `Mod` means the Command key. */
export function isMacPlatform(platform?: string): boolean {
  if (platform) return platform === 'mac';
  return /Mac|iPhone|iPad/.test(globalThis.navigator?.platform ?? '');
}

const ORDER = ['Ctrl', 'Meta', 'Alt', 'Shift'];

/** A combo as the events are named: `Mod` resolved, one order, letters in lower case. */
export function getCanonicalChord(combo: string, mac: boolean): string {
  const parts = combo.split('+');
  const key = parts.pop() ?? '';
  const names = parts.map((name) =>
    name === 'Mod' ? (mac ? 'Meta' : 'Ctrl') : name,
  );
  const short = key.length === 1;
  const mods = ORDER.filter(
    (name) => names.includes(name) && !(short && name === 'Shift'),
  );
  return [...mods, short ? key.toLowerCase() : key].join('+');
}

/** The calendar command bound to the pressed chord, if any. */
export function getCommandFor(
  event: KeyboardEvent,
  overrides?: WarDateTimePickerKeyBindings,
  platform?: string,
): WarDateTimePickerCommand | undefined {
  const chord = getChordOf(event);
  if (!chord) return undefined;
  const found = Object.entries(resolveKeymap(overrides)).find(([, chords]) =>
    chords.some(
      (combo) => getCanonicalChord(combo, isMacPlatform(platform)) === chord,
    ),
  );
  return found?.[0] as WarDateTimePickerCommand | undefined;
}
