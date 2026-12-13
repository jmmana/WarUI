import { mountGridDemo } from './_demo/index.js';
import { resolveGridAssets } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, resolveGridAssets } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n\n    const pairs: [string, string][] = [\n      ['Sprite (default)', resolveGridAssets().iconSource ?? ''],\n      ['Font mode source', resolveGridAssets({ basePath: '/static', iconMode: 'font' }).iconSource ?? ''],\n      ['Font CSS variable', JSON.stringify(resolveGridAssets({ iconMode: 'font' }).cssVariables)],\n      ['Inline SVG source', String(resolveGridAssets({ iconMode: 'inline-svg' }).iconSource)],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Font and icon asset setup\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-UG-116-F02',
  title: 'Font and icon asset setup',
  description:
    'Icon mode and base path decide asset URLs, CSS variables and preloads.',
  expectedBehavior: 'Font mode adds the icon font variable.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'resolveGridAssets',
      description:
        'Resolves icon and font asset URLs and CSS variables from assets options.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const pairs: [string, string][] = [
      ['Sprite (default)', resolveGridAssets().iconSource ?? ''],
      [
        'Font mode source',
        resolveGridAssets({ basePath: '/static', iconMode: 'font' })
          .iconSource ?? '',
      ],
      [
        'Font CSS variable',
        JSON.stringify(resolveGridAssets({ iconMode: 'font' }).cssVariables),
      ],
      [
        'Inline SVG source',
        String(resolveGridAssets({ iconMode: 'inline-svg' }).iconSource),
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
      label: 'Font and icon asset setup',
    });
    void demo;
  },
} satisfies Example;
