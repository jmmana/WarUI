import type { Example } from '../../lib/examples.js';
import { createResizeSession, type DockLayout } from '@warlockcode/warui-core';
import { lab } from '../../lib/dock-demo.js';

const source =
  "import { createResizeSession, type DockLayout } from '@warlockcode/warui-core';\n\n// input: the JSON shown in the editor\nfunction run(input: unknown) {\n  const log: unknown[] = [];\n  const session = createResizeSession({ sizes: [0.5, 0.5], splitterId: 'main' });\n  (['resizeStart', 'resize', 'resizeEnd'] as const).forEach((type) =>\n    session.on(type, (d) => log.push({ type, source: d.source, splitterId: d.splitterId, before: d.sizesBefore, after: d.sizesAfter })),\n  );\n  session.start(0);\n  session.move(0.05);\n  session.move(0.1);\n  session.move(0.2);\n  session.end();\n  return log;\n}\n";

const initial: unknown = {};

function run(input: unknown): unknown {
  const log: unknown[] = [];
  const session = createResizeSession({
    sizes: [0.5, 0.5],
    splitterId: 'main',
  });
  (['resizeStart', 'resize', 'resizeEnd'] as const).forEach((type) =>
    session.on(type, (d) =>
      log.push({
        type,
        source: d.source,
        splitterId: d.splitterId,
        before: d.sizesBefore,
        after: d.sizesAfter,
      }),
    ),
  );
  session.start(0);
  session.move(0.05);
  session.move(0.1);
  session.move(0.2);
  session.end();
  return log;
}

export default {
  featureId: 'DOCK-A02-F16',
  title: 'Resize event lifecycle',
  description:
    'A resize emits resizeStart once, resize for every change and resizeEnd once, with sizes before and after.',
  expectedBehavior:
    'Run performs a drag in three steps and lists each event with its detail.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Event',
      name: 'resizeStart / resize / resizeEnd',
      type: '{ source, splitterId, sizesBefore, sizesAfter }',
      description: 'Lifecycle events.',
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
