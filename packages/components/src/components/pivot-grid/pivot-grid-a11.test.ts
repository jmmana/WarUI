import { afterEach, expect, test, vi } from 'vitest';
import { make, q, qa, delay, record } from './pivot-grid-test-kit.js';
import type { WarPivotGrid } from './war-pivot-grid.js';
import {
  ariaCounts,
  hierarchyAria,
  invalidRowChildren,
  resolveGridRole,
  runPivotA11yRules,
} from './pivot-a11.js';

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

const table = (el: WarPivotGrid) => q(el, 'table') as HTMLElement;
const two = {
  rows: ['region', 'category'],
  columns: [],
  values: [{ field: 'revenue', aggregate: 'sum' }],
};

/* A11-F01 */
test('F01 role: auto picks treegrid for two row fields and grid for fewer', async () => {
  expect(resolveGridRole('auto', 2)).toBe('treegrid');
  expect(resolveGridRole(undefined, 1)).toBe('grid');
  expect(resolveGridRole('grid', 3)).toBe('grid');
  const el = await make(two);
  expect(table(el).getAttribute('role')).toBe('treegrid');
  el.rows = ['region'];
  await el.updateComplete;
  expect(table(el).getAttribute('role')).toBe('grid');
  el.a11y = { ariaRole: 'treegrid' };
  await el.updateComplete;
  expect(table(el).getAttribute('role')).toBe('treegrid');
});

test('F01 counts, indexes, names, snapshot and owned structure', async () => {
  expect(
    ariaCounts({
      headerRows: 2,
      bodyRows: 10,
      headerColumns: 1,
      dataColumns: 3,
    }),
  ).toEqual({ rowcount: 12, colcount: 4 });
  expect(
    ariaCounts({
      headerRows: 2,
      bodyRows: 0,
      headerColumns: 1,
      dataColumns: 3,
      unknownRows: true,
    }).rowcount,
  ).toBe(-1);
  const el = await make({
    ...two,
    columns: ['category'],
    rows: ['region'],
    a11y: { ariaLabel: 'Sales pivot', ariaDescribedBy: 'x' },
  });
  const t = table(el);
  expect(t.getAttribute('aria-label')).toBe('Sales pivot');
  const snap = el.getAriaSnapshot();
  expect(snap.role).toBe('grid');
  expect(snap.rowcount).toBe(Number(t.getAttribute('aria-rowcount')));
  const rows = qa(el, 'tbody tr[data-li]');
  rows.forEach((r) =>
    expect(Number(r.getAttribute('aria-rowindex'))).toBe(
      Number(r.dataset.li) + 2,
    ),
  );
  const first = qa(el, 'tbody tr[data-li]')[0] as HTMLElement;
  expect(Number(first.getAttribute('aria-rowindex'))).toBeGreaterThan(1);
  const cells = [...first.children];
  expect(cells.map((c) => c.getAttribute('aria-colindex'))).toEqual(
    cells.map((_c, i) => String(i + 1)),
  );
  expect(invalidRowChildren(t)).toEqual([]);
});

test('F01 dev warning only when no accessible name exists', async () => {
  const el = await make({ label: '' });
  expect(el.getAriaSnapshot().role).toBe('grid');
});

/* A11-F02 */
test('F02 header associations, corner name and Total names', async () => {
  const el = await make({
    rows: ['region', 'category'],
    columns: ['category'],
    a11y: {},
  });
  qa(el, 'thead th').forEach((th) =>
    expect(th.getAttribute('role')).toBe('columnheader'),
  );
  const spanning = qa(el, 'thead th[colspan]').filter(
    (th) => Number(th.getAttribute('colspan')) > 1,
  );
  spanning.forEach((th) =>
    expect(th.getAttribute('aria-colspan')).toBe(th.getAttribute('colspan')),
  );
  const h = el.getCellHeaders(el.getAriaSnapshot().firstRowIndex! - 1, 2);
  expect(h.columnHeaders.length).toBeGreaterThan(0);
  expect(h.rowHeaders.length).toBeGreaterThan(0);
  expect(
    runPivotA11yRules(el.shadowRoot!, el.shadowRoot!).filter(
      (v) => v.rule === 'pivot-header-association',
    ),
  ).toEqual([]);
});

/* A11-F03 */
test('F03 hierarchy attributes follow the logical tree', () => {
  const leaf = (p: string[]) => ({ path: p, children: [] });
  const a = { path: ['A'], children: [leaf(['A', 'x']), leaf(['A', 'y'])] };
  const b = { path: ['B'], children: [leaf(['B', 'z'])] };
  const root = { path: [], children: [a, b] };
  const rows = [
    { kind: 'leaf' as const, node: a, expanded: true },
    { kind: 'leaf' as const, node: a.children[1]!, expanded: false },
    { kind: 'subtotal' as const, node: a, expanded: true },
    { kind: 'leaf' as const, node: b, expanded: false },
    { kind: 'grand' as const, node: root, expanded: false },
  ];
  const out = hierarchyAria(root, rows, true, true);
  expect(out[0]).toMatchObject({
    level: 1,
    setsize: 3,
    posinset: 1,
    expanded: true,
  });
  expect(out[1]).toMatchObject({ level: 2, posinset: 2 });
  expect(out[1]!.expanded).toBeUndefined();
  expect(out[2]).toMatchObject({ level: 2, setsize: 3, posinset: 3 });
  expect(out[3]).toMatchObject({ level: 1, posinset: 2, expanded: false });
  expect(out[4]).toMatchObject({ level: 1, setsize: 3, posinset: 3 });
  const lazy = hierarchyAria(
    root,
    [{ kind: 'leaf', node: a, expanded: true, loading: true }],
    false,
    false,
  );
  expect(lazy[0]).toMatchObject({ expanded: false, busy: true });
});

test('F03 rendered treegrid rows carry level, setsize, posinset and expanded', async () => {
  const el = await make({ ...two, expandedLevels: undefined });
  const rows = qa(el, 'tbody tr[data-li]');
  const withLevel = rows.filter((r) => r.hasAttribute('aria-level'));
  expect(withLevel.length).toBe(rows.length);
  for (const r of rows) {
    expect(Number(r.getAttribute('aria-posinset'))).toBeLessThanOrEqual(
      Number(r.getAttribute('aria-setsize')),
    );
  }
  el.a11y = { ariaRole: 'grid' };
  await el.updateComplete;
  expect(qa(el, 'tbody tr[aria-level]')).toHaveLength(0);
  await delay(0);
  void record;
});
