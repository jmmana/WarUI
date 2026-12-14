import { mountGridDemo } from './_demo/index.js';
import {
  gridSwitchViewMode,
  gridSerializeViewState,
  gridRestoreViewState,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridSwitchViewMode, gridSerializeViewState, gridRestoreViewState } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst state = { grouping: ['region'], pivot: false, filters: { year: '2024' }, viewMode: 'grid' as const };\nconst cols = [{ field: 'sales', numeric: true }];\nconst bar = gridSwitchViewMode(state, 'bar', cols);\nconst back = gridSwitchViewMode(bar.state, 'grid', cols);\nconst pie2 = gridSwitchViewMode({ ...state, grouping: ['region', 'city'] }, 'pie', cols);\nconst saved = gridSerializeViewState(bar.state);\n    const pairs: [string, string][] = [\n      ['Grid to bar', bar.state.viewMode + ', filters ' + JSON.stringify(bar.state.filters)],\n      ['Back to grid', back.state.viewMode + ', grouping ' + back.state.grouping.join('/')],\n      ['Pie with two levels', pie2.message ?? ''],\n      ['Saved state', saved],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Switch view between grid and charts\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A18-F34',
  title: 'Switch view between grid and charts',
  description:
    'The view switches between grid and chart types without losing grouping, pivot or filters and explains unsupported configurations.',
  expectedBehavior:
    'Filters survive the switch and a pie over two grouping levels is refused with a message.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridSwitchViewMode',
      description:
        'Switching views keeps grouping, pivot and filters; a chart that cannot show the config gives a clear message.',
    },
    {
      kind: 'Function',
      name: 'gridSerializeViewState',
      description: 'The selected view is saved in state.',
    },
    {
      kind: 'Function',
      name: 'gridRestoreViewState',
      description: 'gridRestoreViewState',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const state = {
      grouping: ['region'],
      pivot: false,
      filters: { year: '2024' },
      viewMode: 'grid' as const,
    };
    const cols = [{ field: 'sales', numeric: true }];
    const bar = gridSwitchViewMode(state, 'bar', cols);
    const back = gridSwitchViewMode(bar.state, 'grid', cols);
    const pie2 = gridSwitchViewMode(
      { ...state, grouping: ['region', 'city'] },
      'pie',
      cols,
    );
    const saved = gridSerializeViewState(bar.state);
    const pairs: [string, string][] = [
      [
        'Grid to bar',
        bar.state.viewMode + ', filters ' + JSON.stringify(bar.state.filters),
      ],
      [
        'Back to grid',
        back.state.viewMode + ', grouping ' + back.state.grouping.join('/'),
      ],
      ['Pie with two levels', pie2.message ?? ''],
      ['Saved state', saved],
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
      label: 'Switch view between grid and charts',
    });
    void demo;
  },
} satisfies Example;
