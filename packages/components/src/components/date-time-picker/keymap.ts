/** Commands of the calendar grid and their default key chords. */
export const DATE_KEYMAP = {
  previousDay: ['ArrowLeft'],
  nextDay: ['ArrowRight'],
  previousWeek: ['ArrowUp'],
  nextWeek: ['ArrowDown'],
  previousMonth: ['PageUp'],
  nextMonth: ['PageDown'],
  previousYear: ['Shift+PageUp'],
  nextYear: ['Shift+PageDown'],
  weekStart: ['Home'],
  weekEnd: ['End'],
  monthStart: ['Ctrl+Home', 'Meta+Home'],
  monthEnd: ['Ctrl+End', 'Meta+End'],
  select: ['Enter', 'Space'],
  today: ['t'],
  clear: ['Delete', 'Backspace'],
  extendPreviousDay: ['Shift+ArrowLeft'],
  extendNextDay: ['Shift+ArrowRight'],
  extendPreviousWeek: ['Shift+ArrowUp'],
  extendNextWeek: ['Shift+ArrowDown'],
  toggleDate: ['Ctrl+Space'],
} as const;

export type WarDateTimePickerCommand = keyof typeof DATE_KEYMAP;
export type WarDateTimePickerKeyBindings = Partial<
  Record<WarDateTimePickerCommand, readonly string[]>
>;

/** `Ctrl+Shift+PageUp` style name of a key event; letters follow the typed character, not the key position. */
export function chordOf(event: KeyboardEvent): string {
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

export function resolveKeymap(
  overrides: WarDateTimePickerKeyBindings = {},
): Record<WarDateTimePickerCommand, readonly string[]> {
  return { ...DATE_KEYMAP, ...overrides };
}

/** Chords bound to more than one command. */
export function keymapConflicts(
  overrides: WarDateTimePickerKeyBindings = {},
): { chord: string; commands: WarDateTimePickerCommand[] }[] {
  const owners = new Map<string, WarDateTimePickerCommand[]>();
  for (const [command, chords] of Object.entries(resolveKeymap(overrides)))
    for (const chord of chords)
      owners.set(chord, [
        ...(owners.get(chord) ?? []),
        command as WarDateTimePickerCommand,
      ]);
  return [...owners]
    .filter(([, commands]) => commands.length > 1)
    .map(([chord, commands]) => ({ chord, commands }));
}

export function commandFor(
  event: KeyboardEvent,
  overrides?: WarDateTimePickerKeyBindings,
): WarDateTimePickerCommand | undefined {
  const chord = chordOf(event);
  if (!chord) return undefined;
  const found = Object.entries(resolveKeymap(overrides)).find(([, chords]) =>
    chords.includes(chord),
  );
  return found?.[0] as WarDateTimePickerCommand | undefined;
}

/** Month (1–12) whose name starts with the typed letters, or a four-digit year. */
export function typeToJumpTarget(
  buffer: string,
  months: readonly string[],
): { month: number } | { year: number } | undefined {
  if (/^\d{4}$/.test(buffer)) return { year: Number(buffer) };
  if (/^\d+$/.test(buffer)) return undefined;
  const index = months.findIndex((name) =>
    name.toLocaleLowerCase().startsWith(buffer.toLocaleLowerCase()),
  );
  return index < 0 ? undefined : { month: index + 1 };
}
