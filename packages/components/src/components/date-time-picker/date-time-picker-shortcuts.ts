import type { DateTimePickerHost } from './date-time-picker-host.js';
import { getCanonicalChord, isMacPlatform } from './keymap-chords.js';
import { resolveKeymap } from './keymap.js';
import type { WarDateTimePickerCommand } from './keymap.js';

/** One row of the shortcut reference. */
export interface WarDateTimePickerShortcut {
  command: string;
  /** The chords as configured. */
  keys: readonly string[];
  /** The chords as pressed here: `Mod` resolved, or symbols when asked. */
  combos: readonly string[];
  description: string;
  context: 'calendar';
}

const DESCRIPTIONS: Record<WarDateTimePickerCommand, string> = {
  previousDay: 'Previous day',
  nextDay: 'Next day',
  previousWeek: 'Previous week',
  nextWeek: 'Next week',
  previousMonth: 'Previous month',
  nextMonth: 'Next month',
  previousYear: 'Previous year',
  nextYear: 'Next year',
  weekStart: 'Start of the week',
  weekEnd: 'End of the week',
  monthStart: 'Start of the month',
  monthEnd: 'End of the month',
  select: 'Select the focused date',
  today: 'Today',
  clear: 'Clear the value',
  extendPreviousDay: 'Extend to the previous day',
  extendNextDay: 'Extend to the next day',
  extendPreviousWeek: 'Extend to the previous week',
  extendNextWeek: 'Extend to the next week',
  toggleDate: 'Add or remove the focused date',
};

const SYMBOLS: Record<string, string> = {
  Meta: '⌘',
  Ctrl: '⌃',
  Alt: '⌥',
  Shift: '⇧',
  ArrowLeft: '←',
  ArrowRight: '→',
  ArrowUp: '↑',
  ArrowDown: '↓',
};

/** `Meta+Home` as `⌘Home` on a Mac; other platforms keep the key names. */
function getSymbols(chord: string, mac: boolean): string {
  const parts = chord.split('+');
  const named = parts.map((part) =>
    mac || part.startsWith('Arrow') ? (SYMBOLS[part] ?? part) : part,
  );
  return named.join(mac ? '' : '+');
}

/** Executes getShortcuts for WarDateTimePicker. */
export function getShortcuts(
  host: DateTimePickerHost,
  options: { symbols?: boolean } = {},
): WarDateTimePickerShortcut[] {
  const mac = isMacPlatform(host.platform);
  const removed = (command: string): boolean =>
    host.keyBindings?.[command as WarDateTimePickerCommand] === null;
  return Object.entries(resolveKeymap(host.keyBindings))
    .filter(
      ([command]) =>
        !removed(command) &&
        (host.modifierSelection ||
          !(command.startsWith('extend') || command === 'toggleDate')),
    )
    .map(([command, keys]) => ({
      command,
      keys,
      combos: keys.map((key) => {
        const chord = getCanonicalChord(key, mac);
        return options.symbols ? getSymbols(chord, mac) : chord;
      }),
      description: host.getUi(
        `shortcut.${command}`,
        DESCRIPTIONS[command as WarDateTimePickerCommand] ?? command,
      ),
      context: 'calendar',
    }));
}
