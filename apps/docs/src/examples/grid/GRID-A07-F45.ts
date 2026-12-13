import { mountGridDemo } from './_demo/index.js';
import { formatGridPercent, parseGridPercent } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, formatGridPercent, parseGridPercent } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const stored = parseGridPercent('25%') ?? 0;\n    const pairs: [string, string][] = [\n      ['Stored ratio', String(stored)],\n      ['Displayed', formatGridPercent(stored)],\n      ['\"33\" with step 5', String(parseGridPercent('33', { step: 5 }))],\n      ['\"150\" max 100', String(parseGridPercent('150', { max: 100 }))],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Ratio-backed percentage column\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A07-F45',
  title: 'Ratio-backed percentage column',
  description: 'Values store as ratios and display and edit as percentages.',
  expectedBehavior: 'Typing 25 stores 0.25 and steps and limits apply.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'formatGridPercent',
      description:
        'Percent column: stored as a ratio (0.25), displayed and edited as a percentage (25).',
    },
    {
      kind: 'Function',
      name: 'parseGridPercent',
      description:
        'Parses edited text in percent units (or with %) back to a ratio, clamped to an optional range and stepped.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const stored = parseGridPercent('25%') ?? 0;
    const pairs: [string, string][] = [
      ['Stored ratio', String(stored)],
      ['Displayed', formatGridPercent(stored)],
      ['"33" with step 5', String(parseGridPercent('33', { step: 5 }))],
      ['"150" max 100', String(parseGridPercent('150', { max: 100 }))],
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
      label: 'Ratio-backed percentage column',
    });
    void demo;
  },
} satisfies Example;
