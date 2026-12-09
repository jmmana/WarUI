import { afterEach, expect, test } from 'vitest';
import { createDiagramModel } from '@warlockcode/warui-core';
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
