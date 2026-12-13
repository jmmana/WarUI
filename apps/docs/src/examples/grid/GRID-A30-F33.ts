import { mountGridDemo } from './_demo/index.js';
import { validateGridConfig } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, validateGridConfig } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const issues = validateGridConfig({ rowDat: [], pageSize: -1 }, { partial: true });\n    const pairs: [string, string][] = [\n      ['Issues', issues.map((i) => i.code).join(', ')],\n      ['Suggestion', issues[0]?.suggestion ?? 'none'],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Configuration validator\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A30-F33',
  title: 'Configuration validator',
  description:
    'Unknown options get suggestions and invalid values are explained.',
  expectedBehavior:
    'A typo suggests the right option and a bad page size is rejected.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'validateGridConfig',
      description:
        'Validates a grid config and suggests the closest known option for typos.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const issues = validateGridConfig(
      { rowDat: [], pageSize: -1 },
      { partial: true },
    );
    const pairs: [string, string][] = [
      ['Issues', issues.map((i) => i.code).join(', ')],
      ['Suggestion', issues[0]?.suggestion ?? 'none'],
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
      label: 'Configuration validator',
    });
    void demo;
  },
} satisfies Example;
