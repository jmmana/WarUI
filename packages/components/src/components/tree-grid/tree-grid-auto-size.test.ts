import { afterEach, expect, test, vi } from 'vitest';
import { treeMake as make, treeRecord as record } from './tree-grid-test-kit.js';
import { resetTreeColumnTypes } from './tree-columns.js';
import './war-tree-grid.js';

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
  resetTreeColumnTypes();
});

const rowsData = () => [
  {
    id: 'a',
    name: 'Alpha',
    qty: 1234.5,
    price: 9.5,
    when: '2026-01-02',
    ok: true,
    children: [
      {
        id: 'a1',
        name: 'Kid',
        qty: 5,
        price: 1,
        when: '2026-02-03',
        ok: false,
      },
    ],
  },
  { id: 'b', name: 'Beta', qty: 7, price: 20, when: '2026-03-04', ok: false },
];
const head = (el: Element, id: string) =>
  el.shadowRoot?.querySelector<HTMLElement>(`.hcell[data-col="${id}"]`);

test('TREE-A03-F05 auto size fits the content, the tree indent and the header within limits', async () => {
  const el = await make(
    {
      measureText: (t: string) => t.length * 10,
      defaultExpandDepth: -1,
      indentSize: 20,
      columns: [
        { field: 'name', maxWidth: 400 },
        { id: 'q', field: 'qty', type: 'number', maxWidth: 60 },
      ],
    },
    rowsData(),
  );
  const w = el.autoSizeColumn('name');
  expect(w).toBe(90);
  expect(el.autoSizeColumn('q')).toBe(60);
  const sized = record(el, 'war-column-auto-sized');
  head(el, 'name')!
    .querySelector('.resize')!
    .dispatchEvent(
      new MouseEvent('dblclick', { bubbles: true, composed: true }),
    );
  expect(sized).toHaveLength(1);
  el.includeHeaderInAutoSize = false;
  const off = await make(
    {
      measureText: (t: string) => t.length * 10,
      includeHeaderInAutoSize: false,
      columns: [{ field: 'x', header: 'A very long header text' }],
    },
    [{ id: 'r', x: 'ab' }],
  );
  expect(off.autoSizeColumn('x')).toBe(Math.max(40, 2 * 10 + 16 + 24));
  const many = Array.from({ length: 10000 }, (_, i) => ({
    id: `m${i}`,
    name: `Row ${i}`,
  }));
  let measured = 0;
  const big = await make(
    {
      autoSizeStrategy: 'all',
      measureText: (t: string) => {
        measured += 1;
        return t.length;
      },
    },
    many,
  );
  const resized = record(big, 'war-column-auto-sized');
  const reads = vi.spyOn(Element.prototype, 'getBoundingClientRect');
  const columns = Object.keys(await big.autoSizeColumns()).length;
  // Work instead of wall clock: one measurement per cell and header, one
  // resize per column and no layout read per row, on any machine.
  expect(columns).toBeGreaterThan(0);
  expect(measured).toBe(columns * (many.length + 1));
  expect(resized).toHaveLength(columns);
  expect(reads.mock.calls.length).toBeLessThanOrEqual(columns);
  const sample = await make(
    {
      autoSizeStrategy: 'sample',
      autoSizeSampleSize: 1,
      measureText: (t: string) => t.length,
    },
    [
      { id: 'a', name: 'xx' },
      { id: 'b', name: 'x'.repeat(500) },
    ],
  );
  expect(sample.autoSizeColumn('name')).toBeLessThan(100);
});
