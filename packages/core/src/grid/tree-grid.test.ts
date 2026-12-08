// @vitest-environment happy-dom
import { describe, expect, it, vi } from 'vitest';
import {
  createDetailPanels,
  createTreeGrid,
  type TreeGridOptions,
} from './tree-grid.exports.js';

interface Row {
  id: string;
  parentId?: string;
  name: string;
  size: number;
  folder?: boolean;
}
const rows: Row[] = [
  { id: 'a', name: 'alpha', size: 0 },
  { id: 'a1', parentId: 'a', name: 'zed', size: 2 },
  { id: 'a2', parentId: 'a', name: 'beta', size: 4 },
  { id: 'b', name: '=cmd', size: 9 },
];
const make = (extra: Partial<TreeGridOptions<Row>> = {}) =>
  createTreeGrid<Row>({
    rows,
    getParentId: (r) => r.parentId,
    columns: [{ id: 'size', aggFunc: 'sum' }],
    ...extra,
  });
const ids = (tree: ReturnType<typeof make>) => tree.getRows().map((r) => r.id);
const flush = () => new Promise((r) => setTimeout(r, 0));

describe('tree grid', () => {
  it('expands with cancelable events and sibling metadata', () => {
    const tree = make();
    const off = tree.on('rowExpanding', (e) => e.preventDefault());
    expect(tree.expandRow('a')).toBe(false);
    off();
    expect(tree.expandRow('a')).toBe(true);
    expect(tree.getRows()[2]).toMatchObject({
      level: 2,
      posinset: 2,
      setsize: 2,
    });
    tree.collapseAll();
    expect(ids(tree)).toEqual(['a', 'b']);
  });

  it('follows the treegrid keys', () => {
    const tree = make();
    expect(tree.handleKey('a', 'ArrowRight')).toBe('a');
    expect(tree.handleKey('a', 'ArrowRight')).toBe('a1');
    expect(tree.handleKey('a1', 'ArrowLeft')).toBe('a');
    expect(tree.handleKey('a', 'ArrowLeft')).toBe('a');
    expect(tree.isRowExpanded('a')).toBe(false);
  });

  it('loads lazily once, shows errors and pages children', async () => {
    let fail = true;
    const loadChildren = vi.fn((row: Row, page: { offset: number }) => {
      if (fail) {
        fail = false;
        return Promise.reject(new Error('x'));
      }
      return Promise.resolve({
        total: 3,
        rows: [{ id: `${row.id}${page.offset}`, name: 'c', size: 1 }],
      });
    });
    const tree = make({
      rows: [{ id: 'f', name: 'f', size: 0, folder: true }],
      loadChildren,
      childPageSize: 1,
    });
    tree.expandRow('f');
    await flush();
    expect(tree.getRows()[1]!.kind).toBe('error');
    await tree.load('f');
    expect(tree.getRows().map((r) => r.kind)).toEqual([
      'row',
      'row',
      'loadMore',
    ]);
    expect(tree.getRows()[1]!.setsize).toBe(3);
    tree.collapseRow('f');
    tree.expandRow('f');
    expect(loadChildren).toHaveBeenCalledTimes(2);
  });

  it('keeps ancestors of matches and restores expansion', () => {
    const tree = make();
    tree.setQuickFilter('beta');
    expect(ids(tree)).toEqual(['a', 'a2']);
    expect(tree.getRows()[0]!.context).toBe(true);
    tree.setQuickFilter('');
    expect(ids(tree)).toEqual(['a', 'b']);
    const strict = make({ treeFilterMode: 'strict' });
    strict.setQuickFilter('beta');
    expect(ids(strict)).toEqual([]);
  });

  it('sorts siblings, aggregates and updates the ancestor chain', () => {
    const tree = make({ defaultExpandedLevel: 2 });
    tree.setSort([{ columnId: 'size', direction: 'desc' }]);
    expect(ids(tree)).toEqual(['b', 'a', 'a2', 'a1']);
    expect(tree.getAggregates('a').size).toBe(6);
    tree.applyTransaction({ update: [{ ...rows[1]!, size: 20 }] });
    expect(tree.getAggregates('a').size).toBe(24);
    expect(tree.getGrandTotal().size).toBe(33);
  });

  it('cascades selection', () => {
    const tree = make();
    tree.selectRow('a1', true);
    expect(tree.getSelectionState('a')).toBe('some');
    tree.selectRow('a', true);
    expect(tree.getSelectedIds().sort()).toEqual(['a', 'a1', 'a2']);
    expect(tree.getSelectedLeafRows()).toHaveLength(2);
  });

  it('persists expansion, debounced, and ignores unknown ids', async () => {
    vi.useFakeTimers();
    const set = vi.fn();
    const tree = make({
      persistence: { key: 'k', adapter: { get: () => null, set } },
    });
    tree.expandRow('a');
    expect(set).not.toHaveBeenCalled();
    vi.runAllTimers();
    expect(set).toHaveBeenCalledWith('k', '{"version":1,"expanded":["a"]}');
    vi.useRealTimers();
    const other = make();
    await other.setExpansionState({ version: 1, expanded: ['gone', 'a'] });
    expect(other.isRowExpanded('a')).toBe(true);
    other.setRows(rows);
    expect(other.isRowExpanded('a')).toBe(true);
  });

  it('builds filler nodes from paths and replaces them with records', () => {
    const tree = createTreeGrid<Row>({
      rows: [{ id: 'x//y', name: 'y', size: 1 }],
      getDataPath: (r) => r.id,
      defaultExpandedLevel: 3,
    });
    expect(tree.getRows().map((r) => [r.id, r.filler])).toEqual([
      ['path:x', true],
      ['path:x/y', false],
    ]);
    tree.applyTransaction({ add: [{ id: 'x', name: 'x', size: 0 }] });
    expect(tree.getRows()[0]!.filler).toBe(false);
  });

  it('exports levels and neutralises formulas', () => {
    const tree = make();
    const csv = tree.exportData({ format: 'levelColumn' });
    expect(csv).toContain('1,a,6');
    expect(csv).toContain('2,a1,2');
    tree.setLabel('b', '=cmd');
    expect(tree.exportData({ format: 'indent' })).toContain("'=cmd");
    expect(
      tree.exportData({ format: 'indent', onlyExpanded: true }),
    ).not.toContain('a1');
    expect(
      (
        JSON.parse(tree.exportData({ format: 'nested' })) as { children: [] }[]
      )[0]!.children,
    ).toHaveLength(2);
  });

  it('moves rows without cycles and allows a veto', () => {
    const tree = make();
    expect(tree.moveRow('a', 'a1')).toBe(false);
    const off = tree.on('rowDropping', (e) => e.preventDefault());
    expect(tree.moveRow('b', 'a')).toBe(false);
    off();
    expect(tree.moveByKey('b', 'ArrowRight')).toBe(true);
    expect(tree.getAggregates('a').size).toBe(15);
    expect(tree.moveByKey('b', 'ArrowLeft')).toBe(true);
    expect(ids(tree)).toEqual(['a', 'a1', 'a2', 'b']);
  });
});

describe('detail panels', () => {
  it('loads once, retries and returns focus on Escape', async () => {
    let fail = true;
    const back = vi.fn();
    const load = vi.fn(() =>
      fail ? Promise.reject(new Error('no')) : Promise.resolve('ok'),
    );
    const panels = createDetailPanels<string>({
      load,
      returnFocus: back,
      height: 500,
      maxHeight: 200,
      render: (el, { data }) => void el.append(data!),
    });
    panels.expand('1');
    const element = panels.element('1');
    await flush();
    expect(element.textContent).toContain('no');
    fail = false;
    element.querySelector('button')!.click();
    await flush();
    expect(element.textContent).toBe('ok');
    expect(panels.getHeight('1')).toBe(200);
    element.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(back).toHaveBeenCalledWith('1');
    panels.collapse('1');
    panels.expand('1');
    await flush();
    expect(load).toHaveBeenCalledTimes(2);
  });
});
