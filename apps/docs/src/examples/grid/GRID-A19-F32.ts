import { mountGridDemo } from './_demo/index.js';
import { createCellDragDrop } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createCellDragDrop } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst data: Record<string, string> = {};\nconst transfer = { types: ['Files'], files: [{ name: 'a.csv' }, { name: 'b.csv' }], getData: (t: string) => data[t] ?? '', setData: (t: string, v: string) => void (data[t] = v) };\nconst dnd = createCellDragDrop({ cellDragSource: true, getText: () => 'Ada', isReadOnly: (cell) => cell.columnId === 'id' });\ndnd.start({ rowId: 'r1', columnId: 'name' }, transfer);\nconst over = dnd.over({ rowId: 'r2', columnId: 'name' });\nconst ok = dnd.drop({ rowId: 'r2', columnId: 'name' }, transfer);\nconst readOnly = dnd.drop({ rowId: 'r2', columnId: 'id' }, transfer);\nconst header = dnd.drop({ header: 'name' }, transfer);\nconst pairs: [string, string][] = [\n  ['Dragged out as text', data['text/plain'] ?? ''],\n  ['Hovered cell', JSON.stringify(over)],\n  ['Drop on a cell', ok.row + '/' + ok.column + ', ' + String(ok.dataTransfer.files?.length) + ' files, accepted ' + ok.accepted],\n  ['Drop on a read-only cell', String(readOnly.accepted)],\n  ['Drop on a header', String(header.accepted)],\n];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Native cell-level drag and drop\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A19-F32',
  title: 'Native cell-level drag and drop',
  description:
    'Cells act as HTML drag sources and external drags report the hovered cell with the DataTransfer.',
  expectedBehavior:
    'The hovered cell is reported, a drop delivers the data and coordinates, and read-only cells and headers reject drops.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createCellDragDrop',
      description:
        'Creates cellDragSource, cellDragOver and cellDrop handling.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const data: Record<string, string> = {};
    const transfer = {
      types: ['Files'],
      files: [{ name: 'a.csv' }, { name: 'b.csv' }],
      getData: (t: string) => data[t] ?? '',
      setData: (t: string, v: string) => void (data[t] = v),
    };
    const dnd = createCellDragDrop({
      cellDragSource: true,
      getText: () => 'Ada',
      isReadOnly: (cell) => cell.columnId === 'id',
    });
    dnd.start({ rowId: 'r1', columnId: 'name' }, transfer);
    const over = dnd.over({ rowId: 'r2', columnId: 'name' });
    const ok = dnd.drop({ rowId: 'r2', columnId: 'name' }, transfer);
    const readOnly = dnd.drop({ rowId: 'r2', columnId: 'id' }, transfer);
    const header = dnd.drop({ header: 'name' }, transfer);
    const pairs: [string, string][] = [
      ['Dragged out as text', data['text/plain'] ?? ''],
      ['Hovered cell', JSON.stringify(over)],
      [
        'Drop on a cell',
        ok.row +
          '/' +
          ok.column +
          ', ' +
          String(ok.dataTransfer.files?.length) +
          ' files, accepted ' +
          ok.accepted,
      ],
      ['Drop on a read-only cell', String(readOnly.accepted)],
      ['Drop on a header', String(header.accepted)],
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
      label: 'Native cell-level drag and drop',
    });
    void demo;
  },
} satisfies Example;
