import { afterEach, expect, test, vi } from 'vitest';
import {
  buildFieldTree,
  searchFieldTree,
  flattenTree,
} from './pivot-field-tree.js';
import {
  deepFreeze,
  delay,
  drag,
  key,
  make,
  openPanel,
  q,
  qa,
  record,
  sales,
  zoneIds,
} from './pivot-grid-test-kit.js';

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

const warnSpy = () =>
  vi.spyOn(console, 'warn').mockImplementation(() => undefined);

test('PIVO-A02-F01 field list opens, closes and docks; disabled is a no-op with a warning', async () => {
  const warn = warnSpy();
  const off = await make({ fieldList: { enabled: false } });
  expect(q(off, '[data-action="open-field-list"]')).toBeNull();
  off.showFieldList();
  await off.updateComplete;
  expect(q(off, '.field-list')).toBeNull();
  expect(warn).toHaveBeenCalled();
  const el = await make({ fieldList: { enabled: true } });
  const changes = record(el, 'war-field-list-visible-change');
  q(el, '[data-action="open-field-list"]')?.click();
  await el.updateComplete;
  expect(changes.map((c) => c.detail as unknown)).toEqual([true]);
  const panel = q(el, '.field-list');
  expect(panel?.getAttribute('data-mode')).toBe('docked');
  // docked: the panel sits beside the grid in the same workspace, so the grid shrinks
  expect(panel?.parentElement).toBe(q(el, '.workspace'));
  expect(q(el, '.workspace > .main')).not.toBeNull();
  q(el, '[data-action="close"]')?.click();
  await el.updateComplete;
  expect(changes.map((c) => c.detail as unknown)).toEqual([true, false]);
  el.hideFieldList();
  expect(changes).toHaveLength(2); // no duplicate event
  // position end in RTL uses the logical side: the panel is placed by flow direction
  const rtl = await make({
    fieldList: { enabled: true, position: 'end', visible: true },
  });
  rtl.setAttribute('dir', 'rtl');
  rtl.showFieldList();
  await rtl.updateComplete;
  expect(q(rtl, '.field-list')?.getAttribute('data-position')).toBe('end');
  const css = Object.values(
    import.meta.glob<string>('./pivot-grid-styles.ts', {
      query: '?raw',
      import: 'default',
      eager: true,
    }),
  ).join('');
  expect(css).not.toMatch(/\b(left|right)\s*:/);
});

test('PIVO-A02-F02 drag and drop between zones keeps one zone per field; Esc cancels; touch long press', async () => {
  const el = await openPanel();
  await drag(el, 'region', 'rows');
  expect(el.getLayout().rows).toEqual(['region']);
  const info = el.layoutController.model.fieldInfo('region');
  expect(info).toMatchObject({ area: 'rows', areaIndex: 0 });
  await drag(el, 'category', 'rows', 0);
  expect(el.getLayout().rows).toEqual(['category', 'region']);
  expect(el.layoutController.model.fieldInfo('category')).toMatchObject({
    area: 'rows',
    areaIndex: 0,
  });
  const drops = record(el, 'war-field-drop');
  const starts = record(el, 'war-field-drag-start');
  await drag(el, 'region', 'columns');
  expect(el.getLayout()).toMatchObject({
    rows: ['category'],
    columns: ['region'],
  });
  expect(starts.length).toBeGreaterThan(0);
  expect(drops.at(-1)?.detail).toMatchObject({
    field: 'region',
    area: 'columns',
  });
  // Esc cancels
  q(el, '[data-field="units"]')?.dispatchEvent(
    new Event('dragstart', { bubbles: true }),
  );
  await key(el, el, 'Escape');
  q(el, '.zone[data-zone="filters"]')?.dispatchEvent(
    new Event('drop', { bubbles: true, cancelable: true }),
  );
  await el.updateComplete;
  expect(el.getLayout().filters).toEqual([]);
  // touch: long press of 300 ms or less starts the drag
  vi.useFakeTimers();
  const item = q(el, '[data-field="units"]');
  item?.dispatchEvent(
    Object.assign(new Event('pointerdown', { bubbles: true }), {
      pointerType: 'touch',
    }),
  );
  await vi.advanceTimersByTimeAsync(300);
  q(el, '.zone[data-zone="filters"]')?.dispatchEvent(
    Object.assign(new Event('pointerup', { bubbles: true }), {
      pointerType: 'touch',
    }),
  );
  await el.updateComplete;
  expect(el.getLayout().filters).toEqual(['units']);
});

test('PIVO-A02-F03 reordering keeps contiguous indexes and drives the header order', async () => {
  const el = await openPanel({
    rows: ['region', 'category', 'customerId'],
    values: [{ field: 'revenue' }],
  });
  const reorders = record(el, 'war-field-reorder');
  await drag(el, 'customerId', 'rows', 0);
  expect(el.getLayout().rows).toEqual(['customerId', 'region', 'category']);
  const infos = el
    .getLayout()
    .rows.map((id) => el.layoutController.model.fieldInfo(id)?.areaIndex);
  expect(infos).toEqual([0, 1, 2]);
  expect(reorders[0]?.detail).toEqual({
    field: 'customerId',
    oldIndex: 2,
    newIndex: 0,
  });
  expect(el.rows).toEqual(['customerId', 'region', 'category']);
  expect(el.result?.rowTree.children[0]?.level).toBe('customerId');
  expect(q(el, 'thead .corner')?.textContent).toContain(
    'customerId / region / category',
  );
});

test('PIVO-A02-F04 search is case and diacritic insensitive, opens folders and restores state', async () => {
  vi.useFakeTimers();
  const fields = [
    { name: 'a', caption: 'Café sales', displayFolder: 'Sales' },
    { name: 'b', caption: 'Cost', displayFolder: 'Finance\\Costs' },
    { name: 'c', caption: 'Region' },
  ];
  const el = await make(
    {
      fields: fields.map((f) => ({
        name: f.name,
        caption: f.caption,
        displayFolder: f.displayFolder,
      })),
      fieldList: { enabled: true, search: { debounceMs: 100 } },
    },
    [{ a: 1, b: 2, c: 'x' }],
  );
  el.showFieldList();
  await el.updateComplete;
  const searches = record(el, 'war-field-search');
  const search = q<HTMLInputElement>(el, '[role="searchbox"]');
  const type = async (v: string) => {
    if (search) search.value = v;
    search?.dispatchEvent(new Event('input'));
    await vi.advanceTimersByTimeAsync(50);
    expect(searches.at(-1)?.detail).not.toMatchObject({ query: v });
    await vi.advanceTimersByTimeAsync(60);
    await el.updateComplete;
  };
  expect(qa(el, '[data-field]').map((n) => n.dataset['field'])).toEqual(['c']);
  await type('CAFE');
  expect(searches.at(-1)?.detail).toEqual({ query: 'CAFE', count: 1 });
  expect(qa(el, '[data-field]').map((n) => n.dataset['field'])).toEqual(['a']);
  expect(q(el, '[data-folder="Sales"]')?.getAttribute('aria-expanded')).toBe(
    'true',
  );
  await type('');
  expect(q(el, '[data-folder="Sales"]')?.getAttribute('aria-expanded')).toBe(
    'false',
  );
  // pure search: startsWith mode and nested folders
  const tree = buildFieldTree(
    fields.map((f) => ({
      name: f.name,
      caption: f.caption,
      displayFolder: f.displayFolder,
    })),
  );
  expect(searchFieldTree(tree, 'ost', { mode: 'startsWith' }).count).toBe(0);
  const hit = searchFieldTree(tree, 'cost');
  expect(hit.folders).toEqual(new Set(['Finance', 'Finance/Costs']));
  expect(searchFieldTree(tree, 'b', { matchDataField: true }).count).toBe(1);
});

test('PIVO-A02-F05 display folders nest, merge, hold only selectable fields and report toggles', async () => {
  const tree = buildFieldTree(
    [
      { name: 'a', caption: 'A', displayFolder: 'X\\Y\\Z' },
      { name: 'b', caption: 'B', displayFolder: 'X\\Y' },
      { name: 'c', caption: 'C', displayFolder: 'X\\Y\\Z' },
      { name: 'd', caption: 'D' },
    ],
    { sort: 'asc' },
  );
  const folders = flattenTree(tree, () => true).filter(
    (r) => r.node.kind === 'folder',
  );
  expect(folders.map((f) => [f.node.id, f.depth])).toEqual([
    ['X', 0],
    ['X/Y', 1],
    ['X/Y/Z', 2],
  ]);
  const custom = buildFieldTree(
    [{ name: 'a', caption: 'A', displayFolder: 'P/Q' }],
    { separator: '/' },
  );
  expect(custom[0]?.children[0]?.id).toBe('P/Q');
  const el = await make({
    fieldList: { enabled: true, expandFoldersByDefault: true },
    fields: [{ name: 'revenue', displayFolder: 'Money' }],
  });
  el.showFieldList();
  await el.updateComplete;
  const toggles = record(el, 'war-folder-toggle');
  const folder = q(el, '[data-folder="Money"]');
  expect(folder?.querySelector('input')).toBeNull();
  expect(qa(el, '.tree-item.field input').length).toBeGreaterThan(0);
  folder?.click();
  await el.updateComplete;
  expect(toggles[0]?.detail).toEqual({ path: 'Money', expanded: false });
});

test('PIVO-A02-F06 caption edits update every occurrence, can be canceled and are text only', async () => {
  const warn = warnSpy();
  const el = await openPanel({
    rows: ['region'],
    values: [{ field: 'revenue' }],
    groupingBar: { enabled: true },
    fieldList: { allowCaptionEdit: true },
  });
  const changed = record(el, 'war-field-caption-changed');
  expect(el.setFieldCaption('region', 'Sales <b>Region</b>')).toBe(true);
  await el.updateComplete;
  const occurrences = qa(el, '.chip-label, .tree-item').filter((n) =>
    n.textContent?.includes('Sales <b>Region</b>'),
  );
  expect(occurrences.length).toBeGreaterThanOrEqual(3); // zone, bar, tree
  expect(el.shadowRoot?.querySelector('.chip b')).toBeNull();
  expect(changed).toHaveLength(1);
  el.addEventListener('war-field-caption-changing', (e) => e.preventDefault());
  expect(el.setFieldCaption('region', 'Nope')).toBe(false);
  expect(el.layoutController.captionOf('region')).toBe('Sales <b>Region</b>');
  el.resetCaption('region');
  expect(el.layoutController.captionOf('region')).toBe('region');
  // double click edits inline
  const chip = q(el, '.zone[data-zone="rows"] .chip-label');
  chip?.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
  await el.updateComplete;
  expect(q(el, '.caption-input')).not.toBeNull();
  // duplicate captions warn
  const dup = await openPanel({});
  dup.addEventListener('war-field-caption-changing', () => undefined);
  dup.setFieldCaption('region', 'category');
  expect(
    warn.mock.calls.some((c) => String(c.at(-1)).includes('share the caption')),
  ).toBe(true);
});

test('PIVO-A02-F07 deferred updates stage changes until applied, then fire one layoutChanged', async () => {
  const el = await openPanel({
    fieldList: { updateMode: 'deferred', showUpdateModeToggle: true },
    values: [{ field: 'revenue' }],
  });
  const changed = record(el, 'war-layout-changed');
  const pending = record(el, 'war-pending-layout-change');
  const computes = () => el.getPerformanceReport()?.computes ?? 0;
  const before = computes();
  el.moveField('region', 'rows');
  el.moveField('category', 'columns');
  await el.updateComplete;
  expect(el.hasPendingLayout()).toBe(true);
  expect(pending.length).toBe(2);
  expect(computes()).toBe(before);
  expect(el.rows).toEqual([]);
  expect(zoneIds(el, 'rows')).toEqual(['region']); // the panel shows the staged layout
  el.applyPendingLayout();
  await el.updateComplete;
  expect(changed).toHaveLength(1);
  expect(el.hasPendingLayout()).toBe(false);
  expect(el.rows).toEqual(['region']);
  expect(computes()).toBe(before + 1);
  // discard
  el.moveField('units', 'rows');
  el.discardPendingLayout();
  expect(el.hasPendingLayout()).toBe(false);
  // switching to immediate with pending changes asks first
  el.moveField('units', 'rows');
  await el.updateComplete;
  const toggle = q<HTMLInputElement>(el, '[data-action="defer"]');
  if (toggle) toggle.checked = false;
  toggle?.dispatchEvent(new Event('change'));
  await el.updateComplete;
  expect(q(el, '[role="alertdialog"]')).not.toBeNull();
  q(el, '[data-action="confirm-apply"]')?.click();
  await el.updateComplete;
  expect(el.rows).toEqual(['region', 'units']);
  expect(el.fieldList?.updateMode).toBe('immediate');
});

test('PIVO-A02-F08 keyboard moving: menu, grab mode, announcements, focus and allowed areas', async () => {
  const el = await openPanel({
    rows: ['region'],
    values: [{ field: 'revenue' }],
    fields: [{ name: 'region', allowedAreas: ['rows', 'columns'] }],
  });
  const chip = () => q(el, '.zone[data-zone="rows"] .chip[data-id="region"]');
  chip()?.focus();
  await key(el, chip(), 'Enter');
  const items = qa<HTMLButtonElement>(el, '[role="menuitem"]');
  expect(items.find((i) => i.dataset['move'] === 'values')?.disabled).toBe(
    true,
  );
  expect(items.find((i) => i.dataset['move'] === 'columns')?.disabled).toBe(
    false,
  );
  items.find((i) => i.dataset['move'] === 'columns')?.click();
  await el.updateComplete;
  expect(el.getLayout().columns).toEqual(['region']);
  expect(el.shadowRoot?.activeElement?.getAttribute('data-id')).toBe('region');
  // grab mode
  const moved = q(el, '.zone[data-zone="columns"] .chip[data-id="region"]');
  await key(el, moved, ' ');
  expect(q(el, '.live')?.textContent).toContain('picked up');
  await key(el, moved, 'ArrowLeft');
  expect(q(el, '.live')?.textContent).toContain('Rows');
  await key(el, moved, ' ');
  expect(el.getLayout().rows).toEqual(['region']);
  expect(q(el, '.live')?.textContent).toContain('dropped');
  // Esc cancels a grab
  const again = q(el, '.zone[data-zone="rows"] .chip[data-id="region"]');
  await key(el, again, ' ');
  await key(el, again, 'Escape');
  expect(q(el, '.live')?.textContent).toContain('canceled');
  expect(el.getLayout().rows).toEqual(['region']);
  // up and down from the menu reorder
  await el.updateComplete;
  el.moveField('category', 'rows');
  await el.updateComplete;
  await key(
    el,
    q(el, '.zone[data-zone="rows"] .chip[data-id="category"]'),
    'Enter',
  );
  qa(el, '[role="menuitem"]')
    .find((i) => i.dataset['shift'] === '-1')
    ?.click();
  await el.updateComplete;
  expect(el.getLayout().rows).toEqual(['category', 'region']);
});

test('PIVO-A02-F09 area rules apply to drag, keyboard and the API alike', async () => {
  const warn = warnSpy();
  const el = await openPanel({
    rows: ['region'],
    values: [{ field: 'revenue' }],
    fields: [
      { name: 'revenue', allowedAreas: ['values'] },
      { name: 'customerId', allowRemove: false },
      { name: 'region' },
      { name: 'category' },
    ],
    fieldList: { areaLimits: { columns: 1 } },
  });
  const changed = record(el, 'war-layout-changed');
  await drag(el, 'revenue', 'rows');
  expect(el.getLayout().rows).toEqual(['region']);
  expect(changed).toHaveLength(0);
  expect(el.moveField('revenue', 'columns')).toBe(false);
  expect(warn).toHaveBeenCalled();
  expect(el.moveField('category', 'columns')).toBe(true);
  expect(el.moveField('units', 'columns')).toBe(false); // limit of one
  el.moveField('customerId', 'rows');
  expect(el.removeField('customerId').ok).toBe(false);
  // a listener can reject a drop and supply a message shown inline
  el.addEventListener('war-field-drop-validating', (e) => {
    ((e as CustomEvent).detail as { message: string }).message = 'Not today';
    e.preventDefault();
  });
  await drag(el, 'units', 'filters');
  expect(q(el, '.message')?.textContent).toContain('Not today');
  expect(el.getLayout().filters).toEqual([]);
});

test('PIVO-A02-F10 grouping bar shows chips in order and obeys the same rules', async () => {
  const el = await make({
    rows: ['region', 'category'],
    columns: [],
    values: [{ field: 'revenue' }],
    groupingBar: { enabled: true, areas: ['rows', 'values'] },
    fieldList: { enabled: true },
    fields: [
      { name: 'revenue', allowedAreas: ['values'] },
      { name: 'region' },
      { name: 'category' },
    ],
  });
  const ids = (a: string) =>
    qa(el, `.bar-zone[data-zone="${a}"] .chip`).map((c) => c.dataset['id']);
  expect(ids('rows')).toEqual(['region', 'category']);
  expect(q(el, '.bar-zone[data-zone="columns"]')).toBeNull();
  expect(el.getLayout().columns).toEqual([]); // hidden areas keep their fields
  el.moveField('region', 'columns');
  await el.updateComplete;
  expect(ids('rows')).toEqual(['category']);
  expect(el.getLayout().columns).toEqual(['region']);
  const clicks = record(el, 'war-chip-click');
  q(el, '.bar-zone[data-zone="rows"] .chip')?.click();
  expect(clicks[0]?.detail).toMatchObject({ id: 'category', area: 'rows' });
  el.showFieldList();
  await el.updateComplete;
  const changed = record(el, 'war-layout-changed');
  await drag(el, 'revenue', 'rows', undefined, true);
  expect(changed).toHaveLength(0);
  expect(el.layoutController.message).toContain('not allowed');
  expect(q(el, '.grouping-bar')).not.toBeNull();
});

test('PIVO-A02-F11 field list and grouping bar stay in sync over 50 random moves', async () => {
  const el = await openPanel({
    groupingBar: { enabled: true },
    rows: ['region'],
    values: [{ field: 'revenue' }],
  });
  let seed = 7;
  const rnd = (n: number) =>
    (seed = (seed * 1103515245 + 12345) & 0x7fffffff) % n;
  const fields = ['region', 'category', 'customerId', 'units', 'id'];
  const areas = ['rows', 'columns', 'filters', 'values'] as const;
  for (let i = 0; i < 50; i += 1) {
    const f = fields[rnd(fields.length)] as string;
    const a = areas[rnd(areas.length)] as (typeof areas)[number];
    if (i % 2) await drag(el, f, a, undefined, rnd(2) === 0);
    else el.moveField(f, a, rnd(3));
    await el.updateComplete;
    for (const area of areas) {
      const model = el.layoutController.model.areaIds(area);
      expect(zoneIds(el, area)).toEqual(model);
      expect(zoneIds(el, area, true)).toEqual(model);
    }
    expect(el.rows).toEqual(el.getLayout().rows);
  }
  // cross surface drag equals same-surface drag
  const drops = record(el, 'war-field-drop');
  await drag(el, 'units', 'columns');
  await drag(el, 'units', 'rows', undefined, true);
  expect(Object.keys(drops[0]?.detail as object)).toEqual(
    Object.keys(drops[1]?.detail as object),
  );
  // deferred mode: both surfaces show the staged layout, the grid shows the applied one
  el.moveField('region', 'rows');
  el.fieldList = { ...el.fieldList, enabled: true, updateMode: 'deferred' };
  el.moveField('region', 'filters');
  await el.updateComplete;
  expect(zoneIds(el, 'filters')).toEqual(zoneIds(el, 'filters', true));
  expect(zoneIds(el, 'filters')).toContain('region');
  expect(el.rows).toContain('region');
});

test('PIVO-A02-F12 member filter popup is virtualised, subset select-all, exclude semantics, persists', async () => {
  const many = Array.from({ length: 50000 }, (_, i) => ({
    code: `m${String(i).padStart(5, '0')}`,
    v: 1,
  }));
  const el = await make(
    {
      rows: [],
      values: [{ field: 'v' }],
      fieldList: { enabled: true },
      groupingBar: { enabled: true },
    },
    many.slice(0, 50),
  );
  el.setData(many);
  await el.updateComplete;
  const t0 = performance.now();
  el.openFieldFilter('code');
  await el.updateComplete;
  expect(performance.now() - t0).toBeLessThan(2000);
  expect(qa(el, '.popup .member').length).toBeLessThan(60);
  // select-all applies to the searched subset only
  const input = q<HTMLInputElement>(el, '.popup-search');
  if (input) input.value = 'm0000';
  input?.dispatchEvent(new Event('input'));
  await el.updateComplete;
  const members = el.layoutController.popupMembers();
  expect(members.length).toBe(10);
  const popup = el.layoutController.popup;
  popup?.selected.clear();
  const all = q<HTMLInputElement>(el, '[data-action="select-all"]');
  if (all) all.checked = true;
  all?.dispatchEvent(new Event('change'));
  expect(popup?.selected.size).toBe(10);
  const changes = record(el, 'war-field-filter-changed');
  q(el, '[data-action="filter-apply"]')?.click();
  await el.updateComplete;
  expect(changes[0]?.detail).toMatchObject({
    field: 'code',
    filter: { type: 'include' },
  });
  expect(el.getCellValue([], [])).toBe(10);
  // exclude type keeps later members
  el.clearFieldFilter('code');
  const small = await openPanel({
    rows: ['region'],
    values: [{ field: 'revenue' }],
    groupingBar: { enabled: true },
  });
  small.openFieldFilter('region');
  await small.updateComplete;
  small.layoutController.popup?.selected.delete('North');
  if (small.layoutController.popup)
    small.layoutController.popup.type = 'exclude';
  q(small, '[data-action="filter-apply"]')?.click();
  await small.updateComplete;
  expect(small.result?.rowTree.children.map((c) => c.key)).not.toContain(
    'North',
  );
  small.setData([...sales(8), { ...sales(1)[0], region: 'Arctic' }]);
  await small.updateComplete;
  expect(small.result?.rowTree.children.map((c) => c.key)).toContain('Arctic');
  // the filter stays when the field moves
  small.moveField('region', 'columns');
  await small.updateComplete;
  expect(small.fieldFilters.has('region')).toBe(true);
  expect(small.result?.colTree.children.map((c) => c.key)).not.toContain(
    'North',
  );
});

test('PIVO-A02-F13 value field settings: duplicates, captions and listed summary types', async () => {
  const el = await openPanel({
    values: [{ field: 'revenue' }],
    fieldList: { summaryTypes: ['sum', 'max'] },
  });
  const changed = record(el, 'war-value-field-settings-changed');
  el.addField({ field: 'revenue', summaryType: 'max' }, 'values');
  await el.updateComplete;
  const ids = el.getLayout().values.map((v) => v.id);
  expect(new Set(ids).size).toBe(2);
  expect(ids).toEqual(['revenue', 'revenue#2']);
  el.openValueFieldSettings('revenue');
  await el.updateComplete;
  const select = q<HTMLSelectElement>(el, '[data-field="summary"]');
  expect([...(select?.options ?? [])].map((o) => o.value)).toEqual([
    'sum',
    'max',
  ]);
  if (select) select.value = 'max';
  select?.dispatchEvent(new Event('change'));
  q(el, '[data-action="settings-apply"]')?.click();
  await el.updateComplete;
  expect(changed[0]?.detail).toMatchObject({
    id: 'revenue',
    summaryType: 'max',
  });
  expect(el.layoutController.valueCaption(el.getLayout().values[0]!)).toBe(
    'max of revenue',
  );
  // a custom caption survives a later summary change
  el.openValueFieldSettings('revenue');
  await el.updateComplete;
  const cap = q<HTMLInputElement>(el, '[data-field="caption"]');
  if (cap) cap.value = 'Top sale';
  cap?.dispatchEvent(new Event('input'));
  q(el, '[data-action="settings-apply"]')?.click();
  await el.updateComplete;
  el.openValueFieldSettings('revenue');
  await el.updateComplete;
  const sel2 = q<HTMLSelectElement>(el, '[data-field="summary"]');
  if (sel2) sel2.value = 'sum';
  sel2?.dispatchEvent(new Event('change'));
  q(el, '[data-action="settings-apply"]')?.click();
  await el.updateComplete;
  expect(el.layoutController.valueCaption(el.getLayout().values[0]!)).toBe(
    'Top sale',
  );
});

test('PIVO-A02-F14 layout variants keep state, show the hint and resize with the keyboard', async () => {
  const el = await openPanel({
    rows: ['region'],
    fieldList: { resizable: true, width: 300 },
  });
  const variants = ['stacked', 'sideBySide', 'treeOnly', 'zonesOnly'] as const;
  for (const v of variants) {
    el.fieldList = { ...el.fieldList, enabled: true, layout: v };
    await el.updateComplete;
    expect(q(el, '.field-list')?.getAttribute('data-layout')).toBe(v);
    expect(el.getLayout().rows).toEqual(['region']);
    expect(Boolean(q(el, '.tree'))).toBe(v !== 'zonesOnly');
    expect(Boolean(q(el, '.zones'))).toBe(v !== 'treeOnly');
  }
  el.fieldList = {
    ...el.fieldList,
    enabled: true,
    layout: 'zonesOnly',
    zoneGrid: '1x4',
  };
  el.setLayout({ rows: [], columns: [], values: [], filters: [] });
  await el.updateComplete;
  expect(q(el, '.hint')?.textContent).toContain('Add fields');
  expect(q(el, '.field-list')?.getAttribute('data-zone-grid')).toBe('1x4');
  const splitter = q(el, '[role="separator"]');
  expect(splitter?.getAttribute('aria-valuenow')).toBe('300');
  await key(el, splitter, 'ArrowRight');
  expect(q(el, '[role="separator"]')?.getAttribute('aria-valuenow')).toBe(
    '316',
  );
  await key(el, q(el, '[role="separator"]'), 'ArrowLeft');
  expect(q(el, '[role="separator"]')?.getAttribute('aria-valuenow')).toBe(
    '300',
  );
});

test('PIVO-A02-F15 presets apply in one change, skip unknown fields, honor strict and deferred modes', async () => {
  const warn = warnSpy();
  const presets = [
    {
      name: 'By region',
      layout: { rows: ['region'], values: [{ id: 'x', field: 'revenue' }] },
    },
    {
      name: 'Odd',
      layout: {
        rows: ['region', 'ghost'],
        values: [{ id: 'y', field: 'revenue' }],
      },
    },
    { name: 'Rule', layout: { rows: ['revenue'] } },
    {
      name: 'Home',
      isDefault: true,
      layout: { rows: ['category'], values: [{ id: 'z', field: 'units' }] },
    },
  ];
  const el = await make({
    layoutPresets: presets,
    fieldList: { enabled: true },
    fields: [{ name: 'revenue', allowedAreas: ['values'] }],
    rows: [],
    columns: [],
    values: [],
  });
  expect(el.getLayout().rows).toEqual(['category']); // the default preset
  const changed = record(el, 'war-layout-changed');
  const applied = record(el, 'war-preset-applied');
  expect(el.applyPreset('By region').ok).toBe(true);
  expect(changed).toHaveLength(1);
  expect(applied[0]?.detail).toEqual({ name: 'By region' });
  expect(el.activePreset).toBe('By region');
  expect(el.applyPreset('Odd').ok).toBe(true);
  expect(el.getLayout().rows).toEqual(['region']);
  expect(warn.mock.calls.some((c) => String(c.at(-1)).includes('ghost'))).toBe(
    true,
  );
  expect(el.applyPreset('Rule', { strict: true }).ok).toBe(false);
  expect(el.getLayout().rows).toEqual(['region']);
  el.fieldList = { enabled: true, updateMode: 'deferred' };
  el.applyPreset('By region');
  el.applyPreset('Home');
  expect(el.hasPendingLayout()).toBe(true);
});

test('PIVO-A02-F16 the layout API is idempotent, versioned, batchable and returns results', async () => {
  const el = await openPanel({
    rows: ['region'],
    values: [{ field: 'revenue' }],
  });
  const changed = record(el, 'war-layout-changed');
  const layout = el.getLayout();
  expect(layout.version).toBe(1);
  expect(el.setLayout(layout)).toMatchObject({ ok: true, errors: [] });
  expect(changed).toHaveLength(0);
  const computes = () => el.getPerformanceReport()?.computes ?? 0;
  const before = computes();
  el.beginLayoutUpdate();
  for (const f of ['category', 'customerId', 'units', 'id'])
    el.moveField(f, 'columns');
  for (const f of ['category', 'customerId', 'units', 'id'])
    el.moveField(f, 'filters');
  el.addField({ field: 'units', summaryType: 'sum' }, 'values');
  el.removeField('id');
  el.moveField('region', 'columns');
  el.moveField('region', 'rows');
  el.endLayoutUpdate();
  await el.updateComplete;
  expect(changed).toHaveLength(1);
  expect(computes() - before).toBe(1);
  const bad = el.setLayout({ rows: ['nope'] }, { strict: true });
  expect(bad.ok).toBe(false);
  expect(bad.errors[0]).toContain('nope');
  expect(el.removeField('missing')).toMatchObject({ ok: false });
});

test('PIVO-A02-F17 layoutChanging is cancelable, can be held, and names its source', async () => {
  const el = await openPanel({
    rows: ['region'],
    values: [{ field: 'revenue' }],
    layoutPresets: [{ name: 'P', layout: { rows: ['category'] } }],
    layoutHistory: { enabled: true },
  });
  const sources: string[] = [];
  const changing = record(el, 'war-layout-changing');
  const changed = record(el, 'war-layout-changed');
  el.addEventListener('war-layout-changing', (e) =>
    sources.push((e as unknown as { source: string }).source),
  );
  const computes = () => el.getPerformanceReport()?.computes ?? 0;
  let block = true;
  el.addEventListener(
    'war-layout-changing',
    (e) => block && e.preventDefault(),
  );
  const before = computes();
  expect(el.moveField('category', 'columns')).toBe(false);
  expect(changed).toHaveLength(0);
  expect(computes()).toBe(before);
  block = false;
  // waitUntil holds the change
  let release: () => void = () => undefined;
  el.addEventListener('war-layout-changing', (e) => {
    if (
      (
        e as unknown as { newLayout: { columns: string[] } }
      ).newLayout.columns.includes('units')
    )
      (e as unknown as { waitUntil(p: Promise<void>): void }).waitUntil(
        new Promise((r) => (release = r)),
      );
  });
  const res = el.layoutController.model.moveField(
    'units',
    'columns',
    0,
    'keyboard',
  );
  expect(changed).toHaveLength(0);
  release();
  expect(await res.committed).toBe(true);
  expect(changed).toHaveLength(1);
  // a rejected promise cancels
  const reject = el.layoutController.model.moveField('id', 'columns', 0, 'api');
  void reject;
  el.addEventListener('war-layout-changing', (e) => {
    if (
      (
        e as unknown as { newLayout: { filters: string[] } }
      ).newLayout.filters.includes('customerId')
    )
      (e as unknown as { waitUntil(p: Promise<void>): void }).waitUntil(
        Promise.reject(new Error('no')),
      );
  });
  const denied = el.layoutController.model.moveField(
    'customerId',
    'filters',
    0,
    'api',
  );
  expect(await denied.committed).toBe(false);
  expect(el.getLayout().filters).not.toContain('customerId');
  // all five sources
  await drag(el, 'category', 'filters');
  await key(
    el,
    q(el, '.zone[data-zone="filters"] .chip[data-id="category"]'),
    'Enter',
  );
  qa(el, '[role="menuitem"]')
    .find((i) => i.dataset['move'] === 'rows')
    ?.click();
  el.applyPreset('P');
  el.undoLayout();
  expect(new Set(sources)).toEqual(
    new Set(['api', 'keyboard', 'drag', 'preset', 'undo']),
  );
  expect(changing.length).toBeGreaterThan(5);
});

test('PIVO-A02-F18 undo and redo pass through layoutChanging, respect the limit and the buttons', async () => {
  const el = await openPanel({
    rows: ['region'],
    values: [{ field: 'revenue' }],
    layoutHistory: { enabled: true, limit: 3 },
  });
  const states = record(el, 'war-layout-history-change');
  const sources: string[] = [];
  el.addEventListener('war-layout-changing', (e) =>
    sources.push((e as unknown as { source: string }).source),
  );
  expect(q<HTMLButtonElement>(el, '[data-action="undo"]')?.disabled).toBe(true);
  for (const f of ['category', 'customerId', 'units', 'id'])
    el.moveField(f, 'columns');
  await el.updateComplete;
  expect(q<HTMLButtonElement>(el, '[data-action="undo"]')?.disabled).toBe(
    false,
  );
  expect(q<HTMLButtonElement>(el, '[data-action="redo"]')?.disabled).toBe(true);
  expect(states.length).toBeGreaterThan(0);
  expect(el.undoLayout().ok).toBe(true);
  expect(el.getLayout().columns).toEqual(['category', 'customerId', 'units']);
  el.undoLayout();
  el.undoLayout();
  expect(el.canUndoLayout()).toBe(false); // limit of 3: the oldest entry was dropped
  expect(el.getLayout().columns).toEqual(['category']);
  expect(el.redoLayout().ok).toBe(true);
  expect(sources.slice(-4).every((s) => s === 'undo')).toBe(true);
  expect(el.getLayout().columns).toEqual(['category', 'customerId']);
  // pending changes are not history
  el.fieldList = { enabled: true, updateMode: 'deferred' };
  el.moveField('id', 'filters');
  expect(el.canRedoLayout()).toBe(true);
  el.applyPendingLayout();
  expect(el.canRedoLayout()).toBe(false);
});

test('PIVO-A02-F19 persistence saves debounced after applied changes, validates versions, never uses the network', async () => {
  vi.useFakeTimers();
  const fetcher = vi.fn();
  vi.stubGlobal('fetch', fetcher);
  const saves: unknown[] = [];
  const adapter = {
    load: () => Promise.resolve(undefined),
    save: (_k: string, v: unknown) => void saves.push(v),
    clear: vi.fn(),
  };
  const el = await openPanel({
    rows: ['region'],
    layoutPersistence: { enabled: true, key: 'k', adapter, debounceMs: 200 },
    fieldList: { updateMode: 'deferred' },
  });
  el.moveField('category', 'rows');
  await vi.advanceTimersByTimeAsync(500);
  expect(saves).toHaveLength(0); // staged, not applied
  el.applyPendingLayout();
  el.fieldList = { enabled: true, updateMode: 'immediate' };
  el.moveField('units', 'columns');
  el.moveField('id', 'columns');
  await vi.advanceTimersByTimeAsync(100);
  expect(saves).toHaveLength(0);
  await vi.advanceTimersByTimeAsync(200);
  expect(saves).toHaveLength(1); // two quick changes, one save
  expect(
    (saves[0] as { layout: { columns: string[] } }).layout.columns,
  ).toEqual(['units', 'id']);
  await el.clearPersistedLayout();
  expect(adapter.clear).toHaveBeenCalledWith('k');
  // restore: async adapter shows a loading state; a wrong version is discarded
  const warn = warnSpy();
  let resolve: (v: unknown) => void = () => undefined;
  const slow = { ...adapter, load: () => new Promise((r) => (resolve = r)) };
  const el2 = document.createElement('war-pivot-grid');
  const restored = record(el2, 'war-layout-restored');
  Object.assign(el2, {
    data: sales(),
    rows: [],
    columns: [],
    values: [],
    fieldList: { enabled: true },
    layoutPersistence: { enabled: true, key: 'k', adapter: slow },
  });
  document.body.append(el2);
  await el2.updateComplete;
  expect(q(el2, '.restoring')).not.toBeNull();
  resolve({
    version: 99,
    layout: {
      version: 99,
      rows: ['region'],
      columns: [],
      filters: [],
      values: [],
    },
  });
  await vi.advanceTimersByTimeAsync(10);
  await el2.updateComplete;
  expect(q(el2, '.restoring')).toBeNull();
  expect(restored).toHaveLength(0);
  expect(
    warn.mock.calls.some((c) => String(c.at(-1)).includes('version 99')),
  ).toBe(true);
  // a migration keeps it
  const el3 = document.createElement('war-pivot-grid');
  Object.assign(el3, {
    data: sales(),
    rows: [],
    columns: [],
    values: [],
    fieldList: { enabled: true },
    layoutPersistence: {
      enabled: true,
      key: 'k',
      adapter: {
        ...adapter,
        load: () => ({ version: 0, layout: { rows: ['region'] } }),
      },
      migrate: (s: { layout: { rows: string[] } }) => ({
        version: 1,
        rows: s.layout.rows,
        columns: [],
        filters: [],
        values: [],
      }),
    },
  });
  document.body.append(el3);
  await vi.advanceTimersByTimeAsync(10);
  expect(el3.getLayout().rows).toEqual(['region']);
  expect(fetcher).not.toHaveBeenCalled();
  vi.unstubAllGlobals();
});

test('PIVO-A02-F20 announcements come from localisation keys, are throttled and match describeLayout', async () => {
  vi.useFakeTimers();
  const el = await openPanel({
    rows: ['region'],
    values: [{ field: 'revenue' }],
  });
  const live = () => (q(el, '.live')?.textContent ?? '').trim();
  for (const f of ['category', 'units', 'id']) el.moveField(f, 'columns');
  await vi.advanceTimersByTimeAsync(300);
  await el.updateComplete;
  expect(live()).toBe(`Layout updated. ${el.describeLayout()}`);
  expect(live().match(/Layout updated/g)).toHaveLength(1);
  expect(el.describeLayout()).toContain('Columns: category, units, id');
  // every string is a key: replace the table and no English remains
  const all = Object.fromEntries(
    Object.keys((await import('./pivot-layout-ui.js')).PIVOT_MESSAGES).map(
      (k) => [k, `«${k}»`],
    ),
  );
  el.messages = all;
  await el.updateComplete;
  el.moveField('customerId', 'rows');
  await vi.advanceTimersByTimeAsync(300);
  await el.updateComplete;
  expect(live()).toBe('«layout.updated»');
  expect(q(el, '[data-action="open-field-list"]')?.textContent?.trim()).toBe(
    '«fieldList.open»',
  );
  expect(q(el, '.zone[data-zone="rows"] .zone-title')?.textContent).toBe(
    '«area.rows»',
  );
  // modes
  el.a11y = { announceLayoutChanges: 'verbose' };
  el.messages = undefined;
  el.moveField('id', 'rows');
  await vi.advanceTimersByTimeAsync(300);
  await el.updateComplete;
  expect(live()).toContain('updated by api');
  el.a11y = { announceLayoutChanges: 'off' };
  const before = live();
  el.moveField('units', 'rows');
  await vi.advanceTimersByTimeAsync(300);
  expect(live()).toBe(before);
  // the shortcut announces the same string
  await key(el, el, 'l', { altKey: true });
  expect(live()).toBe(el.describeLayout());
});

test('PIVO-A02-F21 large field sets: windowed tree, bounded DOM, correct positions, fast search', async () => {
  const fields = Array.from({ length: 5000 }, (_, i) => ({
    name: `f${i}`,
    caption: `Field ${i}`,
    displayFolder: `Folder ${i % 20}`,
  }));
  const t0 = performance.now();
  const tree = buildFieldTree(fields);
  const flat = flattenTree(tree, () => false);
  expect(performance.now() - t0).toBeLessThan(150);
  expect(flat).toHaveLength(20);
  const big = Array.from({ length: 20000 }, (_, i) => ({
    name: `g${i}`,
    caption: `Gadget ${i}`,
  }));
  const bigTree = buildFieldTree(big);
  const t1 = performance.now();
  const hit = searchFieldTree(bigTree, 'gadget 19999');
  expect(performance.now() - t1).toBeLessThan(100);
  expect(hit.count).toBe(1);
  const el = await make(
    {
      fields: fields.map((f) => ({ name: f.name, caption: f.caption })),
      fieldList: { enabled: true, itemHeight: 28, viewportHeight: 280 },
    },
    [Object.fromEntries(fields.map((f) => [f.name, 1]))],
  );
  el.showFieldList();
  await el.updateComplete;
  const rows = qa(el, '.tree [role="treeitem"]');
  expect(rows.length).toBeLessThan(40);
  expect(rows[0]?.getAttribute('aria-setsize')).toBe('5000');
  expect(rows[0]?.getAttribute('aria-posinset')).toBe('1');
  const tree2 = q(el, '.tree');
  if (tree2)
    Object.defineProperty(tree2, 'scrollTop', {
      value: 28 * 2000,
      configurable: true,
    });
  tree2?.dispatchEvent(new Event('scroll'));
  await el.updateComplete;
  const scrolled = qa(el, '.tree [role="treeitem"]');
  expect(scrolled.length).toBeLessThan(40);
  const posinset = Number(scrolled[5]?.getAttribute('aria-posinset'));
  expect(posinset).toBeGreaterThan(1900);
  expect(scrolled[5]?.getAttribute('data-field')).toBe(
    fields.map((f) => f.name).sort()[posinset - 1],
  );
  // lazy folders load on first expand
  const provider = vi.fn(() =>
    Promise.resolve([{ name: 'lazy1', caption: 'Lazy one' }]),
  );
  const lazy = await make(
    {
      fields: [{ name: 'lazyHost', displayFolder: 'Remote' }],
      fieldList: { enabled: true, lazyFolders: true, fieldsProvider: provider },
    },
    [{ lazyHost: 1 }],
  );
  lazy.showFieldList();
  await lazy.updateComplete;
  q(lazy, '[data-folder="Remote"]')?.click();
  await delay(5);
  await lazy.updateComplete;
  expect(provider).toHaveBeenCalledWith('Remote');
  void deepFreeze;
});
