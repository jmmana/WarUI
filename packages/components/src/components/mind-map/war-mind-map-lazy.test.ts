// @vitest-environment jsdom
import { afterEach, expect, test, vi } from 'vitest';
import './war-mind-map.js';

afterEach(() => document.body.replaceChildren());

test('paints without any feature and keeps the first key', async () => {
  const map = document.createElement('war-mind-map');
  map.value = { id: 'r', text: 'Root', children: [{ id: 'a', text: 'A' }] };
  document.body.appendChild(map);
  await map.updateComplete;
  const root = map.shadowRoot!;
  expect(root.querySelectorAll('[role="treeitem"]')).toHaveLength(2);
  expect(root.querySelectorAll('.toolbar button')).toHaveLength(9);
  const event = new KeyboardEvent('keydown', {
    key: 'Enter',
    bubbles: true,
    cancelable: true,
  });
  root.querySelector('[data-id="a"]')!.dispatchEvent(event);
  // The page must not act on the key while the code loads.
  expect(event.defaultPrevented).toBe(true);
  await vi.waitFor(() => expect(map.value.children).toHaveLength(2), {
    timeout: 5000,
  });
});
