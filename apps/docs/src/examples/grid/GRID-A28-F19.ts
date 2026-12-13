import { mountGridDemo } from './_demo/index.js';
import {
  validateBudgetRules,
  checkBudget,
  shouldRerun,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, validateBudgetRules, checkBudget, shouldRerun } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const rule = { metric: 'sort', scenario: 'standard', maxAbsolute: 100, maxRelativeRegression: 0.1 };\n    const waiver = { metric: 'sort', reason: 'Known regression', approver: 'perf-lead', expires: '2099-01-01' };\n    const pairs: [string, string][] = [\n      ['Sort 120 ms (max 100)', checkBudget(rule, 120, 100, false)],\n      ['Sort 90 ms', checkBudget(rule, 90, 100, false)],\n      ['Waived', checkBudget(rule, 120, 100, false, [waiver], '2026-12-13')],\n      ['Rule errors', validateBudgetRules([{ metric: 'x' }]).join('; ')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"CI regression budgets\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A28-F19',
  title: 'CI regression budgets',
  description:
    'Budget rules gate absolute and significant relative regressions; waivers need a reason, approver and expiry.',
  expectedBehavior:
    'A slow sort fails, a noisy relative change passes and a waiver turns a failure into waived.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'validateBudgetRules',
      description: 'Validates a budget file; returns field-level errors.',
    },
    {
      kind: 'Function',
      name: 'checkBudget',
      description:
        'Checks one measurement; relative regression only fails on a significant change.',
    },
    {
      kind: 'Function',
      name: 'shouldRerun',
      description: 'Whether an inconclusive result should be rerun.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const rule = {
      metric: 'sort',
      scenario: 'standard',
      maxAbsolute: 100,
      maxRelativeRegression: 0.1,
    };
    const waiver = {
      metric: 'sort',
      reason: 'Known regression',
      approver: 'perf-lead',
      expires: '2099-01-01',
    };
    const pairs: [string, string][] = [
      ['Sort 120 ms (max 100)', checkBudget(rule, 120, 100, false)],
      ['Sort 90 ms', checkBudget(rule, 90, 100, false)],
      ['Waived', checkBudget(rule, 120, 100, false, [waiver], '2026-12-13')],
      ['Rule errors', validateBudgetRules([{ metric: 'x' }]).join('; ')],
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
      label: 'CI regression budgets',
    });
    void demo;
  },
} satisfies Example;
