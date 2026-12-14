import { mountGridDemo } from './_demo/index.js';
import { createHighlightRegions } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createHighlightRegions } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst s: Record<string, boolean> = { t: true };\nconst pairs = (): [string, string][] => {\nconst h = createHighlightRegions();\nh.set({ name: 'Q3 targets', top: 0, left: 2, bottom: 40, right: 3 });\nh.set({ name: 'Review', top: 12, left: 0, bottom: 14, right: 5 });\nconst view = { top: 10, left: 0, bottom: 20, right: 4 };\nreturn [\n  ['Regions at row 13, column 2', h.at(13, 2).join(', ')],\n  ['Regions at row 50, column 2', h.at(50, 2).join(', ') || 'none'],\n  ['Visible in rows 10-20', h.visible(view).map((r) => r.name + ' rows ' + r.top + '-' + r.bottom).join('; ')],\n  ['Stored geometry', h.list().map((r) => r.name + ' to row ' + r.bottom).join('; ')],\n];\n};\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Programmatic highlight regions\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs().map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A12-F33',
  title: 'Programmatic highlight regions',
  description:
    'Named rectangular regions overlay arbitrary cells, independent of selection, and are clipped to the viewport without changing their stored geometry.',
  expectedBehavior:
    'Regions can overlap, be removed by name, and report the part visible in the current viewport.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createHighlightRegions',
      description: 'Store of named highlight rectangles.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const s: Record<string, boolean> = { t: true };
    const pairs = (): [string, string][] => {
      const h = createHighlightRegions();
      h.set({ name: 'Q3 targets', top: 0, left: 2, bottom: 40, right: 3 });
      h.set({ name: 'Review', top: 12, left: 0, bottom: 14, right: 5 });
      const view = { top: 10, left: 0, bottom: 20, right: 4 };
      return [
        ['Regions at row 13, column 2', h.at(13, 2).join(', ')],
        ['Regions at row 50, column 2', h.at(50, 2).join(', ') || 'none'],
        [
          'Visible in rows 10-20',
          h
            .visible(view)
            .map((r) => r.name + ' rows ' + r.top + '-' + r.bottom)
            .join('; '),
        ],
        [
          'Stored geometry',
          h
            .list()
            .map((r) => r.name + ' to row ' + r.bottom)
            .join('; '),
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
      label: 'Programmatic highlight regions',
    });
    void demo;
  },
} satisfies Example;
