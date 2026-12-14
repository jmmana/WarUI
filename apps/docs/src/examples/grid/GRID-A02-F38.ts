import { mountGridDemo } from './_demo/index.js';
import { GridAureliaAdapter } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, GridAureliaAdapter } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const a = new GridAureliaAdapter();\n    a.attached();\n    a.rowsChanged([{ id: 'T-1', severity: 'high' }, { id: 'T-2', severity: 'low' }, { id: 'T-3', severity: 'medium' }]);\n    const seen = [0, 1, 2].map((i) => a.bindSlot(0, i)?.severity ?? '');\n    let destroyed = 0;\n    a.bindSlot(1, 0, () => { destroyed++; });\n    a.detached();\n    const pairs: [string, string][] = [\n      ['Severity seen by slot 0', seen.join(' -> ')],\n      ['Templates created', String(a.created)],\n      ['Destroyed on detach', String(destroyed)],\n      ['Subscriptions after detach', String(a.subscriptions)],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Aurelia adapter\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A02-F38',
  title: 'Aurelia adapter',
  description:
    'Bindable rows update in place and recycled slots get the correct row.',
  expectedBehavior:
    'Slot 0 is reused for three rows with one template instance created.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'GridAureliaAdapter',
      description:
        'Aurelia adapter model: bindable rows update in place, templates follow recycling, detach cleans up.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const a = new GridAureliaAdapter();
    a.attached();
    a.rowsChanged([
      { id: 'T-1', severity: 'high' },
      { id: 'T-2', severity: 'low' },
      { id: 'T-3', severity: 'medium' },
    ]);
    const seen = [0, 1, 2].map((i) => a.bindSlot(0, i)?.severity ?? '');
    let destroyed = 0;
    a.bindSlot(1, 0, () => {
      destroyed++;
    });
    a.detached();
    const pairs: [string, string][] = [
      ['Severity seen by slot 0', seen.join(' -> ')],
      ['Templates created', String(a.created)],
      ['Destroyed on detach', String(destroyed)],
      ['Subscriptions after detach', String(a.subscriptions)],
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
      label: 'Aurelia adapter',
    });
    void demo;
  },
} satisfies Example;
