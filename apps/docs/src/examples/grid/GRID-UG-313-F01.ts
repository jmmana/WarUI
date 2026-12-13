import { mountGridDemo } from './_demo/index.js';
import { migrateGridInterpolation } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, migrateGridInterpolation } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n\n    const pairs: [string, string][] = [\n      ['Default symbols', migrateGridInterpolation('<b>{{COL_FIELD}}</b> {{ row.entity.name }}').template],\n      ['Custom [[ ]] symbols', migrateGridInterpolation('[[ grid.appScope.fmt ]]', { start: '[[', end: ']]' }).template],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"AngularJS interpolation migration\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-UG-313-F01',
  title: 'AngularJS interpolation migration',
  description:
    'Template expressions with default or custom symbols convert to renderer expressions.',
  expectedBehavior: 'ui-grid names map to value, row and context.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'migrateGridInterpolation',
      description:
        'Rewrites AngularJS-style {{ expr }} template interpolation (with custom symbols) into WarGrid renderer expressions.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const pairs: [string, string][] = [
      [
        'Default symbols',
        migrateGridInterpolation('<b>{{COL_FIELD}}</b> {{ row.entity.name }}')
          .template,
      ],
      [
        'Custom [[ ]] symbols',
        migrateGridInterpolation('[[ grid.appScope.fmt ]]', {
          start: '[[',
          end: ']]',
        }).template,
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
      label: 'AngularJS interpolation migration',
    });
    void demo;
  },
} satisfies Example;
