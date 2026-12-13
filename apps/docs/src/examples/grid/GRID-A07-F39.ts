import { mountGridDemo } from './_demo/index.js';
import { renderGridMarkdown } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, renderGridMarkdown } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const ok = renderGridMarkdown('**Bold** and [docs](https://example.com)');\n    const bad = renderGridMarkdown('<img src=x onerror=1> [x](javascript:alert(1))');\n    const pairs: [string, string][] = [\n      ['Formatted', ok],\n      ['Hostile input', bad],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Markdown cell viewer\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A07-F39',
  title: 'Markdown cell viewer',
  description:
    'Cell Markdown renders with sanitising: html is escaped and unsafe links dropped.',
  expectedBehavior: 'Formatting works and script tags show as text.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'renderGridMarkdown',
      description:
        'Sanitising Markdown renderer for cell viewers: bold, italic, code and safe links only; everything else is escaped.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const ok = renderGridMarkdown('**Bold** and [docs](https://example.com)');
    const bad = renderGridMarkdown(
      '<img src=x onerror=1> [x](javascript:alert(1))',
    );
    const pairs: [string, string][] = [
      ['Formatted', ok],
      ['Hostile input', bad],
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
      label: 'Markdown cell viewer',
    });
    void demo;
  },
} satisfies Example;
