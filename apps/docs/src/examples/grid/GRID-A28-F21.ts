import { mountGridDemo } from './_demo/index.js';
import {
  benchScenarioLimits,
  validateScenarioConfig,
  scenarioShareUrl,
  scenarioFromShareUrl,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, benchScenarioLimits, validateScenarioConfig, scenarioShareUrl, scenarioFromShareUrl } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const cfg = { rows: 50_000, columns: 40, seed: 7 };\n    const pairs: [string, string][] = [\n      ['Valid config errors', JSON.stringify(validateScenarioConfig(cfg))],\n      ['Too many rows', validateScenarioConfig({ ...cfg, rows: 9_000_000 }).rows ?? ''],\n      ['Round trip', JSON.stringify(scenarioFromShareUrl(scenarioShareUrl(cfg)))],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Custom scenario builder\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A28-F21',
  title: 'Custom scenario builder',
  description:
    'Custom configs are validated with field-level errors and hard limits, and share as a link without a server.',
  expectedBehavior:
    'An oversized config shows the documented limit and a valid one round-trips through its link.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'benchScenarioLimits',
      description: 'benchScenarioLimits',
    },
    {
      kind: 'Function',
      name: 'validateScenarioConfig',
      description: 'Field-level validation with the documented hard limits.',
    },
    {
      kind: 'Function',
      name: 'scenarioShareUrl',
      description: 'Share link carrying the full config, no server storage.',
    },
    {
      kind: 'Function',
      name: 'scenarioFromShareUrl',
      description: 'Reads a config back from a share link.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const cfg = { rows: 50_000, columns: 40, seed: 7 };
    const pairs: [string, string][] = [
      ['Valid config errors', JSON.stringify(validateScenarioConfig(cfg))],
      [
        'Too many rows',
        validateScenarioConfig({ ...cfg, rows: 9_000_000 }).rows ?? '',
      ],
      [
        'Round trip',
        JSON.stringify(scenarioFromShareUrl(scenarioShareUrl(cfg))),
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
      label: 'Custom scenario builder',
    });
    void demo;
  },
} satisfies Example;
