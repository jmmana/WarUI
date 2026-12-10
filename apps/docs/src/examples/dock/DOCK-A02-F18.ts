import type { Example } from '../../lib/examples.js';
import { dragSplitter, type DockLayout } from '@warlockcode/warui-core';
import { lab } from '../../lib/dock-demo.js';

const source =
  "import { dragSplitter, type DockLayout } from '@warlockcode/warui-core';\n\n// input: the JSON shown in the editor\nfunction run(input: unknown) {\n  const constraints = [{}, { min: 0.2 }, { min: 0.15 }];\n  const sizes = [0.3, 0.4, 0.3];\n  return {\n    stop: dragSplitter(sizes, 0, 0.5, constraints),\n    push: dragSplitter(sizes, 0, 0.5, constraints, { overflow: 'push' }),\n  };\n}\n";

const initial: unknown = {};

function run(input: unknown): unknown {
  const constraints = [{}, { min: 0.2 }, { min: 0.15 }];
  const sizes = [0.3, 0.4, 0.3];
  return {
    stop: dragSplitter(sizes, 0, 0.5, constraints),
    push: dragSplitter(sizes, 0, 0.5, constraints, { overflow: 'push' }),
  };
}

export default {
  featureId: 'DOCK-A02-F18',
  title: 'Cascading push of neighbouring splitters',
  description:
    'With overflow push, a drag that exhausts the neighbour continues into the next panes instead of stopping.',
  expectedBehavior:
    'Run drags the first splitter by 0.5 with stop and push modes.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'overflow',
      type: "'stop' | 'push'",
      description: 'What happens when the neighbour reaches its minimum.',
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
