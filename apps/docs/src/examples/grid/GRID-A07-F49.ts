import { mountGridDemo } from './_demo/index.js';
import {
  validateGridNumberFormat,
  formatGridNumberCode,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, validateGridNumberFormat, formatGridNumberCode } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n\n    const pairs: [string, string][] = [\n      ['1234567.891 as #,##0.00', formatGridNumberCode(1234567.891, '#,##0.00')],\n      ['0.256 as 0.0%', formatGridNumberCode(0.256, '0.0%')],\n      ['-5 as 0;(0)', formatGridNumberCode(-5, '0;(0)')],\n      ['Invalid \"abc\"', validateGridNumberFormat('abc') ?? 'valid'],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Spreadsheet-style number masks\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A07-F49',
  title: 'Spreadsheet-style number masks',
  description:
    'Format codes like #,##0.00 and 0.0% format numbers and are validated.',
  expectedBehavior:
    'Thousands separators, percents and negative sections work.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'validateGridNumberFormat',
      description:
        'Validates a spreadsheet-style number format (e.g. #,##0.00;[Red]-#,##0.00).',
    },
    {
      kind: 'Function',
      name: 'formatGridNumberCode',
      description:
        'Formats a number with a code: sections are positive;negative;zero. Supports #,##0.00 and %.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const pairs: [string, string][] = [
      [
        '1234567.891 as #,##0.00',
        formatGridNumberCode(1234567.891, '#,##0.00'),
      ],
      ['0.256 as 0.0%', formatGridNumberCode(0.256, '0.0%')],
      ['-5 as 0;(0)', formatGridNumberCode(-5, '0;(0)')],
      ['Invalid "abc"', validateGridNumberFormat('abc') ?? 'valid'],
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
      label: 'Spreadsheet-style number masks',
    });
    void demo;
  },
} satisfies Example;
