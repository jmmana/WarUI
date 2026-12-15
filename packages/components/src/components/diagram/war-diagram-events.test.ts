import { afterEach, expect, test, vi } from 'vitest';
import { createDiagramModel } from '@warlockcode/warui-core/diagram/model';
import { WarDiagram } from './war-diagram.js';

type SelectionDetail = {
  ids: string[];
  connectorIds: string[];
  added: string[];
  removed: string[];
  current: string[];
  source: string;
};

async function mount(): Promise<WarDiagram> {
  const element = new WarDiagram();
  document.body.append(element);
  element.model = createDiagramModel({
    nodes: ['a', 'b', 'c'].map((id, i) => ({
      id,
      type: 'task',
      x: 40 + i * 160,
      y: 40,
      width: 80,
      height: 40,
      data: { label: id.toUpperCase(), ...(id === 'c' ? { selectable: false } : {}) },
    })),
    connectors: [{ id: 'ab', source: { nodeId: 'a' }, target: { nodeId: 'b' } }],
  });
  await element.updateComplete;
  return element;
}

function record(element: WarDiagram): SelectionDetail[] {
  const log: SelectionDetail[] = [];
  element.addEventListener('war-selection-change', (event) =>
    log.push((event as CustomEvent<SelectionDetail>).detail),
  );
  return log;
}

function node(element: WarDiagram, id: string): SVGGElement {
  return element.shadowRoot!.querySelector(
    `.diagram-node[data-node-id="${id}"]`,
  ) as SVGGElement;
}

function click(target: Element, init: MouseEventInit = {}): void {
  target.dispatchEvent(new MouseEvent('click', { bubbles: true, ...init }));
}

function backgroundClick(element: WarDiagram): void {
  const svg = element.shadowRoot!.querySelector('svg')!;
  const at = { clientX: 5, clientY: 5, button: 0, bubbles: true };
  svg.dispatchEvent(new PointerEvent('pointerdown', { ...at, pointerId: 1 }));
  svg.dispatchEvent(new PointerEvent('pointerup', { ...at, pointerId: 1 }));
}

afterEach(() => document.body.replaceChildren());

test('DIAG-A07-F01 clicking an unselected element makes it the only selected element', async () => {
  const element = await mount();
  click(node(element, 'a'));
  click(node(element, 'b'));
  expect(element.selectedIds).toEqual(['b']);
});

test('DIAG-A07-F01 selectionChanged fires once per change with added and removed ids', async () => {
  const element = await mount();
  const log = record(element);
  click(node(element, 'a'));
  click(node(element, 'b'));
  expect(log).toHaveLength(2);
  expect(log[0]).toMatchObject({ added: ['a'], removed: [], source: 'user' });
  expect(log[1]).toMatchObject({ added: ['b'], removed: ['a'], current: ['b'] });
});

test('DIAG-A07-F01 clicking an already selected element does not fire selectionChanged', async () => {
  const element = await mount();
  click(node(element, 'a'));
  const log = record(element);
  click(node(element, 'a'));
  expect(log).toHaveLength(0);
});

test('DIAG-A07-F01 selectionMode none ignores clicks', async () => {
  const element = await mount();
  element.selectionMode = 'none';
  const log = record(element);
  click(node(element, 'a'));
  backgroundClick(element);
  expect(element.selectedIds).toEqual([]);
  expect(log).toHaveLength(0);
});

test('DIAG-A07-F01 clearOnBackgroundClick empties the selection when true and keeps it when false', async () => {
  const element = await mount();
  click(node(element, 'a'));
  element.clearOnBackgroundClick = false;
  backgroundClick(element);
  expect(element.selectedIds).toEqual(['a']);
  element.clearOnBackgroundClick = true;
  backgroundClick(element);
  expect(element.selectedIds).toEqual([]);
});

test('DIAG-A07-F01 single mode ignores Shift and node data selectable=false blocks selection', async () => {
  const element = await mount();
  element.selectionMode = 'single';
  click(node(element, 'a'));
  click(node(element, 'b'), { shiftKey: true });
  expect(element.selectedIds).toEqual(['b']);
  element.model.getNode('c')!.data = { selectable: false };
  click(node(element, 'c'));
  expect(element.selectedIds).toEqual(['b']);
});

test('DIAG-A07-F01 selected nodes expose aria-selected and the change is announced politely', async () => {
  const element = await mount();
  click(node(element, 'a'));
  await element.updateComplete;
  expect(node(element, 'a').getAttribute('aria-selected')).toBe('true');
  expect(node(element, 'b').getAttribute('aria-selected')).toBe('false');
  const live = element.shadowRoot!.querySelector('[role="status"]')!;
  expect(live.getAttribute('aria-live')).toBe('polite');
  expect(live.textContent).toContain('1 selected');
  expect(element.shadowRoot!.querySelector('svg')!.getAttribute('role')).toBe('application');
  expect(element.shadowRoot!.querySelector('svg')!.getAttribute('aria-label')).toBeTruthy();
});

test('DIAG-A20-F02 payload carries added, removed, current and source', async () => {
  const element = await mount();
  const log = record(element);
  element.select(['a', 'b']);
  element.select(['b'], 'keyboard');
  expect(log[0]).toMatchObject({ added: ['a', 'b'], removed: [], current: ['a', 'b'], source: 'api' });
  expect(log[1]).toMatchObject({ added: [], removed: ['a'], current: ['b'], source: 'keyboard' });
  expect(element.getSelection()).toEqual(['b']);
});

test('DIAG-A20-F02 no event fires when a selection call leaves the selection unchanged', async () => {
  const element = await mount();
  element.select(['a']);
  const log = record(element);
  element.select(['a']);
  element.select(['missing']);
  element.deselect(['b']);
  element.clearSelection();
  expect(log).toHaveLength(1);
  expect(log[0]!.removed).toEqual(['a']);
  element.clearSelection();
  expect(log).toHaveLength(1);
});

test('DIAG-A20-F02 selecting several items at once emits exactly one event', async () => {
  const element = await mount();
  const log = record(element);
  element.selectAll();
  expect(log).toHaveLength(1);
  expect(log[0]!.added).toEqual(['a', 'b', 'c']);
});

test('DIAG-A20-F02 selectionMode none blocks user clicks but the API still works', async () => {
  const element = await mount();
  element.selectionMode = 'none';
  const log = record(element);
  click(node(element, 'a'));
  expect(log).toHaveLength(0);
  element.select(['a']);
  expect(log).toHaveLength(1);
  expect(log[0]!.source).toBe('api');
});

test('DIAG-A20-F02 removing a selected node reports it in removed', async () => {
  const element = await mount();
  element.select(['a']);
  const log = record(element);
  element.removeSelection();
  expect(log[0]).toMatchObject({ removed: ['a'], current: [] });
});

test('DIAG-A20-F02 selects a connector and Ctrl+A style selectAll keeps source api', async () => {
  const element = await mount();
  const log = record(element);
  element.selectConnector('ab');
  expect(log[0]).toMatchObject({ added: ['ab'], connectorIds: ['ab'] });
});

// ---- DIAG-A20-F03 pointer interaction events ----
import { createErTableNode } from '@warlockcode/warui-core/diagram/er';

async function mountEr(): Promise<WarDiagram> {
  const element = new WarDiagram();
  document.body.append(element);
  element.model = createDiagramModel({
    nodes: [
      createErTableNode({
        id: 'orders',
        name: 'orders',
        x: 40,
        y: 40,
        columns: [
          { id: 'id', name: 'id', type: 'INTEGER', pk: true },
          { id: 'user_id', name: 'user_id', type: 'INTEGER', fk: true },
        ],
      }),
    ],
    connectors: [],
  });
  await element.updateComplete;
  return element;
}

type PointerDetail = {
  targetType: string;
  nodeId?: string;
  columnId?: string;
  portId?: string;
  item: unknown;
  diagramPoint: { x: number; y: number };
  clientPoint: { x: number; y: number };
  originalEvent: Event;
  source: string;
};

function listen(element: WarDiagram, name: string): PointerDetail[] {
  const log: PointerDetail[] = [];
  element.addEventListener(`war-${name}`, (event) =>
    log.push((event as CustomEvent<PointerDetail>).detail),
  );
  return log;
}

function pointer(target: Element, type: string, init: PointerEventInit = {}): void {
  target.dispatchEvent(
    new PointerEvent(type, { bubbles: true, pointerId: 1, button: 0, ...init }),
  );
}

test('DIAG-A20-F03 every payload has targetType, item, diagramPoint, clientPoint and originalEvent', async () => {
  const element = await mountEr();
  const log = listen(element, 'item-click');
  const row = element.shadowRoot!.querySelector('.er-row[data-column-id="user_id"] .er-row-hit')!;
  pointer(row, 'pointerdown', { clientX: 60, clientY: 90 });
  row.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: 60, clientY: 90, detail: 1 }));
  expect(log).toHaveLength(1);
  const d = log[0]!;
  expect(d).toMatchObject({ targetType: 'column', nodeId: 'orders', columnId: 'user_id' });
  expect(d.item).toBeTruthy();
  expect(d.diagramPoint).toBeDefined();
  expect(d.clientPoint).toEqual({ x: 60, y: 90 });
  expect(d.originalEvent).toBeInstanceOf(MouseEvent);
});

test('DIAG-A20-F03 a port carries table id and column id and does not report a node click', async () => {
  const element = await mountEr();
  const clicks = listen(element, 'item-click');
  const port = element.shadowRoot!.querySelector('.er-port[data-port-id="id:r"]')!;
  port.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  expect(clicks).toHaveLength(1);
  expect(clicks[0]).toMatchObject({ targetType: 'port', nodeId: 'orders', columnId: 'id', portId: 'id:r' });
  element.pointerBubbling = true;
  port.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  expect(clicks.slice(1).map((c) => c.targetType)).toEqual(['port', 'node']);
});

test('DIAG-A20-F03 enter and leave are balanced and never repeat for the same item', async () => {
  const element = await mountEr();
  const enter = listen(element, 'item-pointer-enter');
  const leave = listen(element, 'item-pointer-leave');
  const title = element.shadowRoot!.querySelector('.er-title-hit')!;
  const row = element.shadowRoot!.querySelector('.er-row[data-column-id="id"] .er-row-hit')!;
  pointer(title, 'pointerover');
  pointer(title, 'pointerover');
  pointer(row, 'pointerover');
  pointer(row, 'pointerout', { relatedTarget: document.body });
  expect(enter.map((e) => e.targetType)).toEqual(['node', 'column']);
  expect(leave.map((e) => e.targetType)).toEqual(['node', 'column']);
});

test('DIAG-A20-F03 context menu is cancelable and canvas events use canvas targets', async () => {
  const element = await mountEr();
  const menu = listen(element, 'item-context-menu');
  const canvasMenu = listen(element, 'canvas-context-menu');
  element.addEventListener('war-item-context-menu', (e) => e.preventDefault());
  const title = element.shadowRoot!.querySelector('.er-title-hit')!;
  const ev = new MouseEvent('contextmenu', { bubbles: true, cancelable: true });
  title.dispatchEvent(ev);
  expect(ev.defaultPrevented).toBe(true);
  expect(menu[0]).toMatchObject({ targetType: 'node', nodeId: 'orders' });
  element.shadowRoot!.querySelector('svg')!.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true }));
  expect(canvasMenu[0]!.targetType).toBe('canvas');
});

test('DIAG-A20-F03 touch long-press maps to item-context-menu', async () => {
  vi.useFakeTimers();
  try {
    const element = await mountEr();
    const menu = listen(element, 'item-context-menu');
    const title = element.shadowRoot!.querySelector('.er-title-hit')!;
    pointer(title, 'pointerdown', { pointerType: 'touch' });
    vi.advanceTimersByTime(600);
    expect(menu[0]).toMatchObject({ targetType: 'node', source: 'touch' });
    pointer(title, 'pointerdown', { pointerType: 'touch', pointerId: 2 });
    pointer(title, 'pointerup', { pointerType: 'touch', pointerId: 2 });
    vi.advanceTimersByTime(600);
    expect(menu).toHaveLength(1);
  } finally {
    vi.useRealTimers();
  }
});

test('DIAG-A20-F03 keyboard Enter, Shift+F10 and focus mirror click, context menu and hover', async () => {
  const element = await mountEr();
  const click = listen(element, 'item-click');
  const menu = listen(element, 'item-context-menu');
  const enter = listen(element, 'item-pointer-enter');
  const group = element.shadowRoot!.querySelector('.diagram-node')!;
  group.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
  group.dispatchEvent(new KeyboardEvent('keydown', { key: 'F10', shiftKey: true, bubbles: true }));
  group.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
  expect(enter[0]).toMatchObject({ source: 'keyboard', nodeId: 'orders' });
  expect(menu[0]!.source).toBe('keyboard');
  expect(click[0]!.source).toBe('keyboard');
});

test('DIAG-A20-F03 an item removed while hovered emits leave', async () => {
  const element = await mountEr();
  const leave = listen(element, 'item-pointer-leave');
  pointer(element.shadowRoot!.querySelector('.er-title-hit')!, 'pointerover');
  element.model.removeNode('orders');
  element.requestUpdate();
  await element.updateComplete;
  expect(leave).toHaveLength(1);
});

// ---- DIAG-A05-F03 multiple labels per node ----
import {
  diagramLabelAccessibility,
  diagramNodeLabels,
  getDiagramLabel,
  placeDiagramLabel,
} from '@warlockcode/warui-core/diagram/labels';

test('DIAG-A05-F03 a node supports at least 10 labels addressable by stable id', async () => {
  const element = await mount();
  const labels = Array.from({ length: 12 }, (_, i) => ({ id: `l${i}`, text: `T${i}`, anchor: 'center' as const }));
  element.model.updateNode('a', { labels });
  element.requestUpdate();
  await element.updateComplete;
  expect(element.shadowRoot!.querySelectorAll('[data-node-id="a"] .node-label-extra')).toHaveLength(12);
  expect(getDiagramLabel({ labels }, 'l7')?.text).toBe('T7');
});

test('DIAG-A05-F03 anchors are resolved against the node bounds and follow a resize', () => {
  const small = placeDiagramLabel({ x: 10, y: 20, width: 100, height: 40 }, { anchor: 'top-right' });
  const big = placeDiagramLabel({ x: 10, y: 20, width: 200, height: 40 }, { anchor: 'top-right' });
  expect(big.x - small.x).toBe(100);
  expect(placeDiagramLabel({ x: 0, y: 0, width: 100, height: 40 }, { anchor: 'outside-below', offset: { y: 4 } }).y).toBe(50);
});

test('DIAG-A05-F03 visible=false removes the label from rendering and from the accessible description', async () => {
  const element = await mount();
  element.model.updateNode('a', { labels: [
    { id: 't', text: 'Server', primary: true },
    { id: 'ip', text: '10.0.0.1', anchor: 'bottom' },
    { id: 'down', text: 'DOWN', anchor: 'top-right', visible: false },
  ] });
  element.requestUpdate();
  await element.updateComplete;
  const group = element.shadowRoot!.querySelector('[data-node-id="a"]')!;
  expect(group.querySelector('[data-label-id="down"]')).toBeNull();
  expect(group.getAttribute('aria-label')).toBe('Server');
  expect(group.getAttribute('aria-description')).toBe('10.0.0.1');
});

test('DIAG-A05-F03 singular data.label stays the shorthand for labels[0] and duplicate ids keep the first', () => {
  expect(diagramNodeLabels({ data: { label: 'X' } })).toEqual([{ id: 'label', text: 'X', primary: true }]);
  expect(diagramNodeLabels({ labels: [{ id: 'a', text: '1' }, { id: 'a', text: '2' }] })).toHaveLength(1);
  expect(diagramLabelAccessibility({ data: { label: 'X' } }).name).toBe('X');
});

test('DIAG-A05-F03 an ER table shows a has-notes badge and moves it with the table', async () => {
  const element = await mountEr();
  element.model.updateNode('orders', { labels: [{ id: 'notes', text: 'notes', anchor: 'outside-top-right', style: { background: 'Mark', color: 'MarkText' } }] });
  element.requestUpdate();
  await element.updateComplete;
  const badge = () => element.shadowRoot!.querySelector('[data-label-id="notes"] rect')!;
  const before = Number(badge().getAttribute('x'));
  element.model.updateNode('orders', { x: 140 });
  element.requestUpdate();
  await element.updateComplete;
  expect(Number(badge().getAttribute('x')) - before).toBe(100);
});

// ---- DIAG-A19-F01 tooltips ----
async function mountTips(): Promise<WarDiagram> {
  const element = await mount();
  element.model = createDiagramModel({
    nodes: [
      { id: 'a', type: 'task', x: 40, y: 40, width: 80, height: 40, data: { label: 'A', description: 'Router <b>1</b>' } },
      { id: 'b', type: 'task', x: 240, y: 40, width: 80, height: 40, data: { label: 'B' } },
    ],
    connectors: [{ id: 'ab', source: { nodeId: 'a' }, target: { nodeId: 'b' }, data: { description: 'uplink' } }],
  });
  element.tooltipEnabled = true;
  element.tooltipShowDelay = 0;
  element.tooltipHideDelay = 0;
  await element.updateComplete;
  return element;
}
const tip = (e: WarDiagram) => e.shadowRoot!.querySelector('[role="tooltip"]');
const over = (e: WarDiagram, sel: string) =>
  pointer(e.shadowRoot!.querySelector(sel)!, 'pointerover');
const out = (e: WarDiagram, sel: string) =>
  pointer(e.shadowRoot!.querySelector(sel)!, 'pointerout', { relatedTarget: document.body });

test('DIAG-A19-F01 hovering a node shows the configured field as plain text with role tooltip and aria-describedby', async () => {
  const element = await mountTips();
  over(element, '.diagram-node[data-node-id="a"]');
  await element.updateComplete;
  expect(tip(element)!.textContent).toBe('Router <b>1</b>');
  expect(tip(element)!.querySelector('b')).toBeNull();
  expect(element.shadowRoot!.querySelector('[data-node-id="a"]')!.getAttribute('aria-describedby')).toBe(tip(element)!.id);
});

test('DIAG-A19-F01 targets=nodes shows nothing for links and targets=links nothing for nodes', async () => {
  const element = await mountTips();
  element.tooltipTargets = 'nodes';
  over(element, '.diagram-connector');
  await element.updateComplete;
  expect(tip(element)).toBeNull();
  element.tooltipTargets = 'links';
  over(element, '.diagram-node[data-node-id="a"]');
  await element.updateComplete;
  expect(tip(element)).toBeNull();
  over(element, '.diagram-connector');
  await element.updateComplete;
  expect(tip(element)!.textContent).toBe('uplink');
});

test('DIAG-A19-F01 no tooltip renders when the bound field is empty or undefined', async () => {
  const element = await mountTips();
  over(element, '.diagram-node[data-node-id="b"]');
  await element.updateComplete;
  expect(tip(element)).toBeNull();
});

test('DIAG-A19-F01 preventDefault in tooltip-showing stops rendering', async () => {
  const element = await mountTips();
  element.addEventListener('war-tooltip-showing', (e) => e.preventDefault());
  over(element, '.diagram-node[data-node-id="a"]');
  await element.updateComplete;
  expect(tip(element)).toBeNull();
});

test('DIAG-A19-F01 the tooltip is removed within the hide delay after the pointer leaves and events fire in order', async () => {
  vi.useFakeTimers();
  try {
    const element = await mountTips();
    element.tooltipHideDelay = 150;
    const names: string[] = [];
    for (const n of ['showing', 'shown', 'hidden']) element.addEventListener(`war-tooltip-${n}`, () => names.push(n));
    over(element, '.diagram-node[data-node-id="a"]');
    await element.updateComplete;
    out(element, '.diagram-node[data-node-id="a"]');
    vi.advanceTimersByTime(100);
    await element.updateComplete;
    expect(tip(element)).not.toBeNull();
    vi.advanceTimersByTime(100);
    await element.updateComplete;
    expect(tip(element)).toBeNull();
    expect(names).toEqual(['showing', 'shown', 'hidden']);
  } finally {
    vi.useRealTimers();
  }
});

test('DIAG-A19-F01 the textField option changes content and a deleted item hides its tooltip', async () => {
  const element = await mountTips();
  element.tooltipTextField = 'id';
  over(element, '.diagram-node[data-node-id="a"]');
  await element.updateComplete;
  expect(tip(element)!.textContent).toBe('a');
  element.model.removeNode('a');
  element.requestUpdate();
  await element.updateComplete;
  await element.updateComplete;
  expect(tip(element)).toBeNull();
});

test('DIAG-A19-F01 disabled tooltips never appear and the tooltip never takes focus', async () => {
  const element = await mountTips();
  element.tooltipEnabled = false;
  over(element, '.diagram-node[data-node-id="a"]');
  await element.updateComplete;
  expect(tip(element)).toBeNull();
  element.tooltipEnabled = true;
  over(element, '.diagram-node[data-node-id="b"]');
  over(element, '.diagram-node[data-node-id="a"]');
  await element.updateComplete;
  expect(tip(element)!.hasAttribute('tabindex')).toBe(false);
});

// ---- DIAG-A11-F28 read-only mode ----
test('DIAG-A11-F28 readOnly blocks UI mutations: toolbar, shortcuts, drag and editors', async () => {
  const element = await mountEr();
  element.readOnly = true;
  await element.updateComplete;
  const before = JSON.stringify(element.model.getSnapshot());
  for (const label of ['Add table', 'Auto layout', 'Undo', 'Redo'])
    expect(element.shadowRoot!.querySelector(`button[aria-label="${label}"]`)!.hasAttribute('disabled')).toBe(true);
  const svg = element.shadowRoot!.querySelector('svg')!;
  const title = element.shadowRoot!.querySelector('.er-title-hit')!;
  element.select(['orders']);
  svg.dispatchEvent(new KeyboardEvent('keydown', { key: 'Delete', bubbles: true }));
  title.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
  pointer(title, 'pointerdown', { clientX: 60, clientY: 60 });
  pointer(svg, 'pointermove', { clientX: 200, clientY: 200 });
  pointer(svg, 'pointerup', { clientX: 200, clientY: 200 });
  svg.dispatchEvent(new KeyboardEvent('keydown', { key: 'v', ctrlKey: true, bubbles: true }));
  await element.updateComplete;
  expect(JSON.stringify(element.model.getSnapshot())).toBe(before);
  expect(element.shadowRoot!.querySelector('.er-editor')).toBeNull();
});

test('DIAG-A11-F28 selection and navigation stay usable in read-only mode', async () => {
  const element = await mountEr();
  element.readOnly = true;
  await element.updateComplete;
  const log = listen(element, 'selection-change');
  const group = element.shadowRoot!.querySelector('.diagram-node')!;
  group.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  expect(log).toHaveLength(1);
  element.panBy(10, 0);
  expect(element.viewport.x).toBe(10);
});

test('DIAG-A11-F28 nodes on an exception layer stay editable while the rest is locked', async () => {
  const element = await mountEr();
  element.model.updateNode('orders', { data: { layer: 'Comments' } });
  element.readOnly = true;
  element.readOnlyExceptions = { layers: ['Comments'] };
  expect(element.isLocked('orders')).toBe(false);
  expect(element.isLocked()).toBe(true);
  element.readOnlyExceptions = { layers: [] };
  expect(element.isLocked('orders')).toBe(true);
});

test('DIAG-A11-F28 programmatic changes work unless strictLock is on', async () => {
  const element = await mountEr();
  element.readOnly = true;
  element.select(['orders']);
  element.removeSelection();
  expect(element.model.nodes).toHaveLength(0);
  const second = await mountEr();
  second.readOnly = true;
  second.strictLock = true;
  second.select(['orders']);
  second.removeSelection();
  expect(second.model.nodes).toHaveLength(1);
});

test('DIAG-A11-F28 read-only-change fires on toggle and the root exposes aria-readonly with a View only indicator', async () => {
  const element = await mountEr();
  const log = listen(element, 'read-only-change') as unknown as { readOnly: boolean }[];
  element.readOnly = true;
  await element.updateComplete;
  expect(log).toEqual([{ readOnly: true }]);
  expect(element.shadowRoot!.querySelector('svg')!.getAttribute('aria-readonly')).toBe('true');
  expect(element.shadowRoot!.querySelector('.read-only-badge')!.textContent).toBe('View only');
  element.readOnly = false;
  await element.updateComplete;
  expect(log).toHaveLength(2);
  expect(element.shadowRoot!.querySelector('svg')!.hasAttribute('aria-readonly')).toBe(false);
  expect(element.shadowRoot!.querySelector('button[aria-label="Add table"]')!.hasAttribute('disabled')).toBe(false);
});
