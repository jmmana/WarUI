import type { Example } from '../../lib/examples.js';
import { mountGroupingDemo } from './_demo/grouping-demo.js';

const source =
  "import { mountGroupingDemo } from './_demo/grouping-demo.js';\n\n    const { kit, demo } = mountGroupingDemo(target, { grouping: { groupBy: ['region', 'rep', 'product'] } });\n    const log = demo.log('groupExpandedChanged');\n    kit.on('groupExpandedChanged', (e) => log.add(e.path ? `${e.path.join(' / ')}: ${e.expanded}` : 'bulk change'));\n    demo.button('Expand all', () => kit.expandAll());\n    demo.button('Collapse all', () => kit.collapseAll());\n    demo.button('Expand to level 2', () => kit.expandToLevel(2));";

export default {
  featureId: 'GRID-A16-F06',
  title: 'Expand all, collapse all and expand to level',
  description:
    'Bulk operations open or close every group, or expand down to a given depth. These are exposed through the API and an optional toolbar button. They help users switch quickly between an overview and full detail.',
  expectedBehavior:
    'Expand all, collapse all or expand to a level; each bulk action sends one event.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'api.expandAll',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'api.collapseAll',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'api.expandToLevel',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'options.toolbar.items: expandAll, collapseAll',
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
      grouping: { groupBy: ['region', 'rep', 'product'] },
    });
    const log = demo.log('groupExpandedChanged');
    kit.on('groupExpandedChanged', (e) =>
      log.add(e.path ? `${e.path.join(' / ')}: ${e.expanded}` : 'bulk change'),
    );
    demo.button('Expand all', () => kit.expandAll());
    demo.button('Collapse all', () => kit.collapseAll());
    demo.button('Expand to level 2', () => kit.expandToLevel(2));
  },
} satisfies Example;
