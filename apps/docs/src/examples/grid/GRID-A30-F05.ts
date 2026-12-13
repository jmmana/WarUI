import { mountGridDemo } from './_demo/index.js';
import { createGridApiIndex, parseGridDocTags } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createGridApiIndex, parseGridDocTags } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const index = createGridApiIndex([\n      { name: 'rowData', summary: 'Rows shown', ...parseGridDocTags('@since 1.0') },\n      { name: 'sortModel', summary: 'Ordered by rowData', ...parseGridDocTags('@deprecated use sort') },\n    ]);\n    const pairs: [string, string][] = [\n      ['Search \"rowdata\"', index.search('rowdata').map((e) => e.name).join(', ')],\n      ['Deprecated', index.deprecated().map((e) => e.name).join(', ')],\n      ['Since of rowData', String(index.entries[0]?.since)],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Generated API reference\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A30-F05',
  title: 'Generated API reference',
  description: 'Doc comment tags feed a ranked, searchable API index.',
  expectedBehavior:
    'Search ranks exact names first and lists deprecated entries.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createGridApiIndex',
      description: 'Builds a searchable API index from doc comment tags.',
    },
    {
      kind: 'Function',
      name: 'parseGridDocTags',
      description:
        'Parses @since, @deprecated and @default tags from a doc comment body.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const index = createGridApiIndex([
      {
        name: 'rowData',
        summary: 'Rows shown',
        ...parseGridDocTags('@since 1.0'),
      },
      {
        name: 'sortModel',
        summary: 'Ordered by rowData',
        ...parseGridDocTags('@deprecated use sort'),
      },
    ]);
    const pairs: [string, string][] = [
      [
        'Search "rowdata"',
        index
          .search('rowdata')
          .map((e) => e.name)
          .join(', '),
      ],
      [
        'Deprecated',
        index
          .deprecated()
          .map((e) => e.name)
          .join(', '),
      ],
      ['Since of rowData', String(index.entries[0]?.since)],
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
      label: 'Generated API reference',
    });
    void demo;
  },
} satisfies Example;
