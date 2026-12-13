import { mountGridDemo } from './_demo/index.js';
import { mapVueEditableGridProps } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, mapVueEditableGridProps } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const r = mapVueEditableGridProps({ items: [], fields: [], editable: true, zebra: true });\n    const pairs: [string, string][] = [\n      ['Options', Object.keys(r.options).join(', ')],\n      ['Unmapped', r.unmapped.join(', ')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"vue-editable-grid compatibility\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A30-F27',
  title: 'vue-editable-grid compatibility',
  description:
    'Legacy props map onto WarGrid options with unmapped props listed.',
  expectedBehavior: 'Known props translate and the rest are reported.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'mapVueEditableGridProps',
      description:
        'Maps vue-editable-grid props to WarGrid options; unmapped props are reported.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const r = mapVueEditableGridProps({
      items: [],
      fields: [],
      editable: true,
      zebra: true,
    });
    const pairs: [string, string][] = [
      ['Options', Object.keys(r.options).join(', ')],
      ['Unmapped', r.unmapped.join(', ')],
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
      label: 'vue-editable-grid compatibility',
    });
    void demo;
  },
} satisfies Example;
