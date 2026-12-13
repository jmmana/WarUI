import { mountGridDemo } from './_demo/index.js';
import { createRowTypes } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createRowTypes } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst warnings: string[] = [];\nconst reg = createRowTypes<{ id: string; type?: string; anchorId?: string; v?: number }>({ onWarn: (m) => warnings.push(m) });\nreg.registerRowType({ id: 'banner', fullWidth: true, selectable: false, exportable: false, rowHeight: 48 });\nreg.registerRowType({ id: 'note', anchored: true, selectable: false });\nconst list = [{ id: 'b', v: 2 }, { id: 'a', v: 1 }, { id: 'n', type: 'note', anchorId: 'b' }, { id: 'ban', type: 'banner' }];\nconst sorted = reg.sort(list, (x, y) => (x.v ?? 0) - (y.v ?? 0)).map((r) => r.id).join(', ');\nreg.resolve({ id: 'q', type: 'mystery' });\nconst pairs: [string, string][] = [\n  ['Selectable rows', reg.selectable(list).map((r) => r.id).join(', ')],\n  ['Exportable rows', reg.exportable(list).map((r) => r.id).join(', ')],\n  ['Banner height', reg.heightOf(list[3]!, 32) + ' px'],\n  ['Sorted with anchors', sorted],\n  ['Unknown type', warnings.length + ' warning, treated as data'],\n];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Custom row types\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A26-F11',
  title: 'Custom row types',
  description:
    'Banner and note rows have their own height, selection and export rules and stay attached to their anchors when sorting.',
  expectedBehavior:
    'Select All and export skip such rows, heights follow the type and unknown types fall back to data.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createRowTypes',
      description:
        'Creates the registry with registerRowType, selectable, exportable, sort and resolve.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const warnings: string[] = [];
    const reg = createRowTypes<{
      id: string;
      type?: string;
      anchorId?: string;
      v?: number;
    }>({ onWarn: (m) => warnings.push(m) });
    reg.registerRowType({
      id: 'banner',
      fullWidth: true,
      selectable: false,
      exportable: false,
      rowHeight: 48,
    });
    reg.registerRowType({ id: 'note', anchored: true, selectable: false });
    const list = [
      { id: 'b', v: 2 },
      { id: 'a', v: 1 },
      { id: 'n', type: 'note', anchorId: 'b' },
      { id: 'ban', type: 'banner' },
    ];
    const sorted = reg
      .sort(list, (x, y) => (x.v ?? 0) - (y.v ?? 0))
      .map((r) => r.id)
      .join(', ');
    reg.resolve({ id: 'q', type: 'mystery' });
    const pairs: [string, string][] = [
      [
        'Selectable rows',
        reg
          .selectable(list)
          .map((r) => r.id)
          .join(', '),
      ],
      [
        'Exportable rows',
        reg
          .exportable(list)
          .map((r) => r.id)
          .join(', '),
      ],
      ['Banner height', reg.heightOf(list[3]!, 32) + ' px'],
      ['Sorted with anchors', sorted],
      ['Unknown type', warnings.length + ' warning, treated as data'],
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
      label: 'Custom row types',
    });
    void demo;
  },
} satisfies Example;
