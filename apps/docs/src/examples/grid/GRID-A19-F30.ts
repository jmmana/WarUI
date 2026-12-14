import { mountGridDemo } from './_demo/index.js';
import { dropRows, dragEffect } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, dropRows, dragEffect } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nlet next = 0;\nconst source = [{ id: 'tpl-1', children: [{ id: 'tpl-1a' }] }, { id: 'tpl-2' }];\nconst result = dropRows(source, false, {\n  rowDragCopy: true,\n  createCopy: (row) => ({ ...row, id: row.id + '-copy' + ++next }),\n});\nconst pairs: [string, string][] = [\n  ['rowDragCopy: true', dragEffect(true, false)],\n  [\"rowDragCopy: 'withModifier', no key\", dragEffect('withModifier', false)],\n  [\"rowDragCopy: 'withModifier', Ctrl\", dragEffect('withModifier', true)],\n  ['Copies', result.copies.map((c) => c.id).join(', ')],\n  ['Child copy', String(result.copies[0].children?.[0].id)],\n  ['Source unchanged', String(result.sourceUnchanged) + ' (' + source.map((r) => r.id).join(', ') + ')'],\n];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Drag rows as copies\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A19-F30',
  title: 'Drag rows as copies',
  description:
    'With copy mode on, dragging a row leaves the source in place and drops a copy with a new id.',
  expectedBehavior:
    'The source is unchanged after a copy drop, copies get new ids from createCopy, and the cursor shows copy mode.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'dropRows',
      description: 'Drops rows as copies or moves.',
    },
    {
      kind: 'Function',
      name: 'dragEffect',
      description: 'copy or move from rowDragCopy and the modifier key.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    let next = 0;
    const source = [
      { id: 'tpl-1', children: [{ id: 'tpl-1a' }] },
      { id: 'tpl-2' },
    ];
    const result = dropRows(source, false, {
      rowDragCopy: true,
      createCopy: (row) => ({ ...row, id: row.id + '-copy' + ++next }),
    });
    const pairs: [string, string][] = [
      ['rowDragCopy: true', dragEffect(true, false)],
      [
        "rowDragCopy: 'withModifier', no key",
        dragEffect('withModifier', false),
      ],
      ["rowDragCopy: 'withModifier', Ctrl", dragEffect('withModifier', true)],
      ['Copies', result.copies.map((c) => c.id).join(', ')],
      ['Child copy', String(result.copies[0].children?.[0].id)],
      [
        'Source unchanged',
        String(result.sourceUnchanged) +
          ' (' +
          source.map((r) => r.id).join(', ') +
          ')',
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
      label: 'Drag rows as copies',
    });
    void demo;
  },
} satisfies Example;
