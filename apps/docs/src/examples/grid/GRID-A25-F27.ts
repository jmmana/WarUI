import { mountGridDemo } from './_demo/index.js';
import {
  gridBuildLayeredStylesheet,
  gridAllInLayer,
  gridLayerOrder,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridBuildLayeredStylesheet, gridAllInLayer, gridLayerOrder } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst sheet = ['.war-grid{display:grid}', '.war-cell{padding:4px}'];\nconst def = gridBuildLayeredStylesheet(sheet);\nconst renamed = gridBuildLayeredStylesheet(sheet, { layer: 'vendor.grid' });\n    const pairs: [string, string][] = [\n      ['Default layer', def.split('\\n')[0] ?? ''],\n      ['Renamed layer', renamed.split('\\n')[0] ?? ''],\n      ['All rules in layer', String(gridAllInLayer(def))],\n      ['Layer order', gridLayerOrder(['reset', 'warui.grid', 'app'])],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"CSS cascade layers support\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A25-F27',
  title: 'CSS cascade layers support',
  description:
    'The layered stylesheet wraps all grid styles in a named layer that can be renamed at build time.',
  expectedBehavior:
    'Default and renamed layers are generated and the layer order statement lets apps win.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridBuildLayeredStylesheet',
      description:
        'Wraps all grid styles in the named layer for the layered build.',
    },
    {
      kind: 'Function',
      name: 'gridAllInLayer',
      description:
        'Whether every rule of the layered build lives inside the layer.',
    },
    {
      kind: 'Function',
      name: 'gridLayerOrder',
      description:
        'Layer order statement so apps can place the grid layer below their own.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const sheet = ['.war-grid{display:grid}', '.war-cell{padding:4px}'];
    const def = gridBuildLayeredStylesheet(sheet);
    const renamed = gridBuildLayeredStylesheet(sheet, { layer: 'vendor.grid' });
    const pairs: [string, string][] = [
      ['Default layer', def.split('\n')[0] ?? ''],
      ['Renamed layer', renamed.split('\n')[0] ?? ''],
      ['All rules in layer', String(gridAllInLayer(def))],
      ['Layer order', gridLayerOrder(['reset', 'warui.grid', 'app'])],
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
      label: 'CSS cascade layers support',
    });
    void demo;
  },
} satisfies Example;
