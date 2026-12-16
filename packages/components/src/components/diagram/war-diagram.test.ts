import { afterEach, expect, test, vi } from 'vitest';
import { createDiagramModel } from '@warlockcode/warui-core/diagram/model';
import { createErTableNode } from '@warlockcode/warui-core/diagram/er';
import { WarDiagram } from './war-diagram.js';

async function mount(): Promise<WarDiagram> {
  const element = new WarDiagram();
  document.body.append(element);
  await element.updateComplete;
  return element;
}

afterEach(() => document.body.replaceChildren());

test('DIAG-A01 renders a labelled, keyboard-focusable diagram with viewport controls', async () => {
  const element = await mount();
  const surface = element.shadowRoot?.querySelector('svg');
  expect(surface?.getAttribute('role')).toBe('application');
  expect(surface?.getAttribute('tabindex')).toBe('0');
  expect(surface?.getAttribute('aria-label')).toContain('Diagram');
  expect(
    element.shadowRoot?.querySelector('.toolbar button[aria-label="Zoom in"]'),
  ).not.toBeNull();
  expect(element.shadowRoot?.querySelector('.frame')).not.toBeNull();
});

test('DIAG-A01 exposes pan and anchored zoom operations with change events', async () => {
  const element = await mount();
  const changes: unknown[] = [];
  element.addEventListener('war-viewport-change', (event) =>
    changes.push(event),
  );
  element.panBy(25, -10);
  expect(element.viewport).toMatchObject({ x: 25, y: -10 });
  element.zoomAt(2, 100, 80);
  expect(element.viewport.zoom).toBe(2);
  expect(changes).toHaveLength(2);
});

test('DIAG-A01 toolbar fits content and supports single and multiple node selection', async () => {
  const element = await mount();
  element.model = createDiagramModel({
    nodes: [
      {
        id: 'one',
        type: 'task',
        x: 40,
        y: 30,
        width: 80,
        height: 40,
        data: { label: 'One' },
      },
      {
        id: 'two',
        type: 'task',
        x: 200,
        y: 120,
        width: 80,
        height: 40,
        data: { label: 'Two' },
      },
    ],
    connectors: [],
  });
  await element.updateComplete;
  const first = element.shadowRoot?.querySelector(
    '.diagram-node',
  ) as SVGGElement;
  expect(first.getAttribute('role')).toBe('option');
  expect(first.getAttribute('tabindex')).toBe('0');
  first.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  expect(element.selectedIds).toEqual(['one']);
  element.fitToSelection();
  expect(element.viewport.zoom).toBeGreaterThan(1);
  const fit = element.shadowRoot?.querySelector(
    'button[aria-label="Fit diagram"]',
  ) as HTMLButtonElement;
  const selectionZoom = element.viewport.zoom;
  fit.click();
  expect(element.viewport.zoom).toBeLessThan(selectionZoom);
});

test('DIAG-A01 supports keyboard panning and zoom shortcuts', async () => {
  const element = await mount();
  const surface = element.shadowRoot?.querySelector('svg');
  surface?.dispatchEvent(
    new KeyboardEvent('keydown', {
      key: 'ArrowRight',
      bubbles: true,
      cancelable: true,
    }),
  );
  expect(element.viewport.x).toBe(-48);
  surface?.dispatchEvent(
    new KeyboardEvent('keydown', { key: '+', bubbles: true, cancelable: true }),
  );
  expect(element.viewport.zoom).toBeCloseTo(1.2);
});

test('DIAG-A01 panning pointer gestures do not alter the graph model', async () => {
  const element = await mount();
  element.addNode({
    id: 'node',
    type: 'task',
    x: 0,
    y: 0,
    width: 40,
    height: 30,
  });
  await element.updateComplete;
  const surface = element.shadowRoot?.querySelector('svg');
  surface?.dispatchEvent(
    new PointerEvent('pointerdown', {
      pointerId: 1,
      button: 0,
      clientX: 20,
      clientY: 25,
      bubbles: true,
    }),
  );
  surface?.dispatchEvent(
    new PointerEvent('pointermove', {
      pointerId: 1,
      clientX: 50,
      clientY: 55,
      bubbles: true,
    }),
  );
  surface?.dispatchEvent(
    new PointerEvent('pointerup', { pointerId: 1, bubbles: true }),
  );
  expect(element.viewport).toMatchObject({ x: 30, y: 30 });
  expect(element.model.getNode('node')).toMatchObject({ x: 0, y: 0 });
});

test('DIAG-A01 supports configurable pan triggers and keyboard-held Space', async () => {
  const element = await mount();
  element.panTriggers = ['space-drag'];
  const surface = element.shadowRoot?.querySelector('svg');
  surface?.dispatchEvent(
    new KeyboardEvent('keydown', { key: ' ', bubbles: true, cancelable: true }),
  );
  surface?.dispatchEvent(
    new PointerEvent('pointerdown', {
      pointerId: 2,
      button: 0,
      clientX: 10,
      clientY: 10,
      bubbles: true,
    }),
  );
  surface?.dispatchEvent(
    new PointerEvent('pointermove', {
      pointerId: 2,
      clientX: 40,
      clientY: 20,
      bubbles: true,
    }),
  );
  surface?.dispatchEvent(
    new PointerEvent('pointerup', { pointerId: 2, bubbles: true }),
  );
  expect(element.viewport).toMatchObject({ x: 30, y: 10 });
});

test('DIAG-A01 scrollbars, content constraints, and content bounds stay synchronized', async () => {
  const element = await mount();
  element.model = createDiagramModel({
    nodes: [
      { id: 'wide', type: 'task', x: -100, y: -50, width: 1600, height: 900 },
    ],
    connectors: [],
  });
  expect(element.getContentBounds()).toEqual({
    x: -100,
    y: -50,
    width: 1600,
    height: 900,
  });
  const horizontal = element.shadowRoot?.querySelector(
    'input[aria-label="Horizontal scroll"]',
  ) as HTMLInputElement;
  horizontal.value = '100';
  horizontal.dispatchEvent(new Event('input', { bubbles: true }));
  expect(element.viewport.x).toBe(100);
  element.panBoundsMode = 'content';
  element.panBy(10_000, 10_000);
  const visible = {
    x: -element.viewport.x / element.viewport.zoom,
    y: -element.viewport.y / element.viewport.zoom,
  };
  expect(visible.x).toBeGreaterThanOrEqual(-100);
  expect(visible.y).toBeGreaterThanOrEqual(-50);
});

test('DIAG-A01 culls offscreen nodes without removing them from keyboard access', async () => {
  const element = await mount();
  element.model = createDiagramModel({
    nodes: [
      { id: 'near', type: 'task', x: 20, y: 20, width: 40, height: 30 },
      { id: 'far', type: 'task', x: 5000, y: 5000, width: 40, height: 30 },
    ],
    connectors: [],
  });
  element.virtualizationEnabled = true;
  await element.updateComplete;
  expect(element.shadowRoot?.querySelectorAll('.diagram-node')).toHaveLength(1);
  expect(
    element.shadowRoot?.querySelector(
      '[aria-label="Offscreen diagram nodes"] button[aria-label="far"]',
    ),
  ).not.toBeNull();
  expect(element.ensureVisible('far')).toBe(true);
  expect(element.ensureVisible('missing')).toBe(false);
});

test('DIAG-A01 coordinate conversion and viewport navigation history are exposed', async () => {
  const element = await mount();
  const point = { x: 240, y: 120 };
  const client = element.modelToClient(point);
  expect(client).not.toBeNull();
  expect(element.clientToModel(client!)).toEqual(point);
  const initial = { ...element.viewport };
  element.model = createDiagramModel({
    nodes: [
      { id: 'node', type: 'task', x: 2000, y: 900, width: 50, height: 40 },
    ],
    connectors: [],
  });
  await element.updateComplete;
  expect(element.ensureVisible('node')).toBe(true);
  expect(element.viewport).not.toEqual(initial);
  element.fitToContent();
  expect(element.canNavigateBack).toBe(true);
  expect(element.navigateBack()).toBe(true);
  expect(element.navigateForward()).toBe(true);
  expect(element.navigateForward()).toBe(false);
});

test('DIAG-A01 bounded canvas clamps dragged nodes and auto-expands page outlines', async () => {
  const element = await mount();
  element.canvasMode = 'bounded';
  element.canvasWidth = 120;
  element.canvasHeight = 100;
  element.clampNodesToCanvas = true;
  element.model = createDiagramModel({
    nodes: [
      { id: 'movable', type: 'task', x: 10, y: 10, width: 30, height: 20 },
    ],
    connectors: [],
  });
  await element.updateComplete;
  const surface = element.shadowRoot?.querySelector('svg') as SVGSVGElement;
  surface.getBoundingClientRect = () => ({
    left: 0,
    top: 0,
    width: 800,
    height: 480,
    right: 800,
    bottom: 480,
    x: 0,
    y: 0,
    toJSON: () => ({}),
  });
  const node = element.shadowRoot?.querySelector(
    '.diagram-node',
  ) as SVGGElement;
  node.dispatchEvent(
    new PointerEvent('pointerdown', {
      pointerId: 8,
      button: 0,
      clientX: 20,
      clientY: 20,
      bubbles: true,
    }),
  );
  surface.dispatchEvent(
    new PointerEvent('pointermove', {
      pointerId: 8,
      clientX: 200,
      clientY: 200,
      bubbles: true,
    }),
  );
  surface.dispatchEvent(
    new PointerEvent('pointerup', { pointerId: 8, bubbles: true }),
  );
  expect(element.model.getNode('movable')).toMatchObject({ x: 90, y: 80 });

  element.autoExpandPages = true;
  element.pageWidth = 600;
  element.pageHeight = 400;
  element.canvasWidth = 600;
  element.canvasHeight = 400;
  element.model.addNode({
    id: 'far',
    type: 'task',
    x: 1000,
    y: 20,
    width: 40,
    height: 30,
  });
  await element.updateComplete;
  expect(element.shadowRoot?.querySelectorAll('.page')).toHaveLength(2);
});

test('DIAG-A01 minimap navigation recentres the viewport on a selected graph region', async () => {
  const element = await mount();
  element.model = createDiagramModel({
    nodes: [{ id: 'far', type: 'task', x: 700, y: 300, width: 40, height: 30 }],
    connectors: [],
  });
  element.showMinimap = true;
  await element.updateComplete;
  const minimap = element.shadowRoot?.querySelector(
    '.minimap svg',
  ) as SVGSVGElement;
  minimap.getBoundingClientRect = () => ({
    left: 0,
    top: 0,
    width: 160,
    height: 96,
    right: 160,
    bottom: 96,
    x: 0,
    y: 0,
    toJSON: () => ({}),
  });
  minimap.dispatchEvent(
    new PointerEvent('pointerdown', {
      pointerId: 4,
      button: 0,
      clientX: 145,
      clientY: 48,
      bubbles: true,
    }),
  );
  expect(element.viewport.x).toBeLessThan(0);
  expect(element.canNavigateBack).toBe(true);
});

test('DIAG-A01 edge auto-pan keeps a dragged node under the pointer', async () => {
  const element = await mount();
  element.autoPanEnabled = true;
  element.model = createDiagramModel({
    nodes: [{ id: 'drag', type: 'task', x: 20, y: 20, width: 60, height: 40 }],
    connectors: [],
  });
  await element.updateComplete;
  const surface = element.shadowRoot?.querySelector('svg') as SVGSVGElement;
  surface.getBoundingClientRect = () => ({
    left: 0,
    top: 0,
    width: 800,
    height: 480,
    right: 800,
    bottom: 480,
    x: 0,
    y: 0,
    toJSON: () => ({}),
  });
  const node = element.shadowRoot?.querySelector(
    '.diagram-node',
  ) as SVGGElement;
  node.dispatchEvent(
    new PointerEvent('pointerdown', {
      pointerId: 9,
      button: 0,
      clientX: 30,
      clientY: 30,
      bubbles: true,
    }),
  );
  surface.dispatchEvent(
    new PointerEvent('pointermove', {
      pointerId: 9,
      clientX: 795,
      clientY: 470,
      bubbles: true,
    }),
  );
  surface.dispatchEvent(
    new PointerEvent('pointerup', { pointerId: 9, bubbles: true }),
  );
  expect(element.viewport.x).toBeLessThan(0);
  expect(element.model.getNode('drag')?.x).toBeGreaterThan(700);
});

test('DIAG-A01 touch pinch zooms around the midpoint and reduced motion suppresses fit animation', async () => {
  const element = await mount();
  element.motionPolicy = 'never';
  const surface = element.shadowRoot?.querySelector('svg') as SVGSVGElement;
  surface.getBoundingClientRect = () => ({
    left: 0,
    top: 0,
    width: 800,
    height: 480,
    right: 800,
    bottom: 480,
    x: 0,
    y: 0,
    toJSON: () => ({}),
  });
  surface.dispatchEvent(
    new PointerEvent('pointerdown', {
      pointerId: 11,
      pointerType: 'touch',
      button: 0,
      clientX: 100,
      clientY: 100,
      bubbles: true,
    }),
  );
  surface.dispatchEvent(
    new PointerEvent('pointerdown', {
      pointerId: 12,
      pointerType: 'touch',
      button: 0,
      clientX: 200,
      clientY: 100,
      bubbles: true,
    }),
  );
  surface.dispatchEvent(
    new PointerEvent('pointermove', {
      pointerId: 12,
      pointerType: 'touch',
      clientX: 250,
      clientY: 100,
      bubbles: true,
    }),
  );
  expect(element.viewport.zoom).toBeCloseTo(1.5);
  expect(element.viewport.x).toBeCloseTo(-50);
  element.model = createDiagramModel({
    nodes: [{ id: 'one', type: 'task', x: 20, y: 20, width: 50, height: 30 }],
    connectors: [],
  });
  element.fitToContent();
  await element.updateComplete;
  expect(
    element.shadowRoot
      ?.querySelector('.viewport-group')
      ?.classList.contains('animate'),
  ).toBe(false);
});

test('DIAG-A01 constructs without attributes or children so createElement never throws', async () => {
  const element = document.createElement('war-diagram') as WarDiagram;
  expect(element).toBeInstanceOf(WarDiagram);
  expect(element.getAttributeNames()).toEqual([]);
  expect(element.childNodes).toHaveLength(0);
  document.body.append(element);
  await element.updateComplete;
  expect(element.getAttribute('tabindex')).toBe('0');
});

test('DIAG-A01 keeps a tabindex provided by the application', async () => {
  const element = document.createElement('war-diagram') as WarDiagram;
  element.setAttribute('tabindex', '-1');
  document.body.append(element);
  await element.updateComplete;
  expect(element.getAttribute('tabindex')).toBe('-1');
});

test('DIAG-A01 renders pages, connectors, nodes and the minimap in the SVG namespace', async () => {
  const element = await mount();
  element.canvasMode = 'bounded';
  element.showMinimap = true;
  element.model = createDiagramModel({
    nodes: [
      { id: 'one', type: 'task', x: 40, y: 30, width: 80, height: 40 },
      { id: 'two', type: 'task', x: 200, y: 120, width: 80, height: 40 },
    ],
    connectors: [
      { id: 'link', source: { nodeId: 'one' }, target: { nodeId: 'two' } },
    ],
  });
  await element.updateComplete;
  const drawn = [
    ...element.shadowRoot!.querySelectorAll(
      '.page, .connector, .diagram-node, .node, .node-label, .minimap-node, .minimap-viewport',
    ),
  ];
  expect(drawn).toHaveLength(11);
  // Nested html`` templates would create HTML elements that browsers never paint.
  for (const item of drawn)
    expect(item.namespaceURI, item.getAttribute('class') ?? '').toBe(
      'http://www.w3.org/2000/svg',
    );
});

test('DIAG-A01 sizes the viewport from the drawn surface without moving the first view', async () => {
  const observed: Element[] = [];
  let notify: (width: number, height: number) => void = () => undefined;
  vi.stubGlobal(
    'ResizeObserver',
    class {
      constructor(
        callback: (
          entries: { contentRect: { width: number; height: number } }[],
        ) => void,
      ) {
        notify = (width, height) =>
          callback([{ contentRect: { width, height } }]);
      }
      observe(target: Element) {
        observed.push(target);
      }
      disconnect() {}
    },
  );
  try {
    const element = await mount();
    await Promise.resolve();
    // The toolbar and scroll bars take space from the host, so the host size is not the surface size.
    expect(observed).toEqual([
      element.shadowRoot!.querySelector('svg[part="surface"]'),
    ]);
    notify(554, 340);
    expect(element.viewport).toEqual({
      x: 0,
      y: 0,
      zoom: 1,
      width: 554,
      height: 340,
    });
    notify(454, 300);
    // Later resizes keep the model point at the centre in place.
    expect(element.viewport).toEqual({
      x: -50,
      y: -20,
      zoom: 1,
      width: 454,
      height: 300,
    });
  } finally {
    vi.unstubAllGlobals();
  }
});

test('DIAG-A01 selects a node on a pointer press without movement and drags only past a threshold', async () => {
  const element = await mount();
  element.model = createDiagramModel({
    nodes: [{ id: 'one', type: 'task', x: 40, y: 30, width: 80, height: 40 }],
    connectors: [],
  });
  await element.updateComplete;
  const moves: unknown[] = [];
  element.addEventListener('war-node-move', (event) => moves.push(event));
  const node = element.shadowRoot!.querySelector('.diagram-node')!;
  const surface = element.shadowRoot!.querySelector('svg[part="surface"]')!;
  const pointer = (
    type: string,
    target: Element,
    clientX: number,
    clientY: number,
  ) =>
    target.dispatchEvent(
      new PointerEvent(type, {
        bubbles: true,
        composed: true,
        pointerId: 1,
        button: 0,
        clientX,
        clientY,
      }),
    );
  // Browsers deliver the click to the capturing surface, so the press itself must select.
  pointer('pointerdown', node, 60, 50);
  pointer('pointermove', surface, 62, 51);
  pointer('pointerup', surface, 62, 51);
  expect(element.selectedIds).toEqual(['one']);
  expect(element.model.getNode('one')).toMatchObject({ x: 40, y: 30 });
  expect(moves).toHaveLength(0);
  // The click that follows the same press must not toggle the selection again.
  node.dispatchEvent(
    new MouseEvent('click', { bubbles: true, shiftKey: true }),
  );
  expect(element.selectedIds).toEqual(['one']);
  pointer('pointerdown', node, 60, 50);
  pointer('pointermove', surface, 90, 70);
  pointer('pointerup', surface, 90, 70);
  expect(element.model.getNode('one')).toMatchObject({ x: 70, y: 50 });
  expect(moves).toHaveLength(1);
});

const shapeOf = (element: WarDiagram, id: string) =>
  element.shadowRoot!.querySelector(`[data-node-id="${id}"]`)!;

test('DIAG-A02-F01 draws declared nodes with their shape and names it for assistive technology', async () => {
  const element = await mount();
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  element.nodes = [
    { id: 'plain' },
    { id: 'round', shape: 'Ellipse', x: 200, data: { label: 'Round' } },
    { id: 'odd', shape: 'blob', x: 400 },
    { id: 'odd-2', shape: 'blob', x: 600 },
  ];
  await element.updateComplete;
  expect(element.nodes[0]).toEqual({
    id: 'plain',
    type: 'node',
    x: 0,
    y: 0,
    width: 120,
    height: 64,
  });
  expect(shapeOf(element, 'plain').getAttribute('data-shape')).toBe(
    'rectangle',
  );
  expect(
    shapeOf(element, 'plain').querySelector('path')!.getAttribute('d'),
  ).toBe('M0 0L120 0L120 64L0 64L0 0Z');
  const round = shapeOf(element, 'round');
  expect(round.getAttribute('aria-roledescription')).toBe('ellipse node');
  expect(round.getAttribute('aria-label')).toBe('Round');
  expect(round.getAttribute('transform')).toBe('translate(200 0)');
  expect(round.querySelector('path')!.getAttribute('d')).toContain('A60 32');
  expect(shapeOf(element, 'odd').getAttribute('data-shape')).toBe('rectangle');
  expect(
    warn.mock.calls.filter(([message]) => String(message).includes('"blob"')),
  ).toHaveLength(1);
  expect(WarDiagram.shapes.list('basic')).toContain('diamond');
  warn.mockRestore();
});

test('DIAG-A02-F01 fires war-shape-change with the old and new shape', async () => {
  const element = await mount();
  element.nodes = [{ id: 'a', data: { label: 'A' } }];
  const changes: unknown[] = [];
  element.addEventListener('war-shape-change', (event) =>
    changes.push((event as CustomEvent).detail),
  );
  const updated = element.updateNode('a', { shape: 'diamond' });
  element.updateNode('a', { shape: 'diamond' });
  await element.updateComplete;
  expect(changes).toEqual([{ id: 'a', previous: null, shape: 'diamond' }]);
  expect(updated).toMatchObject({
    x: 0,
    width: 120,
    data: { label: 'A' },
    shape: 'diamond',
  });
  expect(shapeOf(element, 'a').getAttribute('data-shape')).toBe('diamond');
  expect(element.updateNode('missing', { shape: 'diamond' })).toBeUndefined();
});

test('DIAG-A02-F02 clamps resizes to the node limits and fires war-node-resize', async () => {
  const element = await mount();
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  element.nodes = [
    {
      id: 'a',
      width: 120,
      height: 80,
      minWidth: 60,
      minHeight: 40,
      maxWidth: 200,
      maxHeight: 120,
    },
    { id: 'b', width: 10, minWidth: 90, maxWidth: 50 },
  ];
  expect(element.nodes[1]!.width).toBe(90);
  expect(warn).toHaveBeenCalledTimes(1);
  const resizes: unknown[] = [];
  element.addEventListener('war-node-resize', (event) =>
    resizes.push((event as CustomEvent).detail),
  );
  expect(element.updateNode('a', { width: 500, height: 100 })).toMatchObject({
    width: 200,
    height: 100,
  });
  element.updateNode('a', { width: 900 });
  expect(resizes).toEqual([
    {
      id: 'a',
      previous: { width: 120, height: 80 },
      size: { width: 200, height: 100 },
      clamped: true,
    },
  ]);
  warn.mockRestore();
});

test('DIAG-A02-F08 draws flowchart symbols after loading their set on demand', async () => {
  const element = await mount();
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  element.nodes = [
    { id: 'ask', shape: 'flow.decision' },
    { id: 'store', shape: 'flow.database', x: 200 },
  ];
  await element.updateComplete;
  await WarDiagram.shapes.load('flowchart');
  await element.updateComplete;
  expect(shapeOf(element, 'ask').getAttribute('data-shape')).toBe(
    'flow.decision',
  );
  expect(shapeOf(element, 'ask').querySelector('path')!.getAttribute('d')).toBe(
    'M60 0L120 32L60 64L0 32Z',
  );
  expect(
    shapeOf(element, 'store').querySelector('.node-decoration'),
  ).not.toBeNull();
  expect(warn).not.toHaveBeenCalled();
  warn.mockRestore();
});

test('DIAG-A02-F23 ends connectors on shape outlines and shows anchors on request', async () => {
  const element = await mount();
  // Connectors may arrive before the nodes they join.
  element.connectors = [
    { id: 'link', source: { nodeId: 'a' }, target: { nodeId: 'b' } },
  ];
  expect(element.connectors).toEqual([]);
  element.nodes = [
    { id: 'a', shape: 'diamond', x: 0, y: 0, width: 100, height: 100 },
    { id: 'b', shape: 'ellipse', x: 300, y: 0, width: 100, height: 100 },
  ];
  element.showAnchors = true;
  await element.updateComplete;
  expect(
    element.shadowRoot!.querySelector('.connector')!.getAttribute('d'),
  ).toBe('M100 50L300 50');
  expect(element.getConnectorRoute('link')!.points).toEqual([
    { x: 100, y: 50 },
    { x: 300, y: 50 },
  ]);
  expect(element.shadowRoot!.querySelectorAll('[part="anchor"]')).toHaveLength(
    8,
  );
  expect(
    element
      .getShapeAnchors('a')
      .map((anchor) => [anchor.id, anchor.x, anchor.y]),
  ).toEqual([
    ['top', 50, 0],
    ['right', 100, 50],
    ['bottom', 50, 100],
    ['left', 0, 50],
  ]);
  expect(element.intersectShapeOutline('a', { x: 100, y: 0 })).toEqual({
    x: 75,
    y: 25,
  });
  expect(element.intersectShapeOutline('missing', { x: 0, y: 0 })).toBeNull();
  expect(WarDiagram.validatePath('M0 0L4 4Z')).toEqual({ valid: true });
});

// Colours below are system colours and tokens: component sources hold no colour literals.
const nodePath = (element: WarDiagram, id: string) =>
  shapeOf(element, id).querySelector<SVGPathElement>('[part="node"]')!;

test('DIAG-A02-F04 and F06 apply fill, opacity and stroke styles and ignore unsafe paint', async () => {
  const element = await mount();
  element.nodes = [
    {
      id: 'a',
      style: {
        fill: 'var(--amber)',
        fillOpacity: 0.5,
        opacity: 0.8,
        stroke: 'Highlight',
        strokeWidth: 4,
        strokeDasharray: [6, 3],
        strokeLinecap: 'round',
        strokeLinejoin: 'bevel',
        strokeOpacity: 0.9,
        color: 'ButtonText',
      },
    },
    { id: 'hollow', x: 200, style: { fill: 'none' } },
    {
      id: 'ghost',
      x: 400,
      style: { fill: 'none', hitTestTransparentFill: false },
    },
    {
      id: 'unsafe',
      x: 600,
      style: {
        fill: 'url(https://example.test/a.svg#x)',
        stroke: 'Mark; fill: LinkText',
      },
    },
  ];
  await element.updateComplete;
  const style = nodePath(element, 'a').style;
  expect(style.fill).toBe('var(--amber)');
  expect(style.getPropertyValue('fill-opacity')).toBe('0.5');
  expect(style.stroke).toBe('Highlight');
  expect(style.getPropertyValue('stroke-width')).toBe('4');
  expect(style.getPropertyValue('stroke-dasharray')).toBe('6 3');
  expect(style.getPropertyValue('stroke-linecap')).toBe('round');
  expect(style.getPropertyValue('stroke-linejoin')).toBe('bevel');
  expect(style.getPropertyValue('stroke-opacity')).toBe('0.9');
  expect((shapeOf(element, 'a') as unknown as SVGGElement).style.opacity).toBe(
    '0.8',
  );
  expect(
    shapeOf(element, 'a').querySelector<SVGTextElement>('.node-label')!.style
      .fill,
  ).toBe('ButtonText');
  // A transparent interior stays clickable unless the style opts out.
  expect(
    nodePath(element, 'hollow').style.getPropertyValue('pointer-events'),
  ).toBe('all');
  expect(
    nodePath(element, 'ghost').style.getPropertyValue('pointer-events'),
  ).toBe('visibleStroke');
  expect(nodePath(element, 'unsafe').getAttribute('style') ?? '').toBe('');
});

test('DIAG-A02-F05 and F07 define gradients, patterns and shadows once and reference them', async () => {
  const element = await mount();
  const gradient = {
    type: 'linear' as const,
    angle: 90,
    stops: [
      { offset: 0, color: 'Mark' },
      { offset: 1, color: 'LinkText' },
    ],
  };
  const shadow = {
    offsetY: 4,
    blur: 8,
    spread: 2,
    color: 'CanvasText',
    opacity: 0.3,
  };
  element.nodes = [
    { id: 'a', style: { fill: gradient, shadow } },
    { id: 'b', x: 200, style: { fill: gradient, shadow } },
    {
      id: 'c',
      x: 400,
      style: { fill: { type: 'radial', stops: gradient.stops } },
    },
    {
      id: 'd',
      x: 600,
      style: {
        fill: {
          type: 'pattern',
          pattern: 'hatch',
          color: 'GrayText',
          background: 'Canvas',
          scale: 2,
        },
      },
    },
    {
      id: 'e',
      x: 800,
      style: { fill: { type: 'pattern', pattern: 'nope' }, shadow: false },
    },
  ];
  await element.updateComplete;
  const root = element.shadowRoot!;
  expect(root.querySelectorAll('defs linearGradient')).toHaveLength(1);
  expect(
    root
      .querySelector('defs linearGradient')!
      .getAttribute('gradientTransform'),
  ).toBe('rotate(90 0.5 0.5)');
  expect(root.querySelectorAll('defs linearGradient stop')).toHaveLength(2);
  expect(root.querySelectorAll('defs radialGradient')).toHaveLength(1);
  expect(root.querySelectorAll('defs filter')).toHaveLength(1);
  expect(
    root.querySelector('defs filter feMorphology')!.getAttribute('radius'),
  ).toBe('2');
  const reference = (target: Element | null) =>
    root.querySelector(`#${target!.id}`);
  const fillOf = (id: string) =>
    nodePath(element, id).style.fill.replace(/["']/g, '');
  expect(fillOf('a')).toBe(fillOf('b'));
  expect(fillOf('a')).toBe(
    `url(#${root.querySelector('defs linearGradient')!.id})`,
  );
  expect(
    reference(root.querySelector('defs pattern'))!.getAttribute(
      'patternTransform',
    ),
  ).toBe('scale(2)');
  expect(nodePath(element, 'd').classList.contains('patterned')).toBe(true);
  expect(
    root.querySelector<SVGPathElement>('defs pattern .pattern-ink')!.style
      .stroke,
  ).toBe('GrayText');
  expect(
    (shapeOf(element, 'a') as unknown as SVGGElement).style.filter,
  ).toContain('url(');
  expect(nodePath(element, 'e').getAttribute('style') ?? '').toBe('');
  expect(WarDiagram.patterns.list()).toContain('dots');
  element.renderShadows = false;
  await element.updateComplete;
  expect(root.querySelectorAll('defs filter')).toHaveLength(0);
});

test('DIAG-A02-F06 draws inside and outside strokes with a clip path and a mask', async () => {
  const element = await mount();
  element.nodes = [
    { id: 'in', style: { strokeAlignment: 'inside', strokeWidth: 6 } },
    {
      id: 'out',
      x: 200,
      style: { strokeAlignment: 'outside', strokeWidth: 6 },
    },
    { id: 'mid', x: 400, style: { strokeWidth: 6 } },
  ];
  await element.updateComplete;
  const strokeOf = (id: string) =>
    shapeOf(element, id).querySelector<SVGPathElement>('.node-stroke');
  expect(strokeOf('mid')).toBeNull();
  expect(strokeOf('in')!.style.getPropertyValue('stroke-width')).toBe('12');
  expect(strokeOf('in')!.style.getPropertyValue('clip-path')).toContain('url(');
  expect(strokeOf('out')!.style.getPropertyValue('mask')).toContain('url(');
  expect(nodePath(element, 'in').style.stroke).toBe('none');
  expect(
    element.shadowRoot!.querySelectorAll('defs clipPath, defs mask'),
  ).toHaveLength(2);
});

test('DIAG-A02-F17, F18 and F19 cascade shape defaults, classes, node and state styles', async () => {
  const element = await mount();
  element.shapeDefaults = { diamond: { fill: 'var(--gold)', strokeWidth: 2 } };
  element.styleClasses = {
    critical: { stroke: 'Mark', states: { hover: { strokeWidth: 5 } } },
  };
  element.nodes = [
    { id: 'a', shape: 'diamond', classes: ['critical'] },
    { id: 'b', shape: 'diamond', x: 200, style: { fill: 'Canvas' } },
    { id: 'c', x: 400, disabled: true },
  ];
  await element.updateComplete;
  expect(nodePath(element, 'a').style.fill).toBe('var(--gold)');
  expect(nodePath(element, 'b').style.fill).toBe('Canvas');
  expect(element.getComputedNodeStyle('a')).toEqual({
    style: { fill: 'var(--gold)', strokeWidth: 2, stroke: 'Mark' },
    sources: {
      fill: 'shape:diamond',
      strokeWidth: 'shape:diamond',
      stroke: 'class:critical',
    },
    states: [],
  });
  // Runtime changes restyle every node that uses the class or the shape.
  element.defineStyleClass('critical', { stroke: 'var(--purple)' });
  element.setShapeDefaults('Diamond', { fill: 'var(--orange)' });
  element.addNodeClass('b', 'critical');
  await element.updateComplete;
  expect(nodePath(element, 'a').style.stroke).toBe('var(--purple)');
  expect(nodePath(element, 'b').style.stroke).toBe('var(--purple)');
  expect(nodePath(element, 'a').style.fill).toBe('var(--orange)');
  expect(element.getShapeDefaults('diamond')).toEqual({
    fill: 'var(--orange)',
  });
  expect(element.model.getNode('b')!.classes).toEqual(['critical']);
  element.removeNodeClass('b', 'critical');
  element.setShapeDefaults('diamond', undefined);
  await element.updateComplete;
  // happy-dom keeps the text "null" where browsers clear a removed declaration.
  expect(nodePath(element, 'b').style.stroke).toMatch(/^(null)?$/);
  expect(nodePath(element, 'a').style.fill).toMatch(/^(null)?$/);
  expect(element.addNodeClass('missing', 'critical')).toBe(false);

  const states: unknown[] = [];
  element.addEventListener('war-node-state-change', (event) =>
    states.push((event as CustomEvent).detail),
  );
  shapeOf(element, 'a').dispatchEvent(new PointerEvent('pointerenter'));
  element.selectedIds = ['a'];
  element.highlightedIds = ['b'];
  await element.updateComplete;
  expect(element.getComputedNodeStyle('a')).toMatchObject({
    states: ['hover', 'selected'],
    sources: { stroke: 'state:selected', strokeWidth: 'state:selected' },
  });
  expect(nodePath(element, 'a').style.getPropertyValue('stroke-width')).toBe(
    '3',
  );
  expect(element.getNodeStates('b')).toEqual(['highlighted']);
  expect(nodePath(element, 'b').style.getPropertyValue('stroke-width')).toBe(
    '4',
  );
  expect(element.getNodeStates('c')).toEqual(['disabled']);
  expect((shapeOf(element, 'c') as unknown as SVGGElement).style.opacity).toBe(
    '0.5',
  );
  expect(shapeOf(element, 'c').getAttribute('aria-disabled')).toBe('true');
  shapeOf(element, 'a').dispatchEvent(new PointerEvent('pointerleave'));
  expect(states).toEqual([
    { id: 'a', states: ['hover'] },
    { id: 'a', states: ['selected'] },
  ]);
  expect(element.getComputedNodeStyle('missing')).toBeUndefined();
});

test('DIAG-A02-F28 high contrast replaces gradients with a pattern and drops authored colours', async () => {
  const element = await mount();
  element.nodes = [
    {
      id: 'a',
      style: {
        fill: {
          type: 'linear',
          stops: [
            { offset: 0, color: 'Mark' },
            { offset: 1, color: 'LinkText' },
          ],
        },
      },
    },
    {
      id: 'b',
      x: 200,
      style: {
        fill: 'var(--amber)',
        stroke: 'Highlight',
        strokeWidth: 4,
        color: 'GrayText',
      },
    },
    { id: 'c', x: 400, style: { fill: 'none' } },
  ];
  element.selectedIds = ['c'];
  element.highContrast = 'on';
  await element.updateComplete;
  const root = element.shadowRoot!;
  expect(
    root.querySelector('.frame')!.classList.contains('high-contrast'),
  ).toBe(true);
  expect(root.querySelectorAll('defs linearGradient')).toHaveLength(0);
  expect(root.querySelectorAll('defs pattern')).toHaveLength(1);
  expect(nodePath(element, 'a').classList.contains('patterned')).toBe(true);
  // Inline colours would beat the high-contrast rules, so they are not written.
  expect(nodePath(element, 'b').style.fill).toBe('');
  expect(nodePath(element, 'b').style.stroke).toBe('');
  expect(nodePath(element, 'b').style.getPropertyValue('stroke-width')).toBe(
    '4',
  );
  expect(
    shapeOf(element, 'b').querySelector<SVGTextElement>('.node-label')!.style
      .fill,
  ).toBe('');
  expect(nodePath(element, 'c').style.fill).toBe('none');
  expect(nodePath(element, 'c').style.stroke).toContain(
    '--war-diagram-selection',
  );
  element.highContrast = 'off';
  await element.updateComplete;
  expect(
    root.querySelector('.frame')!.classList.contains('high-contrast'),
  ).toBe(false);
  expect(root.querySelectorAll('defs linearGradient')).toHaveLength(1);
});

const connectorOf = (element: WarDiagram, id: string) =>
  element.shadowRoot!.querySelector<SVGGElement>(
    `[data-connector-id="${id}"]`,
  )!;

const twoNodes = [
  { id: 'a', x: 0, y: 0, width: 100, height: 60, data: { label: 'Start' } },
  { id: 'b', x: 300, y: 200, width: 100, height: 60, data: { label: 'End' } },
];

test('DIAG-A03-F01, F06, F07 and F08 draw straight, orthogonal, bezier and polyline connectors', async () => {
  const element = await mount();
  element.nodes = twoNodes;
  element.connectors = [
    { id: 'straight', source: { nodeId: 'a' }, target: { nodeId: 'b' } },
    {
      id: 'orthogonal',
      type: 'orthogonal',
      cornerRadius: 10,
      source: { nodeId: 'a' },
      target: { nodeId: 'b' },
    },
    {
      id: 'bezier',
      type: 'bezier',
      source: { nodeId: 'a' },
      target: { nodeId: 'b' },
    },
    {
      id: 'polyline',
      type: 'polyline',
      points: [{ x: 50, y: 230 }],
      source: { nodeId: 'a' },
      target: { nodeId: 'b' },
    },
  ];
  await element.updateComplete;
  const drawn = (id: string) =>
    connectorOf(element, id).querySelector('.connector')!.getAttribute('d')!;
  expect(connectorOf(element, 'straight').getAttribute('data-route')).toBe(
    'arc',
  );
  expect(drawn('orthogonal')).toBe(
    'M100 30L190 30Q200 30 200 40L200 220Q200 230 210 230L300 230',
  );
  expect(drawn('bezier').startsWith('M100 30C')).toBe(true);
  expect(drawn('polyline')).toBe('M50 60L50 230L300 230');
  expect(connectorOf(element, 'polyline').getAttribute('aria-label')).toBe(
    'Connector from Start to End',
  );
  expect(element.getConnectorRoute('orthogonal')).toMatchObject({
    type: 'orthogonal',
    target: { x: 300, y: 230, angle: 0 },
  });
  expect(element.getConnectorRoute('missing')).toBeUndefined();
  // Defaults apply to connectors that do not set the value themselves.
  element.connectors = [
    { id: 'plain', source: { nodeId: 'a' }, target: { nodeId: 'b' } },
  ];
  element.connectorDefaults = {
    type: 'orthogonal',
    targetDecorator: 'arrow',
    style: { dash: 'dashed' },
  };
  await element.updateComplete;
  expect(connectorOf(element, 'plain').getAttribute('data-route')).toBe(
    'orthogonal',
  );
  expect(
    connectorOf(element, 'plain').querySelector('[data-decorator="target"]'),
  ).not.toBeNull();
  expect(
    connectorOf(element, 'plain')
      .querySelector<SVGPathElement>('.connector')!
      .style.getPropertyValue('stroke-dasharray'),
  ).toBe('6 4');
});

test('DIAG-A03-F03 and F04 draw oriented decorators and styled strokes', async () => {
  const element = await mount();
  element.nodes = [twoNodes[0]!, { ...twoNodes[1]!, y: 0 }];
  element.connectors = [
    {
      id: 'link',
      source: { nodeId: 'a' },
      target: { nodeId: 'b' },
      sourceDecorator: 'circle',
      targetDecorator: { shape: 'arrow', size: 12, fill: 'Mark' },
      style: {
        stroke: 'var(--link)',
        strokeWidth: 4,
        opacity: 0.6,
        dash: 'dotted',
        lineCap: 'round',
      },
    },
  ];
  await element.updateComplete;
  const group = connectorOf(element, 'link');
  const line = group.querySelector<SVGPathElement>('.connector')!;
  expect(group.style.color).toBe('var(--link)');
  expect(group.style.opacity).toBe('0.6');
  expect(line.style.getPropertyValue('stroke-width')).toBe('4');
  expect(line.style.getPropertyValue('stroke-dasharray')).toBe('2 8');
  expect(line.style.getPropertyValue('stroke-linecap')).toBe('round');
  const target = group.querySelector<SVGPathElement>(
    '[data-decorator="target"]',
  )!;
  // Size 12 doubles with the 4 unit stroke; the tip sits on the node outline.
  expect(target.getAttribute('d')).toBe('M0 0L-24 -9.6L-24 9.6Z');
  expect(target.getAttribute('transform')).toBe('translate(300 30) rotate(0)');
  expect(target.classList.contains('fill-stroke')).toBe(true);
  expect(target.style.fill).toBe('Mark');
  const source = group.querySelector('[data-decorator="source"]')!;
  expect(source.getAttribute('transform')).toBe(
    'translate(100 30) rotate(180)',
  );
  expect(source.classList.contains('fill-surface')).toBe(true);
  // The line is shortened behind both decorators.
  expect(line.getAttribute('d')).toBe('M116 30L278.4 30');
  element.decoratorScaleWithStroke = false;
  element.dashScaleWithStroke = false;
  await element.updateComplete;
  expect(
    group.querySelector('[data-decorator="target"]')!.getAttribute('d'),
  ).toBe('M0 0L-12 -4.8L-12 4.8Z');
  expect(line.style.getPropertyValue('stroke-dasharray')).toBe('1 4');
});

test('DIAG-A03-F05 selects connectors by pointer, keyboard and API with a wide hit area', async () => {
  const element = await mount();
  element.nodes = [
    twoNodes[0]!,
    { ...twoNodes[1]!, y: 0 },
    { id: 'c', x: 0, y: 200 },
  ];
  element.connectors = [
    { id: 'one', source: { nodeId: 'a' }, target: { nodeId: 'b' } },
    { id: 'two', source: { nodeId: 'a' }, target: { nodeId: 'c' } },
  ];
  await element.updateComplete;
  const events: [string, unknown][] = [];
  for (const name of [
    'war-selection-change',
    'war-connector-click',
    'war-connector-hover',
  ])
    element.addEventListener(name, (event) =>
      events.push([name, (event as CustomEvent).detail]),
    );
  const surface = element.shadowRoot!.querySelector('svg[part="surface"]')!;
  const hit = (id: string) =>
    connectorOf(element, id).querySelector('.connector-hit')!;
  expect(hit('one').getAttribute('stroke-width')).toBe('12');
  const press = (target: Element, x: number, y: number, shiftKey = false) => {
    target.dispatchEvent(
      new PointerEvent('pointerdown', {
        bubbles: true,
        composed: true,
        pointerId: 1,
        button: 0,
        clientX: x,
        clientY: y,
      }),
    );
    surface.dispatchEvent(
      new PointerEvent('pointerup', {
        bubbles: true,
        composed: true,
        pointerId: 1,
        button: 0,
        clientX: x,
        clientY: y,
        shiftKey,
      }),
    );
  };
  element.selectedIds = ['a'];
  press(hit('one'), 200, 30);
  expect(element.selectedConnectorIds).toEqual(['one']);
  expect(element.selectedIds).toEqual([]);
  press(hit('two'), 50, 130, true);
  expect(element.selectedConnectorIds).toEqual(['one', 'two']);
  await element.updateComplete;
  expect(connectorOf(element, 'one').classList.contains('selected')).toBe(true);
  expect(connectorOf(element, 'one').getAttribute('aria-pressed')).toBe('true');
  // A press on the empty surface clears the selection.
  press(surface, 380, 380);
  expect(element.selectedConnectorIds).toEqual([]);
  connectorOf(element, 'two').dispatchEvent(
    new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }),
  );
  expect(element.selectedConnectorIds).toEqual(['two']);
  connectorOf(element, 'two').dispatchEvent(new PointerEvent('pointerenter'));
  await element.updateComplete;
  expect(connectorOf(element, 'two').classList.contains('hover')).toBe(true);
  connectorOf(element, 'two').dispatchEvent(new PointerEvent('pointerleave'));
  element.selectConnector('one');
  element.clearSelection();
  element.clearSelection();
  expect(events).toEqual([
    ['war-connector-click', { id: 'one' }],
    ['war-selection-change', expect.objectContaining({ ids: [], connectorIds: ['one'] })],
    ['war-connector-click', { id: 'two' }],
    ['war-selection-change', expect.objectContaining({ ids: [], connectorIds: ['one', 'two'] })],
    ['war-selection-change', expect.objectContaining({ ids: [], connectorIds: [] })],
    ['war-connector-click', { id: 'two' }],
    ['war-selection-change', expect.objectContaining({ ids: [], connectorIds: ['two'] })],
    ['war-connector-hover', { id: 'two' }],
    ['war-connector-hover', { id: null }],
    ['war-selection-change', expect.objectContaining({ ids: [], connectorIds: ['one'] })],
    ['war-selection-change', expect.objectContaining({ ids: [], connectorIds: [] })],
  ]);
  element.connectorsSelectable = false;
  element.connectorHitWidth = 30;
  await element.updateComplete;
  expect(connectorOf(element, 'one').hasAttribute('tabindex')).toBe(false);
  expect(connectorOf(element, 'one').getAttribute('role')).toBe('img');
  expect(hit('one').getAttribute('stroke-width')).toBe('30');
  press(hit('one'), 200, 30);
  expect(element.selectedConnectorIds).toEqual([]);
});

test('DIAG-A03-F10 places labels along the route with offset, rotation and halo', async () => {
  const element = await mount();
  element.nodes = [twoNodes[0]!, { ...twoNodes[1]!, x: 0, y: 260 }];
  element.connectors = [
    {
      id: 'down',
      source: { nodeId: 'a' },
      target: { nodeId: 'b' },
      labels: [
        { text: 'yes' },
        {
          text: 'start',
          position: 0.25,
          offset: 10,
          rotate: true,
          background: false,
        },
        { text: 'end', position: 1 },
      ],
    },
  ];
  await element.updateComplete;
  const labels = [
    ...connectorOf(element, 'down').querySelectorAll('.connector-label'),
  ];
  expect(labels.map((label) => label.textContent)).toEqual([
    'yes',
    'start',
    'end',
  ]);
  // The route runs down from (50, 60) to (50, 260).
  expect([labels[0]!.getAttribute('x'), labels[0]!.getAttribute('y')]).toEqual([
    '50',
    '160',
  ]);
  expect(labels[0]!.classList.contains('halo')).toBe(true);
  expect(labels[0]!.hasAttribute('transform')).toBe(false);
  expect([labels[1]!.getAttribute('x'), labels[1]!.getAttribute('y')]).toEqual([
    '40',
    '110',
  ]);
  expect(labels[1]!.getAttribute('transform')).toBe('rotate(90 40 110)');
  expect(labels[1]!.classList.contains('halo')).toBe(false);
  expect(labels[2]!.getAttribute('y')).toBe('260');
});

test('DIAG-A03-F21 spreads parallel connectors and draws self-loops', async () => {
  const element = await mount();
  element.nodes = [twoNodes[0]!, { ...twoNodes[1]!, y: 0 }];
  element.connectors = [
    { id: 'one', source: { nodeId: 'a' }, target: { nodeId: 'b' } },
    { id: 'two', source: { nodeId: 'a' }, target: { nodeId: 'b' } },
    { id: 'back', source: { nodeId: 'b' }, target: { nodeId: 'a' } },
    {
      id: 'self',
      source: { nodeId: 'a' },
      target: { nodeId: 'a' },
      loopSide: 'bottom',
    },
  ];
  await element.updateComplete;
  expect(
    ['one', 'two', 'back', 'self'].map((id) =>
      connectorOf(element, id).getAttribute('data-route'),
    ),
  ).toEqual(['arc', 'straight', 'arc', 'loop']);
  const paths = new Set(
    ['one', 'two', 'back'].map((id) =>
      connectorOf(element, id).querySelector('.connector')!.getAttribute('d'),
    ),
  );
  expect(paths.size).toBe(3);
  const loop = element.getConnectorRoute('self')!;
  expect(loop.points[0]!.y).toBe(60);
  expect(loop.points[1]!.y).toBeGreaterThan(90);
  element.parallelSpacing = 60;
  await element.updateComplete;
  expect(element.getConnectorRoute('one')!.points[1]!.y).toBeLessThan(-50);
});

test('DIAG-A03-F01 adds and removes connectors with events', async () => {
  const element = await mount();
  element.nodes = twoNodes;
  const events: string[] = [];
  element.addEventListener('war-connector-add', () => events.push('add'));
  element.addEventListener('war-connector-remove', () => events.push('remove'));
  element.addConnector({
    id: 'new',
    source: { nodeId: 'a' },
    target: { nodeId: 'b' },
  });
  await element.updateComplete;
  expect(element.getConnector('new')).toMatchObject({ id: 'new' });
  expect(connectorOf(element, 'new')).not.toBeNull();
  element.selectConnector('new');
  expect(element.removeConnector('new')).toBe(true);
  expect(element.removeConnector('new')).toBe(false);
  expect(element.selectedConnectorIds).toEqual([]);
  expect(() =>
    element.addConnector({
      id: 'bad',
      source: { nodeId: 'a' },
      target: { nodeId: 'nope' },
    }),
  ).toThrow();
  expect(events).toEqual(['add', 'remove']);
});

test('DIAG-A01 the zoom preset list shows the current preset or Custom', async () => {
  const element = await mount();
  const preset = () =>
    element.shadowRoot!.querySelector<HTMLSelectElement>(
      'select[aria-label="Zoom preset"]',
    )!;
  const chosen = () => preset().selectedOptions[0]!.textContent.trim();
  expect(chosen()).toBe('100%');
  element.zoomAt(1.3);
  await element.updateComplete;
  expect(chosen()).toBe('Custom');
  element.zoomAt(2);
  await element.updateComplete;
  expect(chosen()).toBe('200%');
  expect(preset().options).toHaveLength(7);
});

test('ER renders table nodes with column ports and connects them with crow-foot markers', async () => {
  const element = await mount();
  const model = createDiagramModel();
  const table = (id: string, x: number) =>
    createErTableNode({
      id,
      name: id,
      x,
      y: 0,
      columns: [
        { id: 'id', name: 'id', type: 'INTEGER', pk: true },
        { id: 'ref', name: 'ref', type: 'INTEGER', fk: true },
      ],
    });
  model.addNode(table('a', 0));
  model.addNode(table('b', 400));
  element.nodes = model.nodes;
  element.requestUpdate();
  await element.updateComplete;
  const root = element.shadowRoot!;
  expect(root.querySelectorAll('.er-table')).toHaveLength(2);
  expect(root.querySelectorAll('.er-port')).toHaveLength(8);
  const events: unknown[] = [];
  element.addEventListener('war-relationship-create', (e) => events.push(e));
  const id = element.connectPorts(
    { nodeId: 'a', portId: 'id:r' },
    { nodeId: 'b', portId: 'ref:l' },
  );
  expect(id).toBeDefined();
  await element.updateComplete;
  expect(root.querySelectorAll('.diagram-connector')).toHaveLength(1);
  expect(
    root.querySelectorAll('.diagram-connector .connector-decorator'),
  ).toHaveLength(2);
  expect(events).toHaveLength(1);
  const rejected: unknown[] = [];
  element.addEventListener('war-relationship-rejected', (e) =>
    rejected.push(e),
  );
  expect(
    element.connectPorts(
      { nodeId: 'a', portId: 'id:r' },
      { nodeId: 'b', portId: 'ref:l' },
    ),
  ).toBeUndefined();
  expect(
    element.connectPorts(
      { nodeId: 'a', portId: 'id:r' },
      { nodeId: 'a', portId: 'ref:l' },
    ),
  ).toBeUndefined();
  expect(rejected).toHaveLength(2);
  element.allowSelfReference = true;
  expect(
    element.connectPorts(
      { nodeId: 'a', portId: 'id:r' },
      { nodeId: 'a', portId: 'ref:r' },
    ),
  ).toBeDefined();
});

test('ER editing API changes relationships and columns with undo and redo', async () => {
  const element = await mount();
  const id = element.addTable({ x: 0, y: 0 }, 'users');
  const other = element.addTable({ x: 400, y: 0 }, 'orders');
  const col = element.addColumn(other, {
    id: 'user_id',
    name: 'user_id',
    type: 'INTEGER',
    fk: true,
  });
  expect(element.model.getNode(other)?.ports).toHaveLength(4);
  const rel = element.connectPorts(
    { nodeId: id, portId: 'id:r' },
    { nodeId: other, portId: `${col}:l` },
  )!;
  expect(
    element.updateRelationship(rel, {
      targetCard: 'zero-many',
      identifying: false,
    }),
  ).toBe(true);
  expect(element.model.connectors[0]?.data).toMatchObject({
    targetCard: 'zero-many',
    identifying: false,
  });
  element.moveColumn(other, 'user_id', -1);
  expect(element.model.getNode(other)?.data?.columns).toMatchObject([
    { id: 'user_id' },
    { id: 'id' },
  ]);
  element.removeColumn(other, 'user_id');
  expect(element.model.connectors).toHaveLength(0);
  expect(element.undo()).toBe(true);
  expect(element.undo()).toBe(true);
  expect(element.model.connectors).toHaveLength(1);
  expect(element.redo()).toBe(true);
  element.updateColumn(id, 'id', { type: 'UUID' });
  expect(element.model.getNode(id)?.data?.columns).toMatchObject([
    { type: 'UUID' },
  ]);
  expect(element.removeRelationship('missing')).toBe(false);
});

test('ER connection effect plays only when motion is allowed', async () => {
  const element = await mount();
  element.motionPolicy = 'always';
  const a = element.addTable({ x: 0, y: 0 });
  const b = element.addTable({ x: 400, y: 0 });
  element.connectPorts(
    { nodeId: a, portId: 'id:r' },
    { nodeId: b, portId: 'id:l' },
  );
  await element.updateComplete;
  expect(element.shadowRoot?.querySelectorAll('.er-ripple')).toHaveLength(6);
  expect(element.shadowRoot?.querySelector('.diagram-connector.drawing')).not.toBeNull();
  const quiet = await mount();
  quiet.motion = false;
  quiet.motionPolicy = 'always';
  const c = quiet.addTable({ x: 0, y: 0 });
  const d = quiet.addTable({ x: 400, y: 0 });
  quiet.connectPorts(
    { nodeId: c, portId: 'id:r' },
    { nodeId: d, portId: 'id:l' },
  );
  await quiet.updateComplete;
  expect(quiet.shadowRoot?.querySelectorAll('.er-ripple')).toHaveLength(0);
});

test('ER tools: copy and paste, snap, layout, JSON round trip and SQL export', async () => {
  const element = await mount();
  const a = element.addTable({ x: 0, y: 0 }, 'users');
  const b = element.addTable({ x: 400, y: 200 }, 'orders');
  element.connectPorts(
    { nodeId: a, portId: 'id:r' },
    { nodeId: b, portId: 'id:l' },
  );
  element.selectAll();
  expect(element.copySelection()).toBe(true);
  expect(element.paste()).toHaveLength(2);
  expect(element.model.nodes).toHaveLength(4);
  expect(element.model.connectors).toHaveLength(2);
  element.undo();
  expect(element.model.nodes).toHaveLength(2);
  element.snapToGrid = 20;
  element.autoLayout();
  expect(element.model.getNode(b)!.x).toBeGreaterThan(
    element.model.getNode(a)!.x,
  );
  expect(element.exportSql()).toContain('CREATE TABLE users');
  const json = element.exportJson();
  element.removeSelection();
  element.importJson(json);
  expect(element.model.nodes).toHaveLength(2);
  expect(() => element.importJson('{bad')).toThrow();
});

test('ER tables, flowchart shapes and connectors share one canvas', async () => {
  const element = await mount();
  const t = createErTableNode({
    id: 'users',
    name: 'users',
    x: 0,
    y: 0,
    columns: [{ id: 'id', name: 'id', type: 'INTEGER', pk: true }],
  });
  element.nodes = [
    t,
    {
      id: 'step',
      type: 'process',
      shape: 'flow.process',
      x: 400,
      y: 20,
      width: 120,
      height: 60,
      data: { label: 'Review' },
    },
  ];
  element.connectors = [
    {
      id: 'c1',
      source: { nodeId: 'users', portId: 'id:r' },
      target: { nodeId: 'step' },
      targetDecorator: 'arrow',
    },
  ];
  await element.updateComplete;
  const root = element.shadowRoot!;
  expect(root.querySelectorAll('.er-table')).toHaveLength(1);
  expect(root.querySelector('[data-node-id="step"]')).not.toBeNull();
  expect(root.querySelectorAll('.diagram-connector')).toHaveLength(1);
  element.connectPorts(
    { nodeId: 'users', portId: 'id:r' },
    { nodeId: 'users', portId: 'id:l' },
  );
  expect(element.connectors).toHaveLength(1);
});

test('DIAG-A14 setData binds records, keeps positions by key and emits events', async () => {
  const element = await mount();
  const bound: unknown[] = [];
  const reconciled: unknown[] = [];
  element.addEventListener('war-data-bound', (e) =>
    bound.push((e as CustomEvent).detail),
  );
  element.addEventListener('war-data-reconciled', (e) =>
    reconciled.push((e as CustomEvent).detail),
  );
  element.nodeFields = { key: 'empNo', text: 'name' };
  element.setData(
    [
      { empNo: 1, name: 'Ana', x: 10, y: 20 },
      { empNo: 2, name: 'Luis', x: 200, y: 20 },
    ],
    [{ from: 1, to: 2 }],
  );
  await element.updateComplete;
  expect(element.nodes.map((n) => n.id)).toEqual(['1', '2']);
  expect(element.connectors).toHaveLength(1);
  expect(bound).toHaveLength(1);
  element.setData(
    [
      { empNo: 1, name: 'Ana B', x: 999, y: 999 },
      { empNo: 3, name: 'Eva', x: 5, y: 5 },
    ],
    [],
  );
  expect(element.nodes.find((n) => n.id === '1')).toMatchObject({ x: 10, y: 20 });
  expect(reconciled[0]).toMatchObject({ added: ['3'], removed: ['2'], updated: ['1'] });
  element.reconcile = 'replace';
  element.setData([{ empNo: 1, name: 'Ana', x: 999, y: 999 }]);
  expect(element.nodes[0]).toMatchObject({ x: 999 });
});

test('consumer flow: 30 related tables from JSON, hierarchical layout, save and reload keeps every position', async () => {
  const { createErDiagram } = await import('@warlockcode/warui-core');
  const entities = Array.from({ length: 30 }, (_, i) => ({
    id: `t${i}`,
    attributes: [{ name: 'id', key: 'pk' as const }, { name: 'parent_id', key: 'fk' as const }],
  }));
  const relationships = entities.slice(1).map((e, i) => ({
    from: { entity: `t${Math.floor(i / 2)}`, attribute: 'id' },
    to: { entity: e.id, attribute: 'parent_id' },
  }));
  const er = createErDiagram({ entities, relationships });
  const first = await mount();
  first.nodes = er.nodes;
  first.connectors = er.connectors;
  first.layout = { type: 'hierarchical', orientation: 'LR' };
  first.runLayout();
  const positions = first.nodes.map((n) => `${n.id}:${n.x},${n.y}`);
  const json = first.saveToJSON({ pretty: true });
  const second = await mount();
  const result = second.loadFromJSON(json);
  expect(result.ok).toBe(true);
  expect(second.nodes.map((n) => `${n.id}:${n.x},${n.y}`)).toEqual(positions);
  expect(second.connectors).toHaveLength(29);
  second.loadFromJSON(second.saveToJSON());
  expect(second.nodes.map((n) => `${n.id}:${n.x},${n.y}`)).toEqual(positions);
  expect(new Set(positions).size).toBe(30);
});
