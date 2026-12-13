import { mountGridDemo } from './_demo/index.js';
import {
  gridBootstrap5Theme,
  gridFrameworkThemes,
  gridFrameworkThemeCss,
  gridFollowsFrameworkVariables,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridBootstrap5Theme, gridFrameworkThemes, gridFrameworkThemeCss, gridFollowsFrameworkVariables } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n\n    const pairs: [string, string][] = [\n      ['Accent token', gridBootstrap5Theme.tokens['--war-color-accent'] ?? ''],\n      ['Follows variables', String(gridFollowsFrameworkVariables(gridBootstrap5Theme))],\n      ['Light selector', gridFrameworkThemeCss(gridBootstrap5Theme).split('\\n')[0] ?? ''],\n      ['Dark selector', gridFrameworkThemeCss(gridBootstrap5Theme, true).split('\\n')[0] ?? ''],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Themes matching CSS frameworks\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A25-F38',
  title: 'Themes matching CSS frameworks',
  description:
    'A Bootstrap 5 theme maps grid tokens to framework variables for light and dark modes.',
  expectedBehavior:
    'Tokens follow Bootstrap variables and dark mode uses the Bootstrap theme attribute.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridBootstrap5Theme',
      description: 'gridBootstrap5Theme',
    },
    {
      kind: 'Function',
      name: 'gridFrameworkThemes',
      description: 'gridFrameworkThemes',
    },
    {
      kind: 'Function',
      name: 'gridFrameworkThemeCss',
      description:
        'CSS for a framework theme: tokens reference the framework variables so overriding them re-themes the grid.',
    },
    {
      kind: 'Function',
      name: 'gridFollowsFrameworkVariables',
      description:
        'Every token must follow a framework variable (no hard-coded values).',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const pairs: [string, string][] = [
      ['Accent token', gridBootstrap5Theme.tokens['--war-color-accent'] ?? ''],
      [
        'Follows variables',
        String(gridFollowsFrameworkVariables(gridBootstrap5Theme)),
      ],
      [
        'Light selector',
        gridFrameworkThemeCss(gridBootstrap5Theme).split('\n')[0] ?? '',
      ],
      [
        'Dark selector',
        gridFrameworkThemeCss(gridBootstrap5Theme, true).split('\n')[0] ?? '',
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
      label: 'Themes matching CSS frameworks',
    });
    void demo;
  },
} satisfies Example;
