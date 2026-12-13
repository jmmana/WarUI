import { mountGridDemo } from './_demo/index.js';
import { shouldPlan, createAiPlan, markPlanStep, completedPlanCommands } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet = "import { defineWarGrid, shouldPlan, createAiPlan, markPlanStep, completedPlanCommands } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    let plan = createAiPlan([\n      { text: 'Filter to Europe', commandIds: ['c1'] },\n      { text: 'Sort by revenue', commandIds: ['c2'] },\n    ]);\n    plan = markPlanStep(plan, 0, 'done');\n    const pairs: [string, string][] = [\n      ['Plan needed (auto, 2 steps)', String(shouldPlan('auto', 2))],\n      ['Step statuses', plan.map((s) => s.status).join(', ')],\n      ['Undo batch', completedPlanCommands(plan).join(', ')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"AI multi-step planning mode\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A27-F24',
  title: 'AI multi-step planning mode',
  description:
    'Plans are shown before commands run; steps are marked done or failed and completed ones undo as a batch.',
  expectedBehavior:
    'A two-step request produces a plan and stopping keeps the completed commands undoable.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'shouldPlan',
      description:
        'Whether a request needs a visible plan before commands run.',
    },
    {
      kind: 'Function',
      name: 'createAiPlan',
      description:
        'Whether a request needs a visible plan before commands run. / export function shouldPlan(mode: WarGridPlanMode, stepCount: number): boolean {   return mode === 'always' || (mode === 'auto' && stepCount > 1); }  / Creates a plan whose steps start pending.',
    },
    {
      kind: 'Function',
      name: 'markPlanStep',
      description:
        'Whether a request needs a visible plan before commands run. / export function shouldPlan(mode: WarGridPlanMode, stepCount: number): boolean {   return mode === 'always' || (mode === 'auto' && stepCount > 1); }  / Creates a plan whose steps start pending. / export function createAiPlan(steps: readonly { text: string; commandIds: readonly string[] }[]): WarGridPlanStep[] {   return steps.map((s) => ({ ...s, status: 'pending' as const })); }  / Marks one step done or failed without mutating the plan.',
    },
    {
      kind: 'Function',
      name: 'completedPlanCommands',
      description:
        'Whether a request needs a visible plan before commands run. / export function shouldPlan(mode: WarGridPlanMode, stepCount: number): boolean {   return mode === 'always' || (mode === 'auto' && stepCount > 1); }  / Creates a plan whose steps start pending. / export function createAiPlan(steps: readonly { text: string; commandIds: readonly string[] }[]): WarGridPlanStep[] {   return steps.map((s) => ({ ...s, status: 'pending' as const })); }  / Marks one step done or failed without mutating the plan. / export function markPlanStep(plan: readonly WarGridPlanStep[], index: number, status: 'done' | 'failed'): WarGridPlanStep[] {   return plan.map((s, i) => (i === index ? { ...s, status } : s)); }  / Command ids of completed steps, to undo them as one batch after stopping.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    let plan = createAiPlan([
      { text: 'Filter to Europe', commandIds: ['c1'] },
      { text: 'Sort by revenue', commandIds: ['c2'] },
    ]);
    plan = markPlanStep(plan, 0, 'done');
    const pairs: [string, string][] = [
      ['Plan needed (auto, 2 steps)', String(shouldPlan('auto', 2))],
      ['Step statuses', plan.map((s) => s.status).join(', ')],
      ['Undo batch', completedPlanCommands(plan).join(', ')],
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
      label: 'AI multi-step planning mode',
    });
    void demo;
  },
} satisfies Example;
