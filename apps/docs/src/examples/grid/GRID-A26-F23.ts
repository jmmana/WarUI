import { mountGridDemo } from './_demo/index.js';
import { createLineageStore } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createLineageStore } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const store = createLineageStore((_row, field) =>\n      field === 'total'\n        ? { formula: 'net + tax', dependsOn: ['net', 'tax'] }\n        : { source: 'erp' },\n    );\n    store.recordEdit('r1', 'net', { user: 'ada', at: 1, from: 10, to: 12 });\n    void store.getCellLineage('r1', 'total');\n    const pairs: [string, string][] = [\n      ['total formula', 'net + tax'],\n      ['total depends on', 'net, tax'],\n      ['net edited by', 'ada'],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Cell lineage and provenance\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A26-F23',
  title: 'Cell lineage and provenance',
  description:
    'Each cell can carry its source, transforms, formula, dependencies and edit history, loaded on demand from a lineage provider.',
  expectedBehavior:
    'A calculated cell lists its formula and the fields that feed it and user edits append to its history.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createLineageStore',
      description:
        'Creates a store with getCellLineage, recordEdit, inputsOf and a lineage requested event.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const store = createLineageStore((_row, field) =>
      field === 'total'
        ? { formula: 'net + tax', dependsOn: ['net', 'tax'] }
        : { source: 'erp' },
    );
    store.recordEdit('r1', 'net', { user: 'ada', at: 1, from: 10, to: 12 });
    void store.getCellLineage('r1', 'total');
    const pairs: [string, string][] = [
      ['total formula', 'net + tax'],
      ['total depends on', 'net, tax'],
      ['net edited by', 'ada'],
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
      label: 'Cell lineage and provenance',
    });
    void demo;
  },
} satisfies Example;
