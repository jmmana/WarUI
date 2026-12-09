import type { Example } from '../../lib/examples.js';
import {
  reorderPane,
  setPanePinned,
  type DockLayout,
} from '@warlockcode/warui-core';
import { lab } from '../../lib/dock-demo.js';

const source =
  "import { reorderPane, setPanePinned, type DockLayout } from '@warlockcode/warui-core';\n\n// input: the JSON shown in the editor\nfunction run(input: unknown) {\n  const layout = input as DockLayout;\n  const order = (l: DockLayout) => l.root.children?.[0]?.panes?.map((p) => p.id);\n  const pinned = setPanePinned(layout, 'left', 'b', true);\n  const moved = reorderPane(pinned, 'left', 'a', 0);\n  return { pinned: order(pinned), reorderAcrossBoundary: order(moved), unpinned: order(setPanePinned(pinned, 'left', 'b', false)) };\n}\n";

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
  const order = (l: DockLayout) =>
    l.root.children?.[0]?.panes?.map((p) => p.id);
  const pinned = setPanePinned(layout, 'left', 'b', true);\n  const moved = reorderPane(pinned, 'left', 'a', 0);\n  return { pinned: order(pinned), reorderAcrossBoundary: order(moved), unpinned: order(setPanePinned(pinned, 'left', 'b', false)) };\n}\n";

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
  const order = (l: DockLayout) =>
    (layout.root === l.root ? [] : []).concat(
      (l.root.children?.[0]?.panes ?? []).map((p) => p.id) as never[],
    );
  const pinned = setPanePinned(layout, 'left', 'b', true);
  const moved = reorderPane(pinned, 'left', 'a', 0);
  return {
    pinned: order(pinned),
    reorderAcrossBoundary: order(moved),
    unpinned: order(setPanePinned(pinned, 'left', 'b', false)),
  };
}

export default {
  featureId: 'DOCK-A03-F08',
  title: 'Pinned Tabs',
  description:
    'Pinned tabs sit at the start of the strip, cannot be reordered past unpinned tabs and survive bulk close.',
  expectedBehavior:
    'Run pins a tab and tries to reorder across the pinned boundary.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'setPanePinned',
      type: '(layout, groupId, paneId, pinned) => DockLayout',
      description: 'Pins or unpins, keeping pinned tabs first.',
    },
    {
      kind: 'Function',
      name: 'reorderPane',
      type: '(layout, groupId, paneId, toIndex) => DockLayout',
      description: 'Respects the pinned boundary.',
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
