import { mountGridDemo } from './_demo/index.js';
import { enterpriseScenario, estimateScenarioMemoryMb, scenarioMemoryWarning } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet = "import { defineWarGrid, enterpriseScenario, estimateScenarioMemoryMb, scenarioMemoryWarning } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n\n    const pairs: [string, string][] = [\n      ['Size', `${enterpriseScenario.rows} x ${enterpriseScenario.columns}`],\n      ['Operations', enterpriseScenario.operations.join(', ')],\n      ['Memory estimate', `${estimateScenarioMemoryMb(enterpriseScenario)} MB`],\n      ['0.5 GB device', scenarioMemoryWarning(enterpriseScenario, 0.5) ?? 'no warning'],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Enterprise 100K x 100 scenario\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A28-F07',
  title: 'Enterprise 100K x 100 scenario',
  description:
    'A serializable scenario definition with pinned columns, two-key sort, two-level grouping and a memory warning.',
  expectedBehavior:
    'The definition lists its operations and a low-memory device receives a warning.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'enterpriseScenario',
      description:
        'Serializable definition of the enterprise 100K x 100 scenario.',
    },
    {
      kind: 'Function',
      name: 'estimateScenarioMemoryMb',
      description:
        'Serializable definition of the enterprise 100K x 100 scenario. / export const enterpriseScenario: WarGridBenchScenarioDef = {   id: 'enterprise-100k-100',   rows: 100_000,   columns: 100,   pinnedColumns: 2,   operations: ['render', 'sort', 'multiSort', 'filter', 'group', 'edit'],   sortKeys: 2,   groupLevels: 2, };  / Estimated memory need in MB for a rows x columns dataset.',
    },
    {
      kind: 'Function',
      name: 'scenarioMemoryWarning',
      description:
        'Serializable definition of the enterprise 100K x 100 scenario. / export const enterpriseScenario: WarGridBenchScenarioDef = {   id: 'enterprise-100k-100',   rows: 100_000,   columns: 100,   pinnedColumns: 2,   operations: ['render', 'sort', 'multiSort', 'filter', 'group', 'edit'],   sortKeys: 2,   groupLevels: 2, };  / Estimated memory need in MB for a rows x columns dataset. / export function estimateScenarioMemoryMb(def: Pick<WarGridBenchScenarioDef, 'rows' | 'columns'>, bytesPerCell = 24): number {   return Math.ceil((def.rows  def.columns  bytesPerCell) / 1_048_576); }  / Pre-run warning when the device hint is below the estimate.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {

    const pairs: [string, string][] = [
      ['Size', `${enterpriseScenario.rows} x ${enterpriseScenario.columns}`],
      ['Operations', enterpriseScenario.operations.join(', ')],
      ['Memory estimate', `${estimateScenarioMemoryMb(enterpriseScenario)} MB`],
      ['0.5 GB device', scenarioMemoryWarning(enterpriseScenario, 0.5) ?? 'no warning'],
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
      label: 'Enterprise 100K x 100 scenario',
    });
    void demo;
  },
} satisfies Example;
