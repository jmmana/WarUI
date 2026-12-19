import type { WarCollapseKey } from './collapse-types.js';

export const interactiveHeaderContent =
  'a[href], button, input, select, textarea, summary, label, [tabindex], [contenteditable], [role], [data-collapse-action]';

export const copy = (value: unknown): string =>
  typeof value === 'string' ? value.trim() : '';

export const collapseThemes = ['light', 'dark', 'auto', 'high-contrast'] as const;

export const collapseDensities = ['compact', 'comfortable', 'spacious'] as const;

export const collapsePalettes = [
  'none',
  'sequential',
  'diverging',
  'categorical',
  'custom',
] as const;

export const KEYMAP: readonly WarCollapseKey[] = Object.freeze([
  { key: 'Enter', action: 'toggle', description: 'Toggle the panel' },
  { key: 'Space', action: 'toggle', description: 'Toggle the panel' },
  { key: 'Escape', action: 'dismiss-tooltip', description: 'Dismiss details' },
  { key: 'Escape', action: 'close', description: 'Close the open panel' },
]);
