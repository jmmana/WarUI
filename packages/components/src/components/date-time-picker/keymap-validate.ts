import { getCanonicalChord, isMacPlatform } from './keymap-chords.js';
import {
  DATE_KEYMAP,
  resolveKeymap,
  type WarDateTimePickerKeyBindings,
} from './keymap.js';

/** A problem of `keyBindings`. */
export interface WarDateTimePickerKeyBindingIssue {
  type: 'duplicate' | 'reserved' | 'essential-removed' | 'malformed';
  command: string;
  combo?: string;
  message: string;
}

/** Keys the browser or assistive technology needs. */
const RESERVED = new Set([
  'Tab',
  'Shift+Tab',
  'F5',
  'F6',
  'F11',
  'F12',
  'Ctrl+r',
  'Ctrl+w',
  'Ctrl+t',
  'Ctrl+l',
  'Meta+r',
  'Meta+w',
  'Meta+t',
  'Meta+l',
  'Meta+q',
  'Alt+ArrowLeft',
  'Alt+ArrowRight',
]);

/** Without these the calendar cannot be used by keyboard (WCAG 2.1.1). */
const ESSENTIAL = [
  'previousDay',
  'nextDay',
  'previousWeek',
  'nextWeek',
  'select',
];

/** One key, after any of `Ctrl`, `Alt`, `Shift`, `Meta` and `Mod`. */
const COMBO = /^((Ctrl|Alt|Shift|Meta|Mod)\+)*([^+]|[A-Z][A-Za-z0-9]+)$/;

/** Every problem, in the order of the command catalogue; the first command wins a duplicate. */
export function getKeyBindingIssues(
  bindings: WarDateTimePickerKeyBindings = {},
  platform?: string,
): WarDateTimePickerKeyBindingIssue[] {
  const issues: WarDateTimePickerKeyBindingIssue[] = [];
  const owners = new Map<string, string>();
  const mac = isMacPlatform(platform);
  const add = (
    type: WarDateTimePickerKeyBindingIssue['type'],
    command: string,
    message: string,
    combo?: string,
  ) =>
    issues.push({ type, command, message, ...(combo ? { combo } : {}) });
  for (const command of Object.keys(bindings))
    if (!(command in DATE_KEYMAP))
      add('malformed', command, `${command} is not a command`);
  for (const [command, combos] of Object.entries(resolveKeymap(bindings))) {
    if (!combos.length && ESSENTIAL.includes(command))
      add(
        'essential-removed',
        command,
        `${command} has no key, which fails WCAG 2.1.1 (Keyboard)`,
      );
    for (const combo of new Set(combos)) {
      const chord = getCanonicalChord(combo, mac);
      const owner = owners.get(chord);
      if (!COMBO.test(combo))
        add('malformed', command, `${combo} is not a key combo`, combo);
      else if (RESERVED.has(chord))
        add('reserved', command, `${combo} belongs to the browser`, combo);
      if (owner && owner !== command)
        add('duplicate', command, `${combo} already runs ${owner}`, combo);
      else owners.set(chord, command);
    }
  }
  return issues;
}
