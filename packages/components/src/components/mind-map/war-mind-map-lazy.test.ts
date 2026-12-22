// @vitest-environment jsdom
import { afterEach, expect, test, vi } from 'vitest';
import './war-mind-map.js';

// jsdom has no layout engine: every topic is 100 by 30.
for (const [key, value] of [
  ['offsetWidth', 100],
  ['offsetHeight', 30],
] as const)
  Object.defineProperty(HTMLElement.prototype, key, {
    configurable: true,
    get: () => value,
  });

afterEach(() => document.body.replaceChildren());

test('paints without any feature and applies early keys in order', async () => {
  const map = document.createElement('war-mind-map');
  map.value = { id: 'r', text: 'Root', children: [{ id: 'a', text: 'A' }] };
  document.body.appendChild(map);
  await map.updateComplete;
  const root = map.shadowRoot!;
  expect(root.querySelectorAll('[role="treeitem"]')).toHaveLength(2);
  expect(root.querySelectorAll('.toolbar button')).toHaveLength(10);
  // Pressed one after another before any code has arrived.
  const item = (id: string) =>
    root.querySelector<HTMLElement>(`[role="treeitem"][data-id="${id}"]`)!;
  item('r').focus();
  const events = ['ArrowRight', 'Enter'].map((key) => {
    const event = new KeyboardEvent('keydown', {
      key,
      bubbles: true,
      cancelable: true,
    });
    item('r').dispatchEvent(event);
    return event;
  });
  // The page must not act on the keys while the code loads.
  expect(events.every((event) => event.defaultPrevented)).toBe(true);
  // The arrow moves to A, so Enter adds the sibling of A, not of the root.
  await vi.waitFor(() => expect(map.value.children).toHaveLength(2), {
    timeout: 5000,
  });
  expect(map.value.children![0]!.id).toBe('a');
  expect(item('a').querySelector('[role="group"]')).toBeNull();
});
