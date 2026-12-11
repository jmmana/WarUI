import { afterEach, expect, test } from 'vitest';
import { diagramConnectorDemos } from './diagram-connector-demos.js';
import type { DiagramDemoElement } from './diagram-shape-demos.js';
import type { Example } from './examples.js';

// Helper-driven examples (F11 onwards) are covered by diagram-core-examples.test.ts.
const modules = Object.fromEntries(
  Object.entries(
    import.meta.glob<{ default: Example }>('../examples/diagram/DIAG-A03-F*.ts', {
      eager: true,
    }),
  ).filter(([path]) => !/DIAG-A03-F(1[1-9]|2\d)\.ts$/.test(path) || /F(14|21)\.ts$/.test(path)),
);

afterEach(() => document.body.replaceChildren());

async function show(
  id: string,
  values: Record<string, string | number | boolean> = {},
): Promise<{ target: HTMLElement; diagram: DiagramDemoElement }> {
  const example = diagramConnectorDemos[id]!;
  const target = document.createElement('div');
  document.body.append(target);
  await example.render(target, {
    ...Object.fromEntries(
      example.controls.map((control) => [control.name, control.default]),
    ),
    ...values,
  });
  const diagram = target.querySelector('war-diagram') as DiagramDemoElement;
  await diagram.updateComplete;
  await Promise.resolve();
  return { target, diagram };
}

const connector = (diagram: DiagramDemoElement, id: string) =>
  diagram.shadowRoot!.querySelector<SVGGElement>(
    `[data-connector-id="${id}"]`,
  )!;
const line = (diagram: DiagramDemoElement, id: string) =>
  connector(diagram, id).querySelector<SVGPathElement>('.connector')!;
const panel = (target: HTMLElement, label: string) =>
  target.querySelector(`[aria-label="${label}"]`)!.textContent;

test('DIAG-A03 every example file renders real connectors and has copyable source', async () => {
  const examples = Object.values(modules).map((module) => module.default);
  expect(examples.map((example) => example.featureId).sort()).toEqual(
    Object.keys(diagramConnectorDemos)
      .map((id) => `DIAG-${id}`)
      .sort(),
  );
  for (const example of examples) {
    const id = example.featureId.replace('DIAG-', '');
    const { diagram } = await show(id);
    const drawn = [...diagram.shadowRoot!.querySelectorAll('.connector')];
    expect(drawn.length, id).toBeGreaterThan(0);
    for (const path of drawn) {
      expect(path.getAttribute('d'), id).toMatch(/^M-?[\d.]+ -?[\d.]+[LCQ]/);
      expect(path.getAttribute('d'), id).not.toContain('NaN');
    }
    expect(example.status, id).toBe('experimental');
    for (const frame of ['html', 'react', 'angular', 'vue', 'blazor'] as const)
      expect(example.sources[frame], `${id} ${frame}`).toMatch(/connectors/i);
    document.body.replaceChildren();
  }
});

test('DIAG-A03-F01 connectors are added and removed through the buttons', async () => {
  const { target, diagram } = await show('A03-F01');
  expect(panel(target, 'Route')).toMatch(
    /^getConnectorRoute\('order-check'\): straight; \(160, /,
  );
  const [add, remove] = [...target.querySelectorAll('button')];
  add!.click();
  add!.click();
  await diagram.updateComplete;
  expect(diagram.connectors).toHaveLength(4);
  remove!.click();
  await diagram.updateComplete;
  expect(diagram.connectors).toHaveLength(3);
  expect(target.querySelector('[role="log"]')!.textContent).toContain(
    'war-connector-remove {"id":"order-cancel"}',
  );
});

test('DIAG-A03-F02 fixed ports stay put while floating ends face the other node', async () => {
  const { target, diagram } = await show('A03-F02');
  expect(panel(target, 'Fixed route')).toBe(
    "getConnectorRoute('fixed'): orthogonal; (160, 52) (280, 52) (280, 172) (400, 172)",
  );
  expect(connector(diagram, 'floating').getAttribute('data-route')).toBe(
    'orthogonal',
  );
  const curved = await show('A03-F02', { type: 'bezier' });
  expect(connector(curved.diagram, 'fixed').getAttribute('data-route')).toBe(
    'bezier',
  );
  expect(curved.diagram.getConnectorRoute('fixed').points[0]).toEqual({
    x: 160,
    y: 52,
  });
});

test('DIAG-A03-F03 and F04 decorator and stroke controls reach the connectors', async () => {
  const { diagram } = await show('A03-F03', {
    target: 'diamond',
    source: 'none',
    size: 20,
    strokeWidth: 4,
    scale: false,
  });
  const target = connector(diagram, 'a').querySelector(
    '[data-decorator="target"]',
  )!;
  expect(target.getAttribute('data-shape')).toBe('diamond');
  expect(target.getAttribute('d')).toBe('M0 0L-10 -8L-20 0L-10 8Z');
  expect(
    connector(diagram, 'a').querySelector('[data-decorator="source"]'),
  ).toBeNull();
  const strokes = await show('A03-F04', {
    strokeWidth: 6,
    dash: '12 3 3 3',
    cap: 'round',
    opacity: 50,
  });
  const dashes = ['solid', 'dashed', 'dotted', 'dash-dot', 'custom'].map((id) =>
    line(strokes.diagram, id).style.getPropertyValue('stroke-dasharray'),
  );
  expect(dashes).toEqual(['', '6 4', '1 4', '8 4 1 4', '36 9 9 9']);
  expect(
    line(strokes.diagram, 'custom').style.getPropertyValue('stroke-linecap'),
  ).toBe('round');
  expect(connector(strokes.diagram, 'custom').style.opacity).toBe('0.5');
});

test('DIAG-A03-F05 the selection read-out follows the API and the hit width control', async () => {
  const { target, diagram } = await show('A03-F05', { hitWidth: 30 });
  expect(
    connector(diagram, 'order-stock')
      .querySelector('.connector-hit')!
      .getAttribute('stroke-width'),
  ).toBe('30');
  const [select, clear] = [...target.querySelectorAll('button')];
  select!.click();
  expect(panel(target, 'Selected connectors')).toBe(
    'selectedConnectorIds: ["order-stock"]',
  );
  clear!.click();
  expect(panel(target, 'Selected connectors')).toBe('selectedConnectorIds: []');
});

test('DIAG-A03-F06 to F10 routes, curvature, waypoints, radius and labels follow the controls', async () => {
  const orthogonal = await show('A03-F06');
  expect(panel(orthogonal.target, 'Route')).toBe(
    "getConnectorRoute('order-ship'): orthogonal; (160, 72) (270, 72) (270, 292) (380, 292)",
  );
  const flat = await show('A03-F07', { curvature: 0 });
  const bowed = await show('A03-F07', { curvature: 100 });
  expect(bowed.diagram.getConnectorRoute('a').points[1].x).toBeGreaterThan(
    flat.diagram.getConnectorRoute('a').points[1].x + 100,
  );
  const polyline = await show('A03-F08', { x: 200, y: 60 });
  expect(
    polyline.diagram.getConnectorRoute('route').points.slice(1, 3),
  ).toEqual([
    { x: 200, y: 60 },
    { x: 400, y: 120 },
  ]);
  const straight = await show('A03-F08', { waypoints: false });
  expect(connector(straight.diagram, 'route').getAttribute('data-route')).toBe(
    'straight',
  );
  const rounded = await show('A03-F09', { radius: 80 });
  // The 20 unit step of the polyline caps its bends at 10.
  expect(line(rounded.diagram, 'polyline').getAttribute('d')).toContain(
    'L240 342Q240 352 250 352',
  );
  expect(line(rounded.diagram, 'orthogonal').getAttribute('d')).toContain('Q');
  const sharp = await show('A03-F09', { radius: 0 });
  expect(line(sharp.diagram, 'orthogonal').getAttribute('d')).not.toContain(
    'Q',
  );
  const labels = await show('A03-F10', {
    text: 'ok',
    position: 0,
    rotate: true,
    background: false,
  });
  const label = connector(labels.diagram, 'main').querySelector(
    '.connector-label',
  )!;
  expect([
    label.textContent,
    label.getAttribute('x'),
    label.getAttribute('y'),
  ]).toEqual(['ok', '160', '72']);
  expect(label.classList.contains('halo')).toBe(false);
  expect(
    connector(labels.diagram, 'ends').querySelectorAll('.connector-label'),
  ).toHaveLength(2);
});

test('DIAG-A03-F21 parallel connectors do not overlap and loops move to the chosen side', async () => {
  const { diagram } = await show('A03-F21', { side: 'bottom' });
  const routes = ['start', 'resume', 'stop', 'tick', 'retry'].map((id) =>
    connector(diagram, id).getAttribute('data-route'),
  );
  expect(routes).toEqual(['arc', 'straight', 'arc', 'loop', 'loop']);
  expect(
    new Set(
      ['start', 'resume', 'stop'].map((id) =>
        line(diagram, id).getAttribute('d'),
      ),
    ).size,
  ).toBe(3);
  const tick = diagram.getConnectorRoute('tick').points;
  const retry = diagram.getConnectorRoute('retry').points;
  expect(tick[1].y).toBeGreaterThan(214);
  expect(retry[1].y).toBeGreaterThan(tick[1].y);
});
