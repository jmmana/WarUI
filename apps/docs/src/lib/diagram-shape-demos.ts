/**
 * Live examples of the diagram's node and shape library (DIAG-A02). Every
 * example sets the real `nodes` and `connectors` properties, so the source
 * shown for each framework is the code that draws it.
 */
import { diagramShapes } from '@warlockcode/warui-core';
import type { Example } from './examples.js';
import {
  check,
  choice,
  defineViz,
  type Values,
  type VizContext,
  type VizDemo,
} from './viz-example.js';

export type DiagramDemoElement = HTMLElement & {
  updateComplete: Promise<unknown>;
  [key: string]: any; // eslint-disable-line @typescript-eslint/no-explicit-any
};

export type DiagramDemoContext = VizContext<DiagramDemoElement>;
type Context = DiagramDemoContext;
export type DiagramDemoNode = Record<string, unknown> & { id: string };
type Node = Record<string, unknown> & { id: string };

interface ShapeDemo extends Omit<VizDemo<DiagramDemoElement>, 'id' | 'title'> {
  description: string;
  /** Runs before the element is created, for example to register a shape. */
  before?: () => void;
}

const make = defineViz<DiagramDemoElement>({
  tag: 'war-diagram',
  name: 'WarDiagram',
  events: ['war-shape-change', 'war-node-resize', 'war-selection-change'],
  load: () => import('@warlockcode/warui'),
  blazorJson: ['nodes', 'connectors'],
});

export function diagramDemo(
  id: string,
  title: string,
  demo: ShapeDemo,
): Example {
  const { description, before, ...rest } = demo;
  const example = make({
    ...rest,
    id: `DIAG-${id}`,
    title,
    props: { label: title, ...rest.props },
    async setup(context) {
      context.element.style.cssText = 'flex:1 1 100%;block-size:24rem';
      await rest.setup?.(context);
    },
  });
  return {
    ...example,
    description,
    status: 'experimental',
    async render(target, values) {
      before?.();
      await example.render(target, values);
    },
  };
}

export const number = (
  name: string,
  label: string,
  defaultValue: number,
  min: number,
  max: number,
) => ({
  name,
  label,
  type: 'number' as const,
  default: defaultValue,
  min,
  max,
});

/** Places nodes on a grid, left to right. */
export function grid(
  nodes: readonly Node[],
  columns: number,
  cell = { width: 150, height: 110 },
  size = { width: 110, height: 70 },
): Node[] {
  return nodes.map((node, index) => ({
    x: 30 + (index % columns) * cell.width,
    y: 30 + Math.floor(index / columns) * cell.height,
    ...size,
    ...node,
  }));
}

export const named = (
  shape: string,
  extra: Record<string, unknown> = {},
): Node => ({
  id: shape,
  shape,
  data: { label: shape.replace(/^(flow|geo|bpmn|uml|net)\./, '') },
  ...extra,
});

/** Adds a labelled native control next to the example buttons. */
export function field(
  context: Context,
  label: string,
  control: HTMLSelectElement | HTMLInputElement,
): void {
  const wrapper = context.doc.createElement('label');
  wrapper.style.cssText = 'display:inline-flex;gap:0.375rem;align-items:center';
  wrapper.append(label, control);
  context.target.previousElementSibling?.append(wrapper);
}

export const selected = (
  element: DiagramDemoElement,
  fallback: string,
): string => (element.selectedIds as string[])[0] ?? fallback;

const basic = [
  'rectangle',
  'rounded-rectangle',
  'ellipse',
  'circle',
  'triangle',
  'diamond',
  'line-box',
];

const flowchart = [
  'flow.process',
  'flow.decision',
  'flow.terminator',
  'flow.data',
  'flow.document',
  'flow.multi-document',
  'flow.predefined-process',
  'flow.manual-input',
  'flow.manual-operation',
  'flow.preparation',
  'flow.database',
  'flow.on-page-connector',
  'flow.off-page-connector',
  'flow.delay',
  'flow.merge',
  'flow.display',
];

const room = 'M0 0H20V10H10V20H0Z';

const tank = {
  geometry: ({
    width,
    height,
    params,
  }: {
    width: number;
    height: number;
    params: Record<string, number>;
  }) => {
    const cap = Math.min(height * 0.2, width / 2);
    const level = cap + (height - cap * 2) * (1 - params.level!);
    return (
      `M0 ${cap}A${width / 2} ${cap} 0 0 1 ${width} ${cap}L${width} ${height - cap}` +
      `A${width / 2} ${cap} 0 0 1 0 ${height - cap}Z` +
      `M0 ${level}L${width} ${level}`
    );
  },
  textRegion: ({ width, height }: { width: number; height: number }) => ({
    x: 0,
    y: height * 0.2,
    width,
    height: height * 0.6,
  }),
  params: {
    level: {
      default: 0.5,
      min: 0,
      max: 1,
      step: 0.05,
      description: 'Fill level.',
    },
  },
  meta: {
    category: 'plant',
    keywords: ['vessel', 'storage'],
    description: 'Tank with a fill level line.',
  },
};

const tankCode = `// Register once, before any diagram draws the shape.
  const WarDiagram = customElements.get('war-diagram');
  WarDiagram.shapes.register('cylinder-tank', {
    geometry: ({ width, height, params }) => {
      const cap = Math.min(height * 0.2, width / 2);
      const level = cap + (height - cap * 2) * (1 - params.level);
      return \`M0 \${cap}A\${width / 2} \${cap} 0 0 1 \${width} \${cap}L\${width} \${height - cap}\` +
        \`A\${width / 2} \${cap} 0 0 1 0 \${height - cap}Z\` +
        \`M0 \${level}L\${width} \${level}\`;
    },
    textRegion: ({ width, height }) => ({ x: 0, y: height * 0.2, width, height: height * 0.6 }),
    params: { level: { default: 0.5, min: 0, max: 1 } },
    meta: { category: 'plant', description: 'Tank with a fill level line.' },
  });
  element.requestUpdate();`;

export const diagramShapeDemos: Record<string, Example> = {
  'A02-F01': diagramDemo('A02-F01', 'Basic built-in shapes', {
    description:
      'Seven primitive shapes are chosen with one `shape` value per node: rectangle, rounded rectangle, ellipse, circle, triangle, diamond and line box.',
    expected:
      'Select a node and pick a shape: the node is redrawn at once and keeps its position, size and label, and war-shape-change reports the old and new shape. A missing shape draws a rectangle; an unknown name also draws one and warns once in the console.',
    controls: [check('labels', 'Show shape name labels', true)],
    from: (values) => ({
      nodes: grid(
        basic.map((shape) =>
          named(shape, values.labels ? {} : { data: { label: '' } }),
        ),
        4,
      ),
    }),
    setup(context) {
      const { element, doc, panel, button } = context;
      const picker = doc.createElement('select');
      for (const shape of [...basic, 'Ellipse', 'not-a-shape', '']) {
        const option = doc.createElement('option');
        option.value = shape;
        option.textContent = shape || '(no shape)';
        picker.append(option);
      }
      picker.addEventListener('change', () =>
        element.updateNode(selected(element, 'rectangle'), {
          shape: picker.value || null,
        }),
      );
      field(context, 'Shape of the selected node', picker);
      let added = 0;
      button('Add node', () => {
        added += 1;
        element.addNode({
          id: `added-${added}`,
          x: 30 + ((added - 1) % 4) * 150,
          y: 250,
          width: 110,
          height: 70,
          data: { label: 'no shape' },
        });
      });
      panel('Basic shapes').textContent =
        `shapes.list('basic'): ${diagramShapes.list('basic').join(', ')}`;
    },
  }),
  'A02-F02': diagramDemo('A02-F02', 'Node size and size constraints', {
    description:
      'Nodes take a width and height in model units, with optional minimum and maximum limits that apply when the size is set.',
    expected:
      'Change the width and height: the middle node follows until it meets its limits, then stays there. The read-out shows the requested and the applied size, and war-node-resize reports each change. The node without a size uses the default 120 by 64.',
    controls: [
      number('width', 'Width', 120, 0, 400),
      number('height', 'Height', 80, 0, 300),
      number('minWidth', 'Minimum width', 60, 0, 400),
      number('maxWidth', 'Maximum width', 240, 0, 400),
      number('minHeight', 'Minimum height', 40, 0, 300),
      number('maxHeight', 'Maximum height', 160, 0, 300),
    ],
    from: (values) => ({
      nodes: [
        { id: 'default', x: 30, y: 40, data: { label: 'default size' } },
        {
          id: 'limited',
          x: 190,
          y: 40,
          width: values.width,
          height: values.height,
          minWidth: values.minWidth,
          maxWidth: values.maxWidth,
          minHeight: values.minHeight,
          maxHeight: values.maxHeight,
          data: { label: 'limited' },
        },
        {
          id: 'small',
          x: 30,
          y: 150,
          width: 60,
          height: 40,
          data: { label: '60 x 40' },
        },
      ],
    }),
    setup({ element, values, panel, button }) {
      const out = panel('Applied size');
      out.setAttribute('aria-live', 'polite');
      const read = () => {
        const node = element.nodes.find((item: Node) => item.id === 'limited');
        out.textContent = `Applied: ${node.width} x ${node.height}`;
        return node;
      };
      const node = read();
      const clamped =
        node.width !== values.width || node.height !== values.height;
      out.textContent = `Requested: ${values.width} x ${values.height}. ${out.textContent}${clamped ? ' (kept within the limits)' : ''}`;
      button('Grow the limited node by 40', () => {
        const current = read();
        element.updateNode('limited', {
          width: current.width + 40,
          height: current.height + 40,
        });
        read();
      });
    },
  }),
  'A02-F03': diagramDemo('A02-F03', 'Corner radius: uniform and per corner', {
    description:
      'Rectangular shapes take one corner radius or four, in model units or as a percentage of the shorter side. Radii are capped so corners never overlap.',
    expected:
      'Change the radius: the first node follows, and beyond half its shorter side it becomes a clean pill. Per-corner mode uses the four values clockwise from the top-left. The diamond ignores the radius: it only applies to rectangular shapes.',
    controls: [
      number('radius', 'Uniform radius', 8, 0, 200),
      check('percent', 'Radius as a percentage of the shorter side'),
      check('perCorner', 'Per-corner mode'),
      number('topLeft', 'Top-left radius', 24, 0, 200),
      number('topRight', 'Top-right radius', 0, 0, 200),
      number('bottomRight', 'Bottom-right radius', 24, 0, 200),
      number('bottomLeft', 'Bottom-left radius', 0, 0, 200),
    ],
    from: (values) => {
      const unit = (value: unknown) =>
        values.percent ? `${String(value)}%` : value;
      const cornerRadius = values.perCorner
        ? [
            values.topLeft,
            values.topRight,
            values.bottomRight,
            values.bottomLeft,
          ].map(unit)
        : unit(values.radius);
      return {
        nodes: grid(
          [
            {
              id: 'radius',
              data: { label: 'radius' },
              style: { cornerRadius },
            },
            {
              id: 'pill',
              data: { label: 'pill' },
              style: { cornerRadius: 999 },
            },
            {
              id: 'tab',
              data: { label: 'tab' },
              style: { cornerRadius: [12, 12, 0, 0] },
            },
            {
              id: 'diamond',
              shape: 'diamond',
              data: { label: 'ignored' },
              style: { cornerRadius },
            },
          ],
          4,
          { width: 160, height: 120 },
          { width: 130, height: 70 },
        ),
      };
    },
  }),
  'A02-F08': diagramDemo('A02-F08', 'Flowchart shape set', {
    description:
      'Sixteen standard flowchart symbols are available as `flow.*` shapes. The set loads the first time one of its names is used, so diagrams that never use it do not pay for it.',
    expected:
      'All sixteen symbols are drawn and labelled; inner lines, such as those of the predefined process and the database, follow the node size. The corner radius applies to the process only.',
    controls: [number('radius', 'Process corner radius', 0, 0, 40)],
    from: (values) => ({
      nodes: grid(
        flowchart.map((shape) =>
          named(shape, { style: { cornerRadius: values.radius } }),
        ),
        4,
        { width: 175, height: 100 },
        { width: 150, height: 70 },
      ),
    }),
    async setup({ element, panel }) {
      const WarDiagram = customElements.get('war-diagram') as unknown as {
        shapes: typeof diagramShapes;
      };
      await WarDiagram.shapes.load('flowchart');
      await element.updateComplete;
      element.fitToContent();
      panel('Flowchart shapes').textContent =
        `shapes.list('flowchart'): ${WarDiagram.shapes.list('flowchart').join(', ')}`;
    },
  }),
  'A02-F09': diagramDemo('A02-F09', 'Parametric geometric shapes', {
    description:
      'Nine `geo.*` shapes expose named numeric parameters through `shapeParams`: polygon sides, star points and inner ratio, arrow head and shaft, chevron depth, parallelogram skew, trapezoid inset, cross thickness, ring hole and callout tail.',
    expected:
      'Change a parameter: only the shapes that use it are redrawn. Values outside a parameter range are clamped to it, so a polygon never has fewer than three sides.',
    controls: [
      number('sides', 'Polygon sides', 6, 3, 24),
      number('points', 'Star points', 5, 3, 24),
      number('innerRatio', 'Star inner ratio (%)', 45, 10, 95),
      number('headLength', 'Arrow head length (%)', 40, 10, 90),
      number('skew', 'Parallelogram skew (%)', 20, -90, 90),
      number('hole', 'Ring hole (%)', 60, 5, 95),
      number('tail', 'Callout tail position (%)', 25, 5, 95),
    ],
    from: (values) => {
      const share = (name: string) => Number(values[name]) / 100;
      return {
        nodes: grid(
          [
            named('geo.polygon', { shapeParams: { sides: values.sides } }),
            named('geo.star', {
              shapeParams: {
                points: values.points,
                innerRatio: share('innerRatio'),
              },
            }),
            named('geo.arrow', {
              shapeParams: { headLength: share('headLength') },
            }),
            named('geo.chevron'),
            named('geo.parallelogram', {
              shapeParams: { skew: share('skew') },
            }),
            named('geo.trapezoid'),
            named('geo.cross'),
            named('geo.ring', { shapeParams: { innerRatio: share('hole') } }),
            named('geo.callout', {
              shapeParams: { tailPosition: share('tail') },
            }),
          ],
          3,
          { width: 170, height: 125 },
          { width: 130, height: 100 },
        ),
      };
    },
    async setup({ element, panel }) {
      const WarDiagram = customElements.get('war-diagram') as unknown as {
        shapes: typeof diagramShapes;
      };
      await WarDiagram.shapes.load('geometric');
      await element.updateComplete;
      element.fitToContent();
      panel('Star parameters').textContent =
        `shapes.get('geo.star').params: ${JSON.stringify(WarDiagram.shapes.get('geo.star')?.params)}`;
    },
  }),
  'A02-F15': diagramDemo('A02-F15', 'Custom path shapes', {
    description:
      'The `path` shape takes SVG path data in its own view box and scales it to the node, optionally keeping its proportions.',
    expected:
      'The same L-shaped outline is drawn at three sizes. Keeping the proportions centres it in the wide node instead of stretching it. Invalid path data draws a rectangle, and the read-out says why it was rejected.',
    controls: [
      { name: 'd', label: 'Path data', type: 'text', default: room },
      check('keep', 'Keep the proportions of the view box'),
    ],
    from: (values) => {
      const path = {
        d: values.d,
        viewBox: { x: 0, y: 0, width: 20, height: 20 },
        preserveAspectRatio: values.keep,
      };
      return {
        nodes: [
          {
            id: 'small',
            shape: 'path',
            path,
            x: 30,
            y: 40,
            width: 60,
            height: 60,
            data: { label: '60' },
          },
          {
            id: 'large',
            shape: 'path',
            path,
            x: 130,
            y: 40,
            width: 160,
            height: 160,
            data: { label: '160' },
          },
          {
            id: 'wide',
            shape: 'path',
            path,
            x: 330,
            y: 40,
            width: 220,
            height: 90,
            data: { label: '220 x 90' },
          },
        ],
      };
    },
    setup({ values, panel }) {
      const WarDiagram = customElements.get('war-diagram') as unknown as {
        validatePath(data: unknown): { valid: boolean; error?: string };
      };
      const result = WarDiagram.validatePath(values.d);
      const out = panel('Path validation');
      out.setAttribute('aria-live', 'polite');
      out.textContent = result.valid
        ? 'validatePath: valid'
        : `validatePath: invalid. ${result.error} A rectangle is drawn instead.`;
    },
  }),
  'A02-F16': diagramDemo('A02-F16', 'Shape registration API', {
    description:
      'A new named shape is registered with its geometry, text region, parameters and description. Afterwards it is used by name like a built-in shape.',
    expected:
      'Three nodes use the registered cylinder-tank shape. Changing the level moves the fill line through the shape parameter. The read-out lists the shape under its own category; unregistering it makes the nodes fall back to rectangles.',
    controls: [number('level', 'Tank level (%)', 50, 0, 100)],
    before() {
      if (!diagramShapes.has('cylinder-tank'))
        diagramShapes.register('cylinder-tank', tank);
    },
    code: tankCode,
    from: (values) => ({
      nodes: grid(
        [
          { id: 'a', data: { label: 'Tank A' } },
          { id: 'b', data: { label: 'Tank B' } },
          { id: 'c', data: { label: 'Tank C' } },
        ].map((node, index) => ({
          ...node,
          shape: 'cylinder-tank',
          shapeParams: {
            level: Math.min(
              1,
              (Number(values.level) / 100) * (1 + index * 0.4),
            ),
          },
        })),
        3,
        { width: 160, height: 150 },
        { width: 110, height: 140 },
      ),
      connectors: [
        { id: 'a-b', source: { nodeId: 'a' }, target: { nodeId: 'b' } },
        { id: 'b-c', source: { nodeId: 'b' }, target: { nodeId: 'c' } },
      ],
    }),
    setup({ element, panel, button }) {
      const out = panel('Registered shape');
      const read = () => {
        out.textContent = `shapes.list('plant'): ${diagramShapes.list('plant').join(', ') || '(none)'}`;
        element.requestUpdate();
      };
      read();
      button('Unregister cylinder-tank', () => {
        diagramShapes.unregister('cylinder-tank');
        read();
      });
      button('Register it again', () => {
        diagramShapes.register('cylinder-tank', tank, { replace: true });
        read();
      });
    },
  }),
  'A02-F23': diagramDemo(
    'A02-F23',
    'Geometry-aware anchors and outline intersection',
    {
      description:
        'Every shape exposes connection anchors and an outline intersection, so edges end on the visible outline instead of on the bounding box.',
      expected:
        'Edges meet the slanted sides of the diamond, the curve of the ellipse and the edge of the triangle. Drag a node: the ends follow its outline. The anchors toggle shows the connection points of each shape, and selecting a node lists them.',
      controls: [
        check('showAnchors', 'Show anchors', true),
        choice('hub', 'Shape of the middle node', 'diamond', [
          'diamond',
          'ellipse',
          'triangle',
          'rectangle',
          'circle',
        ]),
      ],
      from: (values: Values) => ({
        showAnchors: values.showAnchors,
        nodes: [
          {
            id: 'hub',
            shape: values.hub,
            x: 230,
            y: 130,
            width: 140,
            height: 100,
            data: { label: 'hub' },
          },
          {
            id: 'ellipse',
            shape: 'ellipse',
            x: 30,
            y: 20,
            width: 120,
            height: 70,
            data: { label: 'ellipse' },
          },
          {
            id: 'triangle',
            shape: 'triangle',
            x: 450,
            y: 20,
            width: 110,
            height: 90,
            data: { label: 'triangle' },
          },
          {
            id: 'diamond',
            shape: 'diamond',
            x: 40,
            y: 260,
            width: 110,
            height: 90,
            data: { label: 'diamond' },
          },
          {
            id: 'pill',
            style: { cornerRadius: 999 },
            x: 440,
            y: 270,
            width: 130,
            height: 60,
            data: { label: 'pill' },
          },
        ],
        connectors: ['ellipse', 'triangle', 'diamond', 'pill'].map((id) => ({
          id: `hub-${id}`,
          source: { nodeId: 'hub' },
          target: { nodeId: id },
        })),
      }),
      setup({ element, panel }) {
        const out = panel('Anchors of the selected node');
        const read = () => {
          const id = selected(element, 'hub');
          out.textContent = `getShapeAnchors('${id}'): ${element
            .getShapeAnchors(id)
            .map(
              (anchor: { id: string; x: number; y: number }) =>
                `${anchor.id} (${Math.round(anchor.x)}, ${Math.round(anchor.y)})`,
            )
            .join(', ')}`;
        };
        element.addEventListener('war-selection-change', read);
        element.addEventListener('war-node-move', read);
        read();
      },
    },
  ),
};
