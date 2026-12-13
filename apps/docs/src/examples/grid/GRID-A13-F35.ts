import { mountGridDemo } from './_demo/index.js';
import { createAsyncFormulaCell } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createAsyncFormulaCell } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const resolvers: ((v: string) => void)[] = [];\n    const cell = createAsyncFormulaCell(() => new Promise<string>((r) => resolvers.push(r)));\n    const p1 = cell.setInput('one');\n    const pendingValue = cell.state.value;\n    const p2 = cell.setInput('two');\n    resolvers[1]?.('second');\n    resolvers[0]?.('first');\n    await Promise.all([p1, p2]);\n    const pairs: [string, string][] = [\n      ['While waiting', pendingValue],\n      ['Final value', cell.state.value],\n      ['State', cell.state.state],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Async service-backed formula functions\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A13-F35',
  title: 'Async service-backed formula functions',
  description:
    'Async functions show a pending value, abort superseded requests, ignore late results and map failures to an error value.',
  expectedBehavior:
    'The second input wins even when the first answer arrives later.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createAsyncFormulaCell',
      description:
        'Async formula function cell: aborts the previous request on change and ignores late results.',
    },
  ],
  sources: gridSources(snippet),
  async render(target) {
    const resolvers: ((v: string) => void)[] = [];
    const cell = createAsyncFormulaCell(
      () => new Promise<string>((r) => resolvers.push(r)),
    );
    const p1 = cell.setInput('one');
    const pendingValue = cell.state.value;
    const p2 = cell.setInput('two');
    resolvers[1]?.('second');
    resolvers[0]?.('first');
    await Promise.all([p1, p2]);
    const pairs: [string, string][] = [
      ['While waiting', pendingValue],
      ['Final value', cell.state.value],
      ['State', cell.state.state],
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
      label: 'Async service-backed formula functions',
    });
    void demo;
  },
} satisfies Example;
