import { mountGridDemo } from './_demo/index.js';
import { createGridPicker } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createGridPicker } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst countries = [\n  { id: 'es', name: 'Spain', code: 'ESP' },\n  { id: 'mx', name: 'Mexico', code: 'MEX' },\n  { id: 'fr', name: 'France', code: 'FRA' },\n];\nconst picker = createGridPicker({\n  pickerColumns: [{ id: 'name' }, { id: 'code' }],\n  pickerData: countries,\n  valueField: 'id',\n  displayField: 'name',\n});\nconst found = await picker.filter('fra');\npicker.press('Enter');\nconst pairs: [string, string][] = [\n  ['Filter \"fra\"', found.map((c) => c.name).join(', ')],\n  ['Stored value', picker.value().join(', ')],\n  ['Cell shows', picker.display(picker.value()[0])],\n  ['Missing value gone', picker.display('gone')],\n];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Multi-column grid picker editor\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A14-F32',
  title: 'Multi-column grid picker editor',
  description:
    'A drop-down editor whose list is a small grid with columns, filtering across fields, paging and single or multiple selection.',
  expectedBehavior:
    'The cell stores the value field and shows the display field; filtering searches all picker columns; the keyboard can pick and close.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createGridPicker',
      description:
        'Creates the picker with filter, move, press, pick and display.',
    },
  ],
  sources: gridSources(snippet),
  async render(target) {
    const countries = [
      { id: 'es', name: 'Spain', code: 'ESP' },
      { id: 'mx', name: 'Mexico', code: 'MEX' },
      { id: 'fr', name: 'France', code: 'FRA' },
    ];
    const picker = createGridPicker({
      pickerColumns: [{ id: 'name' }, { id: 'code' }],
      pickerData: countries,
      valueField: 'id',
      displayField: 'name',
    });
    const found = await picker.filter('fra');
    picker.press('Enter');
    const pairs: [string, string][] = [
      ['Filter "fra"', found.map((c) => c.name).join(', ')],
      ['Stored value', picker.value().join(', ')],
      ['Cell shows', picker.display(picker.value()[0])],
      ['Missing value gone', picker.display('gone')],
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
      label: 'Multi-column grid picker editor',
    });
    void demo;
  },
} satisfies Example;
