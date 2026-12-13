import { mountGridDemo } from './_demo/index.js';
import {
  previewGridLongText,
  gridTextEditorRows,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, previewGridLongText, gridTextEditorRows } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const text = 'Customer asked for a refund.\\nSecond call: escalated.\\nThird call: resolved.';\n    const p = previewGridLongText(text, 40);\n    const pairs: [string, string][] = [\n      ['Preview', p.preview],\n      ['Lines', String(p.lines)],\n      ['Editor rows', String(gridTextEditorRows(text))],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Expandable long-text column\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A07-F46',
  title: 'Expandable long-text column',
  description:
    'Long text previews in the cell and opens in a viewer or taller editor.',
  expectedBehavior: 'Multi-line text is truncated and editor rows are bounded.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'previewGridLongText',
      description:
        'Long-text cell: preview with a char limit, plus textarea rows for the editor.',
    },
    {
      kind: 'Function',
      name: 'gridTextEditorRows',
      description: 'Rows to show in the text editor, bounded.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const text =
      'Customer asked for a refund.\nSecond call: escalated.\nThird call: resolved.';
    const p = previewGridLongText(text, 40);
    const pairs: [string, string][] = [
      ['Preview', p.preview],
      ['Lines', String(p.lines)],
      ['Editor rows', String(gridTextEditorRows(text))],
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
      label: 'Expandable long-text column',
    });
    void demo;
  },
} satisfies Example;
