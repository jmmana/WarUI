import { mountGridDemo } from './_demo/index.js';
import { probeAiQuery } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, probeAiQuery } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const r = await probeAiQuery(\n      (e) => Promise.resolve(e ? 'select 1' : 'selec 1'),\n      (sql) => (sql === 'select 1' ? Promise.resolve() : Promise.reject(new Error('syntax error'))),\n    );\n    const pairs: [string, string][] = [\n      ['Result', r.ok ? `ok after ${r.attempts} attempts: ${r.sql}` : r.lastError],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"AI query probe with error feedback\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A27-F40',
  title: 'AI query probe with error feedback',
  description:
    'Generated SQL is probed with a limit and failures feed back to the generator until the retry limit.',
  expectedBehavior:
    'A failing first query is fixed on retry and persistent failures show the last error.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'probeAiQuery',
      description:
        'Probes generated SQL with a row limit, feeding errors back to the generator up to maxRetries.',
    },
  ],
  sources: gridSources(snippet),
  async render(target) {
    const r = await probeAiQuery(
      (e) => Promise.resolve(e ? 'select 1' : 'selec 1'),
      (sql) =>
        sql === 'select 1'
          ? Promise.resolve()
          : Promise.reject(new Error('syntax error')),
    );
    const pairs: [string, string][] = [
      [
        'Result',
        r.ok ? `ok after ${r.attempts} attempts: ${r.sql}` : r.lastError,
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
      label: 'AI query probe with error feedback',
    });
    void demo;
  },
} satisfies Example;
