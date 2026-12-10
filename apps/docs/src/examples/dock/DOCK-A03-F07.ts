import type { Example } from '../../lib/examples.js';
import {
  closePaneGuarded,
  setPaneDirty,
  type DockLayout,
} from '@warlockcode/warui-core';
import { lab } from '../../lib/dock-demo.js';

const source =
  "import { closePaneGuarded, setPaneDirty, type DockLayout } from '@warlockcode/warui-core';\n\n// input: the JSON shown in the editor\nfunction run(input: unknown) {\n  const layout = input as DockLayout;\n  const dirty = setPaneDirty(layout, 'left', 'a', true);\n  const refused = closePaneGuarded(dirty, 'left', 'a');\n  const confirmed = closePaneGuarded(dirty, 'left', 'a', { confirmDirty: () => true });\n  const vetoed = closePaneGuarded(layout, 'left', 'b', { beforeClose: () => false });\n  return { refused: refused.reason, confirmed: confirmed.closed, vetoed: vetoed.reason };\n}\n";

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
  const dirty = setPaneDirty(layout, 'left', 'a', true);
  const refused = closePaneGuarded(dirty, 'left', 'a');
  const confirmed = closePaneGuarded(dirty, 'left', 'a', {
    confirmDirty: () => true,
  });
  const vetoed = closePaneGuarded(layout, 'left', 'b', {
    beforeClose: () => false,
  });
  return {
    refused: refused.reason,
    confirmed: confirmed.closed,
    vetoed: vetoed.reason,
  };
}

export default {
  featureId: 'DOCK-A03-F07',
  title: 'Dirty (Unsaved) Indicator with Close Guard',
  description:
    'A tab can be marked dirty; closing it asks for confirmation through a guard.',
  expectedBehavior:
    'Run closes a dirty tab without and with confirmation, and a tab whose guard vetoes.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'closePaneGuarded',
      type: '(layout, groupId, paneId, options?) => CloseResult',
      description: 'Honors closable, dirty and beforeClose.',
    },
    {
      kind: 'Function',
      name: 'setPaneDirty',
      type: '(layout, groupId, paneId, dirty) => DockLayout',
      description: 'Marks unsaved changes.',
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
