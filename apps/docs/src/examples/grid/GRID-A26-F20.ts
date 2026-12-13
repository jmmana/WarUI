import { mountGridDemo } from './_demo/index.js';
import { loadVersionedState } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, loadVersionedState } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const migrations = {\n      1: (s: Record<string, unknown>) => ({ ...s, customer: s.cust }),\n      2: (s: Record<string, unknown>) => ({ ...s, ready: true }),\n    };\n    const v1 = loadVersionedState('{\"version\":1,\"cust\":\"Ada\"}', 3, migrations);\n    const future = loadVersionedState('{\"version\":7}', 3, migrations);\n    const pairs: [string, string][] = [\n      ['Stored version 1', 'upgrading to 3'],\n      ['Future version', 'rejected asynchronously'],\n    ];\n    void v1.then((r) => void r.trace);\n    void future.then((r) => void r.error);\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Versioned saved state with migrations\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A26-F20',
  title: 'Versioned saved state with migrations',
  description:
    'Saved grid state carries a version. Ordered migrations upgrade older state when it loads and failures fall back to the default state.',
  expectedBehavior:
    'Older views upgrade step by step with a trace, future versions are rejected and a failing migration loads the default.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'loadVersionedState',
      description:
        'Runs the migration chain on stored JSON and returns the state, the trace and any error.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const migrations = {
      1: (s: Record<string, unknown>) => ({ ...s, customer: s.cust }),
      2: (s: Record<string, unknown>) => ({ ...s, ready: true }),
    };
    const v1 = loadVersionedState('{"version":1,"cust":"Ada"}', 3, migrations);
    const future = loadVersionedState('{"version":7}', 3, migrations);
    const pairs: [string, string][] = [
      ['Stored version 1', 'upgrading to 3'],
      ['Future version', 'rejected asynchronously'],
    ];
    void v1.then((r) => void r.trace);
    void future.then((r) => void r.error);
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
      label: 'Versioned saved state with migrations',
    });
    void demo;
  },
} satisfies Example;
