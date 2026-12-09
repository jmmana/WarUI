import { afterEach, expect, test, vi } from 'vitest';
import { WarDiagram } from './war-diagram.js';

afterEach(() => document.body.replaceChildren());

const nodes = [
  { id: 'a', type: 'process', x: 0, y: 0, width: 100, height: 50, data: { label: 'A' } },
  { id: 'b', type: 'process', x: 200, y: 0, width: 100, height: 50, data: { label: 'B' } },
];
const edges = [{ id: 'e', source: { nodeId: 'a' }, target: { nodeId: 'b' } }];

test('DIAG-A27-F03 properties assigned before the element is defined are applied after upgrade', async () => {
  // A real upgrade: define a fresh subclass on a not-yet-upgraded element.
  class Late extends WarDiagram {}
  const tag = 'war-diagram-late';
  const plain = document.createElement(tag);
  (plain as unknown as Record<string, unknown>).nodes = nodes;
  (plain as unknown as Record<string, unknown>).edges = edges;
  document.body.append(plain);
  customElements.define(tag, Late);
  const upgraded = document.body.querySelector(tag) as Late;
  await upgraded.updateComplete;
  expect(upgraded.model.nodes.map((n) => n.id)).toEqual(['a', 'b']);
  expect(upgraded.model.connectors).toHaveLength(1);
});

test('DIAG-A27-F03 readonly follows HTML presence semantics', async () => {
  const el = document.createElement('war-diagram') as WarDiagram;
  document.body.append(el);
  el.setAttribute('readonly', '');
  expect(el.readOnly).toBe(true);
  el.removeAttribute('readonly');
  expect(el.readOnly).toBe(false);
  el.setAttribute('readonly', 'false'); // presence, not value
  expect(el.readOnly).toBe(true);
  await el.updateComplete;
  expect(el.isLocked()).toBe(true); // the real read-only switch is on
});

test('DIAG-A27-F03 layout accepts a preset string (attribute or property) and an options object', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  const el = document.createElement('war-diagram') as WarDiagram;
  el.nodes = nodes.map((n) => ({ ...n, x: 0, y: 0 }));
  el.edges = edges;
  document.body.append(el);
  await el.updateComplete;
  el.setAttribute('layout', 'spiral');
  expect(el.layout).toEqual({});
  expect(warn).toHaveBeenCalled();
  // string form through the attribute: lays out once drawn
  el.setAttribute('layout', 'hierarchical');
  expect(el.layout.type).toBe('hierarchical');
  await el.updateComplete; await new Promise((r) => setTimeout(r, 0));
  expect(el.model.getNode('b')!.y).not.toBe(el.model.getNode('a')!.y);
  // every preset name is accepted through the property
  for (const preset of ['tree', 'radial', 'force', 'circular', 'grid'] as const) {
    (el as unknown as { layout: string }).layout = preset;
    expect(el.layout.type).toBe(preset);
  }
  // object form through the property
  el.layout = { type: 'grid', autoRun: false };
  expect(el.layout).toEqual({ type: 'grid', autoRun: false });
  expect(el.getLayout()).toEqual({ type: 'grid', autoRun: false });
  (el as unknown as { layout: string }).layout = 'manual';
  expect(el.layout).toEqual({});
  warn.mockRestore();
});

test('DIAG-A27-F03 events are CustomEvents that bubble and are composed', async () => {
  const el = document.createElement('war-diagram') as WarDiagram;
  el.nodes = nodes;
  document.body.append(el);
  await el.updateComplete;
  const seen: CustomEvent[] = [];
  document.body.addEventListener('war-node-select', (e) => seen.push(e as CustomEvent));
  document.body.addEventListener('war-change', (e) => seen.push(e as CustomEvent));
  el.shadowRoot!.querySelector<SVGElement>('[data-node-id="b"]')!.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  el.addNode({ id: 'c', type: 'process', x: 5, y: 5, width: 50, height: 50 });
  expect(seen.map((e) => e.type)).toEqual(['war-node-select', 'war-change']);
  for (const e of seen) {
    expect(e).toBeInstanceOf(CustomEvent);
    expect(e.bubbles && e.composed).toBe(true);
  }
  expect(seen[0]!.detail).toMatchObject({ id: 'b', ids: ['b'] });
  expect(seen[1]!.detail).toMatchObject({ type: 'node-add' });
});

test('DIAG-A27-F03 defining the element twice does not throw', async () => {
  vi.resetModules();
  await expect(import('./war-diagram.js')).resolves.toBeTruthy();
  expect(customElements.get('war-diagram')).toBe(WarDiagram);
});

test('DIAG-A27-F03 removal unmounts and re-insertion keeps state', async () => {
  const el = document.createElement('war-diagram') as WarDiagram;
  el.nodes = nodes;
  document.body.append(el);
  await el.updateComplete;
  el.selectedIds = ['a'];
  el.zoomAt(1.5, 20, 20);
  const viewport = { ...el.viewport };
  el.remove();
  document.body.append(el);
  await el.updateComplete;
  expect(el.model.nodes).toHaveLength(2);
  expect(el.selectedIds).toEqual(['a']);
  expect(el.viewport).toMatchObject({ zoom: viewport.zoom });
  expect(el.shadowRoot!.querySelectorAll('.diagram-node')).toHaveLength(2);
});

test('DIAG-A27-F03 options object, JSON attribute, invalid JSON, fitView, aria-label and delegatesFocus', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  const el = document.createElement('war-diagram') as WarDiagram;
  el.options = { minZoom: 0.5, bogus: 1 };
  expect(el.minZoom).toBe(0.5);
  expect(warn).toHaveBeenCalledWith(expect.stringContaining('unknown option "bogus"'));
  el.setAttribute('nodes', JSON.stringify(nodes));
  el.setAttribute('edges', 'not json');
  expect(warn.mock.calls.some((c) => String(c[0]).includes('"edges" attribute'))).toBe(true);
  document.body.append(el);
  await el.updateComplete;
  expect(el.model.nodes).toHaveLength(2);
  el.setAttribute('aria-label', 'Org chart');
  await el.updateComplete;
  expect(el.shadowRoot!.querySelector('svg')!.getAttribute('aria-label')).toContain('Org chart');
  el.fitView();
  expect(WarDiagram.shadowRootOptions.delegatesFocus).toBe(true);
  warn.mockRestore();
});
