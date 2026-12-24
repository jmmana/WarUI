import { afterEach, expect, test, vi } from 'vitest';
import { treeMake as make, treeRow } from './tree-grid-test-kit.js';
import { loadRunner } from './tree-model-runner.js';
import type { WarTreeGrid } from './war-tree-grid.js';

afterEach(() => {
  document.body.replaceChildren();
  vi.useRealTimers();
});

const cols = [{ field: 'name' }, { field: 'code' }];
const rowEl = (el: WarTreeGrid, id: string) => treeRow(el, id)!;

test('TREE-A11-F14 lazy loading feedback', async () => {
  // A real import: fake timers cannot wait for it once the children resolve.
  await loadRunner();
  vi.useFakeTimers();
  let resolve!: (v: unknown) => void;
  const el = await make(
    {
      columns: cols,
      'aria-label': 'Lazy',
      loadChildren: () => new Promise((r) => (resolve = r)),
    },
    [{ id: 'L', name: 'Lazy' }],
  );
  const live = () =>
    el.shadowRoot!.querySelector('[data-a11y-live]')!.textContent.trim();
  void el.expandRow('L');
  await vi.advanceTimersByTimeAsync(10);
  await el.updateComplete;
  expect(rowEl(el, 'L').getAttribute('aria-busy')).toBe('true');
  await vi.advanceTimersByTimeAsync(200);
  expect(live()).toBe('');
  await vi.advanceTimersByTimeAsync(300);
  await el.updateComplete;
  expect(live()).toBe('Loading children of Lazy');
  resolve([{ id: 'L1', name: 'Kid' }]);
  await vi.advanceTimersByTimeAsync(50);
  await el.updateComplete;
  await vi.advanceTimersByTimeAsync(50);
  await el.updateComplete;
  expect(rowEl(el, 'L').hasAttribute('aria-busy')).toBe(false);
  expect(live()).toBe('Lazy: 1 child loaded');
  vi.useRealTimers();
});
