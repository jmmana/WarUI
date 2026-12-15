import { expect, test } from 'vitest';
import './war-modal.js';

test('instances do not share object or array defaults', () => {
  const a = document.createElement('war-modal');
  const b = document.createElement('war-modal');
  expect(a.shortcuts).not.toBe(b.shortcuts);
  expect(a.buttons).not.toBe(b.buttons);
  a.shortcuts.x = 'y';
  expect(b.shortcuts).toEqual({});
});
