import { afterEach, expect, test, vi } from 'vitest';
import { diagramShapes } from '@warlockcode/warui-core';
import {
  diagramShapeDemos,
  type DiagramDemoElement,
} from './diagram-shape-demos.js';
import { diagramStyleDemos } from './diagram-style-demos.js';
import type { Example } from './examples.js';

// Files built with createDiagramFeatureExample (core helpers, tested in
// diagram-lab-examples.test.ts) are not part of the pinned shape demos.
const allModules = import.meta.glob<{ default: Example }>(
  '../examples/diagram/DIAG-A02-F*.ts',
  { eager: true },
);
const modules = Object.fromEntries(
  Object.entries(allModules).filter(
    ([, module]) =>
      !/^DIAG-A02-F(10|11|12|13|14|21|22|24|25|26|27)$/.test(module.default.featureId),
  ),
);

const demos = { ...diagramShapeDemos, ...diagramStyleDemos };

afterEach(() => document.body.replaceChildren());

async function show(
  id: string,
  values: Record<string, string | number | boolean> = {},
): Promise<{ target: HTMLElement; diagram: DiagramDemoElement }> {
  const example = demos[id]!;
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
  return { target, diagram };
}

const shapes = (diagram: DiagramDemoElement) =>
  [...diagram.shadowRoot!.querySelectorAll('.diagram-node')].map((node) =>
    node.getAttribute('data-shape'),
  );

test('DIAG-A02 every example file renders the real element and has copyable source', async () => {
  const examples = Object.values(modules).map((module) => module.default);
  expect(examples.map((example) => example.featureId).sort()).toEqual(
    Object.keys(demos)
      .map((id) => `DIAG-${id}`)
      .sort(),
  );
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  for (const example of examples) {
    const id = example.featureId.replace('DIAG-', '');
    const { diagram } = await show(id);
    expect(
      diagram.shadowRoot!.querySelectorAll('.diagram-node [part="node"]')
        .length,
      id,
    ).toBeGreaterThan(2);
    expect(example.status, id).toBe('experimental');
    expect(example.description, id).not.toBe(example.expectedBehavior);
    for (const frame of [
      'html',
      'react',
      'angular',
      'vue',
      'blazor',
    ] as const) {
      expect(example.sources[frame], `${id} ${frame}`).toMatch(/nodes/i);
      expect(example.sources[frame], `${id} ${frame}`).toMatch(
        /WarDiagram|war-diagram/,
      );
    }
    document.body.replaceChildren();
  }
  expect(
    warn.mock.calls.filter(([message]) => /diagram/i.test(String(message))),
  ).toEqual([]);
  warn.mockRestore();
}, 120_000); // renders every example one by one; slow on a busy CI runner

test('DIAG-A02-F01 the shape picker redraws the selected node and keeps its place', async () => {
  const { target, diagram } = await show('A02-F01');
  expect(shapes(diagram)).toEqual([
    'rectangle',
    'rounded-rectangle',
    'ellipse',
    'circle',
    'triangle',
    'diamond',
    'line-box',
  ]);
  diagram.selectedIds = ['circle'];
  const before = diagram.nodes.find(
    (node: { id: string }) => node.id === 'circle',
  );
  const picker = target.querySelector('select')!;
  expect(picker.closest('label')!.textContent).toContain(
    'Shape of the selected node',
  );
  picker.value = 'diamond';
  picker.dispatchEvent(new Event('change'));
  await diagram.updateComplete;
  expect(shapes(diagram)[3]).toBe('diamond');
  expect(
    diagram.nodes.find((node: { id: string }) => node.id === 'circle'),
  ).toEqual({ ...before, shape: 'diamond' });
  expect(target.querySelector('[role="log"]')!.textContent).toContain(
    '"previous":"circle","shape":"diamond"',
  );
  const hidden = await show('A02-F01', { labels: false });
  expect(
    hidden.diagram.shadowRoot!.querySelector('.node-label')!.textContent,
  ).toBe('');
});

test('DIAG-A02-F02 the size controls are kept within the limits', async () => {
  const { target, diagram } = await show('A02-F02', { width: 390, height: 10 });
  expect(
    diagram.nodes.find((node: { id: string }) => node.id === 'limited'),
  ).toMatchObject({ width: 240, height: 40 });
  expect(target.querySelector('[aria-label="Applied size"]')!.textContent).toBe(
    'Requested: 390 x 10. Applied: 240 x 40 (kept within the limits)',
  );
  expect(diagram.nodes[0]).toMatchObject({ width: 120, height: 64 });
});

test('DIAG-A02-F03 the radius controls reach the drawn outline', async () => {
  const path = (diagram: DiagramDemoElement, id: string) =>
    diagram
      .shadowRoot!.querySelector(`[data-node-id="${id}"] path`)!
      .getAttribute('d')!;
  const uniform = await show('A02-F03', { radius: 10 });
  expect(path(uniform.diagram, 'radius')).toContain('A10 10');
  expect(path(uniform.diagram, 'pill')).toContain('A35 35');
  expect(path(uniform.diagram, 'diamond')).not.toContain('A');
  const corners = await show('A02-F03', {
    perCorner: true,
    percent: true,
    topLeft: 50,
    topRight: 0,
    bottomRight: 0,
    bottomLeft: 0,
  });
  expect(path(corners.diagram, 'radius')).toBe(
    'M35 0L130 0L130 70L0 70L0 35A35 35 0 0 1 35 0Z',
  );
});

test('DIAG-A02-F08 and F09 load their shape sets and apply parameters', async () => {
  const flow = await show('A02-F08');
  expect(shapes(flow.diagram)).toHaveLength(16);
  expect(
    shapes(flow.diagram).every((shape) => shape!.startsWith('flow.')),
  ).toBe(true);
  const geo = await show('A02-F09', { sides: 8 });
  expect(shapes(geo.diagram)).toHaveLength(9);
  const polygon = geo.diagram
    .shadowRoot!.querySelector('[data-node-id="geo.polygon"] path')!
    .getAttribute('d')!;
  expect(polygon.match(/L/g)).toHaveLength(7);
});

test('DIAG-A02-F15 invalid path data is reported and drawn as a rectangle', async () => {
  const valid = await show('A02-F15');
  expect(
    valid.target.querySelector('[aria-label="Path validation"]')!.textContent,
  ).toBe('validatePath: valid');
  const invalid = await show('A02-F15', { d: 'M0 0 Q 5' });
  expect(
    invalid.target.querySelector('[aria-label="Path validation"]')!.textContent,
  ).toContain('invalid');
  expect(
    invalid.diagram
      .shadowRoot!.querySelector('[data-node-id="small"] path')!
      .getAttribute('d'),
  ).toBe('M0 0L60 0L60 60L0 60L0 0Z');
});

test('DIAG-A02-F16 the registered shape can be removed and added again', async () => {
  const { target, diagram } = await show('A02-F16');
  expect(shapes(diagram)).toEqual([
    'cylinder-tank',
    'cylinder-tank',
    'cylinder-tank',
  ]);
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  const [remove, add] = [...target.querySelectorAll('button')];
  remove!.click();
  await diagram.updateComplete;
  expect(shapes(diagram)).toEqual(['rectangle', 'rectangle', 'rectangle']);
  add!.click();
  await diagram.updateComplete;
  expect(shapes(diagram)).toEqual([
    'cylinder-tank',
    'cylinder-tank',
    'cylinder-tank',
  ]);
  expect(diagramShapes.list('plant')).toEqual(['cylinder-tank']);
  expect(diagramShapeDemos['A02-F16']!.sources.html).toContain(
    "shapes.register('cylinder-tank'",
  );
  warn.mockRestore();
});

test('DIAG-A02-F23 lists the anchors of the selected node', async () => {
  const { target, diagram } = await show('A02-F23');
  expect(diagram.shadowRoot!.querySelectorAll('[part="anchor"]')).toHaveLength(
    20,
  );
  const out = target.querySelector(
    '[aria-label="Anchors of the selected node"]',
  )!;
  expect(out.textContent).toBe(
    "getShapeAnchors('hub'): top (300, 130), right (370, 180), bottom (300, 230), left (230, 180)",
  );
  const hidden = await show('A02-F23', { showAnchors: false });
  expect(
    hidden.diagram.shadowRoot!.querySelectorAll('[part="anchor"]'),
  ).toHaveLength(0);
});
