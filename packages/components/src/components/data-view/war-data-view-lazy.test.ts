import { afterEach, expect, test, vi } from 'vitest';
import './war-data-view.js';
import type { WarDataView } from './war-data-view.js';

afterEach(() => {
  document.body.innerHTML = '';
  localStorage.clear();
});

const settle = () => new Promise((resolve) => setTimeout(resolve, 20));

test('calls made before their features load still take effect', async () => {
  localStorage.setItem('war-data-view:', '{}');
  const element = document.createElement('war-data-view') as WarDataView;
  const removed = vi.spyOn(Storage.prototype, 'removeItem');
  element.clearPersistedLayout();
  element.breakpoints = { 0: { columns: 3 } };
  element.updateBreakpoints(true);
  await settle();
  expect(removed).toHaveBeenCalled();
  expect(element.gridColumns).toBe(3);
  removed.mockRestore();
});

test('hooks set before their feature loads see the first rows', async () => {
  const element = document.createElement('war-data-view') as WarDataView;
  const rendered = vi.fn();
  element.keyField = 'id';
  element.itemRendered = rendered;
  element.data = [{ id: 1 }];
  document.body.append(element);
  await settle();
  await element.updateComplete;
  expect(rendered).toHaveBeenCalledTimes(1);
});
