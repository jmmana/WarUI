import type { Example } from '../../lib/examples.js';
import { createChangeEmitter, type DockLayout } from '@warlockcode/warui-core';
import { lab } from '../../lib/dock-demo.js';

const source =
  "import { createChangeEmitter, type DockLayout } from '@warlockcode/warui-core';\n\n// input: the JSON shown in the editor\nfunction run(input: unknown) {\n  const layout = input as DockLayout;\n  const log: string[] = [];\n  const emitter = createChangeEmitter();\n  emitter.on((e) => log.push(`${e.reason}: ${e.affectedIds.join(',')}`));\n  emitter.emit('resize', ['root'], layout);\n  emitter.emit('activate', ['left'], layout);\n  emitter.batch(() => {\n    emitter.emit('move', ['a'], layout);\n    emitter.emit('resize', ['root'], layout);\n  });\n  return log;\n}\n";

const initial: unknown = {
  root: {
    type: 'split',
    id: 'root',
    orientation: 'horizontal',
    sizes: [0.3, 0.7],
    children: [
      {
        type: 'tabs',
        id: 'left',
        activePaneId: 'a',
        panes: [
          {
            id: 'a',
            kind: 'tool',
            title: 'Explorer',
          },
          {
            id: 'b',
            kind: 'tool',
            title: 'Search',
          },
        ],
      },
      {
        type: 'documentArea',
        id: 'center',
        activePaneId: 'd1',
        panes: [
          {
            id: 'd1',
            kind: 'document',
            title: 'main.ts',
          },
        ],
      },
    ],
  },
};

function run(input: unknown): unknown {
  const layout = input as DockLayout;
  const log: string[] = [];
  const emitter = createChangeEmitter();
  emitter.on((e) => log.push(`${e.reason}: ${e.affectedIds.join(',')}`));
  emitter.emit('resize', ['root'], layout);
  emitter.emit('activate', ['left'], layout);
  emitter.batch(() => {
    emitter.emit('move', ['a'], layout);
    emitter.emit('resize', ['root'], layout);
  });
  return log;
}

export default {
  featureId: 'DOCK-A01-F12',
  title: 'Layout Change Events with Reasons',
  description:
    'Changes are emitted with a reason and affected ids. batch() merges several operations into one event.',
  expectedBehavior:
    'Run emits two changes separately, then two inside a batch. The log shows three events, the last one with reason patch and the merged ids.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createChangeEmitter',
      type: '(options?) => ChangeEmitter',
      description: 'Change emitter with optional debounceMs.',
    },
    {
      kind: 'Method',
      name: 'batch',
      type: '(fn) => void',
      description: 'Merges all changes made in fn into one event.',
    },
    {
      kind: 'Event',
      name: 'change',
      type: '{ reason, affectedIds, getSnapshot() }',
      description:
        'Reasons: move, resize, float, dock, close, open, activate, load, reset, patch.',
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
