import { mountGridDemo } from './_demo/index.js';
import {
  gridResolvePaletteColor,
  gridSerializePalettes,
  gridRestorePalettes,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridResolvePaletteColor, gridSerializePalettes, gridRestorePalettes } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst palettes = { 'brand-positive': 'var(--brand-ok)', 'brand-negative': 'var(--brand-bad)' };\n    const pairs: [string, string][] = [\n      ['palette:brand-positive', gridResolvePaletteColor('palette:brand-positive', palettes).value],\n      ['palette:brand-negative', gridResolvePaletteColor('palette:brand-negative', palettes).value],\n      ['var(--other)', gridResolvePaletteColor('var(--other)', palettes).value],\n      ['palette:missing', (() => { const r = gridResolvePaletteColor('palette:missing', palettes); return r.value + ' / ' + (r.warning ?? ''); })()],\n      ['Saved with state', gridSerializePalettes(palettes)],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Shared named colour palettes\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A25-F34',
  title: 'Shared named colour palettes',
  description:
    'Named palettes are referenced as palette:name, saved with state and fall back with a warning when missing.',
  expectedBehavior:
    'References resolve, plain values pass through and unknown names warn.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridResolvePaletteColor',
      description:
        'Resolves palette:name references; missing names fall back with a warning.',
    },
    {
      kind: 'Function',
      name: 'gridSerializePalettes',
      description: 'gridSerializePalettes',
    },
    {
      kind: 'Function',
      name: 'gridRestorePalettes',
      description: 'gridRestorePalettes',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const palettes = {
      'brand-positive': 'var(--brand-ok)',
      'brand-negative': 'var(--brand-bad)',
    };
    const pairs: [string, string][] = [
      [
        'palette:brand-positive',
        gridResolvePaletteColor('palette:brand-positive', palettes).value,
      ],
      [
        'palette:brand-negative',
        gridResolvePaletteColor('palette:brand-negative', palettes).value,
      ],
      ['var(--other)', gridResolvePaletteColor('var(--other)', palettes).value],
      [
        'palette:missing',
        (() => {
          const r = gridResolvePaletteColor('palette:missing', palettes);
          return r.value + ' / ' + (r.warning ?? '');
        })(),
      ],
      ['Saved with state', gridSerializePalettes(palettes)],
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
      label: 'Shared named colour palettes',
    });
    void demo;
  },
} satisfies Example;
