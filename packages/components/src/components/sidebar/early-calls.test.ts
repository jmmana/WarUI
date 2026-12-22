/** Resizing and reordering answer at the first render, before anything else loaded them. */
import { afterEach, expect, it } from 'vitest';
import type { WarSidebar } from './war-sidebar.js';
import './war-sidebar.js';

afterEach(() => document.body.replaceChildren());

async function create(props: Record<string, unknown>) {
  const el = document.createElement('war-sidebar') as WarSidebar;
  Object.assign(el, props);
  document.body.append(el);
  await el.updateComplete;
  return el;
}

const press = (node: Element, key: string, init: KeyboardEventInit = {}) =>
  node.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, composed: true, cancelable: true, ...init }));

it('resizes and reorders from the keyboard right after the first update', async () => {
  const el = await create({
    resizable: true,
    sortable: true,
    minWidth: 200,
    maxWidth: 300,
    items: [
      { id: 'a', label: 'A' },
      { id: 'b', label: 'B' },
    ],
  });
  press(el.shadowRoot!.querySelector('.handle')!, 'End');
  expect(el.width).toBe(300);
  press(el.shadowRoot!.querySelector('[data-id="a"]')!, 'ArrowDown', { altKey: true });
  await el.updateComplete;
  const ids = [...el.shadowRoot!.querySelectorAll<HTMLElement>('a[data-id], button[data-id]')].map((n) => n.dataset['id']);
  expect(ids.indexOf('b')).toBeLessThan(ids.indexOf('a'));
});
