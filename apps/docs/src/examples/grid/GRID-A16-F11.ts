import type { Example } from '../../lib/examples.js';
import { mountGroupingDemo } from './_demo/grouping-demo.js';

const source =
  "import { mountGroupingDemo } from './_demo/grouping-demo.js';\n\n    const { kit, demo } = mountGroupingDemo(target, { grouping: { groupBy: ['region'], defaultExpanded: true, subtotalPosition: 'both' } });\n    demo.select('Subtotals', [['both', 'Both'], ['header', 'Header'], ['footer', 'Footer'], ['none', 'None']], (value) =>\n      kit.setSubtotalPosition(value as 'both'),\n    );";

export default {
  featureId: 'GRID-A16-F11',
  title: 'Subtotal placement: group header vs group footer',
  description:
    "Subtotals can appear inline on the group header row, in a dedicated footer row after the group's children, or in both places. Footer rows keep totals visible after scrolling through long groups.",
  expectedBehavior:
    'Choose where subtotals appear: on the group row, in a footer row after its children, both or nowhere.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'options.grouping.subtotalPosition (header | footer | both | none)',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'options.grouping.showFooterWhenCollapsed',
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
        groupBy: ['region'],
        defaultExpanded: true,
        subtotalPosition: 'both',
      },
    });
    demo.select(
      'Subtotals',
      [
        ['both', 'Both'],
        ['header', 'Header'],
        ['footer', 'Footer'],
        ['none', 'None'],
      ],
      (value) => kit.setSubtotalPosition(value as 'both'),
    );
  },
} satisfies Example;
