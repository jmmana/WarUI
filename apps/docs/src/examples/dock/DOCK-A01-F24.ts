import type { Example } from '../../lib/examples.js';
import {
  diffLayouts,
  floatPane,
  type DockLayout,
} from '@warlockcode/warui-core';
import { lab } from '../../lib/dock-demo.js';

const source =
  "import { diffLayouts, floatPane, type DockLayout } from '@warlockcode/warui-core';\n\n// input: the JSON shown in the editor\nfunction run(input: unknown) {\n  const layout = input as DockLayout;\n  const after = floatPane(layout, 'b', { x: 0, y: 0, width: 200, height: 120 });\n  after.root['sizes'] = [0.5, 0.5];\n  return {\n    full: diffLayouts(layout, after),\n    withoutSizes: diffLayouts(layout, after, { ignore: ['sizes'] }).summary,\n  };\n}\n";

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
  const after = floatPane(layout, 'b', { x: 0, y: 0, width: 200, height: 120 });
  after.root['sizes'] = [0.5, 0.5];
  return {
    full: diffLayouts(layout, after),
    withoutSizes: diffLayouts(layout, after, { ignore: ['sizes'] }).summary,
  };
}

export default {
  featureId: 'DOCK-A01-F24',
  title: 'Layout Diffing',
  description:
    'diffLayouts lists structural operations between two layouts: add, remove, move, resize, activate, float, dock and update.',
  expectedBehavior:
    'Run floats a pane and resizes the split; the diff lists exactly those operations and a summary.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'diffLayouts',
      type: '(a, b, options?) => LayoutDiff',
      description: 'Operations and a summary per type.',
    },
    {
      kind: 'Option',
      name: 'ignore',
      type: "('sizes' | 'activation' | 'paneState')[]",
      description: 'Categories to skip.',
    },
    {
      kind: 'Option',
      name: 'sizeTolerance',
      type: 'number',
      description: 'Differences below this are ignored.',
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
