import type { Example } from '../../lib/examples.js';
import {
  dockLayoutHash,
  stringifyLayout,
  type DockLayout,
} from '@warlockcode/warui-core';
import { lab } from '../../lib/dock-demo.js';

const source =
  "import { dockLayoutHash, stringifyLayout, type DockLayout } from '@warlockcode/warui-core';\n\n// input: the JSON shown in the editor\nfunction run(input: unknown) {\n  const layout = input as DockLayout;\n  const noisy = JSON.parse(JSON.stringify(layout)) as DockLayout;\n  noisy.root['sizes'] = [0.30000004, 0.69999996];\n  const reordered = { root: Object.fromEntries(Object.entries(noisy.root).reverse()) } as DockLayout;\n  return {\n    equal: stringifyLayout(layout) === stringifyLayout(reordered),\n    hashA: dockLayoutHash(layout),\n    hashB: dockLayoutHash(reordered),\n    text: stringifyLayout(layout, { sizePrecision: 2 }),\n  };\n}\n";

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
  const noisy = JSON.parse(JSON.stringify(layout)) as DockLayout;
  noisy.root['sizes'] = [0.30000004, 0.69999996];
  const reordered = {
    root: Object.fromEntries(Object.entries(noisy.root).reverse()),
  } as DockLayout;
  return {
    equal: stringifyLayout(layout) === stringifyLayout(reordered),
    hashA: dockLayoutHash(layout),
    hashB: dockLayoutHash(reordered),
    text: stringifyLayout(layout, { sizePrecision: 2 }),
  };
}

export default {
  featureId: 'DOCK-A01-F23',
  title: 'Canonical Deterministic Serialization',
  description:
    'stringifyLayout sorts keys and rounds sizes so equal layouts produce identical text and a stable hash.',
  expectedBehavior:
    'Run serializes the layout twice with different key order and tiny size noise; both strings and hashes are equal.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'stringifyLayout',
      type: '(layout, options?) => string',
      description: 'Canonical JSON with sorted keys.',
    },
    {
      kind: 'Function',
      name: 'dockLayoutHash',
      type: '(layout, options?) => string',
      description: 'FNV-1a hash of the canonical form.',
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
