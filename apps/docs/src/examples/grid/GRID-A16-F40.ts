import { mountGridDemo } from './_demo/index.js';
import { gridJoinDistinct } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridJoinDistinct } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst tags = ['zeta', 'alpha', 'beta', 'alpha', 'gamma'];\n    const pairs: [string, string][] = [\n      ['Default', gridJoinDistinct(tags)],\n      ['Max 2', gridJoinDistinct(tags, { joinMaxLength: 2 })],\n      ['Separator |', gridJoinDistinct(tags, { joinSeparator: ' | ' })],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Concatenated distinct values aggregate\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A16-F40',
  title: 'Concatenated distinct values aggregate',
  description:
    'Distinct values are sorted with locale collation, joined and cut with a +N more marker.',
  expectedBehavior:
    'The cut list ends with +N more and the separator is configurable.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridJoinDistinct',
      description:
        "Distinct values sorted with locale collation, cut with '+N more' when over the maximum length.",
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const tags = ['zeta', 'alpha', 'beta', 'alpha', 'gamma'];
    const pairs: [string, string][] = [
      ['Default', gridJoinDistinct(tags)],
      ['Max 2', gridJoinDistinct(tags, { joinMaxLength: 2 })],
      ['Separator |', gridJoinDistinct(tags, { joinSeparator: ' | ' })],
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
      label: 'Concatenated distinct values aggregate',
    });
    void demo;
  },
} satisfies Example;
