import type { Example } from '../../lib/examples.js';
import { dragSplitter, type DockLayout } from '@warlockcode/warui-core';
import { lab } from '../../lib/dock-demo.js';

const source =
  "import { dragSplitter, type DockLayout } from '@warlockcode/warui-core';\n\n// input: the JSON shown in the editor\nfunction run(input: unknown) {\n  const { sizes, delta } = input as { sizes: number[]; delta: number };\n  const after = dragSplitter(sizes, 0, delta);\n  return { before: sizes, after, sum: after.reduce((a, b) => a + b, 0) };\n}\n";

const initial: unknown = {
  sizes: [0.3, 0.7],
  delta: 0.15,
};

function run(input: unknown): unknown {
  const { sizes, delta } = input as { sizes: number[]; delta: number };
  const after = dragSplitter(sizes, 0, delta);
  return { before: sizes, after, sum: after.reduce((a, b) => a + b, 0) };
}

export default {
  featureId: 'DOCK-A02-F01',
  title: 'Basic horizontal split with draggable splitter',
  description:
    'A horizontal split stores the share of each pane; dragging the splitter moves space between its two neighbours.',
  expectedBehavior:
    'Run drags the splitter by the given fraction and shows the new sizes; the sizes still sum to 1.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'dragSplitter',
      type: '(sizes, index, delta, constraints?, options?) => number[]',
      description:
        'Moves the splitter after pane index by delta (fraction of the container).',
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
