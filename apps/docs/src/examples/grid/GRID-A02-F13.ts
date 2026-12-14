import { mountGridDemo } from './_demo/index.js';
import {
  GridSelectionControl,
  gridUseCvaAsEditor,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, GridSelectionControl, gridUseCvaAsEditor } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst c = new GridSelectionControl();\nc.writeValue(['r1']);\nconst afterWrite = c.emitted.length;\nc.setDisabledState(true);\nconst blocked = [c.select('r2', 'pointer'), c.select('r2', 'keyboard')];\nc.setDisabledState(false);\nconst allowed = c.select('r2', 'pointer');\nc.blur();\n    const pairs: [string, string][] = [\n      ['Emissions after writeValue', String(afterWrite)],\n      ['Disabled pointer / keyboard', blocked.map(String).join(' / ')],\n      ['Enabled select', String(allowed) + ' -> ' + c.selection.join(', ')],\n      ['Touched after blur', String(c.touched)],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Angular ControlValueAccessor Bindings\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A02-F13',
  title: 'Angular ControlValueAccessor Bindings',
  description:
    'The grid selection works as a form control: writeValue is silent, disabled blocks selection and blur marks it touched.',
  expectedBehavior:
    'writeValue emits nothing, a disabled control refuses selection and blur sets touched.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'GridSelectionControl',
      description: 'GridSelectionControl',
    },
    {
      kind: 'Function',
      name: 'gridUseCvaAsEditor',
      description: 'gridUseCvaAsEditor',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const c = new GridSelectionControl();
    c.writeValue(['r1']);
    const afterWrite = c.emitted.length;
    c.setDisabledState(true);
    const blocked = [c.select('r2', 'pointer'), c.select('r2', 'keyboard')];
    c.setDisabledState(false);
    const allowed = c.select('r2', 'pointer');
    c.blur();
    const pairs: [string, string][] = [
      ['Emissions after writeValue', String(afterWrite)],
      ['Disabled pointer / keyboard', blocked.map(String).join(' / ')],
      ['Enabled select', String(allowed) + ' -> ' + c.selection.join(', ')],
      ['Touched after blur', String(c.touched)],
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
      label: 'Angular ControlValueAccessor Bindings',
    });
    void demo;
  },
} satisfies Example;
