import { afterEach, expect, test, vi } from 'vitest';
import { createDiagramModel } from '@warlockcode/warui-core/diagram/model';
import './full.js';
import { WarDiagram } from './war-diagram.js';

afterEach(() => {
  document.body.replaceChildren();
  vi.unstubAllGlobals();
});

const node = (id: string, x: number) => ({ id, type: 't', x, y: 0, width: 100, height: 60, data: { label: id.toUpperCase() } });
const edge = (from: string, to: string, text = '') => ({
  id: `${from}-${to}`,
  source: { nodeId: from },
  target: { nodeId: to },
  ...(text ? { labels: [{ id: 'l', text }] } : {}),
});

async function mount(): Promise<WarDiagram> {
  const el = new WarDiagram();
  el.htmlOverlay = true;
  el.readOnly = true;
  document.body.append(el);
  el.nodes = [node('a', 0), node('b', 200), node('c', 400)];
  el.connectors = [edge('a', 'b', 'asks'), edge('b', 'c')];
  await el.updateComplete;
  return el;
}

const child = (el: WarDiagram, slot: string, text: string) => {
  const div = document.createElement('div');
  div.slot = slot;
  div.textContent = text;
  el.append(div);
  return div;
};
const settle = async (el: WarDiagram) => {
  await new Promise((resolve) => setTimeout(resolve));
  await el.updateComplete;
};
const find = (el: WarDiagram, selector: string) => el.shadowRoot!.querySelector<HTMLElement>(selector);

test('children added later are drawn over their node, edge and corner', async () => {
  const el = await mount();
  expect(find(el, 'slot')).toBeNull();
  const card = child(el, 'node:b', 'Ben');
  child(el, 'edge:a-b', 'asks');
  child(el, 'panel-top-right', 'Live');
  await settle(el);
  expect(find(el, 'slot[name="node:b"]')!.parentElement!.style.left).toBe('200px');
  expect((find(el, 'slot[name="node:b"]') as HTMLSlotElement).assignedElements()).toEqual([card]);
  expect(find(el, '.html-edge slot[name="edge:a-b"]')).not.toBeNull();
  expect(find(el, '.html-panel.top-right slot')).not.toBeNull();
  expect(find(el, '.diagram-node[data-node-id="b"]')!.hasAttribute('data-html')).toBe(true);
  expect(find(el, '.diagram-node[data-node-id="a"]')!.hasAttribute('data-html')).toBe(false);
  card.remove();
  await settle(el);
  expect(find(el, 'slot[name="node:b"]')).toBeNull();
  expect(find(el, '.diagram-node[data-node-id="b"]')!.hasAttribute('data-html')).toBe(false);
});

test('a live update keeps elements, viewport, selection, focus and positions', async () => {
  const el = await mount();
  child(el, 'node:b', 'Ben');
  await settle(el);
  el.setViewport({ ...el.viewport, x: 40, y: 30, zoom: 1.5 });
  el.select(['b']);
  await el.updateComplete;
  const before = find(el, '.diagram-node[data-node-id="b"]')!;
  const connector = find(el, '.diagram-connector[data-connector-id="b-c"]')!;
  const slot = find(el, 'slot[name="node:b"]')!;
  before.focus();
  // The first node leaves and one arrives: nothing else may move or be rebuilt.
  el.nodes = [node('b', 200), node('c', 400), node('d', 600)];
  el.connectors = [edge('b', 'c'), edge('c', 'd')];
  await el.updateComplete;
  expect(find(el, '.diagram-node[data-node-id="b"]')).toBe(before);
  expect(find(el, '.diagram-connector[data-connector-id="b-c"]')).toBe(connector);
  expect(find(el, 'slot[name="node:b"]')).toBe(slot);
  expect(el.shadowRoot!.activeElement).toBe(before);
  expect(before.getAttribute('transform')).toContain('translate(200 0)');
  expect(el.viewport).toMatchObject({ x: 40, y: 30, zoom: 1.5 });
  expect(el.selectedIds).toEqual(['b']);
});

test('the connections are also written as text', async () => {
  const el = await mount();
  const list = find(el, '.html-connections')!;
  expect(list.getAttribute('aria-label')).toBe('Connections');
  expect([...list.querySelectorAll('li')].map((li) => li.textContent)).toEqual(['A → B: asks', 'B → C']);
});

test('data.animated moves the dash of a connector, but not under reduced motion', async () => {
  const el = await mount();
  el.connectors = [{ ...edge('a', 'b'), data: { animated: true } }];
  await el.updateComplete;
  expect(find(el, '.diagram-connector')!.classList.contains('flow')).toBe(true);
  el.motionPolicy = 'never';
  await el.updateComplete;
  expect(find(el, '.diagram-connector')!.classList.contains('flow')).toBe(false);
});

test('toolbar can keep only zoom and fit, or be left out', async () => {
  const el = await mount();
  el.toolbar = 'view';
  await el.updateComplete;
  expect(find(el, '.toolbar [aria-label="Zoom in"]')).not.toBeNull();
  expect(find(el, '.toolbar [aria-label="Export"]')).toBeNull();
  el.toolbar = 'none';
  await el.updateComplete;
  expect(find(el, '.toolbar')).toBeNull();
});

test('fit-on-load fits once, when the surface has a size', async () => {
  let resize!: (entries: unknown[]) => void;
  vi.stubGlobal('ResizeObserver', class {
    constructor(callback: typeof resize) {
      resize = callback;
    }
    observe() {}
    disconnect() {}
  });
  const el = new WarDiagram();
  el.fitOnLoad = true;
  document.body.append(el);
  await el.updateComplete;
  resize([{ contentRect: { width: 400, height: 300 } }]);
  await el.updateComplete;
  el.nodes = [node('a', 0), node('b', 900)];
  await el.updateComplete;
  const fitted = el.viewport;
  expect(fitted.zoom).toBeLessThan(0.5);
  el.nodes = [node('a', 0), node('b', 2000)];
  await el.updateComplete;
  expect(el.viewport).toBe(fitted);
});

test('wheel-action pans, or leaves the wheel to the page', async () => {
  const el = await mount();
  const surface = find(el, 'svg')!;
  const wheel = () => {
    const event = new WheelEvent('wheel', { deltaX: 10, deltaY: 20, cancelable: true, bubbles: true });
    surface.dispatchEvent(event);
    return event;
  };
  const start = el.viewport;
  el.wheelAction = 'none';
  await el.updateComplete;
  expect(wheel().defaultPrevented).toBe(false);
  expect(el.viewport).toBe(start);
  el.wheelAction = 'pan';
  await el.updateComplete;
  wheel();
  expect(el.viewport).toMatchObject({ x: start.x - 10, y: start.y - 20, zoom: start.zoom });
});

test('exportSvg keeps the labels and nothing that would load from outside', async () => {
  const el = await mount();
  child(el, 'node:a', '<b>html</b>');
  el.model = createDiagramModel({
    nodes: [
      { ...node('a', 0), data: { label: '<img src=x>', image: { src: 'https://example.com/a.png' } } },
      { ...node('b', 200), data: { image: { src: 'data:image/png;base64,AA==' } } },
    ],
    connectors: [],
  });
  await settle(el);
  const text = el.exportSvg();
  expect(text).not.toContain('example.com');
  expect(text).toContain('data:image/png');
  expect(text).toContain('&lt;img src=x&gt;');
  expect(text).not.toContain('html-node');
  expect(new DOMParser().parseFromString(text, 'image/svg+xml').querySelector('parsererror')).toBeNull();
});
