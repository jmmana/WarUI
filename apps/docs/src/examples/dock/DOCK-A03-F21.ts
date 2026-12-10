import type { Example } from '../../lib/examples.js';
import {
  activatePaneCancelable,
  type DockLayout,
} from '@warlockcode/warui-core';
import { lab } from '../../lib/dock-demo.js';

const source =
  "import { activatePaneCancelable, type DockLayout } from '@warlockcode/warui-core';\n\n// input: the JSON shown in the editor\nasync function run(input: unknown) {\n  const layout = input as DockLayout;\n  const guard = (e: { paneId: string; preventDefault(): void; waitUntil(p: Promise<void>): void }) => {\n    if (e.paneId === 'b') e.preventDefault();\n    if (e.paneId === 'a') e.waitUntil(new Promise<void>((resolve) => setTimeout(resolve, 20)));\n  };\n  const toB = await activatePaneCancelable(layout, 'left', 'b', guard);\n  const toA = await activatePaneCancelable(layout, 'left', 'a', guard);\n  return { toB: toB.activated, toA: toA.activated, active: toA.layout.root.children?.[0]?.activePaneId };\n}\n";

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

async function run(input: unknown): Promise<unknown> {
  const layout = input as DockLayout;
  const guard = (e: {
    paneId: string;
    preventDefault(): void;
    waitUntil(p: Promise<void>): void;
  }) => {
    if (e.paneId === 'b') e.preventDefault();
    if (e.paneId === 'a')
      e.waitUntil(new Promise<void>((resolve) => setTimeout(resolve, 20)));
  };
  const toB = await activatePaneCancelable(layout, 'left', 'b', guard);
  const toA = await activatePaneCancelable(layout, 'left', 'a', guard);
  return {
    toB: toB.activated,
    toA: toA.activated,
    active: toA.layout.root.children?.[0]?.activePaneId,
  };
}

export default {
  featureId: 'DOCK-A03-F21',
  title: 'Cancelable Activation Events',
  description:
    'A before-activate handler can cancel the change or delay it with waitUntil.',
  expectedBehavior:
    'Run activates a pane with a handler that vetoes pane c and delays pane b.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'activatePaneCancelable',
      type: '(layout, groupId, paneId, before?) => Promise<{ layout, activated }>',
      description:
        'before receives paneId, previousPaneId, preventDefault(), waitUntil().',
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
