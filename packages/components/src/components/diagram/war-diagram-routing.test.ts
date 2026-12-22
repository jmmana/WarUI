import { createDiagramModel, createErRelationship, createErTableNode } from '@warlockcode/warui-core';
import { getDiagramPointAlongRoute as along } from '@warlockcode/warui-core/diagram/edges';
import { deserializeDiagram } from '@warlockcode/warui-core/diagram/serialization';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { resolveClearLabelPosition } from './connector-label-place.js';
import { applyAttachSides, resolveAutoSides } from './connector-sides.js';
import { WarDiagram } from './full.js';

const node = (id: string, x: number, y: number) => ({ id, type: 'rectangle', x, y, width: 100, height: 60 });

describe('connector routing functions', () => {
  it('picks facing sides from the node positions', () => {
    expect(resolveAutoSides(node('a', 0, 0), node('b', 300, 0))).toEqual(['right', 'left']);
    expect(resolveAutoSides(node('a', 300, 0), node('b', 0, 0))).toEqual(['left', 'right']);
    expect(resolveAutoSides(node('a', 0, 0), node('b', 0, 200))).toEqual(['bottom', 'top']);
    expect(resolveAutoSides(node('a', 0, 200), node('b', 0, 0))).toEqual(['top', 'bottom']);
  });

  it('loops a self-reference between two sides or two rows', () => {
    const table = createErTableNode({ id: 't', name: 't', x: 0, y: 0, columns: [{ id: 'id', name: 'id', type: 'INTEGER' }, { id: 'parent', name: 'parent', type: 'INTEGER' }] });
    expect(resolveAutoSides(table, table)).toEqual(['right', 'top']);
    const connector = { id: 'c', source: { nodeId: 't', portId: 'id:l', side: 'auto' as const }, target: { nodeId: 't', portId: 'parent:l', side: 'auto' as const } };
    expect(resolveAutoSides(table, table, connector)).toEqual(['right', 'right']);
    const applied = applyAttachSides(connector, table, table);
    expect(applied.source).toBe(applied.target);
    expect(applied.connector.loopSide).toBe('right');
  });

  it('leaves ends without a side untouched', () => {
    const connector = { id: 'c', source: { nodeId: 'a' }, target: { nodeId: 'b' } };
    expect(applyAttachSides(connector, node('a', 0, 0), node('b', 300, 0)).connector).toBe(connector);
  });

  it('slides a label off the nodes it would cover', () => {
    const route = { path: 'M0 0L1000 0' };
    expect(resolveClearLabelPosition({ text: 'key' }, route, [], along)).toBe(0.5);
    const at = resolveClearLabelPosition({ text: 'key' }, route, [{ x: 380, y: -20, width: 240, height: 40 }], along);
    expect([0.3, 0.7]).toContain(at);
  });
});

describe('war-diagram connector editing', () => {
  afterEach(() => document.body.replaceChildren());

  async function mount() {
    const el = new WarDiagram();
    const model = createDiagramModel();
    for (const n of [node('a', 0, 0), node('mid', 200, 0), node('b', 400, 0)]) model.addNode(n);
    model.addConnector({ id: 'c', type: 'orthogonal', source: { nodeId: 'a', side: 'top' }, target: { nodeId: 'b', side: 'auto' }, labels: [{ text: 'a_id' }] });
    el.model = model;
    el.connectorEditing = true;
    document.body.append(el);
    await el.updateComplete;
    return el;
  }

  const route = (el: WarDiagram) => el.getConnectorRoute('c')!;
  const press = (target: Element, key: string) =>
    target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, composed: true, cancelable: true }));

  it('attaches on the chosen sides', async () => {
    const el = await mount();
    expect(route(el).points[0]).toEqual({ x: 50, y: 0 });
    expect(route(el).points.at(-1)).toEqual({ x: 400, y: 30 });
  });

  it('adds, moves and resets waypoints from the keyboard, and round-trips them', async () => {
    const el = await mount();
    const changed = vi.fn();
    el.addEventListener('war-connector-route-change', changed);
    press(el.shadowRoot!.querySelector('.diagram-connector')!, 'w');
    await el.updateComplete;
    const handle = el.shadowRoot!.querySelector('.war-waypoint')!;
    const before = el.model.connectors[0]!.points![0]!;
    press(handle, 'ArrowDown');
    expect(el.model.connectors[0]!.points).toEqual([{ x: before.x, y: before.y + 10 }]);
    expect(route(el).type).toBe('polyline');

    const saved = deserializeDiagram(el.exportJson()).model.connectors[0]!;
    expect(saved.points).toHaveLength(1);
    expect(saved.source.side).toBe('top');
    expect(saved.target.side).toBe('auto');
    el.importJson(el.exportJson());
    expect(el.model.connectors[0]!.points).toHaveLength(1);

    await el.updateComplete;
    press(el.shadowRoot!.querySelector('.diagram-connector')!, 'r');
    expect(el.model.connectors[0]!.points).toBeUndefined();
    expect(changed).toHaveBeenCalledTimes(3);
  });

  it('does not edit a read-only diagram', async () => {
    const el = await mount();
    el.readOnly = true;
    await el.updateComplete;
    press(el.shadowRoot!.querySelector('.diagram-connector')!, 'w');
    expect(el.model.connectors[0]!.points).toBeUndefined();
  });

  it('keeps the dash of a non-identifying relationship', async () => {
    const el = await mount();
    el.model.addConnector(createErRelationship('optional', { nodeId: 'a' } as never, { nodeId: 'b' } as never, { identifying: false }));
    el.requestUpdate();
    await el.updateComplete;
    const line = el.shadowRoot!.querySelector<SVGPathElement>('[data-connector-id="optional"] .connector')!;
    expect(line.style.strokeDasharray).not.toBe('');
    // pathLength=1 would stretch the first dash over the whole line.
    expect(line.hasAttribute('pathLength')).toBe(false);
  });
});
