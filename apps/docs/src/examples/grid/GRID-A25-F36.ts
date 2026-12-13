import { mountGridDemo } from './_demo/index.js';
import {
  gridThemeParts,
  gridMaterialTheme,
  gridLightningTheme,
  gridUncoveredParts,
  gridThemeIcon,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridThemeParts, gridMaterialTheme, gridLightningTheme, gridUncoveredParts, gridThemeIcon } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n\n    const pairs: [string, string][] = [\n      ['Material accent', gridMaterialTheme.tokens['--war-color-accent'] ?? ''],\n      ['Lightning accent', gridLightningTheme.tokens['--war-color-accent'] ?? ''],\n      ['Uncovered parts', String(gridUncoveredParts(gridMaterialTheme).length + gridUncoveredParts(gridLightningTheme).length)],\n      ['Material filter icon', gridThemeIcon(gridMaterialTheme, 'filter') ?? ''],\n      ['Replaced filter icon', gridThemeIcon(gridMaterialTheme, 'filter', { filter: 'my-filter' }) ?? ''],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Material and Lightning design-system themes\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A25-F36',
  title: 'Material and Lightning design-system themes',
  description:
    'Material and Lightning themes map grid tokens to the design system variables, cover every part and ship replaceable icons.',
  expectedBehavior:
    'Both themes cover all parts and the user icon wins over the theme icon.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridThemeParts',
      description: 'gridThemeParts',
    },
    {
      kind: 'Function',
      name: 'gridMaterialTheme',
      description: 'gridMaterialTheme',
    },
    {
      kind: 'Function',
      name: 'gridLightningTheme',
      description: 'gridLightningTheme',
    },
    {
      kind: 'Function',
      name: 'gridUncoveredParts',
      description: 'Parts of the grid a theme does not yet cover.',
    },
    {
      kind: 'Function',
      name: 'gridThemeIcon',
      description:
        'Icon overrides stay replaceable: a user set wins over the theme icon.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const pairs: [string, string][] = [
      ['Material accent', gridMaterialTheme.tokens['--war-color-accent'] ?? ''],
      [
        'Lightning accent',
        gridLightningTheme.tokens['--war-color-accent'] ?? '',
      ],
      [
        'Uncovered parts',
        String(
          gridUncoveredParts(gridMaterialTheme).length +
            gridUncoveredParts(gridLightningTheme).length,
        ),
      ],
      [
        'Material filter icon',
        gridThemeIcon(gridMaterialTheme, 'filter') ?? '',
      ],
      [
        'Replaced filter icon',
        gridThemeIcon(gridMaterialTheme, 'filter', { filter: 'my-filter' }) ??
          '',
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
      label: 'Material and Lightning design-system themes',
    });
    void demo;
  },
} satisfies Example;
