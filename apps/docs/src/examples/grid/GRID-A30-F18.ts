import { mountGridDemo } from './_demo/index.js';
import { gridContrastRatio, auditGridA11y } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridContrastRatio, auditGridA11y } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const issues = auditGridA11y([{ role: 'columnheader', name: 'Name' }, { role: 'button' }]);\n    const pairs: [string, string][] = [\n      ['Issues', issues.map((i) => `${i.rule}@${i.index}`).join(', ')],\n      ['Contrast black/white', gridContrastRatio(0x000000, 0xffffff).toFixed(1)],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Accessibility audit utilities\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A30-F18',
  title: 'Accessibility audit utilities',
  description:
    'A rule set checks names and focusability and a contrast helper checks themes.',
  expectedBehavior: 'Missing names are flagged and black on white is 21:1.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridContrastRatio',
      description: 'Contrast ratio between two sRGB colours given as 0xRRGGBB.',
    },
    {
      kind: 'Function',
      name: 'auditGridA11y',
      description: 'Audits a flat accessibility tree against basic rules.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const issues = auditGridA11y([
      { role: 'columnheader', name: 'Name' },
      { role: 'button' },
    ]);
    const pairs: [string, string][] = [
      ['Issues', issues.map((i) => `${i.rule}@${i.index}`).join(', ')],
      [
        'Contrast black/white',
        gridContrastRatio(0x000000, 0xffffff).toFixed(1),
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
      label: 'Accessibility audit utilities',
    });
    void demo;
  },
} satisfies Example;
