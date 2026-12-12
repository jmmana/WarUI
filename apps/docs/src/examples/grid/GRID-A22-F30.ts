import { mountGridDemo } from './_demo/index.js';
import { createColumnStyleEditor } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createColumnStyleEditor } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst columns = [\n  { id: 'amount', kind: 'number' as const },\n  { id: 'name', kind: 'text' as const, options: ['align' as const] },\n];\nconst editor = createColumnStyleEditor(columns, {}, { min: 0, max: 200 });\neditor.set('amount', 'numberFormat', { style: 'currency', currency: 'USD' });\neditor.set('amount', 'negativeColor', 'red');\nconst hidden = editor.set('name', 'numberFormat', {});\nconst restored = createColumnStyleEditor(columns);\nrestored.restore(editor.save());\nconst pairs: [string, string][] = [\n  ['1234.5 with a currency format', editor.render('amount', 1234.5).text],\n  ['-5 colour', String(editor.render('amount', -5).color)],\n  ['Number format on a text column', String(hidden.reason)],\n  ['Restored from saved state', restored.render('amount', 1234.5).text],\n];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"End-user column style editor\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A22-F30',
  title: 'End-user column style editor',
  description:
    'A Style tab lets users choose formats, colours, bars, weight and alignment, stored in the saved state.',
  expectedBehavior:
    'Each option updates the display, user styles are saved and restored exactly, and options a column does not allow are hidden.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createColumnStyleEditor',
      description: 'Creates the editor with set, render, save and restore.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const columns = [
      { id: 'amount', kind: 'number' as const },
      { id: 'name', kind: 'text' as const, options: ['align' as const] },
    ];
    const editor = createColumnStyleEditor(columns, {}, { min: 0, max: 200 });
    editor.set('amount', 'numberFormat', {
      style: 'currency',
      currency: 'USD',
    });
    editor.set('amount', 'negativeColor', 'red');
    const hidden = editor.set('name', 'numberFormat', {});
    const restored = createColumnStyleEditor(columns);
    restored.restore(editor.save());
    const pairs: [string, string][] = [
      ['1234.5 with a currency format', editor.render('amount', 1234.5).text],
      ['-5 colour', String(editor.render('amount', -5).color)],
      ['Number format on a text column', String(hidden.reason)],
      ['Restored from saved state', restored.render('amount', 1234.5).text],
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
      label: 'End-user column style editor',
    });
    void demo;
  },
} satisfies Example;
