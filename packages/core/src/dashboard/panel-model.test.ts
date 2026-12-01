import { describe, expect, it } from 'vitest';
import { readDeclarativePanels } from './panel-markup.js';
import {
  createPanelModel,
  duplicateIdStrategies,
  panelIdSelector,
  panelReadingOrder,
  resolvePanelSource,
  type DuplicateIdStrategy,
  type PanelDefinition,
  type PanelIdConflict,
} from './panel-model.js';

function warnings(): { list: string[]; warn: (m: string) => void } {
  const list: string[] = [];
  return { list, warn: (m) => list.push(m) };
}

function markup(html: string): HTMLElement {
  const root = document.createElement('div');
  root.innerHTML = html;
  return root;
}

describe('DASH-A02-F01 declarative panels', () => {
  it('renders one panel per child in declaration order, ignoring other nodes', () => {
    const root = markup(`
      <war-dashboard-panel panel-id="b" col="4" row="0" width="4" height="2"></war-dashboard-panel>
      <!-- comment -->
      <p>not a panel</p>
      <war-dashboard-panel panel-id="a" col="0" row="0" width="4" height="2"></war-dashboard-panel>
    `);
    const model = createPanelModel({ columns: 12 });
    model.setPanels(readDeclarativePanels(root));
    expect(model.getPanels().map((p) => p.id)).toEqual(['b', 'a']);
  });

  it('covers 4 columns and 2 rows from the top-left cell', () => {
    const root = markup(
      '<war-dashboard-panel panel-id="a" col="0" row="0" width="4" height="2"></war-dashboard-panel>',
    );
    const model = createPanelModel({ columns: 12 });
    model.setPanels(readDeclarativePanels(root));
    expect(model.getPanel('a')).toMatchObject({ x: 0, y: 0, w: 4, h: 2 });
  });

  it('falls back to defaults and warns once per invalid attribute', () => {
    const root = markup(
      '<war-dashboard-panel panel-id="a" col="x" row="y" width="1.5" height="2"></war-dashboard-panel>',
    );
    const { list, warn } = warnings();
    const defs = readDeclarativePanels(root, warn);
    expect(list).toHaveLength(3);
    expect(defs[0]).toEqual({ id: 'a', h: 2 });
    const model = createPanelModel({ columns: 12, warn });
    model.setPanels(defs);
    expect(model.getPanel('a')).toMatchObject({ x: 0, y: 0, w: 1, h: 2 });
    expect(list).toHaveLength(3);
  });

  it('clamps width to the column count and negative positions to 0', () => {
    const root = markup(
      '<war-dashboard-panel panel-id="a" col="-3" row="-1" width="20" height="1"></war-dashboard-panel>',
    );
    const model = createPanelModel({ columns: 12 });
    model.setPanels(readDeclarativePanels(root));
    expect(model.getPanel('a')).toMatchObject({ x: 0, y: 0, w: 12, h: 1 });
  });

  it('generates an id and warns when none is declared', () => {
    const { list, warn } = warnings();
    const root = markup(
      '<war-dashboard-panel col="1"></war-dashboard-panel><war-dashboard-panel panel-id=""></war-dashboard-panel>',
    );
    const model = createPanelModel({ warn });
    model.setPanels(readDeclarativePanels(root, warn));
    expect(model.getPanels().map((p) => p.id)).toEqual(['panel-1', 'panel-2']);
    expect(list).toHaveLength(2);
  });

  it('orders panels for reading by row, then column', () => {
    const ordered = panelReadingOrder([
      { id: 'c', x: 0, y: 1 },
      { id: 'b', x: 4, y: 0 },
      { id: 'a', x: 0, y: 0 },
    ]);
    expect(ordered.map((p) => p.id)).toEqual(['a', 'b', 'c']);
  });
});

describe('DASH-A02-F02 programmatic panels', () => {
  const sample: PanelDefinition[] = [
    { id: 'a', title: 'A', x: 0, y: 0, w: 6, h: 2 },
    { id: 'b', title: 'B', x: 6, y: 0, w: 6, h: 1 },
    { id: 'c', x: 6, y: 1, w: 6, h: 1 },
  ];

  it('renders N panels and fills defaults', () => {
    const model = createPanelModel({ columns: 12 });
    model.setPanels(sample);
    expect(model.getPanels()).toHaveLength(3);
    model.setPanels([{ id: 'x' }]);
    expect(model.getPanel('x')).toEqual({
      id: 'x',
      x: 0,
      y: 0,
      w: 1,
      h: 1,
      title: 'x',
    });
  });

  it('produces identical output for declarative and programmatic input', () => {
    const root = markup(
      '<war-dashboard-panel panel-id="a" title="A" col="2" row="1" width="3" height="2"></war-dashboard-panel>',
    );
    const declared = createPanelModel();
    declared.setPanels(readDeclarativePanels(root));
    const programmatic = createPanelModel();
    programmatic.setPanels([{ id: 'a', title: 'A', x: 2, y: 1, w: 3, h: 2 }]);
    expect(declared.getPanels()).toEqual(programmatic.getPanels());
  });

  it('diffs by id: a geometry-only change keeps every panel', () => {
    const model = createPanelModel();
    model.setPanels(sample);
    const change = model.setPanels([{ ...sample[0], x: 1 }, ...sample.slice(1)]);
    expect(change.added).toEqual([]);
    expect(change.removed).toEqual([]);
    expect(change.kept).toEqual(['a', 'b', 'c']);
    expect(change.updated).toEqual(['a']);
  });

  it('adds new ids and removes missing ids', () => {
    const model = createPanelModel();
    model.setPanels(sample);
    const change = model.setPanels([sample[0] as PanelDefinition, { id: 'z' }]);
    expect(change.added).toEqual(['z']);
    expect(change.removed).toEqual(['b', 'c']);
    expect(change.kept).toEqual(['a']);
  });

  it('accepts an empty array', () => {
    const model = createPanelModel();
    model.setPanels(sample);
    model.setPanels([]);
    expect(model.getPanels()).toEqual([]);
  });

  it('skips null entries with a warning', () => {
    const { list, warn } = warnings();
    const model = createPanelModel({ warn });
    model.setPanels([null, { id: 'a' }, undefined]);
    expect(model.getPanels().map((p) => p.id)).toEqual(['a']);
    expect(list).toHaveLength(2);
  });

  it('never mutates its input and returns copies', () => {
    const input = Object.freeze(
      sample.map((d) => Object.freeze({ ...d })),
    ) as readonly PanelDefinition[];
    const before = structuredClone(sample);
    const model = createPanelModel();
    model.setPanels(input);
    expect(input).toEqual(before);
    const out = model.getPanels();
    const first = out[0];
    if (first) first.x = 99;
    expect(model.getPanel('a')?.x).toBe(0);
  });

  it('lets the panels option win over markup with a warning', () => {
    const { list, warn } = warnings();
    const declared: PanelDefinition[] = [{ id: 'm' }];
    const option: PanelDefinition[] = [{ id: 'o' }];
    expect(resolvePanelSource(declared, option, warn)).toBe(option);
    expect(list).toHaveLength(1);
    expect(resolvePanelSource(declared, undefined, warn)).toBe(declared);
    expect(list).toHaveLength(1);
  });

  it('reports a change event with the panel count', () => {
    const model = createPanelModel();
    const counts: number[] = [];
    model.on('panelsChange', (c) => counts.push(c.count));
    model.setPanels(sample);
    model.setPanels([]);
    expect(counts).toEqual([3, 0]);
  });
});

describe('DASH-A02-F03 identity, lookup and duplicates', () => {
  function withConflicts(strategy: DuplicateIdStrategy) {
    const model = createPanelModel({ duplicateIdStrategy: strategy });
    const events: PanelIdConflict[] = [];
    model.on('panelIdConflict', (e) => events.push(e));
    model.setPanels([
      { id: 'orders', x: 0, w: 2 },
      { id: 'alerts', x: 2, w: 2 },
    ]);
    return { model, events };
  }

  it('looks panels up by case-sensitive id and never throws', () => {
    const { model } = withConflicts('error');
    expect(model.getPanel('orders')?.id).toBe('orders');
    expect(model.getPanel('Orders')).toBeNull();
    expect(model.hasPanel('alerts')).toBe(true);
    expect(model.hasPanel('nope')).toBe(false);
    expect(model.hasPanel(undefined as unknown as string)).toBe(false);
  });

  it("'error' rejects the duplicate and fires one event", () => {
    const { model, events } = withConflicts('error');
    const outcome = model.addPanel({ id: 'orders', x: 8 });
    expect(outcome).toEqual({ status: 'rejected', id: 'orders' });
    expect(model.getPanels()).toHaveLength(2);
    expect(model.getPanel('orders')?.x).toBe(0);
    expect(events).toEqual([
      { id: 'orders', strategy: 'error', resolvedId: null },
    ]);
  });

  it("'rename' suffixes the id and increments past collisions", () => {
    const { model, events } = withConflicts('rename');
    expect(model.addPanel({ id: 'orders' })).toEqual({
      status: 'renamed',
      id: 'orders-2',
    });
    expect(model.addPanel({ id: 'orders' })).toEqual({
      status: 'renamed',
      id: 'orders-3',
    });
    expect(model.getPanels()).toHaveLength(4);
    expect(events).toHaveLength(2);
    expect(events[0]).toEqual({
      id: 'orders',
      strategy: 'rename',
      resolvedId: 'orders-2',
    });
  });

  it("'replace' swaps the old panel and fires one event", () => {
    const { model, events } = withConflicts('replace');
    expect(model.addPanel({ id: 'orders', x: 8 })).toEqual({
      status: 'replaced',
      id: 'orders',
    });
    expect(model.getPanels()).toHaveLength(2);
    expect(model.getPanel('orders')?.x).toBe(8);
    expect(events).toEqual([
      { id: 'orders', strategy: 'replace', resolvedId: 'orders' },
    ]);
  });

  it('applies the strategy to duplicates inside one array', () => {
    for (const strategy of duplicateIdStrategies) {
      const model = createPanelModel({ duplicateIdStrategy: strategy });
      let count = 0;
      model.on('panelIdConflict', () => (count += 1));
      model.setPanels([{ id: 'a' }, { id: 'a' }]);
      expect(count).toBe(1);
      expect(model.getPanels().length).toBe(strategy === 'rename' ? 2 : 1);
    }
  });

  it('treats an empty id as missing and coerces numeric ids', () => {
    const { list, warn } = warnings();
    const model = createPanelModel({ warn });
    model.setPanels([{ id: '' }, { id: 7 }]);
    expect(model.getPanels().map((p) => p.id)).toEqual(['panel-1', '7']);
    expect(list).toHaveLength(2);
  });

  it('rejects an unknown strategy', () => {
    expect(() =>
      createPanelModel({
        duplicateIdStrategy: 'nope' as unknown as DuplicateIdStrategy,
      }),
    ).toThrow(RangeError);
  });

  it('escapes ids with special characters in selectors', () => {
    expect(panelIdSelector('a"b\\c')).toBe('[data-panel-id="a\\"b\\\\c"]');
    expect(panelIdSelector('a\nb')).toBe('[data-panel-id="a\\a b"]');
    const root = document.createElement('div');
    const ids = ['plain', 'has space', 'say "hi"', 'x]y z'];
    for (const id of ids) {
      const el = document.createElement('div');
      el.setAttribute('data-panel-id', id);
      root.append(el);
    }
    for (const id of ids)
      expect(root.querySelector(panelIdSelector(id))?.getAttribute('data-panel-id')).toBe(id);
  });
});