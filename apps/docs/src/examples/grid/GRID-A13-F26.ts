import { mountGridDemo } from './_demo/index.js';
import {
  serializeFormulaEngine,
  deserializeFormulaEngine,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, serializeFormulaEngine, deserializeFormulaEngine } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const json = serializeFormulaEngine({ Sales: { A1: '=SUM(1,2)', A2: '=MARGIN(A1)' } }, { Rate: '0.19' });\n    const r = deserializeFormulaEngine(json, new Set(['SUM']));\n    const pairs: [string, string][] = [\n      ['Snapshot version', String(r.snapshot.version)],\n      ['Named expressions', JSON.stringify(r.snapshot.names)],\n      ['Errors', JSON.stringify(r.errors)],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Headless formula engine and serialization\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A13-F26',
  title: 'Headless formula engine and serialization',
  description:
    'Sheets and named expressions serialize to a versioned snapshot that restores losslessly without any DOM.',
  expectedBehavior:
    'A snapshot restores and a formula using an unregistered custom function becomes #NAME?.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'serializeFormulaEngine',
      description: 'Serializes sheets and named expressions to versioned JSON.',
    },
    {
      kind: 'Function',
      name: 'deserializeFormulaEngine',
      description:
        'Restores a snapshot; formulas using functions not registered yield #NAME?.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const json = serializeFormulaEngine(
      { Sales: { A1: '=SUM(1,2)', A2: '=MARGIN(A1)' } },
      { Rate: '0.19' },
    );
    const r = deserializeFormulaEngine(json, new Set(['SUM']));
    const pairs: [string, string][] = [
      ['Snapshot version', String(r.snapshot.version)],
      ['Named expressions', JSON.stringify(r.snapshot.names)],
      ['Errors', JSON.stringify(r.errors)],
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
      label: 'Headless formula engine and serialization',
    });
    void demo;
  },
} satisfies Example;
