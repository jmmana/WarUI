import type { Example } from '../../lib/examples.js';
import { attachStickyGroups } from '@warlockcode/warui-core';
import { mountGroupingDemo } from './_demo/grouping-demo.js';

const source =
  "import { attachStickyGroups } from '@warlockcode/warui-core';\nimport { mountGroupingDemo } from './_demo/grouping-demo.js';\n\n    const { kit, demo } = mountGroupingDemo(target, { grouping: { defaultExpanded: true } });\n    const sticky = attachStickyGroups(demo.view.gridElement, {\n      getRows: () => kit.getDisplayRows(),\n      rowHeight: () => demo.view.gridElement.querySelector<HTMLElement>('[role=row][data-row]')?.offsetHeight || 34,\n      label: (row) => (row.kind === 'group' ? `${row.label} (${row.count})` : ''),\n      onToggle: (row) => {\n        if (row.kind === 'group') kit.toggle(row.path);\n        sticky.update();\n      },\n      maxLevels: 2,\n    });";

export default {
  featureId: 'GRID-A16-F15',
  title: 'Sticky group headers',
  description:
    'While scrolling inside a long group, its header row (and its ancestors) stick below the column header, so users always know which group they are reading. Stacked sticky headers follow the nesting depth.',
  expectedBehavior:
    'Scroll down: the region and rep being read stay under the column header. Their toggle collapses the right group.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'options.grouping.stickyHeaders (boolean)',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'options.grouping.stickyMaxLevels',
      description: 'Specified surface; shown here with the headless kit.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target) {
    const { kit, demo } = mountGroupingDemo(target, {
      grouping: { defaultExpanded: true },
    });
    const sticky = attachStickyGroups(demo.view.gridElement, {
      getRows: () => kit.getDisplayRows(),
      rowHeight: () =>
        demo.view.gridElement.querySelector<HTMLElement>('[role=row][data-row]')
          ?.offsetHeight || 34,
      label: (row) =>
        row.kind === 'group' ? `${row.label} (${row.count})` : '',
      onToggle: (row) => {
        if (row.kind === 'group') kit.toggle(row.path);
        sticky.update();
      },
      maxLevels: 2,
    });
  },
} satisfies Example;
