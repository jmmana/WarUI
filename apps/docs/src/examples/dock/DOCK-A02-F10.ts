import type { Example } from '../../lib/examples.js';
import { createResizeSession, type DockLayout } from '@warlockcode/warui-core';
import { lab } from '../../lib/dock-demo.js';

const source =
  "import { createResizeSession, type DockLayout } from '@warlockcode/warui-core';\n\n// input: the JSON shown in the editor\nfunction run(input: unknown) {\n  const { sizes } = input as { sizes: number[] };\n  const out: Record<string, unknown> = {};\n  for (const mode of ['live', 'ghost'] as const) {\n    const session = createResizeSession({ sizes, mode });\n    session.start(0);\n    session.move(0.2);\n    const during = { committed: session.getSizes(), preview: session.getPreview() };\n    out[mode] = { during, afterEnd: session.end() };\n  }\n  return out;\n}\n";

const initial: unknown = {
  sizes: [0.5, 0.5],
};

function run(input: unknown): unknown {
  const { sizes } = input as { sizes: number[] };
  const out: Record<string, unknown> = {};
  for (const mode of ['live', 'ghost'] as const) {
    const session = createResizeSession({ sizes, mode });
    session.start(0);
    session.move(0.2);
    const during = {
      committed: session.getSizes(),
      preview: session.getPreview(),
    };
    out[mode] = { during, afterEnd: session.end() };
  }
  return out;
}

export default {
  featureId: 'DOCK-A02-F10',
  title: 'Live versus ghost resize mode',
  description:
    'In live mode panes change while dragging; in ghost mode only a preview moves and the sizes commit on release.',
  expectedBehavior:
    'Run drags in both modes: live updates sizes immediately, ghost keeps the committed sizes until end().',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createResizeSession',
      type: '(options) => ResizeSession',
      description: 'Options: sizes, constraints, mode live or ghost.',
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
