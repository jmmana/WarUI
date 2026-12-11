import { afterEach, expect, test } from 'vitest';
import './war-grid-system.js';

afterEach(() => document.body.replaceChildren());

test('GRIDS-A08-F07 initial render provides list items before the layout frame', async () => {
  const element = document.createElement('war-grid-system');
  element.columns = 3;
  element.items = [
    { id: 'a', text: 'Sales' },
    { id: 'b', text: 'Orders' },
  ];
  document.body.append(element);
  await element.updateComplete;
  expect(
    element.shadowRoot!.querySelectorAll('[role="listitem"]'),
  ).toHaveLength(2);
  expect(element.shadowRoot!.textContent?.replace(/\s/g, '')).toContain(
    'repeat(3,minmax(0,1fr))',
  );
  expect(element.shadowRoot!.querySelector('[role="list"]')).not.toBeNull();
});
