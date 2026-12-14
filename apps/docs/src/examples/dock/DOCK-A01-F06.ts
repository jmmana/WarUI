import type { Example } from '../../lib/examples.js';
import {
  createIdGenerator,
  findNodes,
  getNode,
  getNodePath,
  hasNode,
  type DockLayout,
} from '@warlockcode/warui-core';
import { lab } from '../../lib/dock-demo.js';

const source =
  "import { createIdGenerator, findNodes, getNode, getNodePath, hasNode, type DockLayout } from '@warlockcode/warui-core';\n\n// input: the JSON shown in the editor\nfunction run(input: unknown) {\n  const layout = input as DockLayout;\n  const generate = createIdGenerator(['tabs']);\n  return {\n    hasLeft: hasNode(layout, 'left'),\n    node: getNode(layout, 'left')?.type,\n    path: getNodePath(layout, 'left'),\n    tabGroups: findNodes(layout, (n) => n.type === 'tabs').map((n) => n.id),\n    generated: [generate('tabs'), generate('tabs')],\n  };\n}\n";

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
  const generate = createIdGenerator(['tabs']);
  return {
    hasLeft: hasNode(layout, 'left'),
    node: getNode(layout, 'left')?.type,
    path: getNodePath(layout, 'left'),
    tabGroups: findNodes(layout, (n) => n.type === 'tabs').map((n) => n.id),
    generated: [generate('tabs'), generate('tabs')],
  };
}

export default {
  featureId: 'DOCK-A01-F06',
  title: 'Stable Pane IDs and Node Lookup',
  description:
    'Every node and pane has a stable id that can be looked up, resolved to a path, or generated without collisions.',
  expectedBehavior:
    'Run prints the node found by id, its path from the root, the matching tab groups and freshly generated collision-free ids.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'getNode',
      type: '(layout, id) => DockNode | undefined',
      description: 'Finds a node by id in the tree and in floating windows.',
    },
    {
      kind: 'Function',
      name: 'getNodePath',
      type: '(layout, id) => string[] | undefined',
      description: 'Ids from the root down to the node.',
    },
    {
      kind: 'Function',
      name: 'findNodes',
      type: '(layout, predicate) => DockNode[]',
      description: 'All nodes matching a predicate, in document order.',
    },
    {
      kind: 'Function',
      name: 'hasNode',
      type: '(layout, id) => boolean',
      description: 'True when the id exists.',
    },
    {
      kind: 'Function',
      name: 'createIdGenerator',
      type: '(existing?, prefix?) => (hint?) => string',
      description: 'Never returns an id that is already used.',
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
