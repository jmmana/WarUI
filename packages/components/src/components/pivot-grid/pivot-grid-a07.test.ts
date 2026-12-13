import { afterEach, expect, test, vi } from 'vitest';
import { make, q, qa, record, delay } from './pivot-grid-test-kit.js';
import type { WarPivotGrid } from './war-pivot-grid.js';

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

type Row = Record<string, unknown>;
const D: Row[] = [
  { r: 'A', k: 'x', y: '2023', v: 1 },
  { r: 'A', k: 'x', y: '2024', v: 2 },
  { r: 'A', k: 'z', y: '2023', v: 4 },
  { r: 'B', k: 'x', y: '2023', v: 8 },
  { r: 'B', k: 'z', y: '2024', v: 16 },
  { r: 'C', k: 'x', y: '2024', v: 32 },
];
const grid = (
  props: Record<string, unknown> = {},
  data: Row[] = D,
): Promise<WarPivotGrid> =>
  make(
    {
      rows: ['r', 'k'],
      columns: ['y'],
      values: [{ field: 'v', id: 'v', aggregate: 'sum' }],
      defaultExpandDepth: -1,
      ...props,
    },
    data,
  );
const tick = async (el: WarPivotGrid) => {
  await el.updateComplete;
  await delay(0);
  await el.updateComplete;
};
const ev = (type: string, init: object = {}) =>
  new MouseEvent(type, {
    bubbles: true,
    composed: true,
    cancelable: true,
    ...init,
  });
const trs = (el: WarPivotGrid) => qa(el, 'tbody tr');
const tdAt = (el: WarPivotGrid, r: number, c: number) =>
  trs(el)[r]?.querySelectorAll('td')[c] as HTMLElement;
const fire = async (
  el: WarPivotGrid,
  node: Element | null | undefined,
  type: string,
  init: object = {},
) => {
  node?.dispatchEvent(ev(type, init));
  await el.updateComplete;
};
const rowOf = (el: WarPivotGrid, label: string) =>
  trs(el).findIndex(
    (t) =>
      t.querySelector('th')?.textContent?.replace(/[+−]/g, '').trim() === label,
  );
const keydown = async (
  el: WarPivotGrid,
  key: string,
  init: KeyboardEventInit = {},
) => {
  tdAt(el, 0, 0).dispatchEvent(
    new KeyboardEvent('keydown', {
      key,
      bubbles: true,
      composed: true,
      cancelable: true,
      ...init,
    }),
  );
  await el.updateComplete;
};

test('PIVO-A07-F01 expand and collapse members with a cancelable event and kept child state', async () => {
  const el = await grid({ defaultExpandDepth: 1 });
  const labelsOf = () =>
    trs(el).map((t) =>
      t.querySelector('th')?.textContent?.replace(/[+−]/g, '').trim(),
    );
  expect(labelsOf()).toContain('A');
  expect(labelsOf()).not.toContain('x');
  const events = record(el, 'war-member-expanding');
  const done = record(el, 'war-member-expanded');
  el.expandMember('rows', ['A']);
  await el.updateComplete;
  expect(labelsOf().slice(0, 3)).toEqual(['A', 'x', 'z']);
  expect(events).toHaveLength(1);
  expect(done).toHaveLength(1);
  el.collapseMember('rows', ['A']);
  await el.updateComplete;
  expect(labelsOf()).not.toContain('x');
  el.addEventListener('war-member-expanding', (e) => e.preventDefault());
  el.expandMember('rows', ['A']);
  await el.updateComplete;
  expect(labelsOf()).not.toContain('x');
  expect(qa(el, 'tbody tr[data-key] .toggle').length).toBeGreaterThan(0);
  const leaf = trs(el).find(
    (t) => t.dataset['key']?.includes('x') && t.dataset['key']?.includes('A'),
  );
  expect(leaf).toBeUndefined();
});

test('PIVO-A07-F02 level expand and collapse, with one aggregated event for all', async () => {
  const el = await grid({ defaultExpandDepth: 0 });
  const lv = record(el, 'war-level-expand-change');
  el.expandLevel('rows', 0);
  await el.updateComplete;
  expect(rowOf(el, 'x')).toBeGreaterThan(-1);
  expect(lv).toHaveLength(1);
  el.collapseLevel('rows', 0);
  await el.updateComplete;
  expect(rowOf(el, 'x')).toBe(-1);
  const all = record(el, 'war-expand-all-change');
  el.expandAll();
  await el.updateComplete;
  expect(all).toHaveLength(1);
  el.collapseAll();
  await el.updateComplete;
  expect(all).toHaveLength(2);
});

const dt = { enabled: true, display: 'panel' as const };
test('PIVO-A07-F03 drill-through panel shows exactly the matching records and a cancelable opening event', async () => {
  const el = await grid({ drillThroughOptions: dt });
  const opening = record(el, 'war-drill-through-opening');
  const opened = record(el, 'war-drill-through-opened');
  const r = rowOf(el, 'x');
  await fire(el, tdAt(el, r, 0), 'dblclick');
  await tick(el);
  expect(opening).toHaveLength(1);
  expect(opened).toHaveLength(1);
  const panel = q(el, '.drill');
  expect(panel?.querySelector('h3')?.textContent).toContain('A / x / 2023');
  expect(panel?.querySelectorAll('tbody tr')).toHaveLength(1);
  expect(panel?.textContent).toContain('1 records');
  expect(panel?.querySelector('[data-footer]')?.textContent).toContain('1');
  el.closeDrillThrough();
  await el.updateComplete;
  expect(q(el, '.drill')).toBeNull();
  el.addEventListener('war-drill-through-opening', (e) => e.preventDefault());
  await fire(el, tdAt(el, r, 0), 'dblclick');
  await tick(el);
  expect(q(el, '.drill')).toBeNull();
});

test('PIVO-A07-F04 drill-through dialog: role, title tokens, focus, runtime switch', async () => {
  const el = await grid({
    drillThroughOptions: {
      enabled: true,
      display: 'dialog',
      dialog: { title: '{path} | {measure} | {count}', size: 'lg' },
    },
  });
  await el.drillThrough({
    area: 'data',
    rowPath: ['A', 'x'],
    colPath: ['2023'],
    measure: 'v',
    kind: 'value',
  });
  await tick(el);
  const dlg = q(el, '.drill');
  expect(dlg?.getAttribute('role')).toBe('dialog');
  expect(dlg?.getAttribute('aria-modal')).toBe('true');
  expect(q(el, '#drill-title')?.textContent).toBe('A / x / 2023 | v | 1');
  expect(dlg?.getAttribute('aria-labelledby')).toBe('drill-title');
  dlg?.dispatchEvent(
    new KeyboardEvent('keydown', {
      key: 'Escape',
      bubbles: true,
      composed: true,
    }),
  );
  await el.updateComplete;
  expect(q(el, '.drill')).toBeNull();
  const closed = record(el, 'war-drill-through-closed');
  el.drillThroughOptions = { enabled: true, display: 'panel' };
  await el.drillThrough({
    area: 'data',
    rowPath: ['A', 'x'],
    colPath: ['2023'],
    measure: 'v',
    kind: 'value',
  });
  await tick(el);
  expect(q(el, '.drill')?.getAttribute('role')).toBe('complementary');
  el.closeDrillThrough();
  expect(closed).toHaveLength(1);
});

test('PIVO-A07-F05 totals, grand total, permissions and serializable queries', async () => {
  const el = await grid({
    drillThroughOptions: { ...dt, allowOnTotals: true },
    rowSubtotals: true,
  });
  const gt = {
    area: 'total' as const,
    rowPath: [] as string[],
    colPath: [] as string[],
    measure: 'v',
    kind: 'grandTotal' as const,
  };
  await el.drillThrough(gt);
  await tick(el);
  expect(qa(el, '.drill tbody tr')).toHaveLength(D.length);
  el.closeDrillThrough();
  const sub = {
    area: 'total' as const,
    rowPath: ['A'],
    colPath: [] as string[],
    measure: 'v',
    kind: 'subtotal' as const,
  };
  await el.drillThrough(sub);
  await tick(el);
  expect(qa(el, '.drill tbody tr')).toHaveLength(3);
  el.closeDrillThrough();
  el.drillThroughOptions = { ...dt, allowOnTotals: false };
  await el.drillThrough(sub);
  await tick(el);
  expect(q(el, '.drill')).toBeNull();
  const query = el.getCellRecordQuery(sub);
  expect(JSON.parse(JSON.stringify(query))).toEqual(query);
  expect(query.filters).toBeDefined();
  el.drillThroughOptions = { ...dt, maxRecords: 2 };
  await el.drillThrough(gt);
  await tick(el);
  expect(qa(el, '.drill tbody tr')).toHaveLength(2);
});

test('PIVO-A07-F06 single cell selection with arrow keys and events', async () => {
  const el = await grid({ selection: { mode: 'cell' } });
  const changed = record(el, 'war-active-cell-change');
  await fire(el, tdAt(el, 0, 0), 'click');
  expect(el.getActiveCell()?.row).toBe(0);
  expect(tdAt(el, 0, 0).getAttribute('aria-selected')).toBe('true');
  await keydown(el, 'ArrowDown');
  expect(el.getActiveCell()?.row).toBe(1);
  await keydown(el, 'ArrowRight');
  expect(el.getActiveCell()?.col).toBe(1);
  expect(changed.length).toBe(3);
  expect(
    (changed[2]?.detail as { previous: { row: number } }).previous.row,
  ).toBe(1);
  expect(qa(el, 'td[data-active]')).toHaveLength(1);
  el.collapseMember('rows', ['C']);
  await el.updateComplete;
  expect(qa(el, 'td[data-active]')).toHaveLength(1);
  const none = await grid({});
  await fire(none, tdAt(none, 0, 0), 'click');
  expect(none.getActiveCell()).toBeUndefined();
});

test('PIVO-A07-F07 ranges, multi-range, summary without totals, overlaps counted once', async () => {
  const el = await grid({
    selection: {
      mode: 'multiRange',
      showSummary: true,
      summaryAggregates: ['count', 'sum'],
    },
  });
  await fire(el, tdAt(el, 0, 0), 'click');
  await fire(el, tdAt(el, 1, 1), 'click', { shiftKey: true });
  expect(el.getSelectedRanges()).toHaveLength(1);
  expect(el.getSelectedRanges()[0]?.from.rowPath.length).toBeGreaterThan(0);
  await fire(el, tdAt(el, 1, 0), 'click', { ctrlKey: true });
  expect(el.getSelectedRanges()).toHaveLength(2);
  const seen: string[] = [];
  el.forEachSelectedCell((c) => seen.push(`${c.row}:${c.col}`));
  expect(new Set(seen).size).toBe(seen.length);
  expect(seen).toEqual(
    [...seen].sort(
      (a, b) =>
        Number(a.split(':')[0]) - Number(b.split(':')[0]) ||
        Number(a.split(':')[1]) - Number(b.split(':')[1]),
    ),
  );
  const summary = q(el, '.selection-summary');
  expect(summary?.querySelector('[data-agg="count"]')).not.toBeNull();
  el.setSelectedRanges([{ r1: 0, c1: 0, r2: trs(el).length - 1, c2: 5 }]);
  await el.updateComplete;
  const withTotals = Number(
    q(el, '[data-agg="count"]')?.textContent?.replace(/\D/g, ''),
  );
  let all = 0;
  el.forEachSelectedCell(() => all++);
  expect(withTotals).toBeLessThan(all);
  el.clearSelection();
  await el.updateComplete;
  expect(q(el, '.selection-summary')).toBeNull();
});

test('PIVO-A07-F08 header selection equals the member API', async () => {
  const el = await grid({
    selection: { mode: 'range', headerSelection: true },
  });
  const th = trs(el)
    .find(
      (t) =>
        t.querySelector('th')?.textContent?.replace(/[+−]/g, '').trim() === 'A',
    )
    ?.querySelector('th');
  await fire(el, th, 'click');
  const clicked = el.getSelectedRanges().length;
  expect(clicked).toBeGreaterThan(0);
  el.clearSelection();
  el.selectMember('rows', ['A']);
  expect(el.getSelectedRanges()).toHaveLength(clicked);
  const toggle = qa(el, 'tbody .toggle')[0];
  el.clearSelection();
  await fire(el, toggle, 'click');
  expect(el.getSelectedRanges()).toHaveLength(0);
});

test('PIVO-A07-F09 TSV copy with headers, quoting and a cancelable beforeCopy', async () => {
  const el = await grid(
    { selection: { mode: 'range' }, clipboard: { includeHeaders: true } },
    [
      { r: 'a\tb', k: 'q"t', y: 'c', v: 1 },
      { r: 'a\tb', k: 'n', y: 'c', v: 2 },
    ],
  );
  el.setSelectedRanges([{ r1: 0, c1: 0, r2: trs(el).length - 1, c2: 0 }]);
  const tsv = el.getSelectionAsTsv();
  const lines = tsv.split('\n');
  expect(lines[0]).toContain('c');
  expect(tsv).toContain('"a\tb"');
  expect(tsv).toContain('"q""t"');
  const before = record(el, 'war-before-copy');
  const copied = record(el, 'war-copied');
  const text = await el.copySelection();
  expect(text).toBe(tsv);
  expect(before).toHaveLength(1);
  expect(copied).toHaveLength(1);
  el.addEventListener('war-before-copy', (e) => e.preventDefault());
  expect(await el.copySelection()).toBe('');
});

test('PIVO-A07-F10 raw values, header layout, html flavour and totals exclusion', async () => {
  const el = await grid({
    selection: { mode: 'range' },
    locale: 'de-DE',
    values: [
      {
        field: 'v',
        id: 'v',
        aggregate: 'sum',
        format: { style: 'currency', currency: 'EUR', locale: 'de-DE' },
      },
    ],
  });
  const all = { r1: 0, c1: 0, r2: trs(el).length - 1, c2: 2 };
  el.setSelectedRanges([all]);
  el.clipboard = { valueFormat: 'raw' };
  expect(el.getSelectionAsTsv()).not.toContain('€');
  el.clipboard = { valueFormat: 'formatted' };
  expect(el.getSelectionAsTsv()).toContain('€');
  el.clipboard = { headerLayout: 'flat', pathSeparator: '>' };
  expect(el.getSelectionAsTsv().split('\n')[0]).toContain('2023');
  el.clipboard = { headerLayout: 'none' };
  expect(el.getSelectionAsTsv().split('\n').length).toBe(trs(el).length);
  el.clipboard = { includeTotals: false, headerLayout: 'none' };
  const lessRows = el.getSelectionAsTsv().split('\n').length;
  expect(lessRows).toBeLessThan(trs(el).length + 1);
  el.clipboard = { includeHtml: true };
  const copied = record(el, 'war-copied');
  await el.copySelection();
  expect((copied[0]?.detail as { html?: string }).html).toContain('<table>');
});

test('PIVO-A07-F11 built-in context menu varies by target and is cancelable', async () => {
  const el = await grid({
    contextMenu: { enabled: true },
    selection: { mode: 'cell' },
  });
  const opening = record(el, 'war-context-menu-opening');
  await fire(el, tdAt(el, 1, 1), 'contextmenu');
  expect(q(el, '.context-menu')).not.toBeNull();
  expect(el.getActiveCell()?.row).toBe(1);
  const ids = qa(el, '.context-menu [data-item]').map((b) => b.dataset['item']);
  expect(ids).toContain('copy');
  el.closeContextMenu();
  await el.updateComplete;
  const th = trs(el)[0]?.querySelector('th');
  await fire(el, th, 'contextmenu');
  expect(
    qa(el, '.context-menu [data-item]').map((b) => b.dataset['item']),
  ).toContain('expand');
  expect(opening).toHaveLength(2);
  el.addEventListener('war-context-menu-opening', (e) => e.preventDefault());
  el.closeContextMenu();
  await fire(el, tdAt(el, 0, 0), 'contextmenu');
  expect(q(el, '.context-menu')).toBeNull();
});

test('PIVO-A07-F12 custom items, factory, visibility, submenus and click context', async () => {
  const clicks: unknown[] = [];
  const el = await grid({
    contextMenu: {
      enabled: true,
      defaultItems: false,
      items: [
        { id: 'a', label: 'A', onClick: (c: unknown) => clicks.push(c) },
        { id: 'hidden', label: 'H', visible: () => false },
        {
          id: 'off',
          label: 'Off',
          disabled: (t: { area: string }) => t.area === 'data',
        },
        {
          id: 'sub',
          label: 'Sub',
          children: [
            {
              id: 's1',
              label: 'S1',
              children: [
                { id: 's2', label: 'S2', onClick: () => clicks.push('deep') },
              ],
            },
          ],
        },
      ],
      itemFactory: (_t: unknown, d: { id: string }[]) => [
        ...d,
        { id: 'extra', label: 'Extra' },
      ],
    },
  });
  await fire(el, tdAt(el, rowOf(el, 'x'), 0), 'contextmenu');
  const ids = () =>
    qa(el, '.context-menu [data-item]').map((b) => b.dataset['item']);
  expect(ids()).toEqual(['a', 'off', 'sub', 'extra']);
  expect((q(el, '[data-item="off"]') as HTMLButtonElement).disabled).toBe(true);
  await fire(el, q(el, '[data-item="sub"]'), 'click');
  await fire(el, q(el, '[data-item="s1"]'), 'click');
  expect(ids()).toContain('s2');
  await fire(el, q(el, '[data-item="s2"]'), 'click');
  expect(clicks).toEqual(['deep']);
  await fire(el, tdAt(el, rowOf(el, 'x'), 0), 'contextmenu');
  await fire(el, q(el, '[data-item="a"]'), 'click');
  const ctx = clicks[1] as { target: { area: string }; grid: unknown };
  expect(ctx.target.area).toBe('data');
  expect(ctx.grid).toBe(el);
});

test('PIVO-A07-F13 tooltips on hover and focus, Escape, and a cancelable showing event', async () => {
  const el = await grid({
    tooltip: {
      enabled: true,
      showDelay: 0,
      template: (t: { formatted?: string }) => `value ${t.formatted}`,
    },
  });
  const over = new Event('pointerover', { bubbles: true, composed: true });
  tdAt(el, 0, 0).dispatchEvent(over);
  await delay(5);
  await el.updateComplete;
  expect(q(el, '.tip')?.textContent).toContain('value');
  expect(q(el, '.tip')?.getAttribute('role')).toBe('tooltip');
  await keydown(el, 'Escape');
  expect(q(el, '.tip')).toBeNull();
  tdAt(el, 1, 0).dispatchEvent(
    new Event('focusin', { bubbles: true, composed: true }),
  );
  await delay(5);
  await el.updateComplete;
  expect(q(el, '.tip')).not.toBeNull();
  await keydown(el, 'Escape');
  el.addEventListener('war-tooltip-showing', (e) => {
    ((e as CustomEvent).detail as { text: string }).text = 'replaced';
  });
  tdAt(el, 2, 0).dispatchEvent(
    new Event('focusin', { bubbles: true, composed: true }),
  );
  await delay(5);
  await el.updateComplete;
  expect(q(el, '.tip')?.textContent).toBe('replaced');
  await keydown(el, 'Escape');
  el.addEventListener('war-tooltip-showing', (e) => e.preventDefault());
  tdAt(el, 3, 0).dispatchEvent(
    new Event('focusin', { bubbles: true, composed: true }),
  );
  await delay(5);
  await el.updateComplete;
  expect(q(el, '.tip')).toBeNull();
});

test('PIVO-A07-F14 interaction events carry the cell context; dblclick can veto drill-through', async () => {
  const el = await grid({ drillThroughOptions: dt, hoverThrottleMs: 0 });
  const clicks = record(el, 'war-cell-click');
  const hdr = record(el, 'war-header-click');
  const enter = record(el, 'war-cell-pointer-enter');
  const leave = record(el, 'war-cell-pointer-leave');
  await fire(el, tdAt(el, 1, 0), 'click');
  const d = clicks[0]?.detail as {
    area: string;
    rowPath: string[];
    measure: string;
    raw: unknown;
    formatted: string;
  };
  expect(d.area).toBe('data');
  expect(d.rowPath.length).toBeGreaterThan(0);
  expect(d.measure).toBe('v');
  expect(typeof d.formatted).toBe('string');
  await fire(el, trs(el)[0]?.querySelector('th'), 'click');
  expect(hdr).toHaveLength(1);
  el.addEventListener('war-cell-double-click', (e) => e.preventDefault());
  await fire(el, tdAt(el, rowOf(el, 'x'), 0), 'dblclick');
  await tick(el);
  expect(q(el, '.drill')).toBeNull();
  tdAt(el, 0, 0).dispatchEvent(
    new Event('pointerover', { bubbles: true, composed: true }),
  );
  tdAt(el, 1, 0).dispatchEvent(
    new Event('pointerover', { bubbles: true, composed: true }),
  );
  expect(enter).toHaveLength(2);
  expect(leave).toHaveLength(1);
});

test('PIVO-A07-F15 member pinning keeps pinned subtrees first and serializable', async () => {
  const el = await grid({ pinning: { enabled: true } });
  const order = () =>
    trs(el).map((t) =>
      t.querySelector('th')?.textContent?.replace(/[+−]/g, '').trim(),
    );
  expect(order()[0]).toBe('A');
  const pinned = record(el, 'war-member-pinned');
  el.pinMember(['C']);
  await el.updateComplete;
  expect(order()[0]).toBe('C');
  expect(pinned).toHaveLength(1);
  expect(el.getPinnedMembers()).toEqual([['C']]);
  el.setFieldSort('r', { order: 'desc' });
  await el.updateComplete;
  expect(order()[0]).toBe('C');
  el.pinMember(['A']);
  await el.updateComplete;
  expect(order().slice(0, 2)).toEqual(['C', 'x']);
  el.unpinMember(['C']);
  await el.updateComplete;
  expect(el.getPinnedMembers()).toEqual([['A']]);
  expect(JSON.parse(JSON.stringify(el.getPinnedMembers()))).toEqual(
    el.getPinnedMembers(),
  );
});

test('PIVO-A07-F16 member handles: lookup by path and key, validity and events', async () => {
  const el = await grid({ defaultExpandDepth: 1 });
  const m = el.getMember(['A'], 'rows');
  expect(m?.children.map((c) => c.label)).toEqual(['x', 'z']);
  expect(el.getMember(m?.key ?? '', 'rows')?.label).toBe('A');
  expect(m?.isValid).toBe(true);
  expect(m?.parent).toBeNull();
  expect(m?.children[0]?.parent?.label).toBe('A');
  const expanded = record(el, 'war-member-expanded');
  m?.expand();
  await el.updateComplete;
  expect(expanded).toHaveLength(1);
  expect(m?.isExpanded).toBe(true);
  expect(el.getVisibleMembers('rows').map((x) => x.label)).toContain('x');
  expect(el.getMembers('rows').length).toBe(3 + 5);
  el.data = D.filter((r) => r['r'] !== 'A');
  await tick(el);
  expect(m?.isValid).toBe(false);
  expect(el.getMember(['A'], 'rows')).toBeNull();
});

test('PIVO-A07-F17 cell API: lookup, collapsed members, records, flash and ordering', async () => {
  const el = await grid({
    selection: { mode: 'range' },
    defaultExpandDepth: 1,
  });
  const c = el.getCell(['A'], ['2023']);
  expect(c?.value).toBe(5);
  expect(el.getCell(['A', 'x'], ['2023'])).toBeNull();
  expect(
    el.getCell(['A', 'x'], ['2023'], { aggregateCollapsed: true, measure: 'v' })
      ?.value,
  ).toBe(1);
  expect((await c?.getRecords())?.length).toBe(2);
  expect(el.getCellByCoords(0, 0)?.value).toBe(c?.value);
  expect(el.getCellByCoords(99, 0)).toBeNull();
  el.flashCell(0, 0);
  await el.updateComplete;
  expect(tdAt(el, 0, 0).hasAttribute('data-flash')).toBe(true);
  el.scrollToCell(0, 0);
});

test('PIVO-A07-F18 configurable detail grid: columns, sort, search and csv export', async () => {
  const el = await grid({
    drillThroughOptions: {
      enabled: true,
      searchable: true,
      exportCsv: true,
      csvBom: true,
      defaultSort: { field: 'v', direction: 'desc' },
      columns: [
        { field: 'k', header: 'Kind' },
        {
          field: 'v',
          header: 'Value',
          formatter: (v: unknown) => `#${String(v)}`,
        },
      ],
    },
  });
  await el.drillThrough({
    area: 'total',
    rowPath: ['A'],
    colPath: [],
    measure: 'v',
    kind: 'subtotal',
  });
  await tick(el);
  expect(qa(el, '.drill thead th').map((t) => t.textContent?.trim())).toEqual([
    'Kind',
    'Value',
  ]);
  const firstValue = () =>
    qa(el, '.drill tbody tr')[0]?.querySelectorAll('td')[1]?.textContent;
  expect(firstValue()).toBe('#4');
  const search = q<HTMLInputElement>(el, '.drill [data-field="search"]');
  (search as HTMLInputElement).value = 'Z';
  search?.dispatchEvent(new Event('input', { bubbles: true }));
  await el.updateComplete;
  expect(qa(el, '.drill tbody tr')).toHaveLength(1);
  const exported = record(el, 'war-drill-through-export');
  const csv = el.exportDrillThroughCsv();
  expect(csv.startsWith('﻿Kind,Value')).toBe(true);
  expect(csv.split('\n')).toHaveLength(2);
  expect(exported).toHaveLength(1);
  el.closeDrillThrough();
  el.drillThroughOptions = { enabled: true };
  await el.drillThrough({
    area: 'total',
    rowPath: ['A'],
    colPath: [],
    measure: 'v',
    kind: 'subtotal',
  });
  await tick(el);
  expect(qa(el, '.drill thead th').map((t) => t.textContent?.trim())).toEqual([
    'r',
    'k',
    'y',
    'v',
  ]);
});

test('PIVO-A07-F19 async drill-through: provider, abort, timeout, error', async () => {
  const seen: { aborted: boolean; take: number }[] = [];
  const el = await grid({
    drillThroughOptions: {
      enabled: true,
      serverSide: true,
      pageSize: 10,
      dataProvider: (req: {
        signal: AbortSignal;
        take: number;
        query: { rowPath: string[] };
      }) =>
        new Promise((resolve, reject) => {
          const rec = { aborted: false, take: req.take };
          seen.push(rec);
          req.signal.addEventListener('abort', () => {
            rec.aborted = true;
            reject(new Error('aborted'));
          });
          setTimeout(
            () => resolve({ records: [{ r: req.query.rowPath[0] }], total: 1 }),
            20,
          );
        }),
    },
  });
  const t = {
    area: 'data' as const,
    rowPath: ['A'],
    colPath: [] as string[],
    measure: 'v',
    kind: 'value' as const,
  };
  const first = el.drillThrough(t);
  await delay(2);
  const second = el.drillThrough({ ...t, rowPath: ['B'] });
  await Promise.all([first, second]);
  await tick(el);
  expect(seen).toHaveLength(2);
  expect(seen[0]?.aborted).toBe(true);
  expect(seen[0]?.take).toBe(10);
  expect(qa(el, '.drill tbody tr')).toHaveLength(1);
  const err = record(el, 'war-drill-through-error');
  el.drillThroughOptions = {
    enabled: true,
    requestTimeoutMs: 5,
    dataProvider: () => new Promise(() => {}),
  };
  await el.drillThrough(t);
  await tick(el);
  expect((err[0]?.detail as { reason: string }).reason).toBe('timeout');
  expect(q(el, '.drill [role="alert"]')).not.toBeNull();
  el.drillThroughOptions = {
    enabled: true,
    dataProvider: () => Promise.reject(new Error('down')),
  };
  await el.drillThrough(t);
  await tick(el);
  expect((err[1]?.detail as { reason: string }).reason).toBe('error');
});

test('PIVO-A07-F20 focus into a member with breadcrumbs and kept expansion', async () => {
  const el = await grid({
    breadcrumb: { visible: true },
    defaultExpandDepth: 1,
  });
  const changed = record(el, 'war-focus-change');
  el.expandMember('rows', ['A']);
  el.focusMember(['A']);
  await el.updateComplete;
  const labels = trs(el).map((t) =>
    t.querySelector('th')?.textContent?.replace(/[+−]/g, '').trim(),
  );
  expect(labels).not.toContain('B');
  expect(labels).toContain('x');
  expect(el.getFocusPath()).toEqual(['A']);
  expect(changed).toHaveLength(1);
  expect(
    qa(el, '.breadcrumb button').map((b) => b.textContent?.trim()),
  ).toEqual(['All', 'A']);
  await fire(el, q(el, '.breadcrumb [data-crumb="0"]'), 'click');
  expect(el.getFocusPath()).toEqual([]);
  expect(el.isMemberExpanded('rows', ['A'])).toBe(true);
  expect(changed).toHaveLength(2);
});

test('PIVO-A07-F21 interaction state: versioned, path based, tolerant restore, debounced event', async () => {
  const el = await grid({ defaultExpandDepth: 1 });
  el.expandMember('rows', ['A']);
  el.collapseMember('rows', ['B']);
  await el.updateComplete;
  const state = el.getInteractionState();
  expect(state.version).toBe(1);
  expect(JSON.stringify(state)).toContain('"A"');
  const fresh = await grid({ defaultExpandDepth: 1 });
  const changed = record(fresh, 'war-member-expanded');
  const res = fresh.setInteractionState({
    ...state,
    expandedRows: [...state.expandedRows, ['Gone']],
  });
  expect(res.ignored).toEqual([['Gone']]);
  await fresh.updateComplete;
  expect(fresh.isMemberExpanded('rows', ['A'])).toBe(true);
  expect(changed).toHaveLength(0);
  expect(fresh.setInteractionState({ version: 9 }).ok).toBe(false);
  const evs = record(fresh, 'war-interaction-state-change');
  fresh.expandMember('rows', ['C']);
  fresh.collapseMember('rows', ['C']);
  await delay(80);
  expect(evs).toHaveLength(1);
});
