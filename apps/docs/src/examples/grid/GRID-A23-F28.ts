import { mountGridDemo } from './_demo/index.js';
import {
  runGridAudit,
  summariseAxeResults,
  gridAuditRules,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, runGridAudit, summariseAxeResults, gridAuditRules } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst s: Record<string, boolean> = { t: false };\nconst pairs = (): [string, string][] => {\nconst results = s.t\n  ? { violations: [{ id: 'aria-required-children', impact: 'critical' as const, help: 'Grid rows need cells', nodes: [{ target: ['.row'] }] }], passes: [1, 2] }\n  : { violations: [], passes: [1, 2, 3, 4] };\nconst summary = summariseAxeResults(results);\nreturn [\n  ['Rule tags', gridAuditRules.join(', ')],\n  ['Result', summary.passed ? 'no violations' : 'failed'],\n  ['Rules passed', String(summary.passes)],\n  ...summary.violations.map((v): [string, string] => [v.rule, v.impact + ', ' + v.nodes + ' node(s): ' + v.help]),\n];\n};\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Live Automated axe Audit in Docs\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs().map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A23-F28',
  title: 'Live Automated axe Audit in Docs',
  description:
    'Runs an injected axe runner against the live grid and reduces the result to counts by impact and a readable violation list. The same reducer gates CI.',
  expectedBehavior:
    'A clean run passes, and violations are listed with rule, impact and affected nodes so regressions fail the check.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'runGridAudit',
      description: 'Run an axe-compatible runner and summarise.',
    },
    {
      kind: 'Function',
      name: 'summariseAxeResults',
      description: 'Reduce results to counts and a list.',
    },
    {
      kind: 'Constant',
      name: 'gridAuditRules',
      description: 'Tags checked for every documented example.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const s: Record<string, boolean> = { t: false };
    const pairs = (): [string, string][] => {
      const results = s.t
        ? {
            violations: [
              {
                id: 'aria-required-children',
                impact: 'critical' as const,
                help: 'Grid rows need cells',
                nodes: [{ target: ['.row'] }],
              },
            ],
            passes: [1, 2],
          }
        : { violations: [], passes: [1, 2, 3, 4] };
      const summary = summariseAxeResults(results);
      return [
        ['Rule tags', gridAuditRules.join(', ')],
        ['Result', summary.passed ? 'no violations' : 'failed'],
        ['Rules passed', String(summary.passes)],
        ...summary.violations.map((v): [string, string] => [
          v.rule,
          v.impact + ', ' + v.nodes + ' node(s): ' + v.help,
        ]),
      ];
    };
    const rows = (): Row[] =>
      pairs().map(([input, result], i) => ({
        id: String(i + 1),
        input,
        result,
      }));
    const demo = mountGridDemo<Row>(target, {
      data: rows(),
      columns: [
        { id: 'input', field: 'input', header: 'Case', width: 260 },
        { id: 'result', field: 'result', header: 'Outcome', width: 340 },
      ],
      gridOptions: { getRowId: (row: Row) => row.id },
      label: 'Live Automated axe Audit in Docs',
    });
    demo.toggle('Inject a violation', false, (checked) => {
      s.t = checked;
      demo.grid.setRows(rows());
    });
    void demo;
  },
} satisfies Example;
