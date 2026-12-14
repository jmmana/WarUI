import type { Example } from '../../lib/examples.js';
import {
  applyDoubleClickAction,
  type DockLayout,
} from '@warlockcode/warui-core';
import { lab } from '../../lib/dock-demo.js';

const source =
  "import { applyDoubleClickAction, type DockLayout } from '@warlockcode/warui-core';\n\n// input: the JSON shown in the editor\nfunction run(input: unknown) {\n  const current = [0.15, 0.85];\n  const initial = [0.3, 0.7];\n  return Object.fromEntries(\n    (['collapse', 'reset', 'equalize', 'none'] as const).map((action) => [action, applyDoubleClickAction(action, current, 0, initial)]),\n  );\n}\n";

const initial: unknown = {};

function run(input: unknown): unknown {
  const current = [0.15, 0.85];
  const initial = [0.3, 0.7];
  return Object.fromEntries(
    (['collapse', 'reset', 'equalize', 'none'] as const).map((action) => [
      action,
      applyDoubleClickAction(action, current, 0, initial),
    ]),
  );
}

export default {
  featureId: 'DOCK-A02-F23',
  title: 'Configurable splitter double-click action',
  description:
    'Double-clicking a splitter can collapse, reset, equalize or do nothing.',
  expectedBehavior: 'Run applies each action to the same sizes.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'applyDoubleClickAction',
      type: '(action, sizes, index, initial, options?) => number[]',
      description: 'Actions: collapse, reset, equalize, none.',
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
