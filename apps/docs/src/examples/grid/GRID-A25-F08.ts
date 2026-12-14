import { mountGridDemo } from './_demo/index.js';
import {
  gridTailwindColorMap,
  gridTailwindPreset,
  gridResolveClass,
  gridLayeredCss,
  gridPreflightGuard,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridTailwindColorMap, gridTailwindPreset, gridResolveClass, gridLayeredCss, gridPreflightGuard } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst preset = gridTailwindPreset();\nconst cellClass = (c: { value: unknown; rowIndex: number }) => (c.rowIndex % 2 ? 'bg-war-surface' : 'bg-transparent');\n    const pairs: [string, string][] = [\n      ['Preset colors', Object.keys(preset.theme.extend.colors).join(', ')],\n      ['Dark mode selector', preset.darkMode[1]],\n      ['cellClass row 0', gridResolveClass(cellClass, { value: 1, rowIndex: 0 })],\n      ['cellClass row 1', gridResolveClass(cellClass, { value: 1, rowIndex: 1 })],\n      ['Layered CSS', gridLayeredCss('.war-grid{}').replace(/\\n/g, ' ')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Tailwind CSS interoperability\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A25-F08',
  title: 'Tailwind CSS interoperability',
  description:
    'A Tailwind preset maps the color tokens, class options accept strings or functions and grid CSS lives in a cascade layer.',
  expectedBehavior:
    'The preset exposes war-* color names and cellClass resolves per row.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridTailwindColorMap',
      description: 'gridTailwindColorMap',
    },
    {
      kind: 'Function',
      name: 'gridTailwindPreset',
      description:
        'Tailwind preset fragment mapping every global --war-color- token to color names.',
    },
    {
      kind: 'Function',
      name: 'gridResolveClass',
      description:
        'cellClass/headerClass/rowClass accept a string or a function.',
    },
    {
      kind: 'Function',
      name: 'gridLayeredCss',
      description:
        'CSS wrapper putting grid styles into a cascade layer so utilities override predictably.',
    },
    {
      kind: 'Function',
      name: 'gridPreflightGuard',
      description:
        'Preflight-safe baseline: the grid restores the resets Tailwind preflight changes.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const preset = gridTailwindPreset();
    const cellClass = (c: { value: unknown; rowIndex: number }) =>
      c.rowIndex % 2 ? 'bg-war-surface' : 'bg-transparent';
    const pairs: [string, string][] = [
      ['Preset colors', Object.keys(preset.theme.extend.colors).join(', ')],
      ['Dark mode selector', preset.darkMode[1]],
      [
        'cellClass row 0',
        gridResolveClass(cellClass, { value: 1, rowIndex: 0 }),
      ],
      [
        'cellClass row 1',
        gridResolveClass(cellClass, { value: 1, rowIndex: 1 }),
      ],
      ['Layered CSS', gridLayeredCss('.war-grid{}').replace(/\n/g, ' ')],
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
      label: 'Tailwind CSS interoperability',
    });
    void demo;
  },
} satisfies Example;
