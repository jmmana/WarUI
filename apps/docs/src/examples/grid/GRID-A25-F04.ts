import { mountGridDemo } from './_demo/index.js';
import { gridResolveTheme, GridThemeController } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridResolveTheme, GridThemeController } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst c = new GridThemeController('auto', { dark: false, contrastMore: false });\nconst events: string[] = [];\nc.onThemeChange((t, r) => events.push(t + ' (' + r + ')'));\nconst start = c.resolvedTheme;\nc.setPrefs({ dark: true, contrastMore: false });\nc.setPrefs({ dark: true, contrastMore: true });\n    const pairs: [string, string][] = [\n      ['Initial resolvedTheme', start],\n      ['After dark + contrast more', c.resolvedTheme],\n      ['themechange events', events.join(', ')],\n      ['Explicit light ignores system', gridResolveTheme('light', { dark: true, contrastMore: true })],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Automatic theme from system preferences\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A25-F04',
  title: 'Automatic theme from system preferences',
  description:
    'Theme auto resolves from color scheme and contrast preferences, reports resolvedTheme and fires themechange on live changes.',
  expectedBehavior:
    'Contrast preference wins and a live change fires themechange with reason system.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridResolveTheme',
      description:
        'Resolves the concrete theme: contrast preference wins over color scheme.',
    },
    {
      kind: 'Function',
      name: 'GridThemeController',
      description:
        'Controller that reacts to live media changes and fires themechange with reason system.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const c = new GridThemeController('auto', {
      dark: false,
      contrastMore: false,
    });
    const events: string[] = [];
    c.onThemeChange((t, r) => events.push(t + ' (' + r + ')'));
    const start = c.resolvedTheme;
    c.setPrefs({ dark: true, contrastMore: false });
    c.setPrefs({ dark: true, contrastMore: true });
    const pairs: [string, string][] = [
      ['Initial resolvedTheme', start],
      ['After dark + contrast more', c.resolvedTheme],
      ['themechange events', events.join(', ')],
      [
        'Explicit light ignores system',
        gridResolveTheme('light', { dark: true, contrastMore: true }),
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
      label: 'Automatic theme from system preferences',
    });
    void demo;
  },
} satisfies Example;
