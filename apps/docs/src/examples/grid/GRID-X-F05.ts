import { mountGridDemo } from './_demo/index.js';
import {
  createGridTileProviders,
  gridLatLonToTile,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createGridTileProviders, gridLatLonToTile } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const t = createGridTileProviders();\n    t.registerTileProvider('osm', { url: 'https://tiles.example/{z}/{x}/{y}.png', attribution: 'Example contributors', maxZoom: 18 });\n    const tile = gridLatLonToTile(51.5, -0.12, 10);\n    const pairs: [string, string][] = [\n      ['London tile at zoom 10', `${tile.x}/${tile.y}`],\n      ['URL', t.getTileUrl('osm', 10, tile.x, tile.y) ?? ''],\n      ['Zoom beyond max', String(t.getTileUrl('osm', 19, 0, 0))],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Map views with tile sources\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-X-F05',
  title: 'Map views with tile sources',
  description:
    'Tile providers register with attribution and convert coordinates to tiles.',
  expectedBehavior: 'A provider URL fills in zoom and tile coordinates.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createGridTileProviders',
      description:
        'Tile provider registry for map views: url templates with {z}/{x}/{y} and mandatory attribution.',
    },
    {
      kind: 'Function',
      name: 'gridLatLonToTile',
      description: 'Converts lat/lon to tile coordinates at a zoom level.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const t = createGridTileProviders();
    t.registerTileProvider('osm', {
      url: 'https://tiles.example/{z}/{x}/{y}.png',
      attribution: 'Example contributors',
      maxZoom: 18,
    });
    const tile = gridLatLonToTile(51.5, -0.12, 10);
    const pairs: [string, string][] = [
      ['London tile at zoom 10', `${tile.x}/${tile.y}`],
      ['URL', t.getTileUrl('osm', 10, tile.x, tile.y) ?? ''],
      ['Zoom beyond max', String(t.getTileUrl('osm', 19, 0, 0))],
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
      label: 'Map views with tile sources',
    });
    void demo;
  },
} satisfies Example;
