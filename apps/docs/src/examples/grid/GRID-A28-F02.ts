import { mountGridDemo } from './_demo/index.js';
import { collectGridBenchEnvironment } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, collectGridBenchEnvironment } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const env = collectGridBenchEnvironment({ cores: () => 8, deviceMemory: () => undefined }, { browser: 'Custom build' });\n    const pairs: [string, string][] = Object.entries(env).map(([k, f]) => [k, `${f.value} (${f.provenance})`]);\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Environment metadata capture\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A28-F02',
  title: 'Environment metadata capture',
  description:
    'Each environment field records where it came from and unavailable APIs never throw.',
  expectedBehavior:
    'Detected, unavailable and user-entered values are labelled.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'collectGridBenchEnvironment',
      description:
        'Collects environment fields from an injectable source; missing APIs become unavailable and never throw.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const env = collectGridBenchEnvironment(
      { cores: () => 8, deviceMemory: () => undefined },
      { browser: 'Custom build' },
    );
    const pairs: [string, string][] = Object.entries(env).map(([k, f]) => [
      k,
      `${f.value} (${f.provenance})`,
    ]);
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
      label: 'Environment metadata capture',
    });
    void demo;
  },
} satisfies Example;
