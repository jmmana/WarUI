import type { WarChipKeyBinding } from './chip-types.js';

/**
 * Every key a `war-chip` responds to. Modified keys (Ctrl, Meta, Alt), held
 * keys and IME composition are never handled, so browser and OS shortcuts keep
 * working.
 */
export const CHIP_KEYMAP: readonly WarChipKeyBinding[] = [
  {
    keys: ['Enter', ' '],
    action: 'activate',
    description: 'activates the chip',
    pointerAction: 'Click the chip',
  },
  {
    keys: ['Backspace', 'Delete'],
    action: 'remove',
    description: 'removes the chip',
    pointerAction: 'Click the remove button',
  },
  {
    keys: ['Tab'],
    action: 'focus',
    description: 'moves focus to the chip and shows its details',
    pointerAction: 'Hover the chip',
  },
  {
    keys: ['Escape'],
    action: 'dismiss',
    description: 'hides the details',
    pointerAction: 'Move the pointer away',
  },
];

/** Formats a key for display: the space bar reads as Space. */
export function formatChipKeyName(key: string): string {
  return key === ' ' ? 'Space' : key;
}
