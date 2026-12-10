import type { Example } from '../../lib/examples.js';
import { createLayoutHistory, type DockLayout } from '@warlockcode/warui-core';
import { lab } from '../../lib/dock-demo.js';

const source =
  "import { createLayoutHistory, type DockLayout } from '@warlockcode/warui-core';\n\n// input: the JSON shown in the editor\nfunction run(input: unknown) {\n  const layout = input as DockLayout;\n  let t = 0;\n  const history = createLayoutHistory(layout, { limit: 10, coalesceMs: 100, now: () => t });\n  const step = (n: number, reason: string) => history.record({ ...layout, n }, reason);\n  step(1, 'resize');\n  t = 20;\n  step(2, 'resize');\n  t = 500;\n  step(3, 'move');\n  const log: unknown[] = [];\n  log.push({ undo: history.undo()?.['n'], canUndo: history.canUndo() });\n  log.push({ undo: history.undo()?.['n'] ?? 'initial', canUndo: history.canUndo() });\n  log.push({ redo: history.redo()?.['n'], canRedo: history.canRedo() });\n  return log;\n}\n";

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
  let t = 0;
  const history = createLayoutHistory(layout, {
    limit: 10,
    coalesceMs: 100,
    now: () => t,
  });
  const step = (n: number, reason: string) =>
    history.record({ ...layout, n }, reason);
  step(1, 'resize');
  t = 20;
  step(2, 'resize');
  t = 500;
  step(3, 'move');
  const log: unknown[] = [];
  log.push({ undo: history.undo()?.['n'], canUndo: history.canUndo() });
  log.push({
    undo: history.undo()?.['n'] ?? 'initial',
    canUndo: history.canUndo(),
  });
  log.push({ redo: history.redo()?.['n'], canRedo: history.canRedo() });
  return log;
}

export default {
  featureId: 'DOCK-A01-F26',
  title: 'Layout History with Undo/Redo',
  description:
    'A bounded history records layout states, merges rapid same-reason changes and supports undo and redo.',
  expectedBehavior:
    'Run records three changes (the first two are merged), then undoes twice and redoes once; canUndo and canRedo track the position.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createLayoutHistory',
      type: '(initial, options?) => LayoutHistory',
      description: 'Options: limit, coalesceMs.',
    },
    {
      kind: 'Method',
      name: 'undo / redo / canUndo / canRedo / clearHistory',
      type: '',
      description: 'Navigate and inspect history.',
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
