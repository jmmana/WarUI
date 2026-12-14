import { mountGridDemo } from './_demo/index.js';
import { resolveGridHeaderRow } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, resolveGridHeaderRow } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const r = resolveGridHeaderRow({ showColumnHeaders: false, columns: [{ id: 'qty', header: 'Quantity' }, { id: 'act', accessibleLabel: 'Row actions' }] });\n    const pairs: [string, string][] = [\n      ['Visible', String(r.visible)],\n      ['Hidden class', r.visuallyHiddenClass ?? 'none'],\n      ['Accessible labels', r.labels.map((l) => l.label).join(', ')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Visually hidden header row\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A07-F37',
  title: 'Visually hidden header row',
  description:
    'Headers can hide visually while screen readers keep the labels.',
  expectedBehavior: 'Hidden headers keep accessible labels.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'resolveGridHeaderRow',
      description:
        'Resolves the header row: visually hidden headers stay in the accessibility tree with accessible labels.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const r = resolveGridHeaderRow({
      showColumnHeaders: false,
      columns: [
        { id: 'qty', header: 'Quantity' },
        { id: 'act', accessibleLabel: 'Row actions' },
      ],
    });
    const pairs: [string, string][] = [
      ['Visible', String(r.visible)],
      ['Hidden class', r.visuallyHiddenClass ?? 'none'],
      ['Accessible labels', r.labels.map((l) => l.label).join(', ')],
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
      label: 'Visually hidden header row',
    });
    void demo;
  },
} satisfies Example;
