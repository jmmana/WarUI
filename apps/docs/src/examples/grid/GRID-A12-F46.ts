import { mountGridDemo } from './_demo/index.js';
import { createCellFormats } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createCellFormats } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst s: Record<string, boolean> = { t: true };\nconst pairs = (): [string, string][] => {\nconst f = createCellFormats({ allowed: ['bold', 'italic', 'numberFormat'], lockedColumns: ['id'] });\nconst cells = [{ rowId: 'ada', columnId: 'price' }, { rowId: 'ada', columnId: 'id' }];\nconst ok = f.apply(cells, { bold: true });\nconst bad = f.apply(cells, { underline: true });\nreturn [\n  ['Bold on price and id', ok.changes.length + ' changed, ' + ok.rejected.map((r) => r.columnId + ' ' + r.reason).join(', ')],\n  ['Underline (not allowed)', bad.rejected.map((r) => r.reason).join(', ')],\n  ['Ada price format', JSON.stringify(f.get('ada', 'price'))],\n];\n};\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"User-applied cell formatting\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs().map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A12-F46',
  title: 'User-applied cell formatting',
  description:
    'Formats such as bold, italic and number format live in a style layer keyed by row id. Developers choose the allowed formats and lock columns.',
  expectedBehavior:
    'Formats follow rows through sorting, locked columns and disallowed formats are rejected, and every change can be replayed for undo.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createCellFormats',
      description: 'Style layer separate from the data.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const s: Record<string, boolean> = { t: true };
    const pairs = (): [string, string][] => {
      const f = createCellFormats({
        allowed: ['bold', 'italic', 'numberFormat'],
        lockedColumns: ['id'],
      });
      const cells = [
        { rowId: 'ada', columnId: 'price' },
        { rowId: 'ada', columnId: 'id' },
      ];
      const ok = f.apply(cells, { bold: true });
      const bad = f.apply(cells, { underline: true });
      return [
        [
          'Bold on price and id',
          ok.changes.length +
            ' changed, ' +
            ok.rejected.map((r) => r.columnId + ' ' + r.reason).join(', '),
        ],
        [
          'Underline (not allowed)',
          bad.rejected.map((r) => r.reason).join(', '),
        ],
        ['Ada price format', JSON.stringify(f.get('ada', 'price'))],
      ];
    };
    const rows = (): Row[] =>
      pairs().map(([input, result], i) => ({
        id: String(i + 1),
        input,
        result,
      }));
    const demo = mountGridDemo<Row>(target, {
      data: rows(),
      columns: [
        { id: 'input', field: 'input', header: 'Case', width: 260 },
        { id: 'result', field: 'result', header: 'Outcome', width: 340 },
      ],
      gridOptions: { getRowId: (row: Row) => row.id },
      label: 'User-applied cell formatting',
    });
    void demo;
  },
} satisfies Example;
