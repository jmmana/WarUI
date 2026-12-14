import { mountGridDemo } from './_demo/index.js';
import { createFillPreview } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createFillPreview } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst s: Record<string, boolean> = { t: false };\nconst pairs = (): [string, string][] => {\nconst preview = createFillPreview({ seed: ['Mon', 'Tue'] });\nconst ghost = preview.update(3);\nif (s.t) preview.cancel();\nreturn [\n  ['Ghost while dragging 3 cells', ghost.join(', ')],\n  ['Written on release', preview.commit().join(', ') || 'nothing (cancelled)'],\n];\n};\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Preview values before fill-handle drop\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs().map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A12-F39',
  title: 'Preview values before fill-handle drop',
  description:
    'While the fill handle is dragged the target cells show the exact values the fill would write, computed by the same copy, series and detector logic. Nothing is written until release.',
  expectedBehavior:
    'The ghost values match the committed result, Escape or dragging back onto the source cancels, and release returns the values to commit.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createFillPreview',
      description: 'Drag preview session for the fill handle.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const s: Record<string, boolean> = { t: false };
    const pairs = (): [string, string][] => {
      const preview = createFillPreview({ seed: ['Mon', 'Tue'] });
      const ghost = preview.update(3);
      if (s.t) preview.cancel();
      return [
        ['Ghost while dragging 3 cells', ghost.join(', ')],
        [
          'Written on release',
          preview.commit().join(', ') || 'nothing (cancelled)',
        ],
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
      label: 'Preview values before fill-handle drop',
    });
    demo.toggle('Cancel with Escape', false, (checked) => {
      s.t = checked;
      demo.grid.setRows(rows());
    });
    void demo;
  },
} satisfies Example;
