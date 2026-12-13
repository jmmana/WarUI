import { mountGridDemo } from './_demo/index.js';
import { layoutGridChips, toggleGridChip } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, layoutGridChips, toggleGridChip } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const tags = ['urgent', 'billing', 'vip', 'eu', 'beta'];\n    const l = layoutGridChips(tags, 3);\n    const pairs: [string, string][] = [\n      ['Visible', l.visible.join(', ')],\n      ['Overflow', `+${l.overflow}`],\n      ['Toggle \"eu\" off', toggleGridChip(tags, 'eu').join(', ')],\n      ['Add unknown \"zzz\"', String(toggleGridChip(tags, 'zzz', tags).length)],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Chip-list cells\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A07-F40',
  title: 'Chip-list cells',
  description:
    'Multi-value cells show chips with an overflow count and toggle values.',
  expectedBehavior:
    'Extra chips collapse into +N and unknown options are rejected.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'layoutGridChips',
      description:
        'Splits chip-list values into visible chips and an overflow count.',
    },
    {
      kind: 'Function',
      name: 'toggleGridChip',
      description:
        'Multi-value editing: toggles a chip and restricts it to the options when given.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const tags = ['urgent', 'billing', 'vip', 'eu', 'beta'];
    const l = layoutGridChips(tags, 3);
    const pairs: [string, string][] = [
      ['Visible', l.visible.join(', ')],
      ['Overflow', `+${l.overflow}`],
      ['Toggle "eu" off', toggleGridChip(tags, 'eu').join(', ')],
      ['Add unknown "zzz"', String(toggleGridChip(tags, 'zzz', tags).length)],
    ];
    const tableRows: Row[] = pairs.map(([input, result], i) => ({
      id: String(i + 1),
      input,
      result,
    }));
    const demo = mountGridDemo<Row>(target, {
      data: tableRows,
      columns: [
        { id: 'input', field: 'input', header: 'Case', width: 260 },
        { id: 'result', field: 'result', header: 'Outcome', width: 340 },
      ],
      gridOptions: { getRowId: (row: Row) => row.id },
      label: 'Chip-list cells',
    });
    void demo;
  },
} satisfies Example;
