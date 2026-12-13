import { mountGridDemo } from './_demo/index.js';
import {
  gridThemeToCss,
  gridThemeToJson,
  gridImportTheme,
  gridThemeShareFragment,
  gridThemeFromShareFragment,
  gridThemeToTailwind,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridThemeToCss, gridThemeToJson, gridImportTheme, gridThemeShareFragment, gridThemeFromShareFragment, gridThemeToTailwind } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst defaults = { '--war-color-accent': 'var(--war-color-primary)', '--war-grid-border-color': 'var(--war-color-border)' };\nconst custom = { '--war-color-accent': 'var(--brand)', '--war-grid-border-color': 'var(--war-color-border)' };\nconst css = gridThemeToCss(custom, '.theme-demo');\nconst restored = gridImportTheme(css);\n    const pairs: [string, string][] = [\n      ['CSS export', css.replace(/\\n/g, ' ')],\n      ['Import restores', String(restored['--war-color-accent'] === custom['--war-color-accent'])],\n      ['Share fragment', decodeURIComponent(gridThemeShareFragment(custom, defaults))],\n      ['Tailwind export', gridThemeToTailwind(custom).replace(/\\n/g, ' ')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Interactive theme builder in the documentation\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A25-F20',
  title: 'Interactive theme builder in the documentation',
  description:
    'The builder model exports CSS, JSON and Tailwind, imports its own exports and shares only changed tokens, all offline.',
  expectedBehavior:
    'Export and import round-trip and the share fragment contains only the changed token.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridThemeToCss',
      description: 'Exported CSS custom property block.',
    },
    {
      kind: 'Function',
      name: 'gridThemeToJson',
      description: 'gridThemeToJson',
    },
    {
      kind: 'Function',
      name: 'gridImportTheme',
      description:
        'Importing a previously exported JSON or CSS file restores all values.',
    },
    {
      kind: 'Function',
      name: 'gridThemeShareFragment',
      description: 'The share URL fragment encodes only changed tokens.',
    },
    {
      kind: 'Function',
      name: 'gridThemeFromShareFragment',
      description: 'gridThemeFromShareFragment',
    },
    {
      kind: 'Function',
      name: 'gridThemeToTailwind',
      description: 'Tailwind preset export.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const defaults = {
      '--war-color-accent': 'var(--war-color-primary)',
      '--war-grid-border-color': 'var(--war-color-border)',
    };
    const custom = {
      '--war-color-accent': 'var(--brand)',
      '--war-grid-border-color': 'var(--war-color-border)',
    };
    const css = gridThemeToCss(custom, '.theme-demo');
    const restored = gridImportTheme(css);
    const pairs: [string, string][] = [
      ['CSS export', css.replace(/\n/g, ' ')],
      [
        'Import restores',
        String(restored['--war-color-accent'] === custom['--war-color-accent']),
      ],
      [
        'Share fragment',
        decodeURIComponent(gridThemeShareFragment(custom, defaults)),
      ],
      ['Tailwind export', gridThemeToTailwind(custom).replace(/\n/g, ' ')],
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
      label: 'Interactive theme builder in the documentation',
    });
    void demo;
  },
} satisfies Example;
