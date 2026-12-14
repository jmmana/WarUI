/**
 * Live examples of connectors (DIAG-A03): routes, ports, decorators, strokes,
 * selection, labels, parallel connectors and self-loops.
 */
import type { Example } from './examples.js';
import {
  diagramDemo,
  number,
  type DiagramDemoElement,
} from './diagram-shape-demos.js';
import { check, choice } from './viz-example.js';

type Extra = Record<string, unknown>;

const node = (id: string, x: number, y: number, extra: Extra = {}) => ({
  id,
  x,
  y,
  width: 120,
  height: 64,
  data: { label: id },
  ...extra,
});

const link = (
  id: string,
  source: string,
  target: string,
  extra: Extra = {},
) => ({
  id,
  source: { nodeId: source },
  target: { nodeId: target },
  ...extra,
});

const decorators = [
  'arrow',
  'open-arrow',
  'triangle',
  'diamond',
  'open-diamond',
  'circle',
  'bar',
  'crows-foot',
  'none',
];

const corners = [
  node('Order', 40, 40),
  node('Stock', 380, 40),
  node('Invoice', 40, 260),
  node('Ship', 380, 260),
];

/** Shows the route of one connector below the diagram, after each move. */
function watchRoute(
  element: DiagramDemoElement,
  out: HTMLElement,
  id: string,
): void {
  const read = () =>
    void element.updateComplete.then(() => {
      const route = element.getConnectorRoute(id);
      out.textContent = route
        ? `getConnectorRoute('${id}'): ${route.type}; ${route.points
            .map(
              (point: { x: number; y: number }) =>
                `(${Math.round(point.x)}, ${Math.round(point.y)})`,
            )
            .join(' ')}`
        : `No connector ${id}.`;
    });
  element.addEventListener('war-node-move', read);
  read();
}

export const diagramConnectorDemos: Record<string, Example> = {
  'A03-F01': diagramDemo('A03-F01', 'Straight connectors between nodes', {
    description:
      'A connector declared in the `connectors` array is drawn as a straight line between two nodes, clipped to the outline of each shape.',
    expected:
      'Lines stop at the edge of the rectangle, the diamond and the ellipse and never run over a shape. Drag a node: its connectors follow. The buttons add and remove a connector through the API, and each change is logged.',
    from: () => ({
      nodes: [
        node('Order', 40, 60),
        node('Check', 300, 40, { shape: 'diamond', height: 100 }),
        node('Ship', 560, 60, { shape: 'ellipse' }),
        node('Cancel', 300, 250),
      ],
      connectors: [
        link('order-check', 'Order', 'Check'),
        link('check-ship', 'Check', 'Ship'),
        link('check-cancel', 'Check', 'Cancel'),
      ],
    }),
    setup({ element, button, panel, log }) {
      watchRoute(element, panel('Route'), 'order-check');
      for (const name of ['war-connector-add', 'war-connector-remove'])
        element.addEventListener(name, (event) =>
          log(`${name} ${JSON.stringify((event as CustomEvent).detail)}`),
        );
      button('Add a connector from Order to Cancel', () => {
        if (!element.getConnector('order-cancel'))
          element.addConnector(link('order-cancel', 'Order', 'Cancel'));
      });
      button('Remove it', () => element.removeConnector('order-cancel'));
    },
  }),
  'A03-F02': diagramDemo('A03-F02', 'Ports and anchor points', {
    description:
      'A connector end can attach to a named port of a node, at an exact position, or float and take the side that faces the other node.',
    expected:
      'The upper connector uses fixed ports: it leaves the top-right port and enters the lower-left port wherever the nodes are. The lower connector floats: drag a node around the other and its ends move to the facing sides.',
    controls: [
      choice('type', 'Route', 'orthogonal', [
        'orthogonal',
        'bezier',
        'straight',
      ]),
    ],
    from: (values) => ({
      showAnchors: true,
      nodes: [
        node('Source', 40, 40, {
          ports: [{ id: 'out', x: 120, y: 12, direction: 'output' }],
        }),
        node('Target', 400, 120, {
          ports: [{ id: 'in', x: 0, y: 52, direction: 'input' }],
        }),
        node('Floating A', 40, 260),
        node('Floating B', 400, 300),
      ],
      connectors: [
        {
          id: 'fixed',
          type: values.type,
          source: { nodeId: 'Source', portId: 'out' },
          target: { nodeId: 'Target', portId: 'in' },
          targetDecorator: 'arrow',
          labels: [{ text: 'fixed ports' }],
        },
        link('floating', 'Floating A', 'Floating B', {
          type: values.type,
          targetDecorator: 'arrow',
          labels: [{ text: 'floating' }],
        }),
      ],
    }),
    setup({ element, panel }) {
      watchRoute(element, panel('Fixed route'), 'fixed');
      watchRoute(element, panel('Floating route'), 'floating');
    },
  }),
  'A03-F03': diagramDemo('A03-F03', 'Arrowheads and end decorators', {
    description:
      "Each end of a connector takes a decorator: arrow, open arrow, triangle, diamond, open diamond, circle, bar or crow's foot. Decorators turn with the line and can grow with its stroke.",
    expected:
      'Pick the decorators and the stroke width: the marks on both ends change, stay aligned with the line at any angle, and the line stops behind closed shapes instead of showing through them. Drag a node to see them turn.',
    controls: [
      choice('target', 'Target decorator', 'arrow', decorators),
      choice('source', 'Source decorator', 'circle', decorators),
      number('size', 'Decorator size', 10, 4, 30),
      number('strokeWidth', 'Stroke width', 2, 1, 8),
      check('scale', 'Scale decorators with the stroke', true),
    ],
    from: (values) => ({
      decoratorScaleWithStroke: values.scale,
      connectorDefaults: {
        sourceDecorator: { shape: values.source, size: values.size },
        targetDecorator: { shape: values.target, size: values.size },
        style: { strokeWidth: values.strokeWidth },
      },
      nodes: [
        node('Customer', 40, 40),
        node('Order', 380, 40),
        node('Line', 380, 260),
        node('Product', 40, 260),
      ],
      connectors: [
        link('a', 'Customer', 'Order'),
        link('b', 'Order', 'Line'),
        link('c', 'Line', 'Product'),
        link('d', 'Customer', 'Line'),
      ],
    }),
  }),
  'A03-F04': diagramDemo('A03-F04', 'Stroke styling and dash patterns', {
    description:
      'Each connector takes a stroke colour, width, opacity, line cap and a dash pattern, by preset name (solid, dashed, dotted, dash-dot) or as custom lengths.',
    expected:
      'The four presets are drawn one below the other. The last connector follows the controls; with scaling on, its dashes grow with the stroke width so the pattern keeps its look.',
    controls: [
      {
        name: 'stroke',
        label: 'Stroke colour',
        type: 'text',
        default: '#7c3aed',
      },
      number('strokeWidth', 'Stroke width', 3, 1, 10),
      number('opacity', 'Opacity (%)', 100, 10, 100),
      choice('dash', 'Dash', 'dash-dot', [
        'solid',
        'dashed',
        'dotted',
        'dash-dot',
        '12 3 3 3',
      ]),
      choice('cap', 'Line cap', 'butt', ['butt', 'round', 'square']),
      check('scale', 'Scale dashes with the stroke', true),
    ],
    from: (values) => {
      const names = ['solid', 'dashed', 'dotted', 'dash-dot', 'custom'];
      return {
        dashScaleWithStroke: values.scale,
        nodes: names.flatMap((name, index) => [
          node(`${name} from`, 40, 20 + index * 78, {
            height: 48,
            data: { label: name },
          }),
          node(`${name} to`, 440, 20 + index * 78, {
            height: 48,
            data: { label: name },
          }),
        ]),
        connectors: names.map((name) =>
          link(name, `${name} from`, `${name} to`, {
            targetDecorator: 'arrow',
            style:
              name === 'custom'
                ? {
                    stroke: values.stroke,
                    strokeWidth: values.strokeWidth,
                    opacity: Number(values.opacity) / 100,
                    dash: values.dash,
                    lineCap: values.cap,
                  }
                : { dash: name },
          }),
        ),
      };
    },
  }),
  'A03-F05': diagramDemo(
    'A03-F05',
    'Connector hit testing, hover and selection',
    {
      description:
        'Connectors react to the pointer in an invisible area wider than the line, highlight on hover and can be selected with the mouse, the keyboard or the API.',
      expected:
        'Move the pointer near a line: it highlights before the pointer touches it. Click to select it, Shift+click to add another, click the empty surface to clear. Tab reaches each connector and Enter or Space selects it. The read-out lists the selection.',
      controls: [
        number('hitWidth', 'Hit width', 16, 2, 40),
        check('selectable', 'Connectors are selectable', true),
      ],
      from: (values) => ({
        connectorHitWidth: values.hitWidth,
        connectorsSelectable: values.selectable,
        nodes: corners,
        connectors: [
          link('order-stock', 'Order', 'Stock', { targetDecorator: 'arrow' }),
          link('order-invoice', 'Order', 'Invoice', {
            targetDecorator: 'arrow',
          }),
          link('stock-ship', 'Stock', 'Ship', { targetDecorator: 'arrow' }),
          link('invoice-ship', 'Invoice', 'Ship', { targetDecorator: 'arrow' }),
        ],
      }),
      setup({ element, button, panel, log }) {
        const out = panel('Selected connectors');
        out.setAttribute('aria-live', 'polite');
        const read = () => {
          out.textContent = `selectedConnectorIds: ${JSON.stringify(element.selectedConnectorIds)}`;
        };
        element.addEventListener('war-selection-change', read);
        for (const name of ['war-connector-click', 'war-connector-hover'])
          element.addEventListener(name, (event) =>
            log(`${name} ${JSON.stringify((event as CustomEvent).detail)}`),
          );
        read();
        button('Select order-stock', () =>
          element.selectConnector('order-stock'),
        );
        button('Clear selection', () => element.clearSelection());
      },
    },
  ),
  'A03-F06': diagramDemo('A03-F06', 'Orthogonal connectors', {
    description:
      'Orthogonal connectors use only horizontal and vertical segments and leave and enter each node at a right angle to its side.',
    expected:
      'Every segment is horizontal or vertical. Drag a node around the others: each route picks the facing sides again and keeps its right angles. The read-out lists the bends of one route. Routes do not avoid other nodes yet.',
    from: () => ({
      connectorDefaults: { type: 'orthogonal', targetDecorator: 'arrow' },
      nodes: corners,
      connectors: [
        link('order-stock', 'Order', 'Stock'),
        link('order-ship', 'Order', 'Ship'),
        link('invoice-ship', 'Invoice', 'Ship'),
        link('order-invoice', 'Order', 'Invoice'),
      ],
    }),
    setup({ element, panel }) {
      watchRoute(element, panel('Route'), 'order-ship');
    },
  }),
  'A03-F07': diagramDemo('A03-F07', 'Curved bezier connectors', {
    description:
      'Bezier connectors are cubic curves whose control points follow from the sides they leave and enter, with an adjustable curvature.',
    expected:
      'Change the curvature: at 0 the curves are almost straight, at 100 they bow strongly. Drag a node: the curves leave and enter at a right angle to the facing sides.',
    controls: [number('curvature', 'Curvature (%)', 50, 0, 100)],
    from: (values) => ({
      connectorDefaults: {
        type: 'bezier',
        curvature: Number(values.curvature) / 100,
        targetDecorator: 'arrow',
      },
      nodes: [
        node('Idea', 40, 150),
        node('Design', 340, 30),
        node('Build', 340, 150),
        node('Test', 340, 270),
      ],
      connectors: [
        link('a', 'Idea', 'Design'),
        link('b', 'Idea', 'Build'),
        link('c', 'Idea', 'Test'),
      ],
    }),
    setup({ element, panel }) {
      watchRoute(element, panel('Control points'), 'a');
    },
  }),
  'A03-F08': diagramDemo('A03-F08', 'Polyline connectors with waypoints', {
    description:
      'A polyline connector passes through the waypoints given in `points`, joined by straight segments, for full manual control of a route.',
    expected:
      'The connector goes through its two waypoints. Move the first waypoint with the controls: the route follows and the ends stay on the node outlines. A polyline without waypoints is drawn as a straight connector.',
    controls: [
      number('x', 'First waypoint x', 260, 0, 600),
      number('y', 'First waypoint y', 40, 0, 400),
      check('waypoints', 'Use waypoints', true),
    ],
    from: (values) => ({
      nodes: [node('Start', 40, 150), node('End', 460, 250)],
      connectors: [
        link('route', 'Start', 'End', {
          type: 'polyline',
          points: values.waypoints
            ? [
                { x: values.x, y: values.y },
                { x: 400, y: 120 },
              ]
            : [],
          targetDecorator: 'arrow',
        }),
      ],
    }),
    setup({ element, panel }) {
      watchRoute(element, panel('Route'), 'route');
    },
  }),
  'A03-F09': diagramDemo(
    'A03-F09',
    'Rounded corners on orthogonal and polyline connectors',
    {
      description:
        'A corner radius turns the bends of orthogonal and polyline connectors into curves. Where a segment is too short for the radius, the radius shrinks to fit.',
      expected:
        'Raise the radius: the bends of both connectors round off. The short step of the lower route stops growing once the radius reaches half of its length, so the line never folds over itself.',
      controls: [number('radius', 'Corner radius', 16, 0, 80)],
      from: (values) => ({
        connectorDefaults: {
          cornerRadius: values.radius,
          targetDecorator: 'arrow',
        },
        nodes: [
          node('A', 40, 40),
          node('B', 400, 170),
          node('C', 40, 300),
          node('D', 400, 300),
        ],
        connectors: [
          link('orthogonal', 'A', 'B', { type: 'orthogonal' }),
          link('polyline', 'C', 'D', {
            type: 'polyline',
            points: [
              { x: 240, y: 332 },
              { x: 240, y: 352 },
              { x: 320, y: 352 },
              { x: 320, y: 332 },
            ],
          }),
        ],
      }),
    },
  ),
  'A03-F10': diagramDemo('A03-F10', 'Connector labels', {
    description:
      'A connector carries one or more labels, each placed at a fraction of the route, with a perpendicular offset, optional rotation along the route and a halo behind the text.',
    expected:
      'Move the position: the label slides along the route, around its bends. The offset moves it to one side; rotation turns it with the segment it sits on, never upside down. The other connector shows two labels, at its start and end.',
    controls: [
      { name: 'text', label: 'Label', type: 'text', default: 'approved' },
      number('position', 'Position (%)', 50, 0, 100),
      number('offset', 'Offset', 0, -40, 40),
      check('rotate', 'Rotate with the route'),
      check('background', 'Halo behind the text', true),
    ],
    from: (values) => ({
      nodes: [
        node('Request', 40, 40),
        node('Review', 400, 200),
        node('Archive', 40, 300),
      ],
      connectors: [
        link('main', 'Request', 'Review', {
          type: 'orthogonal',
          targetDecorator: 'arrow',
          labels: [
            {
              text: values.text,
              position: Number(values.position) / 100,
              offset: values.offset,
              rotate: values.rotate,
              background: values.background,
            },
          ],
        }),
        link('ends', 'Review', 'Archive', {
          targetDecorator: 'crows-foot',
          labels: [
            { text: '1', position: 0.1, offset: -12 },
            { text: '0..n', position: 0.88, offset: -12 },
          ],
        }),
      ],
    }),
  }),
  'A03-F21': diagramDemo('A03-F21', 'Parallel connectors and self-loops', {
    description:
      'Several connectors between the same two nodes are spread apart so they never overlap, and a connector from a node to itself is drawn as a loop on a chosen side.',
    expected:
      'Three connectors join the two states, one of them in the opposite direction, and none overlaps another. Change the spacing to move them apart. The loops sit on the chosen side; a second loop on the same node is drawn larger.',
    controls: [
      number('spacing', 'Parallel spacing', 24, 0, 80),
      choice('side', 'Loop side', 'top', ['top', 'right', 'bottom', 'left']),
    ],
    from: (values) => ({
      parallelSpacing: values.spacing,
      connectorDefaults: { targetDecorator: 'arrow' },
      nodes: [
        node('Idle', 60, 150, { shape: 'ellipse' }),
        node('Running', 420, 150, { shape: 'ellipse' }),
      ],
      connectors: [
        link('start', 'Idle', 'Running', { labels: [{ text: 'start' }] }),
        link('resume', 'Idle', 'Running', { labels: [{ text: 'resume' }] }),
        link('stop', 'Running', 'Idle', { labels: [{ text: 'stop' }] }),
        link('tick', 'Running', 'Running', { loopSide: values.side }),
        link('retry', 'Running', 'Running', { loopSide: values.side }),
        link('wait', 'Idle', 'Idle', { loopSide: values.side }),
      ],
    }),
  }),
};
