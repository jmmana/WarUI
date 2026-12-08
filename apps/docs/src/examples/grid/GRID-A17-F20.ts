import type { Example } from '../../lib/examples.js';
import { mountTreeDemo } from './_demo/tree-demo.js';

const source =
  "import { mountTreeDemo } from './_demo/tree-demo.js';\n\n    let onlyExpanded = false;\n    const { kit, demo } = mountTreeDemo(target);\n    const out = demo.code('Export');\n    let format: 'indent' | 'levelColumn' | 'pathColumn' | 'nested' = 'indent';\n    const run = () => (out.textContent = kit.exportData({ format, onlyExpanded }).split(/\\r?\\n/).slice(0, 14).join('\\n'));\n    demo.select('Format', [['indent', 'Indented'], ['levelColumn', 'Level column'], ['pathColumn', 'Path column'], ['nested', 'Nested JSON']], (value) => {\n      format = value as typeof format;\n      run();\n    });\n    demo.toggle('Only expanded', false, (on) => {\n      onlyExpanded = on;\n      run();\n    });\n    run();";

export default {
  featureId: 'GRID-A17-F20',
  title: 'Exporting tree data with hierarchy',
  description:
    'Exports tree data to CSV or JSON while preserving the hierarchy. Options include an indented label, a level column, a path column or nested JSON, with a choice of expanded-only or all rows. Exported data then remains meaningful outside the grid.',
  expectedBehavior:
    'Export the tree as indented, level, path or nested JSON, with all rows or only the open ones.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'exportCsv',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'exportJson',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: "treeExportFormat ('indent' | 'levelColumn' | 'pathColumn' | 'nested')",
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'exportOnlyExpanded',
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
    let onlyExpanded = false;
    const { kit, demo } = mountTreeDemo(target);
    const out = demo.code('Export');
    let format: 'indent' | 'levelColumn' | 'pathColumn' | 'nested' = 'indent';
    const run = () =>
      (out.textContent = kit
        .exportData({ format, onlyExpanded })
        .split(/\r?\n/)
        .slice(0, 14)
        .join('\n'));
    demo.select(
      'Format',
      [
        ['indent', 'Indented'],
        ['levelColumn', 'Level column'],
        ['pathColumn', 'Path column'],
        ['nested', 'Nested JSON'],
      ],
      (value) => {
        format = value as typeof format;
        run();
      },
    );
    demo.toggle('Only expanded', false, (on) => {
      onlyExpanded = on;
      run();
    });
    run();
  },
} satisfies Example;
