import type { Example } from '../../lib/examples.js';
import { getNode, resetLayout, type DockLayout } from '@warlockcode/warui-core';
import { lab } from '../../lib/dock-demo.js';

const source =
  "import { getNode, resetLayout, type DockLayout } from '@warlockcode/warui-core';\n\n// input: the JSON shown in the editor\nfunction run(input: unknown) {\n  const layout = input as DockLayout;\n  const defaults = JSON.parse(JSON.stringify(layout)) as DockLayout;\n  const current = JSON.parse(JSON.stringify(layout)) as DockLayout;\n  getNode(current, 'center')?.panes?.push({ id: 'd2', kind: 'document', title: 'extra.ts' });\n  getNode(current, 'left')?.panes?.pop();\n  const count = (l: DockLayout, id: string) => getNode(l, id)?.panes?.length;\n  const scoped = resetLayout(current, defaults, { scope: 'left' });\n  return {\n    all: count(resetLayout(current, defaults), 'center'),\n    keepDocuments: count(resetLayout(current, defaults, { keepDocuments: true }), 'center'),\n    scopeLeft: { left: count(scoped, 'left'), center: count(scoped, 'center') },\n  };\n}\n";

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
  const defaults = JSON.parse(JSON.stringify(layout)) as DockLayout;
  const current = JSON.parse(JSON.stringify(layout)) as DockLayout;
  getNode(current, 'center')?.panes?.push({
    id: 'd2',
    kind: 'document',
    title: 'extra.ts',
  });
  getNode(current, 'left')?.panes?.pop();
  const count = (l: DockLayout, id: string) => getNode(l, id)?.panes?.length;
  const scoped = resetLayout(current, defaults, { scope: 'left' });
  return {
    all: count(resetLayout(current, defaults), 'center'),
    keepDocuments: count(
      resetLayout(current, defaults, { keepDocuments: true }),
      'center',
    ),
    scopeLeft: { left: count(scoped, 'left'), center: count(scoped, 'center') },
  };
}

export default {
  featureId: 'DOCK-A01-F11',
  title: 'Default Layout and Reset-to-Default',
  description:
    'resetLayout restores the default layout for everything, only the tools, or a single subtree, optionally keeping open documents.',
  expectedBehavior:
    'Run resets after adding a second document: scope all drops it, keepDocuments keeps it, and scope left resets only the left group.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'resetLayout',
      type: '(current, defaults, options?) => DockLayout',
      description: 'Returns the reset layout without mutating the input.',
    },
    {
      kind: 'Option',
      name: 'scope',
      type: "'all' | 'tools' | nodeId",
      description: 'Part of the layout to reset.',
    },
    {
      kind: 'Option',
      name: 'keepDocuments',
      type: 'boolean',
      description: 'Keep open documents in their areas.',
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
