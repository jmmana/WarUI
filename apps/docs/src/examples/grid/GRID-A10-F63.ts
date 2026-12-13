import { mountGridDemo } from './_demo/index.js';
import { createGridTimeMatrix } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createGridTimeMatrix } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const m = createGridTimeMatrix();\n    m.selectPreset('workHours');\n    const pairs: [string, string][] = [\n      ['Selected cells', String(m.size)],\n      ['Wednesday 10:00', String(m.test(new Date(Date.UTC(2026, 0, 14, 10))))],\n      ['Saturday 10:00', String(m.test(new Date(Date.UTC(2026, 0, 17, 10))))],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Weekday and hour matrix\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A10-F63',
  title: 'Weekday and hour matrix',
  description:
    'A weekday by hour grid selects times and presets cover common windows.',
  expectedBehavior: 'Work hours include Wednesday 10:00 but not Saturday.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createGridTimeMatrix',
      description:
        'Weekday x hour matrix filter: selected (day, hour) cells; days 0=Sunday in the matrix zone offset.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const m = createGridTimeMatrix();
    m.selectPreset('workHours');
    const pairs: [string, string][] = [
      ['Selected cells', String(m.size)],
      ['Wednesday 10:00', String(m.test(new Date(Date.UTC(2026, 0, 14, 10))))],
      ['Saturday 10:00', String(m.test(new Date(Date.UTC(2026, 0, 17, 10))))],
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
      label: 'Weekday and hour matrix',
    });
    void demo;
  },
} satisfies Example;
