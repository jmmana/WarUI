import type { Example } from '../../lib/examples.js';
import {
  closePanes,
  contextMenuItems,
  setPanePinned,
  type DockLayout,
} from '@warlockcode/warui-core';
import { lab } from '../../lib/dock-demo.js';

const source =
  "import { closePanes, contextMenuItems, setPanePinned, type DockLayout } from '@warlockcode/warui-core';\n\n// input: the JSON shown in the editor\nfunction run(input: unknown) {\n  const rich: DockLayout = { root: { type: 'tabs', id: 'g', activePaneId: 'b', panes: ['a', 'b', 'c', 'd'].map((id) => ({ id, kind: 'document' as const, title: id.toUpperCase() })) } };\n  const pinned = setPanePinned(rich, 'g', 'd', true);\n  const ids = (l: DockLayout) => l.root.panes?.map((p) => p.id);\n  return {\n    menu: contextMenuItems(pinned, 'g', 'b'),\n    others: ids(closePanes(pinned, 'g', 'b', 'others')),\n    right: ids(closePanes(pinned, 'g', 'b', 'right')),\n    all: ids(closePanes(pinned, 'g', 'b', 'all')),\n  };\n}\n";

const initial: unknown = {
  root: {
    type: 'tabs',
    id: 'x',
    activePaneId: null,
    panes: [],
  },
};

function run(input: unknown): unknown {
  const rich: DockLayout = {
    root: {
      type: 'tabs',
      id: 'g',
      activePaneId: 'b',
      panes: ['a', 'b', 'c', 'd'].map((id) => ({
        id,
        kind: 'document' as const,
        title: id.toUpperCase(),
      })),
    },
  };
  const pinned = setPanePinned(rich, 'g', 'd', true);
  const ids = (l: DockLayout) => l.root.panes?.map((p) => p.id);
  return {
    menu: contextMenuItems(pinned, 'g', 'b'),
    others: ids(closePanes(pinned, 'g', 'b', 'others')),
    right: ids(closePanes(pinned, 'g', 'b', 'right')),
    all: ids(closePanes(pinned, 'g', 'b', 'all')),
  };
}

export default {
  featureId: 'DOCK-A03-F17',
  title: 'Tab Context Menu',
  description:
    'The context menu offers close, close others, close to the right and close all, skipping pinned and non-closable tabs.',
  expectedBehavior:
    'Run builds the menu for a tab and applies each close action.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'contextMenuItems',
      type: '(layout, groupId, paneId) => MenuItem[]',
      description: 'Items with enabled state.',
    },
    {
      kind: 'Function',
      name: 'closePanes',
      type: '(layout, groupId, paneId, scope) => DockLayout',
      description: 'Scopes: others, right, left, all, saved.',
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
