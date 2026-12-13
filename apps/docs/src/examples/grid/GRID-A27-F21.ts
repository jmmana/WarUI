import { mountGridDemo } from './_demo/index.js';
import { decideAiChatCommand } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, decideAiChatCommand } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const o = { enabled: true, scopes: ['view'] };\n    const pairs: [string, string][] = [\n      ['Sort (view)', decideAiChatCommand(o, { op: 'sort', scope: 'view', mutates: false }).status],\n      ['Edit (data)', decideAiChatCommand(o, { op: 'edit', scope: 'data', mutates: true }).status],\n      ['Disabled', decideAiChatCommand({ scopes: [] }, { op: 'sort', scope: 'view', mutates: false }).status],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"AI chat assistant panel\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A27-F21',
  title: 'AI chat assistant panel',
  description:
    'The assistant panel gates every command by enabled flag, granted scopes and user confirmation.',
  expectedBehavior:
    'Disabled shows nothing, out-of-scope commands are refused and mutations need confirmation.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'decideAiChatCommand',
      description:
        'Decides whether an assistant command may run given enabled flag, scopes and confirmation.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const o = { enabled: true, scopes: ['view'] };
    const pairs: [string, string][] = [
      [
        'Sort (view)',
        decideAiChatCommand(o, { op: 'sort', scope: 'view', mutates: false })
          .status,
      ],
      [
        'Edit (data)',
        decideAiChatCommand(o, { op: 'edit', scope: 'data', mutates: true })
          .status,
      ],
      [
        'Disabled',
        decideAiChatCommand(
          { scopes: [] },
          { op: 'sort', scope: 'view', mutates: false },
        ).status,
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
      label: 'AI chat assistant panel',
    });
    void demo;
  },
} satisfies Example;
