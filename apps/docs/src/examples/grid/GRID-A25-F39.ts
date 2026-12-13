import { mountGridDemo } from './_demo/index.js';
import {
  gridKitFeatures,
  gridRegisterKit,
  gridKitMissingFeatures,
  gridKitRenderer,
  gridKitPackageName,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridKitFeatures, gridRegisterKit, gridKitMissingFeatures, gridKitRenderer, gridKitPackageName } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\ngridRegisterKit({ library: 'mui', theming: 'library', provides: { menus: 'MuiMenu', editors: 'MuiTextField', toolbar: 'MuiToolbar', pager: 'MuiPagination' } });\ngridRegisterKit({ library: 'draft', theming: 'library', provides: { menus: 'DraftMenu' } });\n    const pairs: [string, string][] = [\n      ['Package', gridKitPackageName('mui')],\n      ['mui missing', gridKitMissingFeatures('mui').join(', ') || '(none)'],\n      ['mui pager renderer', gridKitRenderer('mui', 'pager') ?? ''],\n      ['draft missing', gridKitMissingFeatures('draft').join(', ')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Ready-made kits for popular UI libraries\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A25-F39',
  title: 'Ready-made kits for popular UI libraries',
  description:
    'Kit packages register menus, editors, toolbar items and pager renderers for a UI library.',
  expectedBehavior:
    'A complete kit has nothing missing and an incomplete kit lists what to add.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridKitFeatures',
      description: 'gridKitFeatures',
    },
    {
      kind: 'Function',
      name: 'gridRegisterKit',
      description: 'gridRegisterKit',
    },
    {
      kind: 'Function',
      name: 'gridKitMissingFeatures',
      description:
        'Features a kit is still missing; every kit must provide menus, editors, toolbar items and pager.',
    },
    {
      kind: 'Function',
      name: 'gridKitRenderer',
      description: 'gridKitRenderer',
    },
    {
      kind: 'Function',
      name: 'gridKitPackageName',
      description: 'gridKitPackageName',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    gridRegisterKit({
      library: 'mui',
      theming: 'library',
      provides: {
        menus: 'MuiMenu',
        editors: 'MuiTextField',
        toolbar: 'MuiToolbar',
        pager: 'MuiPagination',
      },
    });
    gridRegisterKit({
      library: 'draft',
      theming: 'library',
      provides: { menus: 'DraftMenu' },
    });
    const pairs: [string, string][] = [
      ['Package', gridKitPackageName('mui')],
      ['mui missing', gridKitMissingFeatures('mui').join(', ') || '(none)'],
      ['mui pager renderer', gridKitRenderer('mui', 'pager') ?? ''],
      ['draft missing', gridKitMissingFeatures('draft').join(', ')],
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
      label: 'Ready-made kits for popular UI libraries',
    });
    void demo;
  },
} satisfies Example;
