import { expect, it } from 'vitest';
import { createTextSelectionMode } from './text-selection-mode.js';

it('lets the browser own the drag only while the mode is on', () => {
  const m = createTextSelectionMode({ modifier: 'alt' });
  expect(m.dragOwner({})).toBe('grid');
  m.enter();
  expect(m.dragOwner({})).toBe('browser');
  expect(m.dragOwner({ modifiers: ['alt'] })).toBe('grid');
  expect(m.dragOwner({ interactiveTarget: true })).toBe('grid');
  expect(m.dragOwner({ editing: true })).toBe('grid');
  m.exitTextSelection();
  expect(m.active()).toBe(false);
  expect(m.dragOwner({})).toBe('grid');
});
