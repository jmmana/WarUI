import { describe, expect, it } from 'vitest';
import {
  GRID_SHORTCUTS,
  formatShortcutKeys,
  groupShortcuts,
  isHelpShortcut,
} from './shortcut-help.js';

describe('shortcut help', () => {
  it('formats for each platform', () => {
    expect(formatShortcutKeys('Mod+C', 'mac')).toBe('\u2318C');
    expect(formatShortcutKeys('Mod+C', 'other')).toBe('Ctrl+C');
    expect(formatShortcutKeys('Shift+ArrowDown', 'other')).toBe('Shift+Down');
    expect(formatShortcutKeys('ArrowUp ArrowDown', 'mac')).toBe(
      '\u2191 \u2193',
    );
  });
  it('groups and filters', () => {
    expect([...groupShortcuts().keys()]).toEqual([
      'Navigation',
      'Selection',
      'Editing',
      'Clipboard',
      'Sorting and filtering',
    ]);
    const found = groupShortcuts('undo');
    expect([...found.keys()]).toEqual(['Editing']);
    expect(found.get('Editing')![0]!.keys).toBe('Mod+Z');
    expect(groupShortcuts('zzzz').size).toBe(0);
    expect(GRID_SHORTCUTS.every((s) => s.action.length > 3)).toBe(true);
  });
  it('detects the help key', () => {
    const e = (key: string, ctrlKey = false) => ({
      key,
      shiftKey: key === '?',
      ctrlKey,
      metaKey: false,
    });
    expect(isHelpShortcut(e('?'))).toBe(true);
    expect(isHelpShortcut(e('/', true))).toBe(true);
    expect(isHelpShortcut(e('/'))).toBe(false);
  });
});
