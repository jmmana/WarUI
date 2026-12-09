import type { Example } from '../../lib/examples.js';
import {
  repairLayout,
  validateDockLayout,
  type DockLayout,
} from '@warlockcode/warui-core';
import { lab } from '../../lib/dock-demo.js';

const source =
  "import { repairLayout, validateDockLayout, type DockLayout } from '@warlockcode/warui-core';\n\n// input: the JSON shown in the editor\nfunction run(input: unknown) {\n  const layout = input as DockLayout;\n  return { report: validateDockLayout(layout), repaired: repairLayout(layout).layout.root['sizes'] };\n}\n";

const initial: unknown = {
  root: {
    type: 'split',
    id: 's',
    orientation: 'horizontal',
    sizes: [0.5, 0.3, 0.2],
    children: [
      {
        type: 'tabs',
        id: 'a',
        activePaneId: null,
        panes: [],
      },
      {
        type: 'tabs',
        id: 'b',
        activePaneId: null,
        panes: [],
      },
    ],
  },
};

function run(input: unknown): unknown {
  const layout = input as DockLayout;
  return {
    report: validateDockLayout(layout),
    repaired: repairLayout(layout).layout.root['sizes'],
  };
}

export default {
  featureId: 'DOCK-A02-F26',
  title: 'Declarative split layout from JSON with validation',
  description:
    'A split layout can be written as JSON and is validated with structured errors before it is used.',
  expectedBehavior:
    'Run validates a layout with a wrong sizes length and shows the errors and the repaired result.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'validateDockLayout',
      type: '(snapshot) => DockValidationReport',
      description: 'Structured errors with codes and paths.',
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
