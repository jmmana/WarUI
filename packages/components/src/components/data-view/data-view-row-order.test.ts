import { afterEach, expect, test } from 'vitest';
import './war-data-view.js';
import type { WarDataView } from './war-data-view.js';

const ROWS = 200;
const settle = () => new Promise((resolve) => setTimeout(resolve, 50));

afterEach(() => document.body.replaceChildren());

test('DATA-A12-F21 a sort change reads the shown order a few times, not once per row', async () => {
  const view = document.createElement('war-data-view') as WarDataView;
  let reads = 0;
  view.filter = () => Boolean(++reads);
  view.selectionMode = 'multiple';
  view.sortOptions = [{ field: 'name', label: 'Name' }];
  view.data = Array.from({ length: ROWS }, (_, id) => ({ id, name: `n${id}` }));
  document.body.append(view);
  await view.updateComplete;
  await settle();
  reads = 0;
  view.sortDescriptors = [{ field: 'name', direction: 'desc' }];
  await view.updateComplete;
  await settle();
  // The filter runs once per row on each pass over the rows.
  expect(reads / ROWS).toBeLessThan(10);
  const tabbable = view.shadowRoot!.querySelectorAll(
    '[data-war-row][tabindex="0"]',
  );
  expect(tabbable).toHaveLength(1);
  expect(tabbable[0]!.getAttribute('data-key')).toBe('99');
});
