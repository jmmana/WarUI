import { mountGridDemo } from './_demo/index.js';
import { createGridInteractionRecorder } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createGridInteractionRecorder } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const rec = createGridInteractionRecorder();\n    rec.pointer('cell-1-name', 'dblclick');\n    rec.keyboard('cell-1-name', 'Enter');\n    const pairs: [string, string][] = [\n      ['Steps', String(rec.steps.length)],\n      ['Exported', rec.exportTest('edit a cell').split('\\n').length + ' lines'],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Recorded interactions\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A30-F14',
  title: 'Recorded interactions',
  description: 'Clicks and keys are captured and exported as a test.',
  expectedBehavior: 'The export lists steps in order.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createGridInteractionRecorder',
      description: 'Records user interactions and exports them as a test body.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const rec = createGridInteractionRecorder();
    rec.pointer('cell-1-name', 'dblclick');
    rec.keyboard('cell-1-name', 'Enter');
    const pairs: [string, string][] = [
      ['Steps', String(rec.steps.length)],
      ['Exported', rec.exportTest('edit a cell').split('\n').length + ' lines'],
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
      label: 'Recorded interactions',
    });
    void demo;
  },
} satisfies Example;
