import { mountGridDemo } from './_demo/index.js';
import { createAiHighlights } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createAiHighlights } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const h = createAiHighlights({ read: false });\n    h.mark('1', 'price', 'changed');\n    h.mark('2', 'price', 'read');\n    const pairs: [string, string][] = [\n      ['Row 1 price', String(h.get('1', 'price'))],\n      ['Row 2 price (read, off)', String(h.get('2', 'price'))],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Highlight records touched by AI actions\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A27-F27',
  title: 'Highlight records touched by AI actions',
  description:
    'Cells changed by AI commands are highlighted, reads only when enabled, until timeout or clear.',
  expectedBehavior:
    'Changed cells show a highlight, read cells do not unless enabled, and clear removes both.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createAiHighlights',
      description:
        'Tracks cells touched by AI commands, with expiry and clearing.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const h = createAiHighlights({ read: false });
    h.mark('1', 'price', 'changed');
    h.mark('2', 'price', 'read');
    const pairs: [string, string][] = [
      ['Row 1 price', String(h.get('1', 'price'))],
      ['Row 2 price (read, off)', String(h.get('2', 'price'))],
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
      label: 'Highlight records touched by AI actions',
    });
    void demo;
  },
} satisfies Example;
