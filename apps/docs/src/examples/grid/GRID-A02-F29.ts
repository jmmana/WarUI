import { mountGridDemo } from './_demo/index.js';
import { GridLightningComponent } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, GridLightningComponent } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const log: string[] = [];\n    const mk = (name: string) => new GridLightningComponent({ addEventListener: () => undefined, removeEventListener: () => undefined, dispatch: (_t, d) => { log.push(name + ': ' + d.key + ' -> ' + d.status); } });\n    const a = mk('A'); const b = mk('B');\n    a.rows = [{ key: 'C-2', status: 'New' }, { key: 'C-1', status: 'New' }];\n    b.rows = [{ key: 'C-9', status: 'Open' }];\n    a.connectedCallback(); a.disconnectedCallback(); a.connectedCallback();\n    a.sort('key'); a.edit('C-1', 'Submitted');\n    const pairs: [string, string][] = [\n      ['Component A order', a.rows.map((r) => r.key).join(', ')],\n      ['Component B order', b.rows.map((r) => r.key).join(', ')],\n      ['Events', log.join(' | ')],\n      ['Active listeners on A', String(a.listeners)],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Salesforce Lightning component\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A02-F29',
  title: 'Salesforce Lightning component',
  description:
    'Edits dispatch one gridchange event; siblings are independent; reconnect is clean.',
  expectedBehavior:
    'Two components, one event log, one active listener after reconnect.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'GridLightningComponent',
      description:
        'Lightning-style component model: rows/columns properties, one `gridchange` event per edit, reconnect safe.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const log: string[] = [];
    const mk = (name: string) =>
      new GridLightningComponent({
        addEventListener: () => undefined,
        removeEventListener: () => undefined,
        dispatch: (_t, d) => {
          log.push(name + ': ' + d.key + ' -> ' + d.status);
        },
      });
    const a = mk('A');
    const b = mk('B');
    a.rows = [
      { key: 'C-2', status: 'New' },
      { key: 'C-1', status: 'New' },
    ];
    b.rows = [{ key: 'C-9', status: 'Open' }];
    a.connectedCallback();
    a.disconnectedCallback();
    a.connectedCallback();
    a.sort('key');
    a.edit('C-1', 'Submitted');
    const pairs: [string, string][] = [
      ['Component A order', a.rows.map((r) => r.key).join(', ')],
      ['Component B order', b.rows.map((r) => r.key).join(', ')],
      ['Events', log.join(' | ')],
      ['Active listeners on A', String(a.listeners)],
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
      label: 'Salesforce Lightning component',
    });
    void demo;
  },
} satisfies Example;
