import { afterEach, expect, test, vi } from 'vitest';
import './war-modal.js';
import { bindModal, modalAdapters } from './modal-integration.js';

afterEach(() => document.body.replaceChildren());

test('the open binding ignores war-open-change of nested elements', () => {
  const el = document.createElement('war-modal');
  const inner = el.appendChild(document.createElement('div'));
  document.body.append(el);
  const set = vi.fn();
  const off = bindModal(el, modalAdapters.boolean, true, set);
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
