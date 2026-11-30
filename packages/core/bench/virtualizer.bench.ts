import { test } from 'vitest';
import { createVirtualizer } from '../src/virtualizer/index.js';

const grid = createVirtualizer(
  { count: 1_000_000, estimate: 24, overscan: 48 },
  { count: 50, estimate: 100, overscan: 200 },
);
grid.rows.measure(100, 25, 0, 600);

test('a 1,000,000-row by 50-column virtual viewport', async ({ bench }) => {
  const result = await bench('finds visible rows and columns', () => {
    grid.visibleRange({ top: 1200, left: 500, height: 600, width: 900 });
  }).run();
  console.table({
    'mean latency (ms)': result.latency.mean,
  });
});
