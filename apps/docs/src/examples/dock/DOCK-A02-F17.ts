import type { Example } from '../../lib/examples.js';
import { createResizeSession, type DockLayout } from '@warlockcode/warui-core';
import { lab } from '../../lib/dock-demo.js';

const source =
  "import { createResizeSession, type DockLayout } from '@warlockcode/warui-core';\n\n// input: the JSON shown in the editor\nfunction run(input: unknown) {\n  const log: string[] = [];\n  const session = createResizeSession({\n    sizes: [0.5, 0.5],\n    beforeResize: (e) => {\n      if ((e.proposedSizes[0] as number) > 0.7) e.preventDefault();\n      else e.setSizes(e.proposedSizes.map((s) => Math.round(s * 10) / 10));\n    },\n  });\n  session.on('resizeRejected', () => log.push('rejected'));\n  session.on('resize', (d) => log.push(`resize ${d.sizesAfter.join('/')}`));\n  session.start(0);\n  session.move(0.13);\n  session.move(0.3);\n  return { log, sizes: session.end() };\n}\n";

const initial: unknown = {};

function run(input: unknown): unknown {
  const log: string[] = [];
  const session = createResizeSession({
    sizes: [0.5, 0.5],
    beforeResize: (e) => {
      if ((e.proposedSizes[0] as number) > 0.7) e.preventDefault();
      else e.setSizes(e.proposedSizes.map((s) => Math.round(s * 10) / 10));
    },
  });
  session.on('resizeRejected', () => log.push('rejected'));
  session.on('resize', (d) => log.push(`resize ${d.sizesAfter.join('/')}`));
  session.start(0);
  session.move(0.13);
  session.move(0.3);
  return { log, sizes: session.end() };
}

export default {
  featureId: 'DOCK-A02-F17',
  title: 'Resize veto with cancelable before-events',
  description:
    'A beforeResize handler can cancel the change or replace the proposed sizes.',
  expectedBehavior:
    'Run drags with a handler that rejects right of 0.7 and rounds other sizes; rejected drags emit resizeRejected.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Callback',
      name: 'beforeResize',
      type: '(event) => void',
      description:
        'event.preventDefault() rejects, event.setSizes() replaces the proposal.',
    },
    {
      kind: 'Event',
      name: 'resizeRejected',
      type: 'ResizeEventDetail',
      description: 'Fired when the change was vetoed.',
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
