import type { Example } from '../../lib/examples.js';
import {
  getTabState,
  setPanePinned,
  setTabState,
  type DockLayout,
} from '@warlockcode/warui-core';
import { lab } from '../../lib/dock-demo.js';

const source =
  "import { getTabState, setPanePinned, setTabState, type DockLayout } from '@warlockcode/warui-core';\n\n// input: the JSON shown in the editor\nfunction run(input: unknown) {\n  const layout = input as DockLayout;\n  const pinned = setPanePinned(layout, 'left', 'b', true);\n  const state = getTabState(pinned, 'left');\n  const restored = setTabState(layout, 'left', { order: ['b', 'zz', 'a'], active: 'a', pinned: ['b'] });\n  return { state, restored: restored.root.children?.[0] };\n}\n";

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
  const pinned = setPanePinned(layout, 'left', 'b', true);
  const state = getTabState(pinned, 'left');
  const restored = setTabState(layout, 'left', {
    order: ['b', 'zz', 'a'],
    active: 'a',
    pinned: ['b'],
  });
  return { state, restored: restored.root.children?.[0] };
}

export default {
  featureId: 'DOCK-A03-F25',
  title: 'Tab State Serialization',
  description:
    'Tab order, the active tab and pinned tabs can be exported and re-applied, ignoring tabs that no longer exist.',
  expectedBehavior:
    'Run exports the state, then applies a state that mentions an unknown tab.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'getTabState',
      type: '(layout, groupId, options?) => TabState',
      description: 'order, active, pinned and optionally dirty.',
    },
    {
      kind: 'Function',
      name: 'setTabState',
      type: '(layout, groupId, state) => DockLayout',
      description: 'Applies a saved state.',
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
