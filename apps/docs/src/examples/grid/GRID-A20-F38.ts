import { mountGridDemo } from './_demo/index.js';
import { planImageTiles, checkServiceUrl } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, planImageTiles, checkServiceUrl } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst deps = { rowCount: 1000, visibleRange: { from: 10, to: 29 }, rowHeight: 20, width: 800 };\nconst tiles = planImageTiles({ format: 'png', maxTilePixels: 4000 }, deps);\nconst visible = planImageTiles({ format: 'png', scope: 'visible', scale: 2 }, deps);\nconst refused = (url: string) => {\n  try {\n    return checkServiceUrl(url);\n  } catch (error) {\n    return error instanceof Error ? error.message : 'refused';\n  }\n};\nconst pairs: [string, string][] = [\n  ['1000 rows, 4000 px tiles', tiles.length + ' images, first rows ' + tiles[0].fromRow + '-' + tiles[0].toRow],\n  ['Visible rows at scale 2', visible[0].width + ' x ' + visible[0].height + ' px'],\n  ['Service URL', refused('https://images.example.com/render')],\n  ['Unsafe service URL', refused('javascript:alert(1)')],\n];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"PNG image export\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A20-F38',
  title: 'PNG image export',
  description:
    'The rendered grid is exported as PNG on the client or through a self-hosted service, in light, dark or custom themes, split into tiles when large.',
  expectedBehavior:
    'Large grids split into several images, the scale is bounded, and service mode calls only the URL the app configured.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'exportImage',
      description:
        'Exports tiles through the client renderer or the configured service.',
    },
    {
      kind: 'Function',
      name: 'planImageTiles',
      description: 'Splits the scope into tiles under a pixel limit.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const deps = {
      rowCount: 1000,
      visibleRange: { from: 10, to: 29 },
      rowHeight: 20,
      width: 800,
    };
    const tiles = planImageTiles({ format: 'png', maxTilePixels: 4000 }, deps);
    const visible = planImageTiles(
      { format: 'png', scope: 'visible', scale: 2 },
      deps,
    );
    const refused = (url: string) => {
      try {
        return checkServiceUrl(url);
      } catch (error) {
        return error instanceof Error ? error.message : 'refused';
      }
    };
    const pairs: [string, string][] = [
      [
        '1000 rows, 4000 px tiles',
        tiles.length +
          ' images, first rows ' +
          tiles[0].fromRow +
          '-' +
          tiles[0].toRow,
      ],
      [
        'Visible rows at scale 2',
        visible[0].width + ' x ' + visible[0].height + ' px',
      ],
      ['Service URL', refused('https://images.example.com/render')],
      ['Unsafe service URL', refused('javascript:alert(1)')],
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
      label: 'PNG image export',
    });
    void demo;
  },
} satisfies Example;
