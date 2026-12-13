import { mountGridDemo } from './_demo/index.js';
import { GridCrossFilters } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, GridCrossFilters } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst rows = [{ region: 'North', year: '2024' }, { region: 'South', year: '2024' }, { region: 'North', year: '2025' }];\nconst cf = new GridCrossFilters([{ field: 'year', values: ['2024'] }]);\nconst before = cf.apply(rows).length;\ncf.clickSegment('region', 'North');\nconst filtered = cf.apply(rows).length;\ncf.clearCrossFilters();\n    const pairs: [string, string][] = [\n      ['Rows with user filter', String(before)],\n      ['After clicking North', String(filtered)],\n      ['After clearCrossFilters', String(cf.apply(rows).length)],\n      ['User filter kept', JSON.stringify(cf.activeFilters)],\n      ['crossFilterChange events', String(cf.events.length)],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Cross-filter charts\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A18-F25',
  title: 'Cross-filter charts',
  description:
    'Clicking a chart segment applies a grid filter, other charts follow and clearing removes only cross-filters.',
  expectedBehavior:
    'The user filter on year survives clearing the region cross-filter.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'GridCrossFilters',
      description:
        'Cross-filters are tracked separately from user filters so clearing removes only the former.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const rows = [
      { region: 'North', year: '2024' },
      { region: 'South', year: '2024' },
      { region: 'North', year: '2025' },
    ];
    const cf = new GridCrossFilters([{ field: 'year', values: ['2024'] }]);
    const before = cf.apply(rows).length;
    cf.clickSegment('region', 'North');
    const filtered = cf.apply(rows).length;
    cf.clearCrossFilters();
    const pairs: [string, string][] = [
      ['Rows with user filter', String(before)],
      ['After clicking North', String(filtered)],
      ['After clearCrossFilters', String(cf.apply(rows).length)],
      ['User filter kept', JSON.stringify(cf.activeFilters)],
      ['crossFilterChange events', String(cf.events.length)],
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
      label: 'Cross-filter charts',
    });
    void demo;
  },
} satisfies Example;
