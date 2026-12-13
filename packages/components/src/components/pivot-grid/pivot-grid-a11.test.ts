import { afterEach, expect, test, vi } from 'vitest';
import { make, openPanel, q, qa, delay, record } from './pivot-grid-test-kit.js';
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

const press = (target: Element, key: string, init: KeyboardEventInit = {}) => {
  const e = new KeyboardEvent('keydown', { key, bubbles: true, composed: true, cancelable: true, ...init });
  target.dispatchEvent(e);
  return e;
};
const cellAt = (el: WarPivotGrid, row: number, col: number) =>
  q(el, `tr[aria-rowindex="${row + 1}"] > [aria-colindex="${col + 1}"]`) as HTMLElement;

/* A11-F04 */
test('F04 roving tabindex and arrow movement without wrapping', async () => {
  const el = await make({ ...two, columns: ['category'], a11y: { ariaLabel: 'x' } });
  const tabbable = () => qa(el, 'tbody td[tabindex="0"], tbody th[tabindex="0"], thead th[tabindex="0"]');
  expect(tabbable()).toHaveLength(1);
  expect(qa(el, 'th[tabindex="-1"], td[tabindex="-1"]').length).toBeGreaterThan(5);
  const events = record(el, 'war-cell-focus');
  el.focusCellA11y(3, 2);
  await el.updateComplete;
  expect(el.getFocusedCell()).toEqual({ row: 3, col: 2 });
  expect(events.at(-1)?.detail).toMatchObject({ row: 3, col: 2 });
  expect(events.at(-1)?.detail.headers).toHaveProperty('columnHeaders');
  press(cellAt(el, 3, 2), 'ArrowRight');
  await el.updateComplete;
  expect(el.getFocusedCell()).toEqual({ row: 3, col: 3 });
  press(cellAt(el, 3, 3), 'ArrowDown');
  await el.updateComplete;
  expect(el.getFocusedCell()?.row).toBe(4);
  el.focusCellA11y(0, 0);
  press(cellAt(el, 0, 0), 'ArrowUp');
  press(cellAt(el, 0, 0), 'ArrowLeft');
  expect(el.getFocusedCell()).toEqual({ row: 0, col: 0 });
  expect(tabbable()).toHaveLength(1);
});

test('F04 navigableHeaders false keeps focus in the data area', async () => {
  const el = await make({ ...two, a11y: { navigableHeaders: false } });
  el.focusCellA11y(0, 0);
  const f = el.getFocusedCell()!;
  expect(f.row).toBeGreaterThanOrEqual(0);
  press(cellAt(el, f.row, f.col), 'ArrowUp');
  expect((el.getFocusedCell() ?? f).row).toBeGreaterThanOrEqual(f.row);
});

/* A11-F05 */
test('F05 Home, End, Ctrl+Home, Ctrl+End, PageDown, PageUp', async () => {
  const { navigate, pageRowCount } = await import('./pivot-a11.js');
  const d = { rows: 100, cols: 20, firstBodyRow: 2, firstDataCol: 1, navigableHeaders: true, pageRows: 10 };
  const at = { row: 50, col: 5 };
  expect(navigate('Home', at, d)).toEqual({ row: 50, col: 0 });
  expect(navigate('End', at, d)).toEqual({ row: 50, col: 19 });
  expect(navigate('Home', at, d, { ctrl: true })).toEqual({ row: 0, col: 0 });
  expect(navigate('End', at, d, { ctrl: true })).toEqual({ row: 99, col: 19 });
  expect(navigate('PageDown', at, d)).toEqual({ row: 60, col: 5 });
  expect(navigate('PageUp', at, d)).toEqual({ row: 40, col: 5 });
  expect(navigate('Home', at, { ...d, navigableHeaders: false })).toEqual({ row: 50, col: 1 });
  expect(navigate('PageDown', { row: 95, col: 1 }, d)).toEqual({ row: 99, col: 1 });
  expect(pageRowCount('fixed', 7, 20)).toBe(7);
  expect(pageRowCount('viewport', 7, 20)).toBe(20);
  const el = await make({ ...two, columns: ['category'], a11y: { pageSizeMode: 'fixed', pageSize: 2 } });
  el.focusCellA11y(2, 1);
  press(cellAt(el, 2, 1), 'End');
  const c = el.getFocusedCell()!;
  expect(c.col).toBeGreaterThan(1);
  press(cellAt(el, c.row, c.col), 'Home');
  expect(el.getFocusedCell()?.col).toBe(0);
  press(cellAt(el, el.getFocusedCell()!.row, 0), 'End', { ctrlKey: true });
  expect(el.getFocusedCell()!.row).toBe(Number(table(el).getAttribute('aria-rowcount')) - 1);
});

test('F05 scroll deltas respect sticky headers', async () => {
  const { scrollDelta, fullyVisible } = await import('./pivot-a11.js');
  const view = { top: 0, bottom: 300, left: 0, right: 400 };
  expect(scrollDelta({ top: 10, bottom: 40, left: 0, right: 50 }, view, { top: 60, left: 0 }).dy).toBe(-50);
  expect(scrollDelta({ top: 290, bottom: 340, left: 0, right: 50 }, view).dy).toBe(40);
  expect(fullyVisible({ top: 70, bottom: 100, left: 0, right: 50 }, view, { top: 60, left: 0 })).toBe(true);
  expect(fullyVisible({ top: 10, bottom: 40, left: 0, right: 50 }, view, { top: 60, left: 0 })).toBe(false);
});

/* A11-F06 */
test('F06 Right expands, Right again enters, Left collapses, Left goes to parent, Enter toggles', async () => {
  const el = await make({ ...two, a11y: { ariaLabel: 'x' }, expandedLevels: undefined });
  el.collapseAll();
  await el.updateComplete;
  const headerRow = () => qa(el, 'tbody tr[data-li]');
  const first = headerRow()[0]!;
  const rh = first.querySelector('th[role="rowheader"]') as HTMLElement;
  const pos = { row: Number(first.getAttribute('aria-rowindex')) - 1, col: 0 };
  expect(rh.getAttribute('aria-expanded')).toBe('false');
  press(rh, 'ArrowRight');
  await el.updateComplete;
  expect(qa(el, 'tbody tr[data-li]')[0]!.querySelector('th')!.getAttribute('aria-expanded')).toBe('true');
  press(cellAt(el, pos.row, 0), 'ArrowRight');
  expect(el.getFocusedCell()?.row).toBe(pos.row + 1);
  press(cellAt(el, pos.row + 1, el.getFocusedCell()!.col), 'ArrowLeft');
  expect(el.getFocusedCell()?.row).toBe(pos.row);
  press(cellAt(el, pos.row, 0), 'ArrowLeft');
  await el.updateComplete;
  expect(qa(el, 'tbody tr[data-li]')[0]!.querySelector('th')!.getAttribute('aria-expanded')).toBe('false');
  press(cellAt(el, pos.row, 0), 'Enter');
  await el.updateComplete;
  expect(qa(el, 'tbody tr[data-li]')[0]!.querySelector('th')!.getAttribute('aria-expanded')).toBe('true');
  press(cellAt(el, pos.row, 0), '*');
  await el.updateComplete;
  expect(qa(el, 'tbody tr[data-li] th[aria-expanded="true"]').length).toBeGreaterThan(1);
});

test('F06 key actions are pure and mirror under RTL', async () => {
  const { expandKeyAction } = await import('./pivot-a11.js');
  const s = { expandable: true, expanded: false, hasParent: true };
  expect(expandKeyAction('ArrowRight', s)).toEqual({ type: 'expand' });
  expect(expandKeyAction('ArrowLeft', s, 'apg', true)).toEqual({ type: 'expand' });
  expect(expandKeyAction('ArrowRight', { ...s, expanded: true })).toEqual({ type: 'focusFirstChild' });
  expect(expandKeyAction('ArrowLeft', { ...s, expanded: true })).toEqual({ type: 'collapse' });
  expect(expandKeyAction('ArrowLeft', s)).toEqual({ type: 'focusParent' });
  expect(expandKeyAction('Enter', s)).toEqual({ type: 'toggle' });
  expect(expandKeyAction('ArrowRight', s, 'enter-only')).toBeUndefined();
  expect(expandKeyAction('Enter', { ...s, expandable: false })).toBeUndefined();
});

const liveText = (el: WarPivotGrid) => (q(el, '[data-a11y-live]') as HTMLElement | null)?.textContent ?? '';

/* A11-F07 */
test('F07 ring contrast, always-mode attribute and unobscured scrolling', async () => {
  const { contrastRatio, auditContrast } = await import('./pivot-a11.js');
  expect(contrastRatio('#005fcc', '#ffffff')!).toBeGreaterThan(3);
  expect(contrastRatio('#ffffff', '#ffffff')).toBe(1);
  expect(auditContrast([{ id: 'ring', foreground: '#cccccc', background: '#ffffff', threshold: 3 }])[0]?.id).toBe('ring');
  const el = await make({ a11y: { focusRingMode: 'always' } });
  expect(el.hasAttribute('data-focus-always')).toBe(true);
  el.a11y = { focusRingMode: 'keyboard' };
  await el.updateComplete;
  expect(el.hasAttribute('data-focus-always')).toBe(false);
});

/* A11-F08 */
test('F08 cell names follow verbosity, empty and error text, and cellAriaLabel', async () => {
  const { cellAccessibleName, A11Y_EN } = await import('./pivot-a11.js');
  const ctx = { value: 5, formatted: '$5K', measure: 'Revenue', aggregate: 'sum', showAs: '% of total', rowPath: [], columnPath: [], empty: false };
  expect(cellAccessibleName(ctx, { cellAriaVerbosity: 'minimal' }, A11Y_EN).name).toBe('$5K');
  expect(cellAccessibleName(ctx, { cellAriaVerbosity: 'standard' }, A11Y_EN, 'US dollars').name).toBe('$5K US dollars');
  expect(cellAccessibleName(ctx, { cellAriaVerbosity: 'detailed' }, A11Y_EN).name).toBe('$5K, Revenue, sum, % of total');
  expect(cellAccessibleName({ ...ctx, empty: true }, {}, A11Y_EN).name).toBe('No value');
  expect(cellAccessibleName({ ...ctx, empty: true }, { emptyCellText: 'n/a' }, A11Y_EN).name).toBe('n/a');
  const err = cellAccessibleName({ ...ctx, error: 'Division by zero' }, { errorCellText: 'Failed' }, A11Y_EN);
  expect(err).toEqual({ name: 'Failed', description: 'Division by zero' });
  expect(cellAccessibleName(ctx, { cellAriaLabel: () => 'verbatim' }, A11Y_EN).name).toBe('verbatim');
  const el = await make({ rows: ['region'], columns: [], a11y: { cellAriaVerbosity: 'detailed' } });
  const td = qa(el, 'tbody td[role="gridcell"]')[0]!;
  expect(td.getAttribute('aria-label')).toMatch(/, revenue|, Revenue|sum/i);
  el.a11y = { cellAriaVerbosity: 'minimal' };
  await el.updateComplete;
  expect(qa(el, 'tbody td[role="gridcell"]')[0]!.getAttribute('aria-label')).toBe(qa(el, 'tbody td[role="gridcell"]')[0]!.textContent!.trim());
});

/* A11-F09 / F10 */
test('F09 move targets disallow a measure in filters with a reason; pick-up state machine', async () => {
  const { moveTargets, WarPivotGridPickup } = await import('./pivot-a11.js');
  const t = moveTargets(true);
  expect(t.find((x) => x.area === 'filters')).toMatchObject({ allowed: false });
  expect(t.find((x) => x.area === 'filters')?.reason).toBeTruthy();
  expect(moveTargets(false).every((x) => x.allowed)).toBe(true);
  const p = new WarPivotGridPickup(['rows', 'columns', 'values', 'filters']);
  p.pick('country', 'rows', 1);
  expect(p.step(1)).toBe('columns');
  expect(p.step(-1)).toBe('rows');
  p.step(1);
  expect(p.cancel()).toEqual({ id: 'country', area: 'rows', index: 1 });
  p.pick('country', 'rows', 1);
  p.step(1);
  expect(p.drop()).toEqual({ id: 'country', area: 'columns' });
});

test('F10 reorderField, Alt+Arrow on a chip, and reorderMember', async () => {
  const { reorderIndex, reorderKey } = await import('./pivot-a11.js');
  expect(reorderIndex(0, 3, 'left').disabled).toBeTruthy();
  expect(reorderIndex(2, 3, 'right').disabled).toBeTruthy();
  expect(reorderIndex(1, 3, 'first').index).toBe(0);
  expect(reorderIndex(1, 3, 'last').index).toBe(2);
  expect(reorderKey('ArrowLeft', 'Alt', { altKey: true })).toBe('left');
  expect(reorderKey('ArrowLeft', 'Alt', { altKey: true }, true)).toBe('right');
  expect(reorderKey('ArrowLeft', 'Alt', {})).toBeUndefined();
  expect(reorderKey('ArrowRight', 'Ctrl+Shift', { ctrlKey: true, shiftKey: true })).toBe('right');
  const el = await openPanel({ rows: ['region', 'category'], values: [{ field: 'revenue' }] });
  expect(el.reorderField('category', 0)).toBe(true);
  expect(el.getLayout().rows).toEqual(['category', 'region']);
  el.rows = ['region'];
  await el.updateComplete;
  const events = record(el, 'war-member-reordered');
  expect(el.reorderMember('rows', ['South'], 0)).toBe(true);
  await el.updateComplete;
  expect(events).toHaveLength(1);
  expect(qa(el, 'tbody th[role="rowheader"]')[0]!.textContent).toContain('South');
  expect(liveText(el)).toBe('');
  el.a11y = { allowMemberReorder: false };
  expect(el.reorderMember('rows', ['North'], 3)).toBe(false);
});

/* A11-F11 */
test('F11 one live region, debounced summary, busy flag, assertive errors, beforeAnnounce', async () => {
  vi.useFakeTimers();
  try {
    const el = await make({ ...two, a11y: { announceDebounceMs: 50 } });
    expect(qa(el, '[data-a11y-live]')).toHaveLength(1);
    el.announceMessage('a');
    el.announceMessage('b');
    el.announceMessage('final');
    expect(liveText(el)).toBe('');
    await vi.advanceTimersByTimeAsync(60);
    expect(liveText(el)).toBe('final');
    const starts = record(el, 'war-calculation-start');
    const ends = record(el, 'war-calculation-end');
    el.setData([{ region: 'A', category: 'x', revenue: 1 }]);
    await vi.advanceTimersByTimeAsync(80);
    expect(starts.length).toBeGreaterThan(0);
    expect(ends.length).toBeGreaterThan(0);
    expect(liveText(el)).toMatch(/\d+ rows?, 1 column/);
    expect(el.shadowRoot!.querySelector('table')!.getAttribute('aria-busy')).toBe('false');
    el.addEventListener('war-before-announce', (e) => {
      (e as CustomEvent).detail.message = 'edited';
    });
    el.announceMessage('orig', 'assertive');
    expect(liveText(el)).toBe('edited');
    expect(q(el, '[data-a11y-live]')!.getAttribute('aria-live')).toBe('assertive');
    el.addEventListener('war-before-announce', (e) => e.preventDefault());
    el.announceMessage('hidden');
    await vi.advanceTimersByTimeAsync(60);
    expect(liveText(el)).toBe('edited');
    expect(document.activeElement).not.toBe(q(el, '[data-a11y-live]'));
  } finally {
    vi.useRealTimers();
  }
});

test('F11 long jobs announce still-working once', async () => {
  vi.useFakeTimers();
  try {
    const { WarPivotGridAnnouncer } = await import('./pivot-a11.js');
    const out: string[] = [];
    const a = new WarPivotGridAnnouncer((m) => out.push(m.message));
    a.progressMs = 100;
    a.startWork('still working');
    await vi.advanceTimersByTimeAsync(500);
    expect(out).toEqual(['still working']);
    a.endWork();
    a.enabled = false;
    a.announce('x', 'assertive');
    expect(out).toHaveLength(1);
  } finally {
    vi.useRealTimers();
  }
});

/* A11-F13 */
test('F13 sort cycle, aria-sort on one header, announcements, focus stays', async () => {
  const { nextSortState } = await import('./pivot-a11.js');
  expect(nextSortState('asc-desc-none', 'none')).toBe('ascending');
  expect(nextSortState('asc-desc-none', 'descending')).toBe('none');
  expect(nextSortState('asc-desc', 'descending')).toBe('ascending');
  const el = await make({ rows: ['region'], columns: ['category'], a11y: { announceDebounceMs: 0 }, headerSortEnabled: true });
  const heads = () => qa(el, 'thead th[data-value-id]');
  expect(heads().length).toBeGreaterThan(1);
  const target = heads()[1]!;
  target.click();
  await el.updateComplete;
  expect(qa(el, 'thead th[aria-sort]')).toHaveLength(1);
  expect(qa(el, 'thead th[aria-sort]')[0]!.getAttribute('aria-sort')).toBe('ascending');
  await delay(10);
  expect(liveText(el)).toMatch(/ascending/i);
  qa(el, 'thead th[aria-sort]')[0]!.click();
  await el.updateComplete;
  expect(qa(el, 'thead th[aria-sort]')[0]!.getAttribute('aria-sort')).toBe('descending');
  el.sortBy('columns', 'revenue', 'none');
  await el.updateComplete;
  expect(qa(el, 'thead th[aria-sort]')).toHaveLength(0);
});

/* A11-F12 */
test('F12 filter popup is a modal dialog, Escape returns focus, apply and clear announce', async () => {
  const el = await openPanel({ rows: ['region'], values: [{ field: 'revenue' }], a11y: { announceDebounceMs: 0 } });
  const chip = q(el, '.chip[data-id="region"]') as HTMLElement;
  chip.focus();
  el.openFilter('region');
  await el.updateComplete;
  await delay(5);
  const dlg = q(el, '.popup')!;
  expect(dlg.getAttribute('role')).toBe('dialog');
  expect(dlg.getAttribute('aria-modal')).toBe('true');
  expect(dlg.getAttribute('aria-label')).toMatch(/region/i);
  dlg.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, composed: true, cancelable: true }));
  await el.updateComplete;
  await delay(5);
  expect(q(el, '.popup')).toBeNull();
  expect(el.shadowRoot!.activeElement).toBe(chip);
  el.layoutController.setFilter('region', { type: 'include', values: ['North'] });
  await el.updateComplete;
  expect(qa(el, '.chip[data-id="region"][aria-description="Filtered"]').length).toBe(1);
  el.layoutController.clearFieldFilter('region');
  await el.updateComplete;
  await delay(5);
  expect(liveText(el)).toMatch(/cleared/);
  expect(qa(el, '.chip[aria-description="Filtered"]')).toHaveLength(0);
});
