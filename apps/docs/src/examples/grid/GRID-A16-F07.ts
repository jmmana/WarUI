import type { Example } from '../../lib/examples.js';
import { mountGroupingDemo } from './_demo/grouping-demo.js';

const source =
  "import { mountGroupingDemo } from './_demo/grouping-demo.js';\n\n    const { kit, demo } = mountGroupingDemo(target, {\n      grouping: { hideGroupedColumns: true, groupColumnDef: { header: 'Region / Rep', width: 240 } },\n    });\n    demo.select('Display mode', [['singleColumn', 'Single column'], ['columnPerLevel', 'Column per level'], ['fullWidthRow', 'Full width row']], (mode) =>\n      kit.setDisplayMode(mode as 'singleColumn'),\n    );";

export default {
  featureId: 'GRID-A16-F07',
  title: 'Group column display modes',
  description:
    'Controls how group keys are presented. The options are a single auto-generated hierarchy column, one column per level, or keys shown inline in a full-width group row. Developers can also hide the source columns that are being grouped.',
  expectedBehavior:
    'Switch between one hierarchy column, one column per level and full width group rows, and hide the grouped source columns.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'options.grouping.displayMode (singleColumn | columnPerLevel | fullWidthRow)',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'options.grouping.hideGroupedColumns',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'options.grouping.groupColumnDef',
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
        hideGroupedColumns: true,
        groupColumnDef: { header: 'Region / Rep', width: 240 },
      },
    });
    demo.select(
      'Display mode',
      [
        ['singleColumn', 'Single column'],
        ['columnPerLevel', 'Column per level'],
        ['fullWidthRow', 'Full width row'],
      ],
      (mode) => kit.setDisplayMode(mode as 'singleColumn'),
    );
  },
} satisfies Example;
