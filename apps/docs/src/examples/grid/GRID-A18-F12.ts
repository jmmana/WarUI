import { mountGridDemo } from './_demo/index.js';
import {
  gridPivotStateVersion,
  gridGetPivotState,
  gridSetPivotState,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridPivotStateVersion, gridGetPivotState, gridSetPivotState } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst saved = gridGetPivotState({ rows: ['region'], columns: ['year'], values: [{ field: 'sales', aggFunc: 'sum' }], sortBy: { by: 'value', direction: 'desc' } });\nconst restored = gridSetPivotState({ ...saved });\nconst migrated = gridSetPivotState({ version: 1, rowFields: ['region'], columnFields: ['year'], values: [], legacyFlag: true });\nlet rejected = '';\ntry { gridSetPivotState({ version: 99 }); } catch (e) { rejected = (e as Error).message; }\n    const pairs: [string, string][] = [\n      ['Saved state', JSON.stringify(saved)],\n      ['Idempotent', String(JSON.stringify(restored.state) === JSON.stringify(saved))],\n      ['Migrated from v1', JSON.stringify(migrated.state.rows) + ' / ' + JSON.stringify(migrated.state.columns)],\n      ['Warnings', migrated.warnings.join('; ')],\n      ['Newer version', rejected],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Pivot State Save and Restore\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A18-F12',
  title: 'Pivot State Save and Restore',
  description:
    'Pivot state serializes the configuration only, is versioned, migrates old versions and skips unknown fields with a warning.',
  expectedBehavior:
    'Restoring the saved state is idempotent and an old version is migrated.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridPivotStateVersion',
      description: 'gridPivotStateVersion',
    },
    {
      kind: 'Function',
      name: 'gridGetPivotState',
      description: 'The state contains no row data.',
    },
    {
      kind: 'Function',
      name: 'gridSetPivotState',
      description:
        'Restores state: migrates version 1 (rowFields/columnFields), rejects newer, skips unknown fields with a warning.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const saved = gridGetPivotState({
      rows: ['region'],
      columns: ['year'],
      values: [{ field: 'sales', aggFunc: 'sum' }],
      sortBy: { by: 'value', direction: 'desc' },
    });
    const restored = gridSetPivotState({ ...saved });
    const migrated = gridSetPivotState({
      version: 1,
      rowFields: ['region'],
      columnFields: ['year'],
      values: [],
      legacyFlag: true,
    });
    let rejected = '';
    try {
      gridSetPivotState({ version: 99 });
    } catch (e) {
      rejected = (e as Error).message;
    }
    const pairs: [string, string][] = [
      ['Saved state', JSON.stringify(saved)],
      [
        'Idempotent',
        String(JSON.stringify(restored.state) === JSON.stringify(saved)),
      ],
      [
        'Migrated from v1',
        JSON.stringify(migrated.state.rows) +
          ' / ' +
          JSON.stringify(migrated.state.columns),
      ],
      ['Warnings', migrated.warnings.join('; ')],
      ['Newer version', rejected],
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
      label: 'Pivot State Save and Restore',
    });
    void demo;
  },
} satisfies Example;
