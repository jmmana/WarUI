import type { Example } from '../../lib/examples.js';
import { mountGroupingDemo, salesColumns } from './_demo/grouping-demo.js';

const source =
  "import { mountGroupingDemo, salesColumns } from './_demo/grouping-demo.js';\n\n    const { kit, demo } = mountGroupingDemo(target, {\n      grouping: { columns: salesColumns.map((c) => (c.id === 'product' ? { ...c, groupable: false } : c)) },\n      columnMenu: true,\n    });\n    const state = demo.output('Grouped by', kit.getGroupBy().join(', '));\n    kit.on('changed', () => (state.value = kit.getGroupBy().join(', ') || '(nothing)'));\n    demo.view.refresh();";

export default {
  featureId: 'GRID-A16-F04',
  title: 'Grouping from column menus',
  description:
    "Column header menus offer 'Group by this column' and 'Ungroup' actions. This gives a discoverable, keyboard-friendly path that works even when the group panel is hidden.",
  expectedBehavior:
    'Open the menu button on a header to group by that column or ungroup it. Product is not groupable, so it has no menu.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'options.columnMenu.items',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'columnMenu item ids: groupBy, ungroup',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'columns[].groupable',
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
      grouping: {
        columns: salesColumns.map((c) =>
          c.id === 'product' ? { ...c, groupable: false } : c,
        ),
      },
      columnMenu: true,
    });
    const state = demo.output('Grouped by', kit.getGroupBy().join(', '));
    kit.on(
      'changed',
      () => (state.value = kit.getGroupBy().join(', ') || '(nothing)'),
    );
    demo.view.refresh();
  },
} satisfies Example;
