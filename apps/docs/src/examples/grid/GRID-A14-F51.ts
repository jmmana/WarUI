import { mountGridDemo } from './_demo/index.js';
import { createSegmentEditor } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createSegmentEditor } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst editor = createSegmentEditor(\n  [{ label: 'Build', start: 1.4, end: 4.6 }],\n  { segmentScale: { start: 0, end: 24, unit: 1 } },\n);\nconst overlap = editor.add({ label: 'Test', start: 3, end: 6 });\neditor.add({ label: 'Test', start: 6, end: 9 });\neditor.drag(1, 'end', 10.4);\nconst pairs: [string, string][] = [\n  ['Snapped on load', editor.segments()[0].label + ' ' + editor.segments()[0].start + '-' + editor.segments()[0].end],\n  ['Overlapping add', overlap.ok ? 'added' : String(overlap.reason)],\n  ['After dragging Test end', editor.segments().map((s) => s.label + ' ' + s.start + '-' + s.end).join(', ')],\n];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Timeline segment editor inside cells\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A14-F51',
  title: 'Timeline segment editor inside cells',
  description:
    'A cell holds labelled start and end segments that snap to a unit and cannot overlap unless allowed.',
  expectedBehavior:
    'Edits snap to the unit, overlapping changes are refused, and the value is an ordered array of label, start and end.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createSegmentEditor',
      description: 'Creates the editor with add, drag and remove.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const editor = createSegmentEditor(
      [{ label: 'Build', start: 1.4, end: 4.6 }],
      { segmentScale: { start: 0, end: 24, unit: 1 } },
    );
    const overlap = editor.add({ label: 'Test', start: 3, end: 6 });
    editor.add({ label: 'Test', start: 6, end: 9 });
    editor.drag(1, 'end', 10.4);
    const pairs: [string, string][] = [
      [
        'Snapped on load',
        editor.segments()[0].label +
          ' ' +
          editor.segments()[0].start +
          '-' +
          editor.segments()[0].end,
      ],
      ['Overlapping add', overlap.ok ? 'added' : String(overlap.reason)],
      [
        'After dragging Test end',
        editor
          .segments()
          .map((s) => s.label + ' ' + s.start + '-' + s.end)
          .join(', '),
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
      label: 'Timeline segment editor inside cells',
    });
    void demo;
  },
} satisfies Example;
