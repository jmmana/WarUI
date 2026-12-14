import { mountGridDemo } from './_demo/index.js';
import { normalizeGridColor, validateGridColor } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, normalizeGridColor, validateGridColor } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const palette = ['#ffffff', '#ff0000'];\n    const pairs: [string, string][] = [\n      ['#F00 normalised', normalizeGridColor('#F00') ?? ''],\n      ['In palette', String(validateGridColor('#ff0000', palette).valid)],\n      ['Custom, not allowed', String(validateGridColor('#123456', palette).valid)],\n      ['Custom, allowed', String(validateGridColor('#123456', palette, true).valid)],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Color swatch column\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A07-F34',
  title: 'Color swatch column',
  description: 'Colours normalise and validate against a palette.',
  expectedBehavior: 'Custom colours are rejected unless allowed.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'normalizeGridColor',
      description:
        'Normalises a CSS hex colour to lowercase #rrggbb; returns undefined when invalid.',
    },
    {
      kind: 'Function',
      name: 'validateGridColor',
      description:
        'Validates a colour against the palette; custom colours need allowCustom.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const palette = ['#ffffff', '#ff0000'];
    const pairs: [string, string][] = [
      ['#F00 normalised', normalizeGridColor('#F00') ?? ''],
      ['In palette', String(validateGridColor('#ff0000', palette).valid)],
      [
        'Custom, not allowed',
        String(validateGridColor('#123456', palette).valid),
      ],
      [
        'Custom, allowed',
        String(validateGridColor('#123456', palette, true).valid),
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
      label: 'Color swatch column',
    });
    void demo;
  },
} satisfies Example;
