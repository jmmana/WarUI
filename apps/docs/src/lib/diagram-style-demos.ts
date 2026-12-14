/**
 * Live examples of node styling (DIAG-A02): fills, strokes, shadows, the style
 * cascade, named classes, theme tokens and high contrast.
 */
import type { Example } from './examples.js';
import {
  diagramDemo,
  grid,
  number,
  selected,
  type DiagramDemoElement,
} from './diagram-shape-demos.js';
import { check, choice } from './viz-example.js';

const text = (name: string, label: string, defaultValue: string) => ({
  name,
  label,
  type: 'text' as const,
  default: defaultValue,
});

const share = (value: unknown) => Number(value) / 100;

const sunset = [
  { offset: 0, color: '#f97316' },
  { offset: 1, color: '#7c3aed' },
];

const wide = [
  { width: 170, height: 120 },
  { width: 130, height: 76 },
] as const;

type Api = {
  patterns: { list(): string[] };
};

const api = () => customElements.get('war-diagram') as unknown as Api;

/** Writes the style inspector of one node. */
function inspect(element: DiagramDemoElement, id: string): string {
  const computed = element.getComputedNodeStyle(id) as
    | {
        style: Record<string, unknown>;
        sources: Record<string, string>;
        states: string[];
      }
    | undefined;
  if (!computed) return 'Select a node.';
  const rows = Object.entries(computed.style).map(
    ([name, value]) =>
      `${name}: ${typeof value === 'string' ? value : JSON.stringify(value)}  <- ${computed.sources[name]}`,
  );
  return [
    `Node ${id}; states: ${computed.states.join(', ') || 'none'}`,
    ...(rows.length ? rows : ['Every value comes from the theme tokens.']),
  ].join('\n');
}

export const diagramStyleDemos: Record<string, Example> = {
  'A02-F04': diagramDemo('A02-F04', 'Solid fill and opacity', {
    description:
      'A node fill is any CSS colour, with its own fill opacity and an opacity for the whole node. A fill of `none` leaves the interior transparent but still clickable.',
    expected:
      'Type a colour and move the opacities: the first node changes fill, the archived node fades with its label. Click inside the hollow node: it is selected unless transparent hit testing is turned off, in which case only its outline reacts. Values that are not colours, such as a url(), are ignored.',
    controls: [
      text('fill', 'Fill colour', '#fde68a'),
      number('fillOpacity', 'Fill opacity (%)', 100, 0, 100),
      number('opacity', 'Archived node opacity (%)', 40, 0, 100),
      check('hitTest', 'Transparent fill reacts to the pointer', true),
    ],
    from: (values) => ({
      nodes: grid(
        [
          {
            id: 'sales',
            data: { label: 'Sales' },
            style: {
              fill: values.fill,
              fillOpacity: share(values.fillOpacity),
            },
          },
          {
            id: 'archived',
            data: { label: 'Archived' },
            style: { fill: '#93c5fd', opacity: share(values.opacity) },
          },
          {
            id: 'hollow',
            data: { label: 'Hollow' },
            style: { fill: 'none', hitTestTransparentFill: values.hitTest },
          },
        ],
        3,
        ...wide,
      ),
    }),
  }),
  'A02-F05': diagramDemo('A02-F05', 'Gradient and pattern fills', {
    description:
      'A fill can be a linear or radial gradient, or a built-in pattern: hatch, cross-hatch, dots, grid, horizontal or vertical. Patterns tell categories apart without relying on colour.',
    expected:
      'Change the angle to turn the linear gradient, pick another pattern and scale it. The high-risk node keeps its hatching in greyscale. Nodes that share a gradient share one definition.',
    controls: [
      number('angle', 'Gradient angle', 45, 0, 360),
      choice('pattern', 'Pattern', 'hatch', [
        'hatch',
        'cross-hatch',
        'dots',
        'grid',
        'horizontal',
        'vertical',
      ]),
      number('scale', 'Pattern scale (%)', 100, 25, 400),
    ],
    from: (values) => ({
      nodes: grid(
        [
          {
            id: 'linear',
            data: { label: 'linear' },
            style: {
              fill: { type: 'linear', angle: values.angle, stops: sunset },
            },
          },
          {
            id: 'radial',
            shape: 'ellipse',
            data: { label: 'radial' },
            style: { fill: { type: 'radial', stops: sunset }, color: '#fff' },
          },
          {
            id: 'pattern',
            data: { label: String(values.pattern) },
            style: {
              fill: {
                type: 'pattern',
                pattern: values.pattern,
                scale: share(values.scale),
              },
            },
          },
          {
            id: 'risk',
            shape: 'diamond',
            data: { label: 'high risk' },
            style: {
              fill: {
                type: 'pattern',
                pattern: 'hatch',
                color: '#dc2626',
                background: '#fff',
              },
              stroke: '#dc2626',
            },
          },
        ],
        4,
        { width: 165, height: 120 },
        { width: 140, height: 90 },
      ),
    }),
    setup({ panel }) {
      panel('Patterns').textContent =
        `patterns.list(): ${api().patterns.list().join(', ')}`;
    },
  }),
  'A02-F06': diagramDemo('A02-F06', 'Stroke styling', {
    description:
      'Outlines take a colour, width, dash pattern, line cap, line join, opacity and an alignment: inside, centre or outside the outline.',
    expected:
      'The first node follows the controls. The lower row draws the same 12 unit translucent stroke inside, centred on and outside outlines of the same size, so the three boxes cover different areas.',
    controls: [
      text('stroke', 'Stroke colour', '#dc2626'),
      number('strokeWidth', 'Stroke width', 4, 0, 24),
      choice('dash', 'Dash pattern', '8 4', ['none', '8 4', '2 6', '12 4 2 4']),
      choice('cap', 'Line cap', 'butt', ['butt', 'round', 'square']),
      choice('join', 'Line join', 'miter', ['miter', 'round', 'bevel']),
    ],
    from: (values) => ({
      nodes: [
        {
          id: 'styled',
          x: 30,
          y: 30,
          width: 150,
          height: 80,
          data: { label: 'styled' },
          style: {
            stroke: values.stroke,
            strokeWidth: values.strokeWidth,
            strokeDasharray: values.dash === 'none' ? undefined : values.dash,
            strokeLinecap: values.cap,
            strokeLinejoin: values.join,
          },
        },
        {
          id: 'optional',
          x: 220,
          y: 30,
          width: 150,
          height: 80,
          data: { label: 'optional step' },
          style: { strokeDasharray: [6, 4] },
        },
        ...(['inside', 'center', 'outside'] as const).map(
          (alignment, index) => ({
            id: alignment,
            x: 30 + index * 190,
            y: 170,
            width: 130,
            height: 80,
            data: { label: alignment },
            style: {
              strokeAlignment: alignment,
              strokeWidth: 12,
              strokeOpacity: 0.55,
            },
          }),
        ),
      ],
    }),
  }),
  'A02-F07': diagramDemo('A02-F07', 'Shape shadow', {
    description:
      'A node shadow has an offset, blur, spread, colour and opacity, and follows the outline of the shape. One switch turns every shadow off for print or large diagrams.',
    expected:
      'Move the offset, blur and spread: the shadows of the card, the triangle and the ellipse follow their own outlines. Turning shadows off removes them all without changing the node data.',
    controls: [
      number('offsetX', 'Offset X', 4, -40, 40),
      number('offsetY', 'Offset Y', 8, -40, 40),
      number('blur', 'Blur', 12, 0, 60),
      number('spread', 'Spread', 0, 0, 20),
      number('opacity', 'Opacity (%)', 35, 0, 100),
      check('renderShadows', 'Render shadows', true),
    ],
    from: (values) => {
      const shadow = {
        offsetX: values.offsetX,
        offsetY: values.offsetY,
        blur: values.blur,
        spread: values.spread,
        color: '#0f172a',
        opacity: share(values.opacity),
      };
      return {
        renderShadows: values.renderShadows,
        nodes: grid(
          [
            {
              id: 'card',
              data: { label: 'card' },
              style: { cornerRadius: 10, shadow },
            },
            {
              id: 'triangle',
              shape: 'triangle',
              data: { label: 'triangle' },
              style: { shadow },
            },
            {
              id: 'ellipse',
              shape: 'ellipse',
              data: { label: 'ellipse' },
              style: { shadow },
            },
            {
              id: 'flat',
              data: { label: 'no shadow' },
              style: { shadow: false },
            },
          ],
          4,
          { width: 165, height: 130 },
          { width: 130, height: 86 },
        ),
      };
    },
  }),
  'A02-F17': diagramDemo('A02-F17', 'Per-shape default styles', {
    description:
      'Each shape can carry a default style, so every node of that shape looks the same without styling the nodes one by one. Defaults can change at runtime.',
    expected:
      'Both decisions are amber and both terminators are pills in green, although no node has a style. Changing the decision colour restyles both decisions; the button changes the terminator default through setShapeDefaults(). The last decision has its own fill, which wins over the default.',
    controls: [text('decision', 'Decision fill', '#fbbf24')],
    from: (values) => ({
      shapeDefaults: {
        'flow.decision': {
          fill: values.decision,
          stroke: '#b45309',
          strokeWidth: 2,
        },
        'flow.terminator': { fill: '#bbf7d0', stroke: '#15803d' },
      },
      nodes: grid(
        [
          { id: 'start', shape: 'flow.terminator', data: { label: 'Start' } },
          { id: 'check', shape: 'flow.decision', data: { label: 'Valid?' } },
          { id: 'retry', shape: 'flow.decision', data: { label: 'Retry?' } },
          { id: 'end', shape: 'flow.terminator', data: { label: 'End' } },
          {
            id: 'own',
            shape: 'flow.decision',
            data: { label: 'Own fill' },
            style: { fill: '#e9d5ff' },
          },
        ],
        4,
        { width: 165, height: 120 },
        { width: 140, height: 84 },
      ),
      connectors: [
        { id: 'a', source: { nodeId: 'start' }, target: { nodeId: 'check' } },
        { id: 'b', source: { nodeId: 'check' }, target: { nodeId: 'retry' } },
        { id: 'c', source: { nodeId: 'retry' }, target: { nodeId: 'end' } },
      ],
    }),
    setup({ element, button, panel }) {
      const out = panel('Shape defaults');
      const read = () => {
        out.textContent = `getShapeDefaults('flow.terminator'): ${JSON.stringify(element.getShapeDefaults('flow.terminator'))}`;
      };
      read();
      let blue = false;
      button('Change the terminator default', () => {
        blue = !blue;
        element.setShapeDefaults(
          'flow.terminator',
          blue
            ? { fill: '#bfdbfe', stroke: '#1d4ed8' }
            : { fill: '#bbf7d0', stroke: '#15803d' },
        );
        read();
      });
    },
  }),
  'A02-F18': diagramDemo(
    'A02-F18',
    'Style cascade and interaction state styles',
    {
      description:
        'Styles resolve in a fixed order: theme, shape defaults, named classes, the node style, then the state styles for hover, focused, highlighted, selected and disabled.',
      expected:
        'Hover, focus or select a node: the inspector lists each resolved value and the layer it comes from. Selecting the review node shows its stroke coming from the selected state; the blocked node is disabled and takes that state at once.',
      controls: [check('highlight', 'Highlight the review node')],
      from: (values) => ({
        highlightedIds: values.highlight ? ['review'] : [],
        shapeDefaults: { ellipse: { fill: '#fef3c7' } },
        styleClasses: {
          external: {
            strokeDasharray: [6, 4],
            states: { hover: { fill: '#e0f2fe' } },
          },
        },
        nodes: grid(
          [
            { id: 'plain', data: { label: 'theme only' } },
            {
              id: 'partner',
              shape: 'ellipse',
              classes: ['external'],
              data: { label: 'partner' },
            },
            {
              id: 'review',
              data: { label: 'review' },
              style: {
                fill: '#dcfce7',
                stroke: '#15803d',
                states: { selected: { stroke: '#1d4ed8', strokeWidth: 5 } },
              },
            },
            { id: 'blocked', disabled: true, data: { label: 'blocked' } },
          ],
          4,
          { width: 165, height: 120 },
          { width: 140, height: 80 },
        ),
      }),
      setup({ element, panel }) {
        const out = panel('Style inspector');
        out.setAttribute('aria-live', 'polite');
        let current = 'review';
        const read = (id = current) => {
          current = id;
          void element.updateComplete.then(() => {
            out.textContent = inspect(element, current);
          });
        };
        element.addEventListener('war-node-state-change', (event) => {
          const detail = (
            event as CustomEvent<{ id: string; states: string[] }>
          ).detail;
          if (
            detail.states.includes('hover') ||
            detail.states.includes('focused')
          )
            read(detail.id);
          else read();
        });
        element.addEventListener('war-selection-change', () =>
          read(selected(element, current)),
        );
        read();
      },
    },
  ),
  'A02-F19': diagramDemo('A02-F19', 'Named style classes', {
    description:
      'Reusable named styles are kept in `styleClasses` and applied to nodes through a serializable list of class names. Changing a class restyles every node that uses it.',
    expected:
      'Two nodes are critical and one is external. Change the critical colour: both critical nodes follow. Select a node and use the buttons to add or remove the critical class; the read-out shows its class list.',
    controls: [text('critical', 'Critical colour', '#dc2626')],
    from: (values) => ({
      styleClasses: {
        critical: { stroke: values.critical, strokeWidth: 4, fill: '#fee2e2' },
        external: { strokeDasharray: [6, 4], fill: '#f1f5f9' },
      },
      nodes: grid(
        [
          { id: 'billing', classes: ['critical'], data: { label: 'Billing' } },
          {
            id: 'auth',
            classes: ['critical', 'external'],
            data: { label: 'Auth' },
          },
          { id: 'mail', classes: ['external'], data: { label: 'Mail' } },
          { id: 'docs', data: { label: 'Docs' } },
        ],
        4,
        { width: 165, height: 120 },
        { width: 140, height: 76 },
      ),
    }),
    setup({ element, button, panel }) {
      const out = panel('Classes of the selected node');
      const read = () => {
        const id = selected(element, 'docs');
        const node = element.nodes.find(
          (item: { id: string }) => item.id === id,
        );
        out.textContent = `Node ${id}: classes ${JSON.stringify(node?.classes ?? [])}`;
      };
      element.addEventListener('war-selection-change', read);
      read();
      button('Add critical to the selected node', () => {
        element.addNodeClass(selected(element, 'docs'), 'critical');
        read();
      });
      button('Remove critical from the selected node', () => {
        element.removeNodeClass(selected(element, 'docs'), 'critical');
        read();
      });
    },
  }),
  'A02-F20': diagramDemo('A02-F20', 'Theme tokens and dark mode for shapes', {
    description:
      'Nodes without a style take their colours from CSS custom properties, so light, dark and brand themes switch without editing node data. A style value can also name a token.',
    expected:
      'Switch the site between light and dark: every node adapts. Choosing the brand palette sets the --war-diagram-* tokens on the element and restyles the unstyled nodes; the last node reads its fill from a token through var().',
    controls: [choice('palette', 'Palette', 'theme', ['theme', 'brand'])],
    from: () => ({
      nodes: grid(
        [
          { id: 'a', data: { label: 'unstyled' } },
          { id: 'b', shape: 'ellipse', data: { label: 'unstyled' } },
          { id: 'c', shape: 'diamond', data: { label: 'unstyled' } },
          {
            id: 'token',
            data: { label: 'token fill' },
            style: {
              fill: 'var(--war-color-surface)',
              stroke: 'var(--war-color-on-surface)',
            },
          },
        ],
        4,
        { width: 165, height: 120 },
        { width: 140, height: 84 },
      ),
      connectors: [
        { id: 'ab', source: { nodeId: 'a' }, target: { nodeId: 'b' } },
        { id: 'bc', source: { nodeId: 'b' }, target: { nodeId: 'c' } },
      ],
    }),
    code: `// Brand palette: set the tokens on the element or on any ancestor.
  element.style.setProperty('--war-diagram-node-fill', '#fef3c7');
  element.style.setProperty('--war-diagram-node-stroke', '#b45309');
  element.style.setProperty('--war-diagram-node-label', '#451a03');
  element.style.setProperty('--war-diagram-connector', '#b45309');`,
    setup({ element, values, panel }) {
      const tokens: Record<string, string> = {
        '--war-diagram-node-fill': '#fef3c7',
        '--war-diagram-node-stroke': '#b45309',
        '--war-diagram-node-label': '#451a03',
        '--war-diagram-connector': '#b45309',
      };
      if (values.palette === 'brand')
        for (const [name, value] of Object.entries(tokens))
          element.style.setProperty(name, value);
      panel('Tokens').textContent =
        `Tokens: ${Object.keys(tokens).join(', ')}, --war-diagram-node-stroke-width, --war-diagram-selection, --war-diagram-highlight`;
    },
  }),
  'A02-F28': diagramDemo(
    'A02-F28',
    'Forced colours and high contrast for shapes',
    {
      description:
        'In high contrast, fills use the surface colour, outlines use the text colour and gradients become patterns, so shapes and selection stay distinguishable. `auto` follows the forced-colours and increased-contrast settings of the system.',
      expected:
        'Choose on: the coloured fills are replaced by the surface colour, the gradient becomes hatching and every outline uses the text colour. Selecting a node still changes its outline. Choose off to draw the authored colours whatever the system asks for; auto only changes on a system with forced colours or increased contrast.',
      controls: [
        choice('highContrast', 'High contrast', 'on', ['auto', 'on', 'off']),
      ],
      from: (values) => ({
        highContrast: values.highContrast,
        nodes: grid(
          [
            {
              id: 'solid',
              data: { label: 'solid' },
              style: { fill: '#fde68a', stroke: '#f59e0b' },
            },
            {
              id: 'gradient',
              shape: 'ellipse',
              data: { label: 'gradient' },
              style: { fill: { type: 'linear', angle: 45, stops: sunset } },
            },
            {
              id: 'pattern',
              shape: 'diamond',
              data: { label: 'pattern' },
              style: {
                fill: { type: 'pattern', pattern: 'dots', color: '#dc2626' },
              },
            },
            { id: 'plain', data: { label: 'unstyled' } },
          ],
          4,
          { width: 165, height: 120 },
          { width: 140, height: 84 },
        ),
      }),
      setup({ element, panel }) {
        const out = panel('High contrast');
        out.setAttribute('aria-live', 'polite');
        const frame = element.shadowRoot?.querySelector('.frame');
        out.textContent = `High contrast drawing is ${frame?.classList.contains('high-contrast') ? 'on' : 'off'}.`;
      },
    },
  ),
};
