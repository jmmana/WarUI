import { mountGridDemo } from './_demo/index.js';
import { agentPayloadAllowed, planAgentCommands } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet = "import { defineWarGrid, agentPayloadAllowed, planAgentCommands } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const plan = planAgentCommands(\n      [\n        { op: 'hideColumn', scope: 'view' },\n        { op: 'total', scope: 'data' },\n      ],\n      ['view', 'layout', 'style'],\n    );\n    const pairs: [string, string][] = [\n      ['Rows in payload', String(agentPayloadAllowed({ rows: [{ a: 1 }] }, 'schemaOnly'))],\n      ['Allowed', plan.allowed.join(', ')],\n      ['Needs clarification', plan.clarify.join(', ')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"AI agent that configures views and dashboards\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A27-F34',
  title: 'AI agent that configures views and dashboards',
  description:
    'In schema-only mode the agent gets no row values and can only run view, layout and style commands.',
  expectedBehavior:
    'Row payloads are blocked and data commands ask for clarification.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'agentPayloadAllowed',
      description:
        'In schema-only mode, rejects any payload that contains row values.',
    },
    {
      kind: 'Function',
      name: 'planAgentCommands',
      description:
        'In schema-only mode, rejects any payload that contains row values. / export function agentPayloadAllowed(payload: { schema?: unknown; rows?: readonly unknown[] }, mode: 'schemaOnly' | 'full'): boolean {   return mode === 'full' || !payload.rows || payload.rows.length === 0; }  / Filters commands to the agent scopes and flags the ones needing data values.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const plan = planAgentCommands(
      [
        { op: 'hideColumn', scope: 'view' },
        { op: 'total', scope: 'data' },
      ],
      ['view', 'layout', 'style'],
    );
    const pairs: [string, string][] = [
      ['Rows in payload', String(agentPayloadAllowed({ rows: [{ a: 1 }] }, 'schemaOnly'))],
      ['Allowed', plan.allowed.join(', ')],
      ['Needs clarification', plan.clarify.join(', ')],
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
      label: 'AI agent that configures views and dashboards',
    });
    void demo;
  },
} satisfies Example;
