import type { Example } from '../../lib/examples.js';
import {
  createResizeSession,
  snapToIncrement,
  type DockLayout,
} from '@warlockcode/warui-core';
import { lab } from '../../lib/dock-demo.js';

const source =
  "import { createResizeSession, snapToIncrement, type DockLayout } from '@warlockcode/warui-core';\n\n// input: the JSON shown in the editor\nfunction run(input: unknown) {\n  return [0.33, 0.47, 0.62, 0.88].map((position) => {\n    const session = createResizeSession({ sizes: [0.5, 0.5], snapIncrement: 0.1 });\n    session.start(0);\n    return { position, increment: snapToIncrement(position, 0.1), sizes: session.move(position - 0.5) };\n  });\n}\n";

const initial: unknown = {};

function run(input: unknown): unknown {
  return [0.33, 0.47, 0.62, 0.88].map((position) => {
    const session = createResizeSession({
      sizes: [0.5, 0.5],
      snapIncrement: 0.1,
    });
    session.start(0);
    return {
      position,
      increment: snapToIncrement(position, 0.1),
      sizes: session.move(position - 0.5),
    };
  });
}

export default {
  featureId: 'DOCK-A02-F15',
  title: 'Grid-increment snapping',
  description:
    'The splitter position can snap to a regular increment, for example every 10 percent.',
  expectedBehavior:
    'Run drags to several positions and shows the rounded result for a 0.1 increment.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'snapToIncrement',
      type: '(position, increment, origin?) => number',
      description: 'Rounds to the nearest increment.',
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
