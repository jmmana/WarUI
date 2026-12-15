import { afterEach, expect, test } from 'vitest';
import { createDiagramModel } from '@warlockcode/warui-core/diagram/model';
import { WarDiagram } from './war-diagram.js';

async function mount(): Promise<WarDiagram> {
  const element = new WarDiagram();
  document.body.append(element);
  const base = { type: 'task', y: 100, width: 60, height: 30 } as const;
  element.model = createDiagramModel({
    nodes: [
      { id: 'cluster', type: 'group', x: 0, y: 0, width: 10, height: 10, isGroup: true, data: { label: 'Payments Cluster' } },
      { ...base, id: 'a', x: 100, parentId: 'cluster', data: { label: 'A' } },
      { ...base, id: 'b', x: 200, parentId: 'cluster', data: { label: 'B' } },
      { ...base, id: 'out', x: 500, data: { label: 'Out' } },
    ],
    connectors: [
      { id: 'ab', source: { nodeId: 'a' }, target: { nodeId: 'b' } },
      { id: 'bo', source: { nodeId: 'b' }, target: { nodeId: 'out' } },
    ],
  });
  await element.updateComplete;
  return element;
}
const q = (e: WarDiagram, id: string) =>
  e.shadowRoot!.querySelector<SVGGElement>(`.diagram-node[data-node-id="${id}"]`);

afterEach(() => document.body.replaceChildren());

test('DIAG-A09-F01 a group renders its frame behind its children as a listbox option', async () => {
  const e = await mount();
  const ids = [...e.shadowRoot!.querySelectorAll('.diagram-node')].map((n) => n.getAttribute('data-node-id'));
  expect(ids[0]).toBe('cluster');
  expect(q(e, 'cluster')!.getAttribute('role')).toBe('option');
  expect(q(e, 'cluster')!.getAttribute('aria-roledescription')).toBe('group');
  expect(q(e, 'cluster')!.getAttribute('aria-selected')).toBe('false');
  expect(e.getChildren('cluster')).toEqual(['a', 'b']);
  expect(e.getParent('a')).toBe('cluster');
});

test('DIAG-A09-F01 groupPadding changes the frame and setParent moves nodes in and out', async () => {
  const e = await mount();
  const left = () => Number(/translate\(([-\d.]+)/.exec(q(e, 'cluster')!.getAttribute('transform')!)![1]);
  expect(left()).toBe(84);
  e.groupPadding = 40;
  await e.updateComplete;
  expect(left()).toBe(60);
  e.setParent('out', 'cluster');
  expect(e.getChildren('cluster')).toContain('out');
  e.setParent('out', null);
  expect(e.getParent('out')).toBeUndefined();
  expect(() => e.setParent('a', 'b')).toThrow(/not a group/);
});

test('DIAG-A09-F04 collapsing hides descendants and connectors, fires one event and expanding restores them', async () => {
  const e = await mount();
  const log: string[] = [];
  e.addEventListener('war-group-collapse', (ev) => log.push(`c:${(ev as CustomEvent<{ id: string }>).detail.id}`));
  e.addEventListener('war-group-expand', (ev) => log.push(`e:${(ev as CustomEvent<{ id: string }>).detail.id}`));
  e.select(['a']);
  e.collapseGroup('cluster');
  e.collapseGroup('cluster');
  await e.updateComplete;
  expect(q(e, 'a')).toBeNull();
  expect(q(e, 'out')).not.toBeNull();
  expect(q(e, 'cluster')!.getAttribute('aria-expanded')).toBe('false');
  expect(q(e, 'cluster')!.querySelector('.group-count')!.textContent).toBe('2');
  expect(e.getSelection()).toEqual(['cluster']);
  expect(e.shadowRoot!.querySelectorAll('[data-connector-id]').length).toBe(0);
  e.expandGroup('cluster');
  await e.updateComplete;
  expect(q(e, 'a')).not.toBeNull();
  expect(e.model.getNode('a')).toMatchObject({ x: 100, y: 100 });
  expect(log).toEqual(['c:cluster', 'e:cluster']);
});

test('DIAG-A09-F04 the chevron and the keyboard toggle a group', async () => {
  const e = await mount();
  q(e, 'cluster')!.querySelector('.group-toggle')!.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  await e.updateComplete;
  expect(e.model.getNode('cluster')!.collapsed).toBe(true);
  q(e, 'cluster')!.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', shiftKey: true, bubbles: true }));
  await e.updateComplete;
  expect(e.model.getNode('cluster')!.collapsed).toBe(false);
  q(e, 'cluster')!.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true }));
  expect(e.model.getNode('cluster')!.collapsed).toBe(true);
});

test('DIAG-A15-F08 exportSvg is standalone, has title and desc, escapes text, namespaces ids and omits adornments', async () => {
  const e = await mount();
  e.model.updateNode('a', { data: { label: 'R&D <x>' } });
  e.select(['a']);
  await e.updateComplete;
  const a = e.exportSvg({ background: 'transparent', padding: 10, title: 'T & "Q"', description: 'D' });
  const doc = new DOMParser().parseFromString(a, 'image/svg+xml');
  expect(doc.querySelector('parsererror')).toBeNull();
  const root = doc.documentElement;
  expect(root.getAttribute('viewBox')).toBeTruthy();
  expect(root.querySelector('title')!.textContent).toBe('T & "Q"');
  expect(root.querySelector('desc')!.textContent).toBe('D');
  expect(a).toContain('R&amp;D &lt;x&gt;');
  expect(a).not.toContain('<link');
  expect(root.querySelector('.group-toggle, .find-ring, .anchor')).toBeNull();
  expect(root.querySelector(':scope > rect')).toBeNull();
  expect(e.exportSvg({ padding: 0 })).not.toBe(a);
  expect(e.shadowRoot!.querySelector('.diagram-node.selected, .node.selected')).not.toBeNull();
  const ids = (s: string) => [...s.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  const x = ids(e.exportSvg());
  const y = ids(e.exportSvg());
  for (const id of x) expect(y).not.toContain(id);
});

test('DIAG-A15-F08 an empty diagram exports a valid empty document', () => {
  const e = new WarDiagram();
  document.body.append(e);
  const doc = new DOMParser().parseFromString(e.exportSvg(), 'image/svg+xml');
  expect(doc.querySelector('parsererror')).toBeNull();
  expect(doc.documentElement.getAttribute('viewBox')).toBeTruthy();
});

test('DIAG-A15-F09 exportPng blocks an output over maxPixels without touching the canvas', async () => {
  const e = await mount();
  await expect(e.exportPng({ scale: 4, maxPixels: 100 })).rejects.toThrow(/lower scale/);
  await expect(new WarDiagram().exportPng()).rejects.toThrow(/Nothing to export/);
});
