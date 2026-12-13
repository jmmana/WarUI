import { mountGridDemo } from './_demo/index.js';
import {
  dropIndicator,
  dropRowsOn,
  dropPositionAt,
  draggableRows,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, dropIndicator, dropRowsOn, dropPositionAt, draggableRows } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\ninterface Row { id: string; locked?: boolean; leaf?: boolean }\nconst rules = {\n  dropMode: 'onOrBetween' as const,\n  canDrag: (row: Row) => !row.locked,\n  canDrop: (_rows: readonly Row[], target: Row, position: string) => !(target.leaf && position === 'on'),\n};\nconst folder: Row = { id: 'folder' };\nconst leaf: Row = { id: 'leaf', leaf: true };\nconst dragged: Row[] = [{ id: 'a' }, { id: 'b', locked: true }];\nconst show = (value: unknown) => (value === null ? 'no indicator' : JSON.stringify(value));\nconst pairs: [string, string][] = [\n  ['Draggable of a and locked b', draggableRows(dragged, rules).map((r) => r.id).join(', ')],\n  ['Pointer 10% of a leaf', show(dropIndicator(dragged, leaf, 0.1, rules)?.position)],\n  ['Pointer 50% of a leaf', show(dropIndicator(dragged, leaf, 0.5, rules))],\n  ['Drop on a folder', show(dropRowsOn(dragged, folder, 0.5, rules)?.position)],\n  ['Mode between at 80%', dropPositionAt(0.8, 'between')],\n];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Drop modes and per-row drag rules\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A19-F41',
  title: 'Drop modes and per-row drag rules',
  description:
    'Drop modes grid, between, on and onOrBetween with per-row canDrag and canDrop rules and indicators only for allowed targets.',
  expectedBehavior:
    'Indicators show only for the mode and allowed targets, rows rejected by canDrag cannot drag, and the drop reports target and position.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'dropIndicator',
      description: 'The indicator for a pointer position, or null.',
    },
    {
      kind: 'Function',
      name: 'dropRowsOn',
      description: 'Performs the drop and reports target and position.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    interface Row {
      id: string;
      locked?: boolean;
      leaf?: boolean;
    }
    const rules = {
      dropMode: 'onOrBetween' as const,
      canDrag: (row: Row) => !row.locked,
      canDrop: (_rows: readonly Row[], target: Row, position: string) =>
        !(target.leaf && position === 'on'),
    };
    const folder: Row = { id: 'folder' };
    const leaf: Row = { id: 'leaf', leaf: true };
    const dragged: Row[] = [{ id: 'a' }, { id: 'b', locked: true }];
    const show = (value: unknown) =>
      value === null ? 'no indicator' : JSON.stringify(value);
    const pairs: [string, string][] = [
      [
        'Draggable of a and locked b',
        draggableRows(dragged, rules)
          .map((r) => r.id)
          .join(', '),
      ],
      [
        'Pointer 10% of a leaf',
        show(dropIndicator(dragged, leaf, 0.1, rules)?.position),
      ],
      ['Pointer 50% of a leaf', show(dropIndicator(dragged, leaf, 0.5, rules))],
      [
        'Drop on a folder',
        show(dropRowsOn(dragged, folder, 0.5, rules)?.position),
      ],
      ['Mode between at 80%', dropPositionAt(0.8, 'between')],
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
      label: 'Drop modes and per-row drag rules',
    });
    void demo;
  },
} satisfies Example;
