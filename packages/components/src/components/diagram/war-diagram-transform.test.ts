import { expect, test } from 'vitest';
import { createDiagramModel } from '@warlockcode/warui-core/diagram/model';
import { WarDiagram } from './war-diagram.js';

async function mount(options: WarDiagram['transformOptions'] = {}): Promise<WarDiagram> {
  const el = new WarDiagram();
  document.body.append(el);
  el.model = createDiagramModel({
    nodes: [0, 1, 2].map((i) => ({ id: `n${i}`, type: 't', x: 100 + i * 200, y: 100, width: 100, height: 50 })),
    connectors: [],
  });
  el.selectionMode = 'multiple';
  el.transformOptions = options;
  await el.updateComplete;
  return el;
}
const svgOf = (el: WarDiagram) => el.shadowRoot!.querySelector('svg')!;
function fire(target: Element, type: string, init: PointerEventInit = {}): void {
  target.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerId: 1, button: 0, ...init }));
}

test('marquee selects intersecting nodes', async () => {
  const el = await mount({ tool: 'marquee' });
  const s = svgOf(el);
  const hits: string[][] = [];
  el.addEventListener('war-marquee-select', (e) => hits.push((e as CustomEvent<{ ids: string[] }>).detail.ids));
  fire(s, 'pointerdown', { clientX: 50, clientY: 50 });
  fire(s, 'pointermove', { clientX: 350, clientY: 200 });
  await el.updateComplete;
  expect(el.shadowRoot!.querySelector('.tf-marquee')).not.toBeNull();
  fire(s, 'pointerup', { clientX: 350, clientY: 200 });
  expect(hits[0]).toEqual(['n0', 'n1']);
  expect(el.selectedIds).toEqual(['n0', 'n1']);
});

test('lasso selects nodes whose centre is inside', async () => {
  const el = await mount({ tool: 'lasso' });
  const s = svgOf(el);
  fire(s, 'pointerdown', { clientX: 50, clientY: 50 });
  for (const [x, y] of [[250, 50], [250, 200], [50, 200]]) fire(s, 'pointermove', { clientX: x!, clientY: y! });
  fire(s, 'pointerup', { clientX: 50, clientY: 200 });
  expect(el.selectedIds).toEqual(['n0']);
});

test('resize handle resizes within limits and records undo', async () => {
  const el = await mount({ handles: true });
  el.model.updateNode('n0', { minWidth: 60 });
  el.select(['n0']);
  await el.updateComplete;
  const h = el.shadowRoot!.querySelector('.tf-handle-group[data-handle="e"]')!;
  expect(h.getAttribute('aria-label')).toBe('Resize east');
  const s = svgOf(el);
  fire(h, 'pointerdown', { clientX: 200, clientY: 125 });
  fire(s, 'pointermove', { clientX: 230, clientY: 125 });
  fire(s, 'pointerup', { clientX: 230, clientY: 125 });
  expect(el.model.getNode('n0')!.width).toBe(130);
  fire(h, 'pointerdown', { clientX: 200, clientY: 125 });
  fire(s, 'pointermove', { clientX: -500, clientY: 125 });
  fire(s, 'pointerup', { clientX: -500, clientY: 125 });
  expect(el.model.getNode('n0')!.width).toBe(60);
  el.undo();
  expect(el.model.getNode('n0')!.width).toBe(130);
});

test('rotation handle rotates with angle snap', async () => {
  const el = await mount({ rotate: true, angleSnap: 15 });
  el.select(['n0']);
  await el.updateComplete;
  const h = el.shadowRoot!.querySelector('.tf-rotate')!;
  const s = svgOf(el);
  fire(h, 'pointerdown', { clientX: 150, clientY: 80 });
  fire(s, 'pointermove', { clientX: 300, clientY: 125 });
  fire(s, 'pointerup', { clientX: 300, clientY: 125 });
  expect(el.model.getNode('n0')!.rotation).toBe(90);
  await el.updateComplete;
  expect(el.shadowRoot!.querySelector('.diagram-node[data-node-id="n0"]')!.getAttribute('transform')).toContain('rotate(90');
});

test('keyboard transform mode resizes and rotates', async () => {
  const el = await mount({ keyboardMode: true });
  el.select(['n0']);
  const s = svgOf(el);
  const key = (k: string, init: KeyboardEventInit = {}) => s.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, ...init }));
  key('Enter', { shiftKey: true });
  key('ArrowRight', { shiftKey: true });
  expect(el.model.getNode('n0')!.width).toBe(110);
  key('r');
  expect(el.model.getNode('n0')!.rotation).toBe(15);
  key('Escape');
  key('ArrowRight');
  expect(el.model.getNode('n0')!.width).toBe(110);
});

test('theme change emits an event', async () => {
  const el = await mount();
  const seen: string[] = [];
  el.addEventListener('war-theme-change', (e) => seen.push((e as CustomEvent<{ theme: string }>).detail.theme));
  el.theme = 'dark';
  await el.updateComplete;
  expect(seen).toEqual(['dark']);
});
