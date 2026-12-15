import { afterEach, expect, test } from 'vitest';
import { createDiagramModel } from '@warlockcode/warui-core/diagram/model';
import { WarDiagram } from './war-diagram.js';

async function mount(setup?: (el: WarDiagram) => void): Promise<WarDiagram> {
  const el = new WarDiagram();
  el.a11yEnabled = true;
  el.label = 'Order process';
  const model = createDiagramModel();
  // 3 columns x 2 rows, irregular
  const pos = [[0, 0], [250, 0], [520, 20], [0, 160], [250, 170], [520, 180]];
  pos.forEach(([x, y], i) =>
    model.addNode({ id: `n${i}`, type: 'process', x: x!, y: y!, width: 140, height: 60, data: { label: `Step ${i}` } }),
  );
  model.addConnector({ id: 'e0', source: { nodeId: 'n0' }, target: { nodeId: 'n1' } });
  model.addConnector({ id: 'e1', source: { nodeId: 'n0' }, target: { nodeId: 'n3' } });
  el.model = model;
  setup?.(el);
  document.body.append(el);
  await el.updateComplete;
  return el;
}
const R = (e: WarDiagram) => e.shadowRoot!;
const key = (target: Element, k: string, init: KeyboardEventInit = {}) =>
  target.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true, ...init }));
afterEach(() => document.body.replaceChildren());

test('DIAG-A23-F01 exactly one item has tabindex=0, the rest -1, the surface is not a tab stop', async () => {
  const el = await mount();
  const zero = R(el).querySelectorAll('[data-node-id][tabindex="0"],[data-connector-id][tabindex="0"]');
  expect(zero).toHaveLength(1);
  expect(zero[0]!.getAttribute('data-node-id')).toBe('n0');
  expect(R(el).querySelectorAll('[tabindex="-1"]').length).toBeGreaterThanOrEqual(7);
  expect(R(el).querySelector('svg')!.getAttribute('tabindex')).toBe('-1');
  expect(el.hasAttribute('tabindex')).toBe(false);
});

test('DIAG-A23-F01 focus() lands on the entry item; custom entry id and focusChange', async () => {
  const el = await mount((e) => { e.a11yEntryNode = 'n4'; });
  const changes: unknown[] = [];
  el.addEventListener('war-focus-change', (e) => changes.push((e as CustomEvent).detail));
  el.focus();
  await el.updateComplete; await Promise.resolve();
  expect(R(el).activeElement?.getAttribute('data-node-id')).toBe('n4');
  expect(el.focusedItem).toBe('n4');
  expect(changes.at(-1)).toEqual({ previous: null, next: 'n4' });
});

// jsdom does not blur SVG elements, so focus leaving is simulated with focusout.
const leave = (el: WarDiagram) =>
  R(el).querySelector('.frame')!.dispatchEvent(new FocusEvent('focusout', { bubbles: true, composed: true }));

test('DIAG-A23-F01 rememberLastFocus restores the previous item, off resets to the entry', async () => {
  const el = await mount();
  const n2 = R(el).querySelector<SVGElement>('[data-node-id="n2"]')!;
  n2.focus();
  await el.updateComplete;
  expect(R(el).querySelector('[data-node-id="n2"]')!.getAttribute('tabindex')).toBe('0');
  expect(R(el).querySelector('[data-node-id="n0"]')!.getAttribute('tabindex')).toBe('-1');
  leave(el);
  await el.updateComplete;
  expect(R(el).querySelector('[data-node-id="n2"]')!.getAttribute('tabindex')).toBe('0');
  el.a11yRememberLastFocus = false;
  await el.updateComplete;
  R(el).querySelector<SVGElement>('[data-node-id="n3"]')!.focus();
  leave(el);
  await el.updateComplete;
  expect(R(el).querySelector('[data-node-id="n0"]')!.getAttribute('tabindex')).toBe('0');
});

test('DIAG-A23-F01 a deleted remembered item falls back to the entry; empty diagram keeps the surface focusable', async () => {
  const el = await mount();
  R(el).querySelector<SVGElement>('[data-node-id="n2"]')!.focus();
  el.model.removeNode('n2');
  el.requestUpdate();
  await el.updateComplete;
  expect(R(el).querySelectorAll('[data-node-id][tabindex="0"]')[0]!.getAttribute('data-node-id')).toBe('n0');
  const empty = new WarDiagram();
  empty.a11yEnabled = true;
  document.body.append(empty);
  await empty.updateComplete;
  expect(R(empty).querySelector('svg')!.getAttribute('tabindex')).toBe('0');
});

test('DIAG-A23-F01 two diagrams keep independent roving state', async () => {
  const a = await mount();
  const b = await mount();
  R(a).querySelector<SVGElement>('[data-node-id="n3"]')!.focus();
  await a.updateComplete;
  expect(R(b).querySelector('[data-node-id="n0"]')!.getAttribute('tabindex')).toBe('0');
});

test('DIAG-A23-F03 arrow keys move to the nearest node in that direction and consume the key', async () => {
  const el = await mount();
  const n0 = R(el).querySelector('[data-node-id="n0"]')!;
  const ev = key(n0, 'ArrowRight');
  expect(ev).toBe(false); // preventDefault called
  await el.updateComplete; await Promise.resolve();
  expect(R(el).activeElement?.getAttribute('data-node-id')).toBe('n1');
  key(R(el).activeElement!, 'ArrowDown');
  await el.updateComplete; await Promise.resolve();
  expect(R(el).activeElement?.getAttribute('data-node-id')).toBe('n4');
});

test('DIAG-A23-F03 no candidate: focus stays, navigate fires with none, message announced', async () => {
  const el = await mount();
  const seen: unknown[] = [];
  el.addEventListener('war-navigate', (e) => seen.push((e as CustomEvent).detail));
  expect(el.navigateDirection('n0', 'left')).toBeUndefined();
  await el.updateComplete;
  expect(seen.at(-1)).toMatchObject({ result: 'none', from: 'n0', direction: 'left' });
  expect(R(el).textContent).toContain('No node to the left');
});

test('DIAG-A23-F03 wrap, order mode and off', async () => {
  const el = await mount((e) => { e.a11yWrap = true; });
  expect(el.navigateDirection('n2', 'right')).toBe('n0');
  el.a11yArrowNavigation = 'order';
  expect(el.navigateDirection('n0', 'right')).toBe('n1');
  el.a11yArrowNavigation = 'off';
  const seen: unknown[] = [];
  el.addEventListener('war-navigate', (e) => seen.push(e));
  key(R(el).querySelector('[data-node-id="n0"]')!, 'ArrowRight');
  expect(seen).toHaveLength(0);
});

test('DIAG-A23-F03 the target scrolls into view', async () => {
  const el = await mount();
  el.model.addNode({ id: 'far', type: 'process', x: 3000, y: 0, width: 140, height: 60, data: { label: 'Far' } });
  el.requestUpdate();
  const before = el.viewport.x;
  el.navigateDirection('n2', 'right');
  expect(el.viewport.x).not.toBe(before);
});

test('DIAG-A23-F06 container role and name; custom role; aria-label and aria-labelledby', async () => {
  const el = await mount();
  const svg = R(el).querySelector('svg')!;
  expect(svg.getAttribute('role')).toBe('application');
  expect(svg.getAttribute('aria-label')).toBe('Order process; 6 nodes');
  el.a11yContainerRole = 'graphics-document';
  el.setAttribute('aria-label', 'Billing');
  await el.updateComplete;
  expect(svg.getAttribute('role')).toBe('graphics-document');
  expect(svg.getAttribute('aria-label')).toContain('Billing');
  const h = document.createElement('h2'); h.id = 'h'; h.textContent = 'From heading';
  document.body.prepend(h);
  el.setAttribute('aria-labelledby', 'h');
  el.requestUpdate();
  await el.updateComplete;
  expect(svg.getAttribute('aria-label')).toContain('From heading');
});

test('DIAG-A23-F06 every item has a name, role description and a description with counts', async () => {
  const el = await mount();
  const n0 = R(el).querySelector('[data-node-id="n0"]')!;
  expect(n0.getAttribute('aria-label')).toBe('Step 0');
  expect(n0.getAttribute('aria-roledescription')).toBe('rectangle node');
  expect(n0.getAttribute('aria-description')).toBe('0 incoming, 2 outgoing connections');
  const e0 = R(el).querySelector('[data-connector-id="e0"]')!;
  expect(e0.getAttribute('aria-label')).toBe('Connector from Step 0 to Step 1');
  expect(e0.getAttribute('aria-roledescription')).toBe('connector');
  el.a11yConnectionCounts = false;
  await el.updateComplete;
  expect(n0.hasAttribute('aria-description')).toBe(false);
});

test('DIAG-A23-F06 unlabelled nodes fall back to type and index; long labels are truncated but kept in the description', async () => {
  const el = await mount();
  el.model.addNode({ id: 'blank', type: 'process', x: 0, y: 400, width: 100, height: 40 });
  const long = 'L'.repeat(120);
  el.model.addNode({ id: 'long', type: 'process', x: 200, y: 400, width: 100, height: 40, data: { label: long } });
  el.requestUpdate();
  await el.updateComplete;
  expect(R(el).querySelector('[data-node-id="blank"]')!.getAttribute('aria-label')).toBe('process 7');
  const l = R(el).querySelector('[data-node-id="long"]')!;
  expect(l.getAttribute('aria-label')!.length).toBe(80);
  expect(l.getAttribute('aria-description')).toContain(long);
});

test('DIAG-A23-F06 callbacks and localised role descriptions; selected and disabled states; decorative hit paths hidden', async () => {
  const el = await mount((e) => {
    e.a11yGetNodeLabel = (n) => `Paso ${n.id}`;
    e.a11yNodeRoleDescription = 'paso del proceso';
    e.a11yGetItemDescription = ({ id }) => `desc ${id}`;
  });
  el.selectedIds = ['n1'];
  el.model.updateNode('n2', { disabled: true });
  el.requestUpdate();
  await el.updateComplete;
  const n1 = R(el).querySelector('[data-node-id="n1"]')!;
  expect(n1.getAttribute('aria-label')).toBe('Paso n1');
  expect(n1.getAttribute('aria-roledescription')).toBe('paso del proceso');
  expect(n1.getAttribute('aria-description')).toBe('desc n1');
  expect(n1.getAttribute('aria-selected')).toBe('true');
  expect(R(el).querySelector('[data-node-id="n2"]')!.getAttribute('aria-disabled')).toBe('true');
  expect(R(el).querySelector('.connector-hit')!.getAttribute('aria-hidden')).toBe('true');
});
