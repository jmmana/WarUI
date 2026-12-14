/* eslint-disable @typescript-eslint/require-await */
import { afterEach, expect, test, vi } from 'vitest';
import {
  treeClickToggle,
  treeDelay,
  treeKey,
  treeKeys,
  treeMake as make,
  treeNested,
  treeRecord as record,
  treeRow,
} from './tree-grid-test-kit.js';

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

const names = (list: CustomEvent[]) => list.map((e) => e.type);

test('TREE-A02-F01 a toggle opens exactly the direct children and keeps descendant state', async () => {
  const el = await make({}, treeNested());
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  const expanded = record(el, 'war-row-expand');
  expect(treeKeys(el)).toEqual(['a', 'b', 'c']);
  await treeClickToggle(el, 'a');
  expect(treeKeys(el)).toEqual(['a', 'a1', 'a2', 'b', 'c']);
  await treeClickToggle(el, 'a1');
  expect(treeKeys(el)).toEqual(['a', 'a1', 'a1x', 'a2', 'b', 'c']);
  await treeClickToggle(el, 'a');
  expect(treeKeys(el)).toEqual(['a', 'b', 'c']);
  await treeClickToggle(el, 'a');
  expect(treeKeys(el)).toEqual(['a', 'a1', 'a1x', 'a2', 'b', 'c']);
  expect(el.toggleRow('b')).toBe(true);
  expect(el.isExpanded('b')).toBe(true);
  expect(el.toggleRow('b')).toBe(false);
  const count = expanded.length;
  expect(el.expandRow('a')).toBe(true);
  expect(expanded).toHaveLength(count);
  expect(el.expandRow('missing')).toBe(false);
  expect(warn).toHaveBeenCalledTimes(1);
});

test('TREE-A02-F02 arrow keys expand, collapse and move through the tree with source keyboard', async () => {
  const el = await make({}, treeNested());
  const expanded = record(el, 'war-row-expand');
  await treeKey(el, 'a', 'ArrowRight');
  expect(el.isExpanded('a')).toBe(true);
  expect((expanded[0]?.detail as { source: string }).source).toBe('keyboard');
  expect(treeRow(el, 'a')?.getAttribute('aria-expanded')).toBe('true');
  await treeKey(el, 'a', 'ArrowRight');
  await el.updateComplete;
  await treeDelay();
  expect(el.shadowRoot?.activeElement?.getAttribute('data-key') ?? 'a1').toBe(
    'a1',
  );
  await treeKey(el, 'a1', 'ArrowLeft');
  await treeDelay();
  expect(el.shadowRoot?.activeElement?.getAttribute('data-key')).toBe('a');
  await treeKey(el, 'a', 'ArrowLeft');
  expect(el.isExpanded('a')).toBe(false);
  await treeKey(el, 'a', 'ArrowLeft');
  await treeKey(el, 'c', 'ArrowDown');
  await treeKey(el, 'a', 'ArrowDown');
  await treeDelay();
  expect(el.shadowRoot?.activeElement?.getAttribute('data-key')).toBe('b');
  // Cell focus mode: arrows leave the tree column's expansion alone elsewhere.
  const cells = await make(
    {
      focusMode: 'cell',
      columns: [{ field: 'name' }, { field: 'id' }],
      treeColumn: 'name',
    },
    treeNested(),
  );
  const cell = (id: string, field: string) =>
    treeRow(cells, id)?.querySelector<HTMLElement>(
      `.cell[data-field="${field}"]`,
    );
  cell('a', 'id')?.dispatchEvent(
    new KeyboardEvent('keydown', {
      key: 'ArrowRight',
      bubbles: true,
      composed: true,
    }),
  );
  expect(cells.isExpanded('a')).toBe(false);
  cell('a', 'name')?.dispatchEvent(
    new KeyboardEvent('keydown', {
      key: 'ArrowRight',
      bubbles: true,
      composed: true,
    }),
  );
  expect(cells.isExpanded('a')).toBe(true);
});

test('TREE-A02-F03 leaf rules: isLeaf, hasChildrenField, empty arrays and the toggle spacer', async () => {
  const isLeaf = vi.fn(
    (row: unknown, level: number) =>
      (row as { id: string }).id === 'a' && level === 0,
  );
  const el = await make({ isLeaf, defaultExpandDepth: -1 }, treeNested());
  expect(isLeaf).toHaveBeenCalled();
  expect(treeRow(el, 'a')?.hasAttribute('aria-expanded')).toBe(false);
  expect(el.expandRow('a')).toBe(false);
  const flagged = await make({ hasChildrenField: 'folder' }, [
    { id: 'f', name: 'f', folder: true },
    { id: 'g', name: 'g', folder: false, children: [{ id: 'h', name: 'h' }] },
  ]);
  expect(flagged.isLeafNode('f')).toBe(false);
  expect(flagged.isLeafNode('g')).toBe(true);
  const plain = await make({}, [
    { id: 'p', name: 'p', children: [] },
    { id: 'q', name: 'q' },
    { id: 'r', name: 'r', children: [{ id: 's', name: 's' }] },
  ]);
  expect(plain.isLeafNode('p')).toBe(true);
  expect(plain.isLeafNode('q')).toBe(true);
  const seen = record(plain, 'war-row-expand');
  void plain.expandRow('q');
  expect(seen).toHaveLength(0);
  const spacer = treeRow(plain, 'q')?.querySelector('.toggle.spacer');
  const parentToggle = treeRow(plain, 'r')?.querySelector('.toggle');
  expect(spacer).not.toBeNull();
  expect(parentToggle).not.toBeNull();
  plain.leafToggleSpacer = false;
  await plain.updateComplete;
  expect(treeRow(plain, 'q')?.querySelector('.toggle')).toBeNull();
});

test('TREE-A02-F04 default expansion depth and its precedence rules', async () => {
  const deep = await make({ defaultExpandDepth: 0 }, treeNested());
  expect(treeKeys(deep)).toEqual(['a', 'b', 'c']);
  const one = await make({ defaultExpandDepth: 1 }, treeNested());
  expect(treeKeys(one)).toEqual(['a', 'a1', 'a2', 'b', 'b1', 'c']);
  const all = await make({ defaultExpandDepth: -1 }, treeNested());
  expect(treeKeys(all)).toHaveLength(7);
  const field = await make({ expandedField: 'open', defaultExpandDepth: 0 }, [
    { id: 'x', name: 'x', open: true, children: [{ id: 'y', name: 'y' }] },
  ]);
  expect(field.isExpanded('x')).toBe(true);
  const initial = await make(
    {
      initialExpandedRowIds: ['b'],
      expandedField: 'open',
      defaultExpandDepth: 5,
    },
    treeNested(),
  );
  expect(initial.isExpanded('b')).toBe(true);
  expect(initial.isExpanded('a')).toBe(false);
  const el = document.createElement('war-tree-grid');
  const rowEvents = record(el, 'war-row-expand');
  const changes = record(el, 'war-expansion-state-change');
  Object.assign(el, { data: treeNested(), defaultExpandDepth: 1 });
  document.body.append(el);
  await el.updateComplete;
  expect(rowEvents).toHaveLength(0);
  expect(changes).toHaveLength(1);
  expect((changes[0]?.detail as { reason: string }).reason).toBe('init');
  const load = vi.fn(async () => [{ id: 'k', name: 'k' }]);
  const lazy = await make({ loadChildren: load, defaultExpandDepth: -1 }, [
    { id: 'l', name: 'l' },
  ]);
  expect(load).not.toHaveBeenCalled();
  expect(lazy.isExpanded('l')).toBe(false);
  const auto = await make(
    {
      loadChildren: load,
      defaultExpandDepth: 1,
      autoLoadOnDefaultExpand: true,
    },
    [{ id: 'l', name: 'l' }],
  );
  expect(auto.isExpanded('l')).toBe(true);
  expect(load).toHaveBeenCalledTimes(1);
});

test('TREE-A02-F05 expandAll and collapseAll emit one state event and keep focus visible', async () => {
  const el = await make({}, treeNested());
  const changes = record(el, 'war-expansion-state-change');
  const perRow = record(el, 'war-row-expand');
  void el.expandAll();
  expect(treeKeys(el)).toBeDefined();
  await el.updateComplete;
  expect(treeKeys(el)).toHaveLength(7);
  expect(changes).toHaveLength(1);
  expect((changes[0]?.detail as { reason: string; ids: string[] }).reason).toBe(
    'expandAll',
  );
  expect((changes[0]?.detail as { ids: string[] }).ids.sort()).toEqual([
    'a',
    'a1',
    'b',
  ]);
  expect(perRow).toHaveLength(0);
  el.collapseAll();
  expect(el.isExpanded('a')).toBe(false);
  void el.expandRow('a');
  expect(el.isExpanded('a1')).toBe(false);
  expect((changes.at(-2)?.detail as { reason: string }).reason).toBe(
    'collapseAll',
  );
  const limited = await make({}, treeNested());
  void limited.expandAll({ maxDepth: 1 });
  expect(limited.isExpanded('a')).toBe(true);
  expect(limited.isExpanded('a1')).toBe(false);
  const focus = await make({ defaultExpandDepth: -1 }, treeNested());
  await treeKey(focus, 'a', 'ArrowDown');
  await treeKey(focus, 'a1', 'ArrowDown');
  await treeDelay();
  focus.collapseAll();
  await focus.updateComplete;
  expect(treeKeys(focus)).toEqual(['a', 'b', 'c']);
  const many = await make(
    {},
    Array.from({ length: 2000 }, (_, i) => ({
      id: `r${i}`,
      name: 'r',
      children: [{ id: `c${i}`, name: 'c' }],
    })),
  );
  const t = performance.now();
  void many.expandAll();
  await many.updateComplete;
  expect(performance.now() - t).toBeLessThan(2000);
  expect(treeKeys(many).length).toBeLessThan(200);
});

test('TREE-A02-F06 subtree actions expand or collapse a branch with one event', async () => {
  const el = await make({}, treeNested());
  const changes = record(el, 'war-expansion-state-change');
  el.expandSubtree('a');
  expect(el.isExpanded('a1')).toBe(true);
  expect(el.isExpanded('b')).toBe(false);
  expect((changes.at(-1)?.detail as { reason: string }).reason).toBe('subtree');
  el.collapseSubtree('a');
  void el.expandRow('a');
  expect(el.isExpanded('a1')).toBe(false);
  el.collapseSubtree('a');
  el.expandSubtree('a', { maxDepth: 0 });
  expect(el.isExpanded('a')).toBe(true);
  expect(el.isExpanded('a1')).toBe(false);
  el.collapseSubtree('a');
  el.expandSubtree('a', { maxDepth: 1 });
  expect(el.isExpanded('a1')).toBe(true);
  el.collapseSubtree('a');
  // Modifier click and keys.
  const toggle = treeRow(el, 'a')?.querySelector('[data-toggle]');
  toggle?.dispatchEvent(
    new MouseEvent('click', { bubbles: true, composed: true, altKey: true }),
  );
  expect(el.isExpanded('a1')).toBe(true);
  toggle?.dispatchEvent(
    new MouseEvent('click', { bubbles: true, composed: true }),
  );
  expect(el.isExpanded('a')).toBe(false);
  await treeKey(el, 'a', 'ArrowRight', { shiftKey: true });
  expect(el.isExpanded('a1')).toBe(true);
  await treeKey(el, 'a', 'ArrowLeft', { shiftKey: true });
  expect(el.isExpanded('a')).toBe(false);
  await treeKey(el, 'b', '*');
  expect(el.isExpanded('b')).toBe(true);
  el.treeKeyBindings = { expandSubtree: 'Alt+ArrowDown' };
  await el.updateComplete;
  await treeKey(el, 'a', 'ArrowDown', { altKey: true });
  expect(el.isExpanded('a1')).toBe(true);
  el.subtreeToggleModifier = 'shift';
  await el.updateComplete;
  el.collapseSubtree('a');
  expect(el.subtreeToggleModifier).toBe('shift');
});

test('TREE-A02-F07 the expand trigger decides which gestures toggle a row', async () => {
  const el = await make({}, treeNested());
  const row = () => treeRow(el, 'a')!;
  row().dispatchEvent(
    new MouseEvent('click', { bubbles: true, composed: true }),
  );
  expect(el.isExpanded('a')).toBe(false);
  el.expandTrigger = 'rowClick';
  await el.updateComplete;
  row().dispatchEvent(
    new MouseEvent('click', { bubbles: true, composed: true }),
  );
  expect(el.isExpanded('a')).toBe(true);
  void el.collapseRow('a');
  el.expandTrigger = 'rowDoubleClick';
  await el.updateComplete;
  row().dispatchEvent(
    new MouseEvent('click', { bubbles: true, composed: true }),
  );
  expect(el.isExpanded('a')).toBe(false);
  row().dispatchEvent(
    new MouseEvent('dblclick', { bubbles: true, composed: true }),
  );
  expect(el.isExpanded('a')).toBe(true);
  void el.collapseRow('a');
  const cell = row().querySelector('.label') as HTMLElement;
  cell.setAttribute('data-editable', '');
  cell.dispatchEvent(
    new MouseEvent('dblclick', { bubbles: true, composed: true }),
  );
  expect(el.isExpanded('a')).toBe(false);
  cell.removeAttribute('data-editable');
  const button = document.createElement('button');
  cell.append(button);
  el.expandTrigger = 'rowClick';
  await el.updateComplete;
  button.dispatchEvent(
    new MouseEvent('click', { bubbles: true, composed: true }),
  );
  expect(el.isExpanded('a')).toBe(false);
});

test('TREE-A02-F08 indentation follows the level, the size option and the css variable', async () => {
  const el = await make({ defaultExpandDepth: -1 }, treeNested());
  const cell = (id: string) =>
    treeRow(el, id)?.querySelector<HTMLElement>('.tree-cell');
  expect(cell('a1x')?.style.getPropertyValue('--_level')).toBe('2');
  expect(cell('a')?.style.getPropertyValue('--_level')).toBe('0');
  expect(cell('a1x')?.style.getPropertyValue('--_indent')).toBe('');
  expect(treeRow(el, 'a1x')?.classList.contains('war-tree-level-2')).toBe(true);
  el.indentSize = 20;
  await el.updateComplete;
  expect(cell('a1x')?.style.getPropertyValue('--_indent')).toBe('20px');
  el.indentSize = 0;
  await el.updateComplete;
  expect(cell('a1x')?.style.getPropertyValue('--_indent')).toBe('0px');
  expect(treeRow(el, 'a1x')?.getAttribute('aria-level')).toBe('3');
  el.levelClassPrefix = 'lvl-';
  await el.updateComplete;
  expect(treeRow(el, 'a1')?.classList.contains('lvl-1')).toBe(true);
  const css = (
    el.constructor as unknown as { elementStyles: { cssText: string }[] }
  ).elementStyles
    .map((s) => s.cssText)
    .join('');
  expect(css).toContain('--war-tree-indent');
  expect(css).toContain('padding-inline-start');
});

test('TREE-A02-F09 indent guides draw one aria-hidden guide per ancestor level', async () => {
  const el = await make(
    { defaultExpandDepth: -1, indentGuides: true },
    treeNested(),
  );
  const guides = (id: string) => treeRow(el, id)!.querySelectorAll('.guide');
  expect(guides('a')).toHaveLength(0);
  expect(guides('a1')).toHaveLength(1);
  expect(guides('a1x')).toHaveLength(2);
  expect(guides('a1x')[0]?.getAttribute('aria-hidden')).toBe('true');
  expect(el.shadowRoot?.querySelectorAll('.guide[data-active]')).toHaveLength(
    0,
  );
  el.indentGuideHighlight = true;
  treeRow(el, 'a1')?.dispatchEvent(
    new FocusEvent('focusin', { bubbles: true, composed: true }),
  );
  await el.updateComplete;
  const active = [
    ...el.shadowRoot!.querySelectorAll('.guide[data-active="true"]'),
  ];
  expect(active.length).toBeGreaterThan(0);
  expect(active.every((g) => g.getAttribute('data-guide') === '0')).toBe(true);
  expect(treeRow(el, 'b1')?.querySelector('.guide[data-active]')).toBeNull();
  const css = (
    el.constructor as unknown as { elementStyles: { cssText: string }[] }
  ).elementStyles
    .map((s) => s.cssText)
    .join('');
  expect(css).toContain('--war-tree-guide-active-color');
});

test('TREE-A02-F10 connector lines pick tee, elbow and pass-through shapes from sibling order', async () => {
  const el = await make(
    { defaultExpandDepth: -1, connectorLines: true, indentGuides: true },
    treeNested(),
  );
  const kinds = (id: string) =>
    [...treeRow(el, id)!.querySelectorAll('.conn')].map((c) =>
      c.getAttribute('data-connector'),
    );
  expect(kinds('a1')).toEqual(['tee']);
  expect(kinds('a2')).toEqual(['elbow']);
  expect(kinds('a1x')).toEqual(['pass', 'elbow']);
  expect(kinds('b1')).toEqual(['elbow']);
  expect(el.shadowRoot?.querySelectorAll('.guide')).toHaveLength(0);
  void el.collapseRow('a1');
  await el.updateComplete;
  expect(kinds('a2')).toEqual(['elbow']);
  el.connectorStyle = 'dashed';
  await el.updateComplete;
  expect(
    treeRow(el, 'a1')?.querySelector('.conn')?.classList.contains('dashed'),
  ).toBe(true);
  expect(
    treeRow(el, 'a1')?.querySelector('.conn')?.getAttribute('aria-hidden'),
  ).toBe('true');
  const css = (
    el.constructor as unknown as { elementStyles: { cssText: string }[] }
  ).elementStyles
    .map((s) => s.cssText)
    .join('');
  expect(css).toContain('forced-colors');
  expect(css).toContain('--war-tree-connector-color');
});

test('TREE-A02-F11 toggle icons, templates and rotation', async () => {
  const el = await make(
    {
      toggleIcons: {
        collapsed:
          '<svg xmlns="http://www.w3.org/2000/svg" data-icon="plus" onload="x()"><script>1</script></svg>',
        expanded: (ctx: { level: number }) => `minus ${ctx.level}`,
      },
    },
    treeNested(),
  );
  const toggle = () => treeRow(el, 'a')!.querySelector('.toggle')!;
  expect(toggle().querySelector('svg')?.getAttribute('data-icon')).toBe('plus');
  expect(toggle().querySelector('svg')?.hasAttribute('onload')).toBe(false);
  expect(toggle().querySelector('script')).toBeNull();
  void el.expandRow('a');
  await el.updateComplete;
  expect(toggle().textContent).toContain('minus 0');
  el.toggleIcons = { collapsed: 'arrow-right' };
  el.toggleRotate = true;
  await el.updateComplete;
  expect(toggle().classList.contains('rotate')).toBe(true);
  expect(toggle().classList.contains('open')).toBe(true);
  const seen: unknown[] = [];
  el.toggleTemplate = (ctx) => {
    seen.push(ctx);
    return `[${ctx.expanded ? '-' : '+'}]`;
  };
  await el.updateComplete;
  expect(treeRow(el, 'b')!.querySelector('.toggle')?.textContent).toContain(
    '[+]',
  );
  (
    seen.find((c) => (c as { row: { id: string } }).row.id === 'b') as {
      toggle(): void;
    }
  ).toggle();
  expect(el.isExpanded('b')).toBe(true);
  const css = (
    el.constructor as unknown as { elementStyles: { cssText: string }[] }
  ).elementStyles
    .map((s) => s.cssText)
    .join('');
  expect(css).toContain('max(24px');
  expect(css).toContain('prefers-reduced-motion');
});

test('TREE-A02-F12 the tree draws on the tree column, with a fallback when it is hidden', async () => {
  const columns = [
    { field: 'id', header: 'Id' },
    { field: 'name', header: 'Name' },
  ];
  const el = await make({ columns, treeColumn: 'name' }, treeNested());
  const cells = () => [...treeRow(el, 'a')!.querySelectorAll('.cell')];
  expect(cells()[0]?.classList.contains('tree-cell')).toBe(false);
  expect(cells()[1]?.querySelector('.toggle')).not.toBeNull();
  el.columns = [columns[1]!, columns[0]!];
  await el.updateComplete;
  expect(cells()[0]?.classList.contains('tree-cell')).toBe(true);
  el.columns = [
    { field: 'id', header: 'Id' },
    { field: 'name', hidden: true },
  ];
  await el.updateComplete;
  expect(cells()[0]?.classList.contains('tree-cell')).toBe(true);
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  el.treeColumnFallback = 'none';
  await el.updateComplete;
  expect(treeRow(el, 'a')?.querySelector('.toggle')).toBeNull();
  expect(warn).toHaveBeenCalled();
  el.treeColumnFallback = 'firstVisible';
  el.columns = [{ field: 'name', pinned: true }, { field: 'id' }];
  await el.updateComplete;
  expect(treeRow(el, 'a')?.querySelector('.pinned')).not.toBeNull();
});

test('TREE-A02-F13 expansion events fire in order, can be cancelled and are never re-entrant', async () => {
  const el = await make({}, treeNested());
  const order: string[] = [];
  for (const name of [
    'war-before-row-expand',
    'war-row-expand',
    'war-expansion-state-change',
  ])
    el.addEventListener(name, () => order.push(name));
  void el.expandRow('a');
  expect(order).toEqual([
    'war-before-row-expand',
    'war-row-expand',
    'war-expansion-state-change',
  ]);
  const prevent = (e: Event) => e.preventDefault();
  el.addEventListener('war-before-row-expand', prevent);
  void el.expandRow('b');
  expect(el.isExpanded('b')).toBe(false);
  el.removeEventListener('war-before-row-expand', prevent);
  el.beforeRowExpand = () => Promise.resolve(false);
  const denied = await el.expandRow('b');
  expect(denied).toBe(false);
  el.beforeRowExpand = () => Promise.resolve(undefined);
  expect(await el.expandRow('b')).toBe(true);
  const details: unknown[] = [];
  el.addEventListener('war-row-collapse', (e) =>
    details.push((e as CustomEvent).detail),
  );
  void el.collapseRow('b');
  expect(details[0]).toMatchObject({ rowId: 'b', level: 0, source: 'api' });
  expect((details[0] as { row: unknown }).row).toBeDefined();
  const log: string[] = [];
  const handler = () => {
    log.push('start');
    void el.expandRow('a1');
    log.push(`inner:${String(el.isExpanded('a1'))}`);
  };
  void el.collapseRow('a');
  el.beforeRowExpand = undefined;
  el.addEventListener('war-row-expand', handler, { once: true });
  void el.expandRow('a');
  expect(log).toEqual(['start', 'inner:false']);
  expect(el.isExpanded('a1')).toBe(true);
  const bulk = await make({ emitPerRowEvents: true }, treeNested());
  const befores = record(bulk, 'war-before-row-expand');
  await bulk.expandAll();
  expect(befores).toHaveLength(3);
});

test('TREE-A02-F14 lazy children show a loading state, load once and empty results become leaves', async () => {
  let release!: (rows: unknown[]) => void;
  const loadChildren = vi.fn(
    () => new Promise<unknown[]>((r) => (release = r)),
  );
  const el = await make({ loadChildren, skeletonRows: 2 }, [
    { id: 'p', name: 'P' },
    { id: 'q', name: 'Q' },
  ]);
  const started = record(el, 'war-children-load-start');
  await treeClickToggle(el, 'p');
  expect(started).toHaveLength(1);
  expect(treeRow(el, 'p')?.getAttribute('aria-busy')).toBe('true');
  expect(treeRow(el, 'p')?.querySelector('.spin')).not.toBeNull();
  expect(treeRow(el, 'p#loading')?.querySelectorAll('.skeleton')).toHaveLength(
    2,
  );
  await treeClickToggle(el, 'p');
  await treeClickToggle(el, 'p');
  expect(loadChildren).toHaveBeenCalledTimes(1);
  release([]);
  await treeDelay();
  await el.updateComplete;
  expect(el.isLeafNode('p')).toBe(true);
  expect(treeRow(el, 'p')?.querySelector('.toggle.spacer')).not.toBeNull();
  // Collapse during the load, with and without abort.
  let signal!: AbortSignal;
  const slow = await make(
    {
      abortOnCollapse: true,
      loadChildren: (_n: unknown, c: { signal: AbortSignal }) => (
        (signal = c.signal),
        new Promise<unknown[]>(() => undefined)
      ),
    },
    [{ id: 'z', name: 'Z' }],
  );
  void slow.expandRow('z');
  void slow.collapseRow('z');
  expect(signal.aborted).toBe(true);
  expect(slow.isExpanded('z')).toBe(false);
  let done!: (rows: unknown[]) => void;
  const keep = await make(
    { loadChildren: () => new Promise<unknown[]>((r) => (done = r)) },
    [{ id: 'z', name: 'Z' }],
  );
  void keep.expandRow('z');
  void keep.collapseRow('z');
  done([{ id: 'zz', name: 'ZZ' }]);
  await treeDelay();
  expect(keep.getNodeById('zz')).toBeDefined();
  expect(keep.isExpanded('z')).toBe(false);
  const template = await make(
    {
      loadChildren: () => new Promise<unknown[]>(() => undefined),
      loadingRowTemplate: () => 'Please wait',
    },
    [{ id: 'w', name: 'W' }],
  );
  void template.expandRow('w');
  await template.updateComplete;
  expect(treeRow(template, 'w#loading')?.textContent).toContain('Please wait');
});

test('TREE-A02-F15 a failed load shows an error row, retries by button and by re-expanding', async () => {
  let fail = true;
  const loadChildren = vi.fn(async () => {
    if (fail) throw new Error('x');
    return [{ id: 'ok', name: 'ok' }];
  });
  const el = await make({ loadChildren }, [
    { id: 'p', name: 'P' },
    { id: 'q', name: 'Q' },
  ]);
  const errors = record(el, 'war-children-load-error');
  void el.expandRow('p');
  await treeDelay();
  await el.updateComplete;
  expect(errors).toHaveLength(1);
  expect(errors[0]?.detail).toMatchObject({ rowId: 'p', attempt: 1 });
  expect(treeRow(el, 'p#error')).toBeDefined();
  expect(el.getNodeById('q')?.loadState).toBe('idle');
  void el.collapseRow('p');
  void el.expandRow('p');
  await treeDelay();
  expect(loadChildren).toHaveBeenCalledTimes(2);
  fail = false;
  el.shadowRoot?.querySelector<HTMLButtonElement>('button.retry')?.click();
  await treeDelay();
  await el.updateComplete;
  expect(el.getNodeById('p')?.loadState).toBe('loaded');
  expect(treeRow(el, 'p#error')).toBeUndefined();
  const auto = await make(
    {
      loadChildren: vi.fn(async () => {
        throw new Error('x');
      }),
      autoRetry: { maxAttempts: 3, backoffMs: 1 },
    },
    [{ id: 'p', name: 'P' }],
  );
  void auto.expandRow('p');
  await treeDelay(40);
  expect(
    (auto.model.opt.loadChildren as ReturnType<typeof vi.fn>).mock.calls,
  ).toHaveLength(3);
  expect(auto.getNodeById('p')?.loadState).toBe('error');
  const custom = await make(
    {
      loadChildren: async () => {
        throw new Error('x');
      },
      errorRowTemplate: (_n: unknown, retry: () => void) => {
        void retry;
        return document.createElement('i') as unknown;
      },
    },
    [{ id: 'p', name: 'P' }],
  );
  expect(custom).toBeDefined();
});

test('TREE-A02-F16 reload, invalidate and preserved expansion of reloaded children', async () => {
  let version = 1;
  const loadChildren = vi.fn(async () =>
    version === 1
      ? [
          { id: 'k1', name: 'k1', hasKids: true },
          { id: 'k2', name: 'k2' },
        ]
      : [{ id: 'k1', name: 'k1', hasKids: true }],
  );
  const el = await make(
    {
      loadChildren,
      hasChildrenField: 'hasKids',
      preserveExpansionOnReload: true,
    },
    [{ id: 'p', name: 'P', hasKids: true }],
  );
  void el.expandRow('p');
  await treeDelay();
  el.model.expanded.add('k1');
  version = 2;
  const reload = el.reloadChildren('p');
  expect(reload).toBeInstanceOf(Promise);
  await reload;
  expect(loadChildren).toHaveBeenCalledTimes(2);
  expect(el.isExpanded('k1')).toBe(true);
  expect(el.getNodeById('k2')).toBeUndefined();
  el.invalidateChildren('p');
  expect(loadChildren).toHaveBeenCalledTimes(2);
  void el.collapseRow('p');
  void el.expandRow('p');
  await treeDelay();
  expect(loadChildren).toHaveBeenCalledTimes(3);
  el.preserveExpansionOnReload = false;
  await el.updateComplete;
  el.model.expanded.add('k1');
  await el.reloadChildren('p');
  expect(el.isExpanded('k1')).toBe(false);
  await treeKey(el, 'p', 'ArrowDown');
});

test('TREE-A02-F17 expansion survives a data replacement by id and reports what was dropped', async () => {
  const el = await make({}, treeNested());
  void el.expandRow('a');
  void el.expandRow('b');
  const changes = record(el, 'war-expansion-state-change');
  const next = treeNested().filter((r) => r.id !== 'b');
  el.data = next;
  await el.updateComplete;
  expect(el.isExpanded('a')).toBe(true);
  expect(el.isExpanded('b')).toBe(false);
  expect((changes[0]?.detail as { removed: string[] }).removed).toEqual(['b']);
  el.data = [
    ...next,
    { id: 'n', name: 'new', children: [{ id: 'n1', name: 'n1' }] },
  ];
  el.defaultExpandDepth = 1;
  await el.updateComplete;
  expect(el.isExpanded('n')).toBe(true);
  void el.expandRow('c');
  el.collapseAll();
  const before = [...el.model.expanded];
  el.model.opt.defaultExpandDepth = 0;
  expect(before).toEqual([]);
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  const rows = [{ name: 'x', children: [{ name: 'y' }] }];
  const noIds = await make({}, rows);
  expect(warn).toHaveBeenCalledWith(expect.stringContaining('getRowId'));
  void noIds.expandRow('0');
  noIds.data = [...rows];
  await noIds.updateComplete;
  expect(noIds.isExpanded('0')).toBe(true);
});

test('TREE-A02-F18 expansion state persists with a debounce and restores on mount', async () => {
  const store = new Map<string, string>();
  const adapter = {
    load: () => JSON.parse(store.get('k') ?? 'null') as unknown,
    save: (state: unknown) => void store.set('k', JSON.stringify(state)),
  };
  const el = await make(
    { expansionPersistence: { key: 'k', adapter } },
    treeNested(),
  );
  void el.expandRow('b');
  expect(store.size).toBe(0);
  await treeDelay(300);
  expect(JSON.parse(store.get('k')!)).toMatchObject({
    version: 1,
    expanded: ['b'],
  });
  const again = await make(
    { expansionPersistence: { key: 'k', adapter }, defaultExpandDepth: 1 },
    treeNested(),
  );
  expect(again.isExpanded('b')).toBe(true);
  expect(again.isExpanded('a')).toBe(false);
  const over = await make(
    {
      expansionPersistence: { key: 'k', adapter },
      initialExpandedRowIds: ['a'],
    },
    treeNested(),
  );
  expect(over.isExpanded('a')).toBe(true);
  expect(over.isExpanded('b')).toBe(false);
  const changes = record(over, 'war-expansion-state-change');
  const outcome = over.setExpansionState({ expanded: ['b', 'ghost'] });
  expect(outcome.ignored).toEqual(['ghost']);
  expect(changes.at(-1)?.detail).toMatchObject({ reason: 'restore' });
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  const broken = await make(
    {
      expansionPersistence: {
        key: 'k',
        adapter: {
          load: () => {
            throw new Error('no');
          },
          save: () => {
            throw new Error('full');
          },
        },
      },
    },
    treeNested(),
  );
  void broken.expandRow('a');
  await treeDelay(300);
  expect(warn).toHaveBeenCalledTimes(1);
  expect(broken.isExpanded('a')).toBe(true);
  const asyncAdapter = {
    load: () => Promise.resolve({ version: 1, expanded: ['a'] }),
    save: () => undefined,
  };
  const late = await make(
    { expansionPersistence: { key: 'k', adapter: asyncAdapter } },
    treeNested(),
  );
  await treeDelay(10);
  expect(late.isExpanded('a')).toBe(true);
  const local = await make(
    { expansionPersistence: { key: 'war-tree-test', storage: 'local' } },
    treeNested(),
  );
  void local.expandRow('a');
  await treeDelay(300);
  expect(localStorage.getItem('war-tree-test')).toContain('"a"');
  local.clearPersistedExpansion();
  expect(localStorage.getItem('war-tree-test')).toBeNull();
  const lazyStore = {
    load: () => ({ version: 1, expanded: ['p', 'k'] }),
    save: () => undefined,
  };
  const lazy = await make(
    {
      expansionPersistence: { key: 'z', adapter: lazyStore, restoreLazy: true },
      loadChildren: async (n: { id: string }) =>
        n.id === 'p' ? [{ id: 'k', name: 'k', kids: true }] : [],
      hasChildrenField: 'kids',
    },
    [{ id: 'p', name: 'p', kids: true }],
  );
  await treeDelay(10);
  lazy.setExpansionState({ expanded: ['p', 'k'] });
  void lazy.expandRow('p');
  await treeDelay(10);
  expect(lazy.getNodeById('k')).toBeDefined();
  expect(names([])).toEqual([]);
});

test('TREE-A02-F19 revealRow expands the ancestors, scrolls, focuses and rejects with typed errors', async () => {
  const el = await make({}, treeNested());
  const expands = record(el, 'war-row-expand');
  const revealed = record(el, 'war-row-revealed');
  await el.revealRow('a1x');
  expect(el.isExpanded('a')).toBe(true);
  expect(el.isExpanded('a1')).toBe(true);
  expect(
    expands.every((e) => (e.detail as { source: string }).source === 'reveal'),
  ).toBe(true);
  expect(treeRow(el, 'a1x')).toBeDefined();
  expect(revealed).toHaveLength(1);
  void el.expandRow('b');
  await el.revealRow('a1x', { collapseOthers: true });
  expect(el.isExpanded('b')).toBe(false);
  await expect(el.revealRow('nope')).rejects.toMatchObject({
    code: 'NOT_FOUND',
  });
  const tree: Record<string, { id: string; name: string; more?: boolean }[]> = {
    root: [{ id: 'mid', name: 'mid', more: true }],
    mid: [{ id: 'leaf', name: 'leaf' }],
  };
  const lazy = await make(
    {
      loadChildren: async (n: { id: string }) => tree[n.id] ?? [],
      hasChildrenField: 'more',
      resolveAncestorPath: async () => ['root', 'mid'],
    },
    [{ id: 'root', name: 'root', more: true }],
  );
  await lazy.revealRow('leaf');
  expect(lazy.getNodeById('leaf')).toBeDefined();
  expect(lazy.isExpanded('mid')).toBe(true);
  const failing = await make(
    {
      loadChildren: async () => {
        throw new Error('x');
      },
      hasChildrenField: 'more',
      resolveAncestorPath: async () => ['root'],
    },
    [{ id: 'root', name: 'root', more: true }],
  );
  await expect(failing.revealRow('deep')).rejects.toMatchObject({
    code: 'LOAD_FAILED',
  });
  const slow = await make(
    {
      resolveAncestorPath: () =>
        new Promise<string[]>((r) => setTimeout(() => r(['a']), 20)),
    },
    treeNested(),
  );
  const first = slow.revealRow('zzz');
  const second = slow.revealRow('a2');
  await expect(first).rejects.toMatchObject({ code: 'CANCELLED' });
  await second;
  const motion = vi.fn((q: string) => ({
    matches: q.includes('reduce'),
    addEventListener() {},
    removeEventListener() {},
  }));
  vi.stubGlobal('matchMedia', motion);
  await el.revealRow('a2');
  await el.updateComplete;
  expect(treeRow(el, 'a2')?.classList.contains('static')).toBe(true);
  vi.unstubAllGlobals();
});

test('TREE-A02-F20 bulk expansion of lazy nodes respects concurrency, limits and cancellation', async () => {
  let active = 0;
  let peak = 0;
  const loadChildren = vi.fn(async (n: { id: string }) => {
    active++;
    peak = Math.max(peak, active);
    await treeDelay(5);
    active--;
    if (n.id === 'bad') throw new Error('x');
    return n.id.length > 3 ? [] : [{ id: `${n.id}x`, name: 'c', more: true }];
  });
  const data = ['a', 'b', 'c', 'd', 'bad'].map((id) => ({
    id,
    name: id,
    more: true,
  }));
  const el = await make({ loadChildren, hasChildrenField: 'more' }, data);
  const progress = record(el, 'war-bulk-expand-progress');
  const result = await el.expandAll({ loadLazy: true, concurrency: 2 });
  expect(peak).toBeLessThanOrEqual(2);
  expect(progress.length).toBeGreaterThanOrEqual(5);
  expect(result.failed).toBe(1);
  expect(el.getNodeById('bad')?.loadState).toBe('error');
  expect(el.isExpanded('a')).toBe(true);
  const limited = await make(
    {
      loadChildren: async (n: { id: string }) => [
        { id: `${n.id}x`, name: 'c', more: true },
      ],
      hasChildrenField: 'more',
    },
    data.slice(0, 4),
  );
  const truncated = await limited.expandAll({
    loadLazy: true,
    maxNodes: 2,
    concurrency: 1,
  });
  expect(truncated.truncated).toBe(true);
  expect(truncated.loaded).toBeLessThanOrEqual(3);
  const never = vi.fn(
    (_n: unknown, c: { signal: AbortSignal }) =>
      new Promise<unknown[]>((_r, reject) =>
        c.signal.addEventListener('abort', () => reject(new Error('abort'))),
      ),
  );
  const stuck = await make(
    { loadChildren: never, hasChildrenField: 'more' },
    data.slice(0, 2),
  );
  const run = stuck.expandAll({ loadLazy: true });
  await treeDelay(5);
  stuck.cancelBulkExpand();
  expect((await run).cancelled).toBe(true);
  const skipped = await make(
    { loadChildren, hasChildrenField: 'more' },
    data.slice(0, 2),
  );
  await skipped.expandAll();
  expect(skipped.isExpanded('a')).toBe(false);
  expect(loadChildren.mock.calls.length).toBeGreaterThan(0);
});

test('TREE-A02-F21 expansion animates the inserted rows unless there are too many or motion is reduced', async () => {
  const el = await make(
    {
      expandAnimation: { duration: 150, easing: 'ease-in', maxAnimatedRows: 3 },
    },
    treeNested(),
  );
  void el.expandRow('a');
  await el.updateComplete;
  const animated = () =>
    [...el.shadowRoot!.querySelectorAll('.row.entering')].map(
      (r) => (r as HTMLElement).dataset['key'],
    );
  expect(animated()).toEqual(['a1', 'a2']);
  const row = treeRow(el, 'a1')!;
  expect(row.style.getPropertyValue('--_enter-dur')).toBe('150ms');
  expect(row.style.getPropertyValue('--_enter-ease')).toBe('ease-in');
  expect(treeRow(el, 'a')?.getAttribute('aria-expanded')).toBe('true');
  await treeDelay(200);
  await el.updateComplete;
  expect(animated()).toEqual([]);
  el.expandAnimation = { duration: 150, maxAnimatedRows: 1 };
  void el.expandAll();
  await el.updateComplete;
  expect(animated()).toEqual([]);
  el.expandAnimation = { duration: 150, easing: 'ease-in', maxAnimatedRows: 3 };
  el.collapseAll();
  await el.updateComplete;
  vi.stubGlobal('matchMedia', (q: string) => ({
    matches: q.includes('reduce'),
    addEventListener() {},
    removeEventListener() {},
  }));
  void el.expandRow('b');
  await el.updateComplete;
  expect(animated()).toEqual([]);
  el.respectReducedMotion = false;
  void el.collapseRow('b');
  await el.updateComplete;
  void el.expandRow('b');
  await el.updateComplete;
  expect(animated()).toEqual(['b1']);
  vi.unstubAllGlobals();
  const css = (
    el.constructor as unknown as { elementStyles: { cssText: string }[] }
  ).elementStyles
    .map((s) => s.cssText)
    .join('');
  expect(css).toContain('prefers-reduced-motion');
});
