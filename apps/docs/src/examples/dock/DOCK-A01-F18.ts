import type { Example } from '../../lib/examples.js';
import {
  exportSubtree,
  importSubtree,
  type DockLayout,
} from '@warlockcode/warui-core';
import { lab } from '../../lib/dock-demo.js';

const source =
  "import { exportSubtree, importSubtree, type DockLayout } from '@warlockcode/warui-core';\n\n// input: the JSON shown in the editor\nfunction run(input: unknown) {\n  const layout = input as DockLayout;\n  const fragment = exportSubtree(layout, 'left');\n  return {\n    fragment,\n    regenerated: importSubtree(layout, fragment, { nodeId: 'center', position: 'right' }).root,\n    skipped: importSubtree(layout, fragment, { nodeId: 'center', position: 'tab' }, { onIdConflict: 'skip' }).root.children?.length,\n  };\n}\n";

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
  const fragment = exportSubtree(layout, 'left');
  return {
    fragment,
    regenerated: importSubtree(layout, fragment, {
      nodeId: 'center',
      position: 'right',
    }).root,
    skipped: importSubtree(
      layout,
      fragment,
      { nodeId: 'center', position: 'tab' },
      { onIdConflict: 'skip' },
    ).root.children?.length,
  };
}

export default {
  featureId: 'DOCK-A01-F18',
  title: 'Partial Save and Restore (Subtree Export/Import)',
  description:
    'A subtree can be exported by id and imported next to, over or as tabs of another node, resolving id conflicts.',
  expectedBehavior:
    'Run exports the left group and imports it to the right of the center area; clashing ids are regenerated.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'exportSubtree',
      type: '(layout, nodeId) => DockNode',
      description: 'Deep copy of a node.',
    },
    {
      kind: 'Function',
      name: 'importSubtree',
      type: '(layout, fragment, target, options?) => DockLayout',
      description: 'Target positions: replace, left, right, top, bottom, tab.',
    },
    {
      kind: 'Option',
      name: 'onIdConflict',
      type: "'regenerate' | 'replace' | 'skip' | 'error'",
      description: 'How clashing ids are handled.',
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
