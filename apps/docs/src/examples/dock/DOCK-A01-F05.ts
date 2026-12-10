import type { Example } from '../../lib/examples.js';
import {
  bringToFront,
  floatPane,
  getFloating,
  type DockLayout,
} from '@warlockcode/warui-core';
import { lab } from '../../lib/dock-demo.js';

const source =
  "import { bringToFront, floatPane, getFloating, type DockLayout } from '@warlockcode/warui-core';\n\n// input: the JSON shown in the editor\nfunction run(input: unknown) {\n  const layout = input as DockLayout;\n  const floated = floatPane(layout, 'b', { x: 40, y: 40, width: 320, height: 200 });\n  const again = floatPane(floated, 'd1', { x: 80, y: 60, width: 300, height: 180 });\n  const raised = bringToFront(again, getFloating(again)[0]?.id ?? '');\n  return { floating: getFloating(raised), tree: raised.root };\n}\n";

const initial: unknown = {
  root: {
    type: 'split',
    id: 'root',
    orientation: 'horizontal',
    sizes: [0.3, 0.7],
    children: [
      {
        type: 'tabs',
        id: 'left',
        activePaneId: 'a',
        panes: [
          {
            id: 'a',
            kind: 'tool',
            title: 'Explorer',
          },
          {
            id: 'b',
            kind: 'tool',
            title: 'Search',
          },
        ],
      },
      {
        type: 'documentArea',
        id: 'center',
        activePaneId: 'd1',
        panes: [
          {
            id: 'd1',
            kind: 'document',
            title: 'main.ts',
          },
        ],
      },
    ],
  },
};

function run(input: unknown): unknown {
  const layout = input as DockLayout;
  const floated = floatPane(layout, 'b', {
    x: 40,
    y: 40,
    width: 320,
    height: 200,
  });
  const again = floatPane(floated, 'd1', {
    x: 80,
    y: 60,
    width: 300,
    height: 180,
  });
  const raised = bringToFront(again, getFloating(again)[0]?.id ?? '');
  return { floating: getFloating(raised), tree: raised.root };
}

export default {
  featureId: 'DOCK-A01-F05',
  title: 'Floating Windows in the Layout Model',
  description:
    'Floating windows live in a top-level floating array with bounds and z-order. A pane can be floated out of the tree and docked back.',
  expectedBehavior:
    'Run floats the Search pane into a window on top, and the result shows the floating array with bounds and zIndex while the tree no longer contains the pane.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'floatPane',
      type: '(layout, paneId, bounds) => DockLayout',
      description:
        'Moves a pane into a new floating window on top of the stack.',
    },
    {
      kind: 'Function',
      name: 'dockPane',
      type: '(layout, paneId, { groupId, index? }) => DockLayout',
      description:
        'Docks a pane back into a tab group and removes empty floating windows.',
    },
    {
      kind: 'Function',
      name: 'bringToFront',
      type: '(layout, windowId) => DockLayout',
      description: 'Raises a floating window above all others.',
    },
    {
      kind: 'Property',
      name: 'floating',
      type: 'FloatingWindow[]',
      description:
        'Top-level array with id, bounds, zIndex and a tab-group root.',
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
