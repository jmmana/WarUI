import type { Example } from '../../lib/examples.js';
import { loadLayout, type DockLayout } from '@warlockcode/warui-core';
import { lab } from '../../lib/dock-demo.js';

const source =
  "import { loadLayout, type DockLayout } from '@warlockcode/warui-core';\n\n// input: the JSON shown in the editor\nfunction run(input: unknown) {\n  const layout = input as DockLayout;\n  const fallback = { root: { type: 'tabs', id: 'main', activePaneId: null, panes: [] } } as DockLayout;\n  const ok = loadLayout(layout, { onError: 'fallback', fallback });\n  const broken = loadLayout({ root: { id: 'x' } }, { onError: 'fallback', fallback });\n  return { ok: ok.ok, broken: { ok: broken.ok, error: broken.error?.message, layout: broken.layout } };\n}\n";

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
  const fallback = {
    root: { type: 'tabs', id: 'main', activePaneId: null, panes: [] },
  } as DockLayout;
  const ok = loadLayout(layout, { onError: 'fallback', fallback });
  const broken = loadLayout(
    { root: { id: 'x' } },
    { onError: 'fallback', fallback },
  );
  return {
    ok: ok.ok,
    broken: {
      ok: broken.ok,
      error: broken.error?.message,
      layout: broken.layout,
    },
  };
}

export default {
  featureId: 'DOCK-A01-F10',
  title: 'Restore Full Layout',
  description:
    'loadLayout validates a snapshot and either throws, falls back to a default, or keeps the current layout when it is invalid.',
  expectedBehavior:
    'Run loads the given snapshot. A broken snapshot with onError fallback returns the default layout together with the error message.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'loadLayout',
      type: '(snapshot, options?) => LoadResult',
      description: 'Validates and normalizes a snapshot.',
    },
    {
      kind: 'Option',
      name: 'onError',
      type: "'throw' | 'fallback' | 'keep'",
      description: 'What to do when the snapshot is invalid.',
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
