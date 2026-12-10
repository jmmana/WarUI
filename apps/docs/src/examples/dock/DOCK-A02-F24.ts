import type { Example } from '../../lib/examples.js';
import { linkedDrag, type DockLayout } from '@warlockcode/warui-core';
import { lab } from '../../lib/dock-demo.js';

const source =
  "import { linkedDrag, type DockLayout } from '@warlockcode/warui-core';\n\n// input: the JSON shown in the editor\nfunction run(input: unknown) {\n  const splits = { top: [0.3, 0.7], bottom: [0.3, 0.7], other: [0.5, 0.5] };\n  return linkedDrag(splits, [{ splitId: 'top', index: 0 }, { splitId: 'bottom', index: 0 }], 0.15);\n}\n";

const initial: unknown = {};

function run(input: unknown): unknown {
  const splits = { top: [0.3, 0.7], bottom: [0.3, 0.7], other: [0.5, 0.5] };
  return linkedDrag(
    splits,
    [
      { splitId: 'top', index: 0 },
      { splitId: 'bottom', index: 0 },
    ],
    0.15,
  );
}

export default {
  featureId: 'DOCK-A02-F24',
  title: 'Linked splitters across sibling splits',
  description:
    'Splitters in sibling splits can be linked so they move together and stay aligned.',
  expectedBehavior:
    'Run drags one splitter of two linked splits; both move by the same amount.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'linkedDrag',
      type: '(splits, links, delta, constraints?) => Record<string, number[]>',
      description: 'Applies the same drag to every linked splitter.',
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
