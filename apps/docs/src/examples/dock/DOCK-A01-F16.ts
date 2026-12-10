import type { Example } from '../../lib/examples.js';
import { repairLayout, type DockLayout } from '@warlockcode/warui-core';
import { lab } from '../../lib/dock-demo.js';

const source =
  "import { repairLayout, type DockLayout } from '@warlockcode/warui-core';\n\n// input: the JSON shown in the editor\nfunction run(input: unknown) {\n  const layout = input as DockLayout;\n  return repairLayout(layout);\n}\n";

const initial: unknown = {
  root: {
    type: 'split',
    id: 'r',
    sizes: [3, 1],
    children: [
      {
        type: 'tabs',
        id: 't',
        activePaneId: 'zz',
        panes: [
          {
            id: 'a',
            kind: 'tool',
          },
          {
            id: 'a',
            kind: 'tool',
          },
        ],
      },
      {
        type: 'tabs',
        id: 'u',
        activePaneId: null,
        panes: [],
      },
    ],
  },
};

function run(input: unknown): unknown {
  const layout = input as DockLayout;
  return repairLayout(layout);
}

export default {
  featureId: 'DOCK-A01-F16',
  title: 'Normalization and Auto-Repair',
  description:
    'repairLayout fixes what can be fixed without losing panes and lists every change it made.',
  expectedBehavior:
    'Run repairs duplicate panes, a stale active pane and wrong sizes; changes lists each repair.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'repairLayout',
      type: '(snapshot) => NormalizationResult',
      description: 'Returns the repaired layout and the list of changes.',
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
