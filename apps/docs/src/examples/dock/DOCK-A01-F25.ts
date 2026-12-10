import type { Example } from '../../lib/examples.js';
import {
  applyLayoutPatch,
  diffLayouts,
  invertPatch,
  type DockLayout,
} from '@warlockcode/warui-core';
import { lab } from '../../lib/dock-demo.js';

const source =
  "import { applyLayoutPatch, diffLayouts, invertPatch, type DockLayout } from '@warlockcode/warui-core';\n\n// input: the JSON shown in the editor\nfunction run(input: unknown) {\n  const layout = input as DockLayout;\n  const target = JSON.parse(JSON.stringify(layout)) as DockLayout;\n  target.root['sizes'] = [0.6, 0.4];\n  const ops = diffLayouts(layout, target).ops;\n  const applied = applyLayoutPatch(layout, ops);\n  const reverted = applyLayoutPatch(applied.layout, invertPatch(ops));\n  const conflict = applyLayoutPatch(target, ops);\n  const forced = applyLayoutPatch(target, ops, { conflict: 'force' });\n  return {\n    sizes: applied.layout.root['sizes'],\n    reverted: reverted.layout.root['sizes'],\n    conflicts: conflict.conflicts.length,\n    forced: forced.applied.length,\n  };\n}\n";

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
  const target = JSON.parse(JSON.stringify(layout)) as DockLayout;
  target.root['sizes'] = [0.6, 0.4];
  const ops = diffLayouts(layout, target).ops;
  const applied = applyLayoutPatch(layout, ops);
  const reverted = applyLayoutPatch(applied.layout, invertPatch(ops));
  const conflict = applyLayoutPatch(target, ops);
  const forced = applyLayoutPatch(target, ops, { conflict: 'force' });
  return {
    sizes: applied.layout.root['sizes'],
    reverted: reverted.layout.root['sizes'],
    conflicts: conflict.conflicts.length,
    forced: forced.applied.length,
  };
}

export default {
  featureId: 'DOCK-A01-F25',
  title: 'Applying Layout Patches',
  description:
    'A diff can be applied as a patch to another layout, with conflict detection, and inverted to undo it.',
  expectedBehavior:
    'Run applies a resize patch, inverts it back to the original and shows a conflict when the base has changed.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'applyLayoutPatch',
      type: '(layout, ops, options?) => PatchResult',
      description: 'Applies operations; conflict is abort, skip or force.',
    },
    {
      kind: 'Function',
      name: 'invertPatch',
      type: '(ops) => DiffOp[]',
      description: 'Reverses a patch.',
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
