import { mountGridDemo } from './_demo/index.js';
import {
  gridThemeTokens,
  gridStablePartNames,
  gridResolveToken,
  gridTokenParity,
  gridUsesImportant,
  gridThemeModes,
  gridPartSelector,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridThemeTokens, gridStablePartNames, gridResolveToken, gridTokenParity, gridUsesImportant, gridThemeModes, gridPartSelector } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst defaults = { '--war-color-accent': 'var(--war-color-primary)', '--war-grid-row-bg': 'var(--war-color-surface)' };\nconst same = gridTokenParity({ react: { '--war-color-accent': 'var(--brand)' }, vue: { '--war-color-accent': 'var(--brand)' }, angular: { '--war-color-accent': 'var(--brand)' } }, defaults);\nconst broken = gridTokenParity({ react: { '--war-color-accent': 'var(--brand)' }, vue: {} }, defaults);\n    const pairs: [string, string][] = [\n      ['Identical across adapters', String(same.identical)],\n      ['Divergent tokens', broken.differing.join(', ')],\n      ['Parts', gridStablePartNames.map(gridPartSelector).join(', ')],\n      ['Needs !important', String(gridUsesImportant('war-grid::part(cell) { padding: 4px }'))],\n      ['Modes', gridThemeModes.join(', ')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Style Encapsulation and Theming per Adapter\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A02-F26',
  title: 'Style Encapsulation and Theming per Adapter',
  description:
    'Tokens resolve identically in every adapter, parts are stable and theming never needs important.',
  expectedBehavior:
    'Two adapters resolve the same tokens and a divergence is reported.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridThemeTokens',
      description: 'gridThemeTokens',
    },
    {
      kind: 'Function',
      name: 'gridStablePartNames',
      description: 'gridStablePartNames',
    },
    {
      kind: 'Function',
      name: 'gridResolveToken',
      description:
        'Token resolution is the same function in every adapter: same input, same output.',
    },
    {
      kind: 'Function',
      name: 'gridTokenParity',
      description: 'Parity check: tokens resolve identically across adapters.',
    },
    {
      kind: 'Function',
      name: 'gridUsesImportant',
      description: 'Theming must never need !important.',
    },
    {
      kind: 'Function',
      name: 'gridThemeModes',
      description: 'gridThemeModes',
    },
    {
      kind: 'Function',
      name: 'gridPartSelector',
      description: 'gridPartSelector',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const defaults = {
      '--war-color-accent': 'var(--war-color-primary)',
      '--war-grid-row-bg': 'var(--war-color-surface)',
    };
    const same = gridTokenParity(
      {
        react: { '--war-color-accent': 'var(--brand)' },
        vue: { '--war-color-accent': 'var(--brand)' },
        angular: { '--war-color-accent': 'var(--brand)' },
      },
      defaults,
    );
    const broken = gridTokenParity(
      { react: { '--war-color-accent': 'var(--brand)' }, vue: {} },
      defaults,
    );
    const pairs: [string, string][] = [
      ['Identical across adapters', String(same.identical)],
      ['Divergent tokens', broken.differing.join(', ')],
      ['Parts', gridStablePartNames.map(gridPartSelector).join(', ')],
      [
        'Needs !important',
        String(gridUsesImportant('war-grid::part(cell) { padding: 4px }')),
      ],
      ['Modes', gridThemeModes.join(', ')],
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
      label: 'Style Encapsulation and Theming per Adapter',
    });
    void demo;
  },
} satisfies Example;
