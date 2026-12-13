import { mountGridDemo } from './_demo/index.js';
import {
  getGridMatchScore,
  rankGridSearchResults,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, getGridMatchScore, rankGridSearchResults } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const rows = [{ name: 'Joanna' }, { name: 'Ann' }, { name: 'Zed' }, { name: 'Annabel' }, { name: 'Mary Ann' }];\n    const pairs: [string, string][] = [\n      ['Ranked for \"ann\"', rankGridSearchResults(rows, 'ann', ['name']).map((r) => r.name).join(', ')],\n      ['Score \"Ann\"', String(getGridMatchScore('Ann', 'ann'))],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Relevance-ranked search\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A10-F60',
  title: 'Relevance-ranked search',
  description:
    'Results rank exact matches above prefixes, word starts and substrings.',
  expectedBehavior: 'The best match leads and non-matches drop out.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'getGridMatchScore',
      description:
        'Scores a text against a query: exact > prefix > word start > substring; shorter texts rank higher on ties.',
    },
    {
      kind: 'Function',
      name: 'rankGridSearchResults',
      description:
        'Ranks rows by best score over the given fields; zero scores drop out and ties keep the original order.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const rows = [
      { name: 'Joanna' },
      { name: 'Ann' },
      { name: 'Zed' },
      { name: 'Annabel' },
      { name: 'Mary Ann' },
    ];
    const pairs: [string, string][] = [
      [
        'Ranked for "ann"',
        rankGridSearchResults(rows, 'ann', ['name'])
          .map((r) => r.name)
          .join(', '),
      ],
      ['Score "Ann"', String(getGridMatchScore('Ann', 'ann'))],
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
      label: 'Relevance-ranked search',
    });
    void demo;
  },
} satisfies Example;
