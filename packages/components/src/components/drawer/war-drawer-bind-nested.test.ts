import { afterEach, expect, test, vi } from 'vitest';
import './war-drawer.js';
import { warDrawerBindOpen } from './drawer-runtime.js';

afterEach(() => document.body.replaceChildren());

test('the open binding ignores war-open-change of nested elements', () => {
  const el = document.createElement('war-drawer');
  const inner = el.appendChild(document.createElement('div'));
  document.body.append(el);
  const set = vi.fn();
  const off = warDrawerBindOpen(el, () => true, set);
  const fire = (from: Element) =>
    from.dispatchEvent(
      new CustomEvent('war-open-change', {
        bubbles: true,
        composed: true,
        detail: { open: false },
      }),
    );
  fire(inner);
  expect(set).not.toHaveBeenCalled();
  expect(el.open).toBe(true);
  fire(el);
  expect(set.mock.calls).toEqual([[false]]);
  off();
});
