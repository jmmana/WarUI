import { mountGridDemo } from './_demo/index.js';
import { paginateWithBreaks, pageLabels } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, paginateWithBreaks, pageLabels } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst names = ['Ada', 'Alan', 'Bea', 'Bob', 'Cy', 'Dan', 'Dee'];\nconst byLetter = (row: string, previous: string) => row[0] !== previous[0];\nconst pages = paginateWithBreaks(names, byLetter);\nconst filtered = paginateWithBreaks(names.filter((n) => n[0] !== 'B'), byLetter);\nconst pairs: [string, string][] = [\n  ['Sizes [2, 3]', paginateWithBreaks(names, [2, 3]).map((p) => p.join('+')).join(' | ')],\n  ['One page per letter', pages.map((p) => p.join('+')).join(' | ')],\n  ['Page labels', pageLabels(pages, (_index, first) => first[0]).join(', ')],\n  ['Without the B names', pageLabels(filtered, (_index, first) => first[0]).join(', ')],\n];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Variable-size custom pages\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A19-F40',
  title: 'Variable-size custom pages',
  description:
    'Pages break at a list of sizes or where a function says, with labels such as A, B, C instead of numbers.',
  expectedBehavior:
    'Pages break exactly where specified, labels come from the callback, and breaks are recomputed after filtering.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'paginateWithBreaks',
      description: 'Splits rows by pageBreaks.',
    },
    {
      kind: 'Function',
      name: 'pageLabels',
      description: 'Labels pages from pageLabel.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const names = ['Ada', 'Alan', 'Bea', 'Bob', 'Cy', 'Dan', 'Dee'];
    const byLetter = (row: string, previous: string) => row[0] !== previous[0];
    const pages = paginateWithBreaks(names, byLetter);
    const filtered = paginateWithBreaks(
      names.filter((n) => n[0] !== 'B'),
      byLetter,
    );
    const pairs: [string, string][] = [
      [
        'Sizes [2, 3]',
        paginateWithBreaks(names, [2, 3])
          .map((p) => p.join('+'))
          .join(' | '),
      ],
      ['One page per letter', pages.map((p) => p.join('+')).join(' | ')],
      [
        'Page labels',
        pageLabels(pages, (_index, first) => first[0]).join(', '),
      ],
      [
        'Without the B names',
        pageLabels(filtered, (_index, first) => first[0]).join(', '),
      ],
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
      label: 'Variable-size custom pages',
    });
    void demo;
  },
} satisfies Example;
