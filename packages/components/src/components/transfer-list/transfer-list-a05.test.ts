import { afterEach, expect, test, vi } from 'vitest';
import {
  transferListAll as all,
  transferListButton as button,
  transferListCheck as check,
  transferListClick as click,
  transferListLabels as labels,
  transferListMake as make,
  transferListPart as part,
  transferListRow as row,
} from './transfer-test-kit.js';

afterEach(() => {
  vi.unstubAllGlobals();
  document.body.replaceChildren();
});
const people = [
  {
    id: 'a',
    name: 'Ana Ruiz',
    team: 'Design',
    pic: 'ana.png',
    note: 'Lead',
    tag: 'new',
    level: 'success',
  },
  {
    id: 'b',
    name: 'Ben Osei',
    team: 'Eng',
    pic: 'ben.png',
    note: 'Staff',
    tag: 'old',
    level: 'bogus',
  },
  { id: 'c', name: 'Cho Min', team: 'Design', note: 'Intern', off: true },
];
const text = (el: Element) => el.textContent?.replace(/\s+/g, ' ').trim();

test('TRAN-A05-F01 textField, valueField and itemDisabledField map the data', async () => {
  const el = await make(
    { textField: 'name', valueField: 'id', itemDisabledField: 'off' },
    people,
  );
  expect(labels(el, 'source')).toEqual(['Ana Ruiz', 'Ben Osei', 'Cho Min']);
  await el.moveKeys(['c', 'b'], 'toTarget');
  expect(el.getValue()).toEqual(['b']);
  expect(row(el, 'source', 'Cho Min')?.getAttribute('aria-disabled')).toBe(
    'true',
  );
});

test('TRAN-A05-F02 itemTemplate replaces the label and keeps the checkbox', async () => {
  const seen: unknown[] = [];
  const el = await make(
    {
      textField: 'name',
      valueField: 'id',
      itemTemplate: (c: {
        item: { name: string };
        panel: string;
        index: number;
        checked: boolean;
        disabled: boolean;
        highlightText: string;
      }) => {
        seen.push([c.panel, c.index, c.checked, c.disabled]);
        return `<${c.item.name}>`;
      },
    },
    people,
  );
  expect(part(el, '.item .label')?.textContent).toContain('<Ana Ruiz>');
  expect(part(el, '.item input[type=checkbox]')).not.toBeNull();
  expect(seen[0]).toEqual(['source', 0, false, false]);
  await click(el, part(el, '.item input'));
  expect(el.getSelection('source')).toEqual(['a']);
});

test('TRAN-A05-F03 icons and avatars render lazily and fall back to initials', async () => {
  const el = await make(
    {
      textField: 'name',
      valueField: 'id',
      avatarField: 'pic',
      iconField: 'team',
      leadingVisualSize: '2rem',
    },
    people,
  );
  const img = part(el, '.avatar img') as HTMLImageElement;
  expect(img.getAttribute('alt')).toBe('');
  expect(img.getAttribute('loading')).toBe('lazy');
  img.dispatchEvent(new Event('error'));
  await el.updateComplete;
  expect(part(el, '.avatar .initials')?.textContent).toBe('AR');
  const icons = await make(
    { textField: 'name', valueField: 'id', iconField: 'team' },
    people,
  );
  expect(part(icons, '.icon')?.textContent).toBe('Design');
});

test('TRAN-A05-F04 secondary text is clamped to the configured lines', async () => {
  const el = await make(
    {
      textField: 'name',
      valueField: 'id',
      secondaryTextField: 'note',
      secondaryTextLines: 2,
    },
    people,
  );
  const s = part(el, '.secondary')!;
  expect(s.textContent).toBe('Lead');
  expect(s.style.getPropertyValue('--_lines')).toBe('2');
});

test('TRAN-A05-F05 badges map variants with a neutral fallback and a named dot', async () => {
  const el = await make(
    {
      textField: 'name',
      valueField: 'id',
      badgeField: 'tag',
      badgeVariantField: 'level',
    },
    people,
  );
  const chips = all(el, '.badge-chip');
  expect(chips.map((c) => c.dataset['variant'])).toEqual([
    'success',
    'neutral',
  ]);
  const dot = await make(
    {
      textField: 'name',
      valueField: 'id',
      badgeField: 'tag',
      badgeStyle: 'dot',
    },
    people,
  );
  expect(part(dot, '.badge-chip .visually-hidden')?.textContent).toBe('new');
  const custom = await make(
    {
      textField: 'name',
      valueField: 'id',
      badgeField: 'tag',
      badgeTemplate: (c: { value: string }) => `#${c.value}`,
    },
    people,
  );
  expect(part(custom, '.item')?.textContent).toContain('#new');
});

test('TRAN-A05-F06 titles and counters stay accurate through check and transfer', async () => {
  const el = await make(
    {
      titles: ['Pool', 'Team'],
      showCounter: true,
      headerTemplate: (c: {
        panel: string;
        totalCount: number;
        filteredCount: number;
      }) => `${c.panel}:${c.totalCount}:${c.filteredCount}`,
    },
    ['x', 'y', 'z'],
  );
  const counter = (s: string) =>
    part(el, `[data-side="${s}"] .counter`)?.textContent;
  expect(part(el, '[data-side="target"] .title')?.textContent).toBe('Team');
  expect(counter('source')).toBe('0/3');
  await check(el, 'source', 'x', 'y');
  expect(counter('source')).toBe('2/3');
  await click(el, button(el, 'moveToTarget'));
  expect(counter('source')).toBe('0/1');
  expect(counter('target')).toBe('0/2');
  expect(part(el, '[data-side="source"] .header-extra')?.textContent).toBe(
    'source:1:1',
  );
  el.counterFormat = (c: { checked: number }) => `${c.checked} picked`;
  await el.updateComplete;
  expect(counter('source')).toBe('0 picked');
  el.counterFormat = '{visible} of {total}';
  await el.updateComplete;
  expect(counter('target')).toBe('2 of 2');
});

test('TRAN-A05-F07 footers can be per panel or shared and show counts', async () => {
  const shared = await make(
    {
      footerTemplate: (c: { panel: string; totalCount: number }) =>
        `${c.panel} ${c.totalCount}`,
    },
    ['x', 'y'],
  );
  expect(all(shared, '.footer').map(text)).toEqual(['source 2', 'target 0']);
  const per = await make({ footerTemplate: { target: () => 'only target' } }, [
    'x',
  ]);
  expect(all(per, '.footer').map(text)).toEqual(['only target']);
  const flag = await make({ showFooter: true }, ['x']);
  expect(all(flag, '.footer')).toHaveLength(2);
});

test('TRAN-A05-F08 empty states know why they are empty and take per-reason text', async () => {
  const el = await make(
    {
      emptyText: {
        source: {
          allTransferred: 'All moved',
          noData: 'Nothing yet',
          noMatches: 'No match',
        },
        target: 'Drop here',
      },
      searchable: true,
    },
    ['x'],
  );
  expect(part(el, '[data-side="target"] .empty')?.textContent?.trim()).toBe(
    'Drop here',
  );
  await el.moveAll('toTarget');
  expect(part(el, '[data-side="source"] .empty')?.textContent?.trim()).toBe(
    'All moved',
  );
  const none = await make(
    { emptyText: { source: { noData: 'Nothing yet' } } },
    [],
  );
  expect(part(none, '[data-side="source"] .empty')?.textContent?.trim()).toBe(
    'Nothing yet',
  );
  const reasons: string[] = [];
  const tpl = await make(
    {
      searchable: true,
      emptyTemplate: (c: { reason: string }) => {
        reasons.push(c.reason);
        return c.reason;
      },
    },
    [],
  );
  expect(reasons).toContain('noData');
  const match = await make(
    {
      searchable: true,
      filterText: 'zzz',
      emptyText: { noMatches: 'No hits' },
    },
    ['x'],
  );
  expect(part(match, '[data-side="source"] .empty')?.textContent).toContain(
    'No hits',
  );
  void tpl;
});

test('TRAN-A05-F09 button templates and labels keep an accessible name', async () => {
  const seen: unknown[] = [];
  const el = await make(
    {
      showMoveAll: true,
      buttonLayout: 'inline',
      buttonTemplate: (c: {
        direction: string;
        disabled: boolean;
        count: number;
      }) => {
        seen.push([c.direction, c.disabled, c.count]);
        return `[${c.direction}]`;
      },
    },
    ['x', 'y'],
  );
  expect(button(el, 'moveToTarget')?.textContent?.trim()).toBe(
    '[moveToTarget]',
  );
  expect(
    all(el, '.buttons .button').every(
      (b) => (b.getAttribute('aria-label') ?? '').length > 0,
    ),
  ).toBe(true);
  expect(part(el, '.buttons')?.getAttribute('data-layout')).toBe('inline');
  expect(button(el, 'moveToTarget')?.disabled).toBe(true);
  await check(el, 'source', 'x');
  expect(button(el, 'moveToTarget')?.disabled).toBe(false);
  expect(seen.some((s) => (s as unknown[])[2] === 1)).toBe(true);
});

test('TRAN-A05-F10 density sets the row size token through an attribute', async () => {
  const el = await make({ density: 'compact' }, ['x']);
  expect(part(el, '.root')?.getAttribute('data-density')).toBe('compact');
  expect(el.getAttribute('density')).toBe('compact');
  const css = (await import('./transfer-styles.js')).transferListStyles
    .map((s) => ('cssText' in s ? s.cssText : ''))
    .join('');
  expect(css).toContain("[data-density='compact']");
  expect(css).toContain("[data-density='comfortable']");
});

test('TRAN-A05-F11 vertical orientation keeps source, buttons, target order with rotated arrows', async () => {
  const el = await make({ orientation: 'vertical' }, ['x']);
  const kids = [...(part(el, '.root')?.children ?? [])].map(
    (n) => n.className.split(' ')[0],
  );
  expect(kids.slice(0, 3)).toEqual(['pane', 'buttons', 'pane']);
  expect(button(el, 'moveToTarget')?.textContent?.trim()).toBe('↓');
  expect(button(el, 'moveToSource')?.getAttribute('aria-label')).toBe(
    'Move selected to Available',
  );
});

test('TRAN-A05-F12 table mode uses grid semantics with headers tied to cells', async () => {
  const columns = [
    { field: 'label', title: 'Name' },
    { field: 'team', title: 'Team' },
  ];
  const el = await make(
    { viewMode: 'table', columns, textField: 'name', valueField: 'id' },
    people,
  );
  expect(part(el, '[data-side="source"] .list')?.getAttribute('role')).toBe(
    'grid',
  );
  expect(all(el, '[data-side="source"] [role=columnheader]').map(text)).toEqual(
    ['Name', 'Team'],
  );
  const first = part(el, '[data-side="source"] .item')!;
  expect(first.getAttribute('role')).toBe('row');
  expect(first.getAttribute('aria-selected')).toBe('false');
  const cell = first.querySelectorAll('[role=gridcell]')[1]!;
  expect(
    part(el, `#${cell.getAttribute('aria-describedby')}`)?.textContent,
  ).toContain('Team');
  expect(text(cell)).toBe('Design');
  const hidden = await make(
    {
      viewMode: 'table',
      columns,
      showColumnHeaders: false,
      textField: 'name',
      valueField: 'id',
    },
    people,
  );
  expect(part(hidden, '[role=columnheader]')).toBeNull();
});

test('TRAN-A05-F13 cell templates, formats and alignment apply per column', async () => {
  const columns = [
    { field: 'label', title: 'Name', headerTemplate: () => 'NAME' },
    {
      field: 'age',
      title: 'Age',
      align: 'end' as const,
      format: (v: unknown) => `${String(v)} y`,
    },
    {
      field: 'team',
      cellTemplate: (c: { value: unknown }) => `<${String(c.value)}>`,
    },
  ];
  const items = [{ key: 1, label: 'One', age: 30, team: 'Eng' }];
  const el = await make({ viewMode: 'table', columns }, items);
  const cells = all(el, '[data-side="source"] [role=gridcell]');
  expect(cells.map(text)).toEqual(['One', '30 y', '<Eng>']);
  expect(cells[1]?.getAttribute('data-align')).toBe('end');
  expect(part(el, '[role=columnheader]')?.textContent).toBe('NAME');
  expect(all(el, '[role=columnheader]')[1]?.getAttribute('data-align')).toBe(
    'end',
  );
});

test('TRAN-A05-F14 groups sort, collapse per panel and survive transfers', async () => {
  const items = [
    { key: 1, label: 'Fig', kind: 'fruit' },
    { key: 2, label: 'Kale', kind: 'veg' },
    { key: 3, label: 'Apple', kind: 'fruit' },
  ];
  const el = await make({ groupBy: 'kind', collapsibleGroups: true }, items);
  expect(
    all(el, '[data-side="source"] .group-header').map(
      (g) => g.dataset['group'],
    ),
  ).toEqual(['fruit', 'veg']);
  expect(labels(el, 'source')).toEqual(['Fig', 'Apple', 'Kale']);
  const log: unknown[] = [];
  el.onGroupToggle = (d) => log.push(d);
  await click(el, part(el, '[data-group="fruit"] .group-toggle'));
  expect(labels(el, 'source')).toEqual(['Kale']);
  expect(log[0]).toMatchObject({
    list: 'source',
    group: 'fruit',
    collapsed: true,
  });
  await el.moveKeys([2], 'toTarget');
  await el.updateComplete;
  expect(labels(el, 'source')).toEqual([]);
  el.expandAllGroups();
  await el.updateComplete;
  expect(labels(el, 'source')).toEqual(['Fig', 'Apple']);
  el.collapseAllGroups('source');
  await el.updateComplete;
  expect(labels(el, 'source')).toEqual([]);
  const sorted = await make(
    {
      groupBy: 'kind',
      groupSort: (a: string, b: string) => b.localeCompare(a),
    },
    items,
  );
  expect(
    all(sorted, '[data-side="source"] .group-header').map(
      (g) => g.dataset['group'],
    ),
  ).toEqual(['veg', 'fruit']);
});

test('TRAN-A05-F15 group headers select their enabled items with an indeterminate state', async () => {
  const items = [
    { key: 1, label: 'Fig', kind: 'f' },
    { key: 2, label: 'Date', kind: 'f', disabled: true },
    { key: 3, label: 'Pear', kind: 'f' },
  ];
  const el = await make(
    {
      groupBy: 'kind',
      groupSelectable: true,
      groupHeaderTemplate: (c: { key: string; checkedCount: number }) =>
        `${c.key}:${c.checkedCount}`,
    },
    items,
  );
  const box = () => part(el, '.group-check') as HTMLInputElement;
  await check(el, 'source', 'Fig');
  expect(box().indeterminate).toBe(true);
  await click(el, box());
  expect(el.getSelection('source')).toEqual([1, 3]);
  expect(box().checked).toBe(true);
  expect(part(el, '.group-header')?.textContent).toContain('f:2');
  await click(el, box());
  expect(el.getSelection('source')).toEqual([]);
});

const tree = [
  {
    key: 'r',
    label: 'Root',
    children: [
      { key: 'r1', label: 'Leaf 1' },
      { key: 'r2', label: 'Leaf 2', disabled: true },
      { key: 'r3', label: 'Leaf 3' },
    ],
  },
  { key: 's', label: 'Solo' },
];

test('TRAN-A05-F16 tree mode expands nested and flat data with an indent token', async () => {
  const el = await make({ treeMode: true }, tree);
  expect(labels(el, 'source')).toEqual([
    'Root',
    'Leaf 1',
    'Leaf 2',
    'Leaf 3',
    'Solo',
  ]);
  const log: unknown[] = [];
  el.onCollapse = (d) => log.push(d);
  await click(el, part(el, '.expander'));
  expect(labels(el, 'source')).toEqual(['Root', 'Solo']);
  expect(log).toHaveLength(1);
  el.toggleExpanded('r', true);
  await el.updateComplete;
  expect(
    part(el, '[data-index="1"] .indent')?.style.getPropertyValue('--_depth'),
  ).toBe('1');
  const flat = await make({ treeMode: true, parentField: 'pid' }, [
    { key: 1, label: 'P' },
    { key: 2, label: 'C', pid: 1 },
  ]);
  expect(labels(flat, 'source')).toEqual(['P', 'C']);
  expect(row(flat, 'source', 'P')?.getAttribute('aria-expanded')).toBe('true');
  const keys = await make({ treeMode: true, expandedKeys: [] }, tree);
  expect(labels(keys, 'source')).toEqual(['Root', 'Solo']);
});

test('TRAN-A05-F17 cascading check shows indeterminate parents and moves leaves only', async () => {
  const el = await make({ treeMode: true }, tree);
  const root = () =>
    row(el, 'source', 'Root')!.querySelector('input') as HTMLInputElement;
  await check(el, 'source', 'Leaf 1');
  expect(root().indeterminate).toBe(true);
  await check(el, 'source', 'Leaf 3');
  expect(root().checked).toBe(true);
  await click(el, root());
  expect(el.getSelection('source')).toEqual([]);
  await click(el, root());
  expect(el.getSelection('source')).toEqual(['r', 'r1', 'r3']);
  await click(el, button(el, 'moveToTarget'));
  expect(el.getValue()).toEqual(['r1', 'r3']);
  const top = await make({ treeMode: true, treeTransferMode: 'topMost' }, tree);
  await check(top, 'source', 'Root');
  await click(top, button(top, 'moveToTarget'));
  expect(top.getValue()).toEqual(['r']);
  const strict = await make({ treeMode: true, checkStrictly: true }, tree);
  await check(strict, 'source', 'Root');
  expect(strict.getSelection('source')).toEqual(['r']);
});

test('TRAN-A05-F18 narrow containers collapse to tabs and keep their state', async () => {
  let cb: ResizeObserverCallback = () => undefined;
  vi.stubGlobal(
    'ResizeObserver',
    class {
      constructor(c: ResizeObserverCallback) {
        cb = c;
      }
      observe() {}
      disconnect() {}
      unobserve() {}
    },
  );
  const el = await make(
    { responsive: true, collapseBreakpoint: 400, defaultValue: ['y'] },
    ['x', 'y'],
  );
  const tabs: unknown[] = [];
  el.onTabChange = (d) => tabs.push(d);
  await check(el, 'source', 'x');
  expect(part(el, '.tabs')).toBeNull();
  cb(
    [{ contentRect: { width: 300 } } as ResizeObserverEntry],
    {} as ResizeObserver,
  );
  await el.updateComplete;
  expect(all(el, '.tab')).toHaveLength(2);
  expect(all(el, '.pane')).toHaveLength(1);
  await click(el, part(el, '[data-tab="target"]'));
  expect(labels(el, 'target')).toEqual(['y']);
  expect(tabs[0]).toEqual({ tab: 'target' });
  await click(el, part(el, '[data-tab="source"]'));
  expect(el.getSelection('source')).toEqual(['x']);
  cb(
    [{ contentRect: { width: 900 } } as ResizeObserverEntry],
    {} as ResizeObserver,
  );
  await el.updateComplete;
  expect(all(el, '.pane')).toHaveLength(2);
  const stack = await make({ responsive: true, collapseMode: 'stack' }, ['x']);
  cb(
    [{ contentRect: { width: 100 } } as ResizeObserverEntry],
    {} as ResizeObserver,
  );
  await stack.updateComplete;
  expect(part(stack, '.root')?.getAttribute('data-orientation')).toBe(
    'vertical',
  );
});

test('TRAN-A05-F19 long text truncates, wraps or truncates in the middle with a tooltip', async () => {
  const long = 'An extremely long label that needs shortening to fit';
  const el = await make({ textOverflow: 'middle', showOverflowTooltip: true }, [
    long,
  ]);
  expect(part(el, '.mid-start')?.textContent).toBe(long.slice(0, -6));
  expect(part(el, '.mid-end')?.textContent).toBe(long.slice(-6));
  expect(part(el, '.text.middle')?.getAttribute('title')).toBe(long);
  const wrap = await make({ textOverflow: 'wrap' }, [long]);
  expect(part(wrap, '.root')?.getAttribute('data-overflow')).toBe('wrap');
  const tip = await make(
    { showOverflowTooltip: true, tooltipTemplate: (s: string) => `Full: ${s}` },
    [long],
  );
  const t = part(tip, '.text')!;
  Object.defineProperty(t, 'scrollWidth', { value: 500, configurable: true });
  Object.defineProperty(t, 'clientWidth', { value: 100, configurable: true });
  tip.requestUpdate();
  await tip.updateComplete;
  expect(t.getAttribute('title')).toBe(`Full: ${long}`);
});

test('TRAN-A05-F20 dir mirrors the layout, auto inherits and only logical properties are used', async () => {
  const el = await make({ dir: 'rtl' }, ['x']);
  expect(part(el, '.root')?.getAttribute('dir')).toBe('rtl');
  expect(button(el, 'moveToTarget')?.textContent?.trim()).toBe('‹');
  const auto = await make({ dir: 'auto' }, ['x']);
  expect(part(auto, '.root')?.hasAttribute('dir')).toBe(false);
  const host = document.createElement('div');
  host.setAttribute('dir', 'rtl');
  host.append(auto);
  auto.requestUpdate();
  await auto.updateComplete;
  expect(button(auto, 'moveToTarget')?.textContent?.trim()).toBe('‹');
  const css = (await import('./transfer-styles.js')).transferListStyles
    .map((s) => ('cssText' in s ? s.cssText : ''))
    .join('');
  expect(/\b(margin|padding)-(left|right)\b|\b(left|right):/.test(css)).toBe(
    false,
  );
});
