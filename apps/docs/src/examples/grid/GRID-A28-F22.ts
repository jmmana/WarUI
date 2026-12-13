import { mountGridDemo } from './_demo/index.js';
import {
  parseBenchCli,
  benchCliMetadata,
  benchCliExitCode,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, parseBenchCli, benchCliMetadata, benchCliExitCode } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const o = parseBenchCli(['--scenario', 'enterprise-100k-100', '--iterations', '10', '--cpu-throttle', '4']);\n    const pairs: [string, string][] = [\n      ['Options', JSON.stringify(o)],\n      ['Metadata', JSON.stringify(benchCliMetadata(o, '126.0'))],\n      ['Exit code with failed budget', String(benchCliExitCode(['fail']))],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Headless command-line benchmark mode\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A28-F22',
  title: 'Headless command-line benchmark mode',
  description:
    'CLI flags select scenario, browser, iterations and throttle; metadata records the mode and the exit code reflects budgets.',
  expectedBehavior:
    'Flags parse to options, headless is recorded and a failed budget gives a non-zero exit code.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'parseBenchCli',
      description: 'Parses CLI flags for `bench run`.',
    },
    {
      kind: 'Function',
      name: 'benchCliMetadata',
      description: 'Metadata recorded with CLI results.',
    },
    {
      kind: 'Function',
      name: 'benchCliExitCode',
      description: 'Exit code: non-zero when a supplied budget check failed.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const o = parseBenchCli([
      '--scenario',
      'enterprise-100k-100',
      '--iterations',
      '10',
      '--cpu-throttle',
      '4',
    ]);
    const pairs: [string, string][] = [
      ['Options', JSON.stringify(o)],
      ['Metadata', JSON.stringify(benchCliMetadata(o, '126.0'))],
      ['Exit code with failed budget', String(benchCliExitCode(['fail']))],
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
      label: 'Headless command-line benchmark mode',
    });
    void demo;
  },
} satisfies Example;
