import type { Example } from '../../lib/examples.js';
import { createResizeSession, type DockLayout } from '@warlockcode/warui-core';
import { lab } from '../../lib/dock-demo.js';

const source =
  "import { createResizeSession, type DockLayout } from '@warlockcode/warui-core';\n\n// input: the JSON shown in the editor\nfunction run(input: unknown) {\n  return [0.2, 0.26, 0.4, 0.49, 0.8].map((position) => {\n    const snaps: number[] = [];\n    const session = createResizeSession({ sizes: [0.5, 0.5], snapPoints: [0.25, 0.5, 0.75], snapThreshold: 0.03 });\n    session.on('snap', (e) => snaps.push(e.position));\n    session.start(0);\n    const sizes = session.move(position - 0.5);\n    return { position, snapped: snaps[0] ?? null, sizes };\n  });\n}\n";

const initial: unknown = {};

function run(input: unknown): unknown {
  return [0.2, 0.26, 0.4, 0.49, 0.8].map((position) => {
    const snaps: number[] = [];
    const session = createResizeSession({
      sizes: [0.5, 0.5],
      snapPoints: [0.25, 0.5, 0.75],
      snapThreshold: 0.03,
    });
    session.on('snap', (e) => snaps.push(e.position));
    session.start(0);
    const sizes = session.move(position - 0.5);
    return { position, snapped: snaps[0] ?? null, sizes };
  });
}

export default {
  featureId: 'DOCK-A02-F14',
  title: 'Splitter snap points',
  description:
    'The splitter snaps to configured positions when it is dragged within a threshold of them.',
  expectedBehavior:
    'Run drags to several positions; the ones near 0.25, 0.5 or 0.75 snap.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'snapToPoints',
      type: '(position, points, threshold) => { position, snappedTo }',
      description: 'Nearest point within threshold.',
    },
    {
      kind: 'Event',
      name: 'snap',
      type: '{ position }',
      description: 'Fires when a snap point engages.',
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
