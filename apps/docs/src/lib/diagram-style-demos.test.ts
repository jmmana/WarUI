import { afterEach, expect, test } from 'vitest';
import type { DiagramDemoElement } from './diagram-shape-demos.js';
import { diagramStyleDemos } from './diagram-style-demos.js';

afterEach(() => document.body.replaceChildren());

async function show(
  id: string,
  values: Record<string, string | number | boolean> = {},
): Promise<{ target: HTMLElement; diagram: DiagramDemoElement }> {
  const example = diagramStyleDemos[id]!;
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

const path = (diagram: DiagramDemoElement, id: string) =>
  diagram.shadowRoot!.querySelector<SVGPathElement>(
    `[data-node-id="${id}"] [part="node"]`,
  )!;
const group = (diagram: DiagramDemoElement, id: string) =>
  diagram.shadowRoot!.querySelector<SVGGElement>(`[data-node-id="${id}"]`)!;
const panel = (target: HTMLElement, label: string) =>
  target.querySelector(`[aria-label="${label}"]`)!.textContent;

test('DIAG-A02-F04 fill and opacity controls reach the nodes', async () => {
  const { diagram } = await show('A02-F04', {
    fill: 'teal',
    fillOpacity: 50,
    opacity: 30,
    hitTest: false,
  });
  expect(path(diagram, 'sales').style.fill).toBe('teal');
  expect(path(diagram, 'sales').style.getPropertyValue('fill-opacity')).toBe(
    '0.5',
  );
  expect(group(diagram, 'archived').style.opacity).toBe('0.3');
  expect(path(diagram, 'hollow').style.getPropertyValue('pointer-events')).toBe(
    'visibleStroke',
  );
  const unsafe = await show('A02-F04', { fill: 'url(https://example.test/x)' });
  expect(path(unsafe.diagram, 'sales').style.fill).toBe('');
});

test('DIAG-A02-F05 gradient and pattern controls define the fills', async () => {
  const { target, diagram } = await show('A02-F05', {
    angle: 120,
    pattern: 'dots',
    scale: 200,
  });
  const root = diagram.shadowRoot!;
  expect(
    root
      .querySelector('defs linearGradient')!
      .getAttribute('gradientTransform'),
  ).toBe('rotate(120 0.5 0.5)');
  expect(root.querySelectorAll('defs radialGradient')).toHaveLength(1);
  expect(
    [...root.querySelectorAll('defs pattern')].map((item) =>
      item.getAttribute('patternTransform'),
    ),
  ).toEqual(['scale(2)', 'scale(1)']);
  expect(
    root
      .querySelector('defs pattern .pattern-ink')!
      .classList.contains('filled'),
  ).toBe(true);
  expect(panel(target, 'Patterns')).toBe(
    'patterns.list(): hatch, cross-hatch, dots, grid, horizontal, vertical',
  );
});

test('DIAG-A02-F06 stroke controls and the three alignments are drawn', async () => {
  const { diagram } = await show('A02-F06', {
    stroke: 'navy',
    strokeWidth: 7,
    dash: '2 6',
    cap: 'round',
    join: 'bevel',
  });
  const style = path(diagram, 'styled').style;
  expect([
    style.stroke,
    style.getPropertyValue('stroke-width'),
    style.getPropertyValue('stroke-dasharray'),
    style.getPropertyValue('stroke-linecap'),
    style.getPropertyValue('stroke-linejoin'),
  ]).toEqual(['navy', '7', '2 6', 'round', 'bevel']);
  expect(group(diagram, 'inside').querySelector('.node-stroke')).not.toBeNull();
  expect(
    group(diagram, 'outside').querySelector('.node-stroke'),
  ).not.toBeNull();
  expect(group(diagram, 'center').querySelector('.node-stroke')).toBeNull();
  const solid = await show('A02-F06', { dash: 'none' });
  expect(
    path(solid.diagram, 'styled').style.getPropertyValue('stroke-dasharray'),
  ).toBe('');
});

test('DIAG-A02-F07 shadows follow the controls and one switch removes them', async () => {
  const { diagram } = await show('A02-F07', { spread: 3 });
  const root = diagram.shadowRoot!;
  expect(root.querySelectorAll('defs filter')).toHaveLength(1);
  expect(root.querySelector('feMorphology')!.getAttribute('radius')).toBe('3');
  expect(group(diagram, 'card').style.filter).toContain('url(');
  expect(group(diagram, 'flat').style.filter).toBe('');
  const off = await show('A02-F07', { renderShadows: false });
  expect(off.diagram.shadowRoot!.querySelectorAll('defs filter')).toHaveLength(
    0,
  );
});

test('DIAG-A02-F17 shape defaults style every node of the shape and change at runtime', async () => {
  const { target, diagram } = await show('A02-F17', { decision: 'khaki' });
  await customElements.get('war-diagram');
  await (
    customElements.get('war-diagram') as unknown as {
      shapes: { load(set: string): Promise<void> };
    }
  ).shapes.load('flowchart');
  await diagram.updateComplete;
  expect(
    ['check', 'retry', 'own'].map((id) => path(diagram, id).style.fill),
  ).toEqual(['khaki', 'khaki', '#e9d5ff']);
  expect(path(diagram, 'start').style.fill).toBe('#bbf7d0');
  target.querySelector('button')!.click();
  await diagram.updateComplete;
  expect(path(diagram, 'start').style.fill).toBe('#bfdbfe');
  expect(path(diagram, 'end').style.fill).toBe('#bfdbfe');
  expect(panel(target, 'Shape defaults')).toContain('"fill":"#bfdbfe"');
});

test('DIAG-A02-F18 the inspector names the layer of each value', async () => {
  const { target, diagram } = await show('A02-F18', { highlight: true });
  await diagram.updateComplete;
  await Promise.resolve();
  expect(panel(target, 'Style inspector')).toBe(
    [
      'Node review; states: highlighted',
      'fill: #dcfce7  <- node',
      'stroke: var(--war-diagram-highlight, var(--war-color-focus-ring))  <- state:highlighted',
      'strokeWidth: 4  <- state:highlighted',
    ].join('\n'),
  );
  group(diagram, 'partner').dispatchEvent(new PointerEvent('pointerenter'));
  await diagram.updateComplete;
  await Promise.resolve();
  expect(panel(target, 'Style inspector')).toBe(
    [
      'Node partner; states: hover',
      'fill: #e0f2fe  <- state:hover',
      'strokeDasharray: [6,4]  <- class:external',
    ].join('\n'),
  );
  expect(diagram.getNodeStates('blocked')).toEqual(['disabled']);
});

test('DIAG-A02-F19 classes restyle their nodes and can be added and removed', async () => {
  const { target, diagram } = await show('A02-F19', { critical: 'purple' });
  expect(
    ['billing', 'auth'].map((id) => path(diagram, id).style.stroke),
  ).toEqual(['purple', 'purple']);
  expect(path(diagram, 'auth').style.getPropertyValue('stroke-dasharray')).toBe(
    '6 4',
  );
  diagram.selectedIds = ['docs'];
  const [add, remove] = [...target.querySelectorAll('button')];
  add!.click();
  await diagram.updateComplete;
  // The node is selected, so its stroke comes from the selected state.
  expect(path(diagram, 'docs').style.fill).toBe('#fee2e2');
  expect(panel(target, 'Classes of the selected node')).toBe(
    'Node docs: classes ["critical"]',
  );
  remove!.click();
  await diagram.updateComplete;
  expect(panel(target, 'Classes of the selected node')).toBe(
    'Node docs: classes []',
  );
});

test('DIAG-A02-F20 the brand palette is applied through tokens only', async () => {
  const theme = await show('A02-F20');
  expect(theme.diagram.style.getPropertyValue('--war-diagram-node-fill')).toBe(
    '',
  );
  expect(path(theme.diagram, 'a').getAttribute('style') ?? '').toBe('');
  expect(path(theme.diagram, 'token').style.fill).toBe(
    'var(--war-color-surface)',
  );
  const brand = await show('A02-F20', { palette: 'brand' });
  expect(brand.diagram.style.getPropertyValue('--war-diagram-node-fill')).toBe(
    '#fef3c7',
  );
  expect(path(brand.diagram, 'a').getAttribute('style') ?? '').toBe('');
  expect(diagramStyleDemos['A02-F20']!.sources.html).toContain(
    "setProperty('--war-diagram-node-fill'",
  );
});

test('DIAG-A02-F28 high contrast swaps the gradient for a pattern', async () => {
  const on = await show('A02-F28');
  expect(panel(on.target, 'High contrast')).toBe(
    'High contrast drawing is on.',
  );
  expect(
    on.diagram.shadowRoot!.querySelectorAll('defs linearGradient'),
  ).toHaveLength(0);
  expect(path(on.diagram, 'gradient').classList.contains('patterned')).toBe(
    true,
  );
  const off = await show('A02-F28', { highContrast: 'off' });
  expect(panel(off.target, 'High contrast')).toBe(
    'High contrast drawing is off.',
  );
  expect(
    off.diagram.shadowRoot!.querySelectorAll('defs linearGradient'),
  ).toHaveLength(1);
});
