import { mountGridDemo } from './_demo/index.js';
import { createGridDeferredFilter } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createGridDeferredFilter } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const f = createGridDeferredFilter('open');\n    f.setDraft('closed');\n    const during = `${f.applied} / draft ${f.draft} / dirty ${String(f.dirty)}`;\n    f.cancelFilter();\n    const pairs: [string, string][] = [\n      ['While editing', during],\n      ['After cancel', `${f.applied} / draft ${f.draft} / dirty ${String(f.dirty)}`],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Deferred filter application\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A10-F36',
  title: 'Deferred filter application',
  description: 'Filter edits wait in a draft until applied or cancelled.',
  expectedBehavior: 'Cancel restores the applied filter.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createGridDeferredFilter',
      description:
        'Deferred filter application: edits go to a draft until applied or cancelled.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const f = createGridDeferredFilter('open');
    f.setDraft('closed');
    const during = `${f.applied} / draft ${f.draft} / dirty ${String(f.dirty)}`;
    f.cancelFilter();
    const pairs: [string, string][] = [
      ['While editing', during],
      [
        'After cancel',
        `${f.applied} / draft ${f.draft} / dirty ${String(f.dirty)}`,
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
      label: 'Deferred filter application',
    });
    void demo;
  },
} satisfies Example;
