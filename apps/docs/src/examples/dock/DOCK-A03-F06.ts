import type { Example } from '../../lib/examples.js';
import {
  formatBadge,
  getNode,
  setPaneBadge,
  type DockLayout,
} from '@warlockcode/warui-core';
import { lab } from '../../lib/dock-demo.js';

const source =
  "import { formatBadge, getNode, setPaneBadge, type DockLayout } from '@warlockcode/warui-core';\n\n// input: the JSON shown in the editor\nfunction run(input: unknown) {\n  const layout = input as DockLayout;\n  const withBadge = setPaneBadge(layout, 'left', 'a', { value: 120, variant: 'danger', max: 99 });\n  return {\n    text: formatBadge(120, { max: 99 }),\n    pane: getNode(withBadge, 'left')?.panes?.[0],\n    cleared: getNode(setPaneBadge(withBadge, 'left', 'a', null), 'left')?.panes?.[0],\n  };\n}\n";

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
  const withBadge = setPaneBadge(layout, 'left', 'a', {
    value: 120,
    variant: 'danger',
    max: 99,
  });
  return {
    text: formatBadge(120, { max: 99 }),
    pane: getNode(withBadge, 'left')?.panes?.[0],
    cleared: getNode(setPaneBadge(withBadge, 'left', 'a', null), 'left')
      ?.panes?.[0],
  };
}

export default {
  featureId: 'DOCK-A03-F06',
  title: 'Tab Badges',
  description:
    'Tabs can show a badge with a count or short text; counts above a maximum show as 99+.',
  expectedBehavior: 'Run sets and clears badges and formats large counts.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'setPaneBadge',
      type: '(layout, groupId, paneId, badge | null) => DockLayout',
      description: 'Sets or clears a badge.',
    },
    {
      kind: 'Function',
      name: 'formatBadge',
      type: '(value, { max }) => string',
      description: 'Caps counts.',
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
