import { mountGridDemo } from './_demo/index.js';
import {
  gridBuildHierarchy,
  gridTreemapRects,
  gridHierarchyFilter,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridBuildHierarchy, gridTreemapRects, gridHierarchyFilter } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst rows = [{ region: 'North', city: 'Lima', sales: 10 }, { region: 'North', city: 'Cusco', sales: 30 }, { region: 'South', city: 'Puno', sales: 60 }];\nconst tree = gridBuildHierarchy(rows, ['region', 'city'], 'sales');\nconst rects = gridTreemapRects(tree, 200, 100);\n    const pairs: [string, string][] = [\n      ['Hierarchy', tree.map((n) => n.name + ' (' + n.size + ') > ' + n.children.map((c) => c.name).join('/')).join('; ')],\n      ['Treemap widths', rects.map((r) => r.name + '=' + r.w).join(', ')],\n      ['Drill North/Cusco filter', JSON.stringify(gridHierarchyFilter(['North', 'Cusco'], ['region', 'city']))],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Treemap and sunburst of grouped rows\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A18-F36',
  title: 'Treemap and sunburst of grouped rows',
  description:
    'A hierarchy mirrors the grouping, node sizes follow the aggregate and a drill-down maps to a grid filter.',
  expectedBehavior:
    'Rectangles are sized by the sales aggregate and clicking a leaf yields a grid filter.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridBuildHierarchy',
      description:
        'Hierarchy of groups with sizes from the chosen aggregate; parents sum their children.',
    },
    {
      kind: 'Function',
      name: 'gridTreemapRects',
      description: 'Treemap rectangles (slice and dice) sized by node size.',
    },
    {
      kind: 'Function',
      name: 'gridHierarchyFilter',
      description: 'Drill-down linked to the grid filter.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const rows = [
      { region: 'North', city: 'Lima', sales: 10 },
      { region: 'North', city: 'Cusco', sales: 30 },
      { region: 'South', city: 'Puno', sales: 60 },
    ];
    const tree = gridBuildHierarchy(rows, ['region', 'city'], 'sales');
    const rects = gridTreemapRects(tree, 200, 100);
    const pairs: [string, string][] = [
      [
        'Hierarchy',
        tree
          .map(
            (n) =>
              n.name +
              ' (' +
              n.size +
              ') > ' +
              n.children.map((c) => c.name).join('/'),
          )
          .join('; '),
      ],
      ['Treemap widths', rects.map((r) => r.name + '=' + r.w).join(', ')],
      [
        'Drill North/Cusco filter',
        JSON.stringify(
          gridHierarchyFilter(['North', 'Cusco'], ['region', 'city']),
        ),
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
      label: 'Treemap and sunburst of grouped rows',
    });
    void demo;
  },
} satisfies Example;
