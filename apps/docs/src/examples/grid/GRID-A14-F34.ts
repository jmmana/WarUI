import { mountGridDemo } from './_demo/index.js';
import { createRichTextCell, sanitizeRichText } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createRichTextCell, sanitizeRichText } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst dirty = '<p onclick=\"x()\">Hello <strong>team</strong></p><script>alert(1)</script><a href=\"javascript:alert(1)\">link</a>';\nconst cell = createRichTextCell('<p>Old</p>', 'markdown');\nconst stored = cell.save(dirty);\nconst pairs: [string, string][] = [\n  ['Sanitized HTML', sanitizeRichText(dirty)],\n  ['Stored as Markdown', stored],\n  ['Plain text for CSV', createRichTextCell('', 'html').plain()],\n];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Rich text cell editor\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A14-F34',
  title: 'Rich text cell editor',
  description:
    'Formatted content is sanitized on save, stored as HTML or Markdown, and Escape keeps the original.',
  expectedBehavior:
    'Scripts, handlers and javascript links are removed, the stored format matches richTextFormat, and plain text is available for CSV.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createRichTextCell',
      description: 'Creates a cell with save, cancel and plain.',
    },
    {
      kind: 'Function',
      name: 'sanitizeRichText',
      description: 'Removes scripts, handlers and unsafe links.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const dirty =
      '<p onclick="x()">Hello <strong>team</strong></p><script>alert(1)</script><a href="javascript:alert(1)">link</a>';
    const cell = createRichTextCell('<p>Old</p>', 'markdown');
    const stored = cell.save(dirty);
    const pairs: [string, string][] = [
      ['Sanitized HTML', sanitizeRichText(dirty)],
      ['Stored as Markdown', stored],
      ['Plain text for CSV', createRichTextCell('', 'html').plain()],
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
      label: 'Rich text cell editor',
    });
    void demo;
  },
} satisfies Example;
