import { afterEach, expect, test } from 'vitest';
import { createDiagramModel } from '@warlockcode/warui-core/diagram/model';
import { WarDiagram } from './war-diagram.js';

async function mount(): Promise<WarDiagram> {
  const element = new WarDiagram();
  document.body.append(element);
  element.model = createDiagramModel({
    nodes: ['a', 'b', 'c', 'd'].map((id, i) => ({
      id, type: 'task', x: 40 + i * 120, y: 40, width: 80, height: 40, data: { label: id },
    })),
    connectors: [{ id: 'ab', source: { nodeId: 'a' }, target: { nodeId: 'b' } }],
  });
  await element.updateComplete;
  return element;
}
const order = (e: WarDiagram) => e.model.nodes.map((n) => n.id).join('');
const drawn = (e: WarDiagram) => [...e.shadowRoot!.querySelectorAll('.diagram-node')].map((n) => n.getAttribute('data-node-id')).join('');

afterEach(() => document.body.replaceChildren());

test('layers: default exists, add, rename, remove moves nodes home', async () => {
  const e = await mount();
  expect(e.layers.map((l) => l.id)).toEqual(['default']);
  expect(e.addLayer('notes', 'Notes')).toBe(true);
  expect(e.addLayer('notes')).toBe(false);
  expect(e.moveToLayer(['a'], 'notes')).toBe(1);
  expect(e.getNodeLayer('a')).toBe('notes');
  e.renameLayer('notes', 'Annotations');
  expect(e.layers[1]!.name).toBe('Annotations');
  expect(e.removeLayer('default')).toBe(false);
  expect(e.removeLayer('notes')).toBe(true);
  expect(e.getNodeLayer('a')).toBe('default');
});

test('hidden layer hides its nodes and connectors; opacity wraps; lock blocks', async () => {
  const e = await mount();
  e.addLayer('x');
  e.moveToLayer(['a'], 'x');
  e.setLayerVisible('x', false);
  await e.updateComplete;
  expect(drawn(e)).not.toContain('a');
  expect(e.shadowRoot!.querySelectorAll('.diagram-connector').length).toBe(0);
  e.setLayerVisible('x', true);
  e.setLayerOpacity('x', 0.5);
  await e.updateComplete;
  expect(e.shadowRoot!.querySelector('g[opacity="0.5"]')).not.toBeNull();
  e.setLayerLocked('x', true);
  expect(e.isLocked('a')).toBe(true);
  expect(e.isLocked('b')).toBe(false);
  e.setNodeLocked(['b'], true);
  expect(e.isLocked('b')).toBe(true);
});

test('layer order, active layer and undo', async () => {
  const e = await mount();
  e.addLayer('top');
  e.activeLayer = 'top';
  e.addNode({ id: 'z', type: 'task', x: 0, y: 0, width: 10, height: 10 });
  expect(e.getNodeLayer('z')).toBe('top');
  await e.updateComplete;
  expect(drawn(e).endsWith('z')).toBe(true);
  e.moveLayer('top', 0);
  await e.updateComplete;
  expect(drawn(e).startsWith('z')).toBe(true);
  e.undo();
  expect(e.layers[0]!.id).toBe('default');
  e.setLayerVisible('default', false);
  e.undo();
  expect(e.layers[0]!.visible).toBe(true);
});

test('arrange moves the selection and respects locks', async () => {
  const e = await mount();
  e.select(['b']);
  expect(e.bringToFront()).toBe(true);
  expect(order(e)).toBe('acdb');
  expect(e.sendToBack(['d'])).toBe(true);
  expect(order(e)).toBe('dacb');
  e.select(['a', 'c']);
  e.bringForward();
  expect(order(e)).toBe('dbac');
  e.sendBackward(['c']);
  expect(order(e)).toBe('dbca');
  e.setNodeLocked(['a'], true);
  expect(e.bringToFront(['a'])).toBe(false);
  let blocked = false;
  e.addEventListener('war-before-arrange', (ev) => { blocked = true; ev.preventDefault(); });
  expect(e.sendToBack(['c'])).toBe(false);
  expect(blocked).toBe(true);
  e.undo();
});

test('keyboard shortcut and layer persistence in JSON', async () => {
  const e = await mount();
  e.select(['a']);
  e.shadowRoot!.querySelector('svg')!.dispatchEvent(new KeyboardEvent('keydown', { code: 'BracketRight', key: ']', ctrlKey: true, bubbles: true }));
  expect(order(e)).toBe('bacd');
  e.addLayer('l2');
  e.setLayerLocked('l2', true);
  const json = e.saveToJSON();
  const f = await mount();
  expect(f.loadFromJSON(json).ok).toBe(true);
  expect(f.layers.map((l) => l.id)).toEqual(['default', 'l2']);
  expect(f.layers[1]!.locked).toBe(true);
});

test('connectorLayer above draws connectors after nodes', async () => {
  const e = await mount();
  e.connectorLayer = 'above';
  await e.updateComplete;
  const c = e.shadowRoot!.querySelector('.diagram-connector')!;
  const n = e.shadowRoot!.querySelector('.diagram-node')!;
  expect(n.compareDocumentPosition(c) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
});

test('selection tools: invert, filters, permissions, nudge', async () => {
  const e = await mount();
  e.select(['a']);
  e.invertSelection();
  expect(e.getSelection().sort()).toEqual(['b', 'c', 'd']);
  e.selectableTypes = ['other'];
  e.clearSelection();
  e.invertSelection();
  expect(e.getSelection()).toEqual([]);
  e.selectableTypes = undefined;
  e.model.updateNode('b', { data: { permissions: { move: false } } });
  e.select(['a', 'b']);
  expect(e.nudge(10, 5)).toBe(1);
  expect(e.model.getNode('a')!.x).toBe(50);
  expect(e.model.getNode('b')!.x).toBe(160);
  expect(e.can('b', 'move')).toBe(false);
  expect(e.can('b', 'select')).toBe(true);
  e.shadowRoot!.querySelector('svg')!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  expect(e.getSelection()).toEqual([]);
});

test('policy, solo, lock indicators, cancelable nudge', async () => {
  const e = await mount();
  e.editPolicy = ({ id, action }) => !(id === 'a' && action === 'move');
  expect(e.can('a', 'move')).toBe(false);
  expect(e.can('b', 'move')).toBe(true);
  e.editPolicy = undefined;
  e.addLayer('x');
  e.moveToLayer(['a'], 'x');
  e.soloLayer = 'x';
  await e.updateComplete;
  expect(drawn(e)).toBe('a');
  e.soloLayer = undefined;
  e.lockIndicators = true;
  e.setNodeLocked(['b'], true);
  await e.updateComplete;
  expect(e.shadowRoot!.querySelectorAll('.lock-indicator').length).toBe(1);
  e.addEventListener('war-before-node-move', (ev) => ev.preventDefault());
  expect(e.nudge(5, 5, ['c'])).toBe(0);
});

test('lock flags, container inheritance and z-order normalization', async () => {
  const e = await mount();
  e.setNodeLockFlags(['a'], { move: true });
  expect(e.can('a', 'move')).toBe(false);
  expect(e.can('a', 'delete')).toBe(true);
  e.model.updateNode('b', { data: { parent: 'c' } });
  e.setNodeLocked(['c'], true);
  expect(e.can('b', 'move')).toBe(false);
  expect(e.can('b', 'select')).toBe(true);
  e.addLayer('low');
  e.layers = [{ id: 'low' }, { id: 'default' }];
  e.moveToLayer(['d'], 'low');
  expect(order(e)).toBe('abcd');
  expect(e.normalizeZOrder()).toBe(true);
  expect(order(e)).toBe('dabc');
  expect(e.normalizeZOrder()).toBe(false);
});
