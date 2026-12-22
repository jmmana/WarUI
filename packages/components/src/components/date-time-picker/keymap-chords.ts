import { type WarDateTimePickerCommand, type WarDateTimePickerKeyBindings, resolveKeymap } from './keymap.js';

/** `Ctrl+Shift+PageUp` style name of a key event; letters follow the typed character, not the key position. */
export function getChordOf(event: KeyboardEvent): string {
  if (event.isComposing || event.key === 'Process') return '';
  const key =
    event.key === ' '
      ? 'Space'
      : event.key.length === 1
        ? event.key.toLowerCase()
        : event.key;
  return [
    event.ctrlKey ? 'Ctrl' : '',
    event.metaKey ? 'Meta' : '',
    event.altKey ? 'Alt' : '',
    event.shiftKey && event.key.length > 1 ? 'Shift' : '',
    key,
  ]
    .filter(Boolean)
    .join('+');
}

/** The calendar command bound to the pressed chord, if any. */
export function getCommandFor(
  event: KeyboardEvent,
  overrides?: WarDateTimePickerKeyBindings,
): WarDateTimePickerCommand | undefined {
  const chord = getChordOf(event);
  if (!chord) return undefined;
  const found = Object.entries(resolveKeymap(overrides)).find(([, chords]) =>
    chords.includes(chord),
  );
  return found?.[0] as WarDateTimePickerCommand | undefined;
}
