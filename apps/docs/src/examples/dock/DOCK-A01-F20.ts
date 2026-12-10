import type { Example } from '../../lib/examples.js';
import {
  getNode,
  updatePaneState,
  type DockLayout,
} from '@warlockcode/warui-core';
import { lab } from '../../lib/dock-demo.js';

const source =
  "import { getNode, updatePaneState, type DockLayout } from '@warlockcode/warui-core';\n\n// input: the JSON shown in the editor\nfunction run(input: unknown) {\n  const layout = input as DockLayout;\n  const next = updatePaneState(layout, 'a', { scrollTop: 240, query: 'dock' }, 256);\n  let error = '';\n  try {\n    updatePaneState(layout, 'a', { blob: 'x'.repeat(500) }, 256);\n  } catch (cause) {\n    error = (cause as Error).message;\n  }\n  return { stored: getNode(next, 'left')?.panes?.[0], error };\n}\n";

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
  const next = updatePaneState(
    layout,
    'a',
    { scrollTop: 240, query: 'dock' },
    256,
  );
  let error = '';
  try {
    updatePaneState(layout, 'a', { blob: 'x'.repeat(500) }, 256);
  } catch (cause) {
    error = (cause as Error).message;
  }
  return { stored: getNode(next, 'left')?.panes?.[0], error };
}

export default {
  featureId: 'DOCK-A01-F20',
  title: 'Per-Pane State Payloads',
  description:
    'A pane can carry a small JSON state payload that is saved with the layout, bounded by a byte limit.',
  expectedBehavior:
    'Run stores state on pane a and rejects a payload above the limit with an error.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'updatePaneState',
      type: '(layout, paneId, state, maxBytes?) => DockLayout',
      description:
        'Stores JSON state on a pane; throws RangeError above maxBytes.',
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
