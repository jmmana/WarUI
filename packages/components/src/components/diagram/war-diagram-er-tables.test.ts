import { createDiagramModel, createErRelationship, createErTableNode } from '@warlockcode/warui-core';
import { erTableTokens, themes } from '@warlockcode/warui-themes';
import { erTableHeight } from '@warlockcode/warui-core/diagram/er';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { getColorConflicts, getTextColor, resolveTableColors, TABLE_PALETTE } from './er-colors.js';
import { getShownColumns, measureTable } from './er-collapse.js';
import { WarDiagram } from './full.js';

const columns = (count: number) =>
  Array.from({ length: count }, (_, i) => ({ id: `c${i}`, name: `column_${i}`, type: 'INTEGER', pk: i === count - 1 }));
const table = (id: string, y: number, count = 40) => createErTableNode({ id, name: id, x: 0, y, columns: columns(count) });
const link = (id: string, from: string, to: string) =>
  createErRelationship(id, { nodeId: from, portId: 'c0:r' }, { nodeId: to, portId: 'c9:l' });

describe('table functions', () => {
  it('shows key columns first and keeps a port for every column', () => {
    const node = table('t', 0);
    expect(getShownColumns(node, 5).map((c) => c.id)).toEqual(['c39', 'c0', 'c1', 'c2', 'c3']);
    const size = measureTable(node, 5);
    expect(size.height).toBe(erTableHeight(6));
    expect(size.ports).toHaveLength(80);
    expect(size.ports!.find((p) => p.id === 'c9:l')!.y).toBeLessThan(size.height);
    expect(getShownColumns({ ...node, data: { ...node.data, expanded: true } }, 5)).toHaveLength(40);
  });

  it('gives connected tables different colours and lists conflicts', () => {
    const ids = Array.from({ length: 18 }, (_, i) => `t${i}`);
    const connectors = ids.slice(1).map((id, i) => link(`r${i}`, ids[i]!, id));
    const colors = resolveTableColors(ids, connectors);
    expect(getColorConflicts(colors, connectors)).toEqual([]);
    const fixed = resolveTableColors(ids, connectors, { t0: TABLE_PALETTE[0], t1: TABLE_PALETTE[0] });
    expect(getColorConflicts(fixed, connectors)).toEqual([['t0', 't1']]);
  });

  it('keeps the header text readable on every colour', () => {
    for (const color of TABLE_PALETTE) expect(getTextColor(color)).toBe(erTableTokens.ink.light);
    expect(getTextColor(themes['high-contrast'].primary)).toBe(erTableTokens.ink.dark);
    expect(getTextColor('var(--brand)')).toBeUndefined();
  });
});

describe('war-diagram table options', () => {
  afterEach(() => document.body.replaceChildren());

  async function mount() {
    const el = new WarDiagram();
    const model = createDiagramModel();
    model.addNode(table('a', 0));
    model.addNode(table('b', 260, 3));
    model.addConnector(createErRelationship('r', { nodeId: 'a', portId: 'c0:r' }, { nodeId: 'b', portId: 'c0:l' }));
    el.model = model;
    el.tableOptions = { collapsedColumns: 5, autoColors: true, notes: ['a', 'a/c0'], flowLegend: true };
    const colors = vi.fn();
    el.addEventListener('war-table-colors', colors);
    document.body.append(el);
    await el.updateComplete;
    return { el, colors };
  }

  const find = (el: WarDiagram, selector: string) => el.shadowRoot!.querySelectorAll(selector);

  it('collapses long tables, colours them and marks notes', async () => {
    const { el, colors } = await mount();
    expect(find(el, '[data-node-id="a"] .er-row')).toHaveLength(5);
    expect(find(el, '[data-node-id="b"] .er-row')).toHaveLength(3);
    expect(find(el, '.war-er-note')).toHaveLength(2);
    expect(find(el, '.er-node[data-table-color]')).toHaveLength(2);
    expect(find(el, '.war-er-legend')).toHaveLength(1);
    expect((colors.mock.calls[0]![0] as CustomEvent<{ conflicts: unknown[] }>).detail.conflicts).toEqual([]);
  });

  it('expands with the keyboard and moves the table below', async () => {
    const { el } = await mount();
    const toggled = vi.fn();
    el.addEventListener('war-table-toggle', toggled);
    const toggle = find(el, '.war-er-toggle')[0]!;
    expect(toggle.getAttribute('tabindex')).toBe('0');
    const before = el.model.getNode('b')!.y;
    toggle.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, composed: true }));
    await el.updateComplete;
    expect(find(el, '[data-node-id="a"] .er-row')).toHaveLength(40);
    expect(el.model.getNode('b')!.y).toBe(before + erTableHeight(41) - erTableHeight(6));
    expect((toggled.mock.calls[0]![0] as CustomEvent<unknown>).detail).toEqual({ id: 'a', expanded: true });
    find(el, '.war-er-toggle')[0]!.dispatchEvent(new MouseEvent('click', { bubbles: true, composed: true }));
    await el.updateComplete;
    expect(el.model.getNode('b')!.y).toBe(before);
  });

  it('restores full tables when the limit is removed', async () => {
    const { el } = await mount();
    el.tableOptions = {};
    await el.updateComplete;
    expect(el.model.getNode('a')!.height).toBe(erTableHeight(40));
  });
});
