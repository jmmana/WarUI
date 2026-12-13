import { mountGridDemo } from './_demo/index.js';
import { createGridFilterLink } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createGridFilterLink } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const link = createGridFilterLink<{ id: string }>({ sourceField: 'id', targetColumn: 'customerId' });\n    const f = link.mapSelectionToFilter([{ id: 'c1' }, { id: 'c2' }, { id: 'c1' }]);\n    link.clearLinkedFilter();\n    const pairs: [string, string][] = [\n      ['Linked filter', JSON.stringify(f)],\n      ['After clear', String(link.current)],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Linked filters across views\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A10-F57',
  title: 'Linked filters across views',
  description: 'Selecting rows in one grid filters another.',
  expectedBehavior: 'Selected ids become a filter and clearing removes it.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createGridFilterLink',
      description:
        'Links a selection in a source view to a filter in a target view.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const link = createGridFilterLink<{ id: string }>({
      sourceField: 'id',
      targetColumn: 'customerId',
    });
    const f = link.mapSelectionToFilter([
      { id: 'c1' },
      { id: 'c2' },
      { id: 'c1' },
    ]);
    link.clearLinkedFilter();
    const pairs: [string, string][] = [
      ['Linked filter', JSON.stringify(f)],
      ['After clear', String(link.current)],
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
      label: 'Linked filters across views',
    });
    void demo;
  },
} satisfies Example;
