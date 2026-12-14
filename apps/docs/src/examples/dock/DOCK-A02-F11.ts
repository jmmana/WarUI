import type { Example } from '../../lib/examples.js';
import {
  collapsePane,
  expandPane,
  type DockLayout,
} from '@warlockcode/warui-core';
import { lab } from '../../lib/dock-demo.js';

const source =
  "import { collapsePane, expandPane, type DockLayout } from '@warlockcode/warui-core';\n\n// input: the JSON shown in the editor\nfunction run(input: unknown) {\n  const { sizes } = input as { sizes: number[] };\n  const collapsed = collapsePane(sizes, 0, { collapsedSize: 0.04 });\n  return { collapsed, restored: expandPane(collapsed.sizes, 0, collapsed.previous) };\n}\n";

const initial: unknown = {
  sizes: [0.3, 0.7],
};

function run(input: unknown): unknown {
  const { sizes } = input as { sizes: number[] };
  const collapsed = collapsePane(sizes, 0, { collapsedSize: 0.04 });
  return {
    collapsed,
    restored: expandPane(collapsed.sizes, 0, collapsed.previous),
  };
}

export default {
  featureId: 'DOCK-A02-F11',
  title: 'Collapse and restore on double-click',
  description:
    'A collapsible pane collapses to a small size and restores to its previous size, for example on splitter double-click.',
  expectedBehavior:
    'Run collapses the first pane and expands it again; the freed space goes to the neighbour.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'collapsePane',
      type: '(sizes, index, options?) => { sizes, previous }',
      description: 'Collapses to collapsedSize and gives space to a neighbour.',
    },
    {
      kind: 'Function',
      name: 'expandPane',
      type: '(sizes, index, previous) => number[]',
      description: 'Restores the previous size.',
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
