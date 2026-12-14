import type { Example } from '../../lib/examples.js';
import { layoutRects, type DockLayout } from '@warlockcode/warui-core';
import { lab } from '../../lib/dock-demo.js';

const source =
  "import { layoutRects, type DockLayout } from '@warlockcode/warui-core';\n\n// input: the JSON shown in the editor\nfunction run(input: unknown) {\n  const layout = input as DockLayout;\n  return layoutRects(layout.root, { x: 0, y: 0, width: 1000, height: 600 });\n}\n";

const initial: unknown = {
  root: {
    type: 'split',
    id: 'root',
    orientation: 'horizontal',
    sizes: [0.25, 0.75],
    children: [
      {
        type: 'tabs',
        id: 'explorer',
        activePaneId: null,
        panes: [],
      },
      {
        type: 'split',
        id: 'right',
        orientation: 'vertical',
        sizes: [0.7, 0.3],
        children: [
          {
            type: 'documentArea',
            id: 'editor',
            activePaneId: null,
            panes: [],
          },
          {
            type: 'tabs',
            id: 'console',
            activePaneId: null,
            panes: [],
          },
        ],
      },
    ],
  },
};

function run(input: unknown): unknown {
  const layout = input as DockLayout;
  return layoutRects(layout.root, { x: 0, y: 0, width: 1000, height: 600 });
}

export default {
  featureId: 'DOCK-A02-F03',
  title: 'Nested mixed-orientation splits',
  description:
    'Splits can nest: a horizontal split containing a vertical split gives IDE-style layouts. Rectangles are computed for every node.',
  expectedBehavior:
    'Run lays the nested tree out in an 1000x600 area and lists the rectangle of each node id.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'layoutRects',
      type: '(root, rect, thickness?) => Record<string, Rect>',
      description: 'Rectangle for every node id of a nested layout.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript module for Blazor interop\n' + source,
  },
  render(target) {
    lab(target, { input: initial, run });
  },
} satisfies Example;
