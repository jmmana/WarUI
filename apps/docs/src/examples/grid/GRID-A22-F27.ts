import { mountGridDemo } from './_demo/index.js';
import { createGridToasts } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createGridToasts } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst toasts = createGridToasts({ maxVisible: 2 });\nconst first = toasts.toast({ message: 'Saved', severity: 'success', timeout: 1000 });\ntoasts.toast({ message: 'Offline', severity: 'warning', timeout: 0 });\ntoasts.toast({ message: 'Synced', timeout: 1000 });\nconst shown = toasts.visible().map((t) => t.message).join(', ');\ntoasts.setHold(first, true);\ntoasts.tick(1500);\nconst held = toasts.visible().map((t) => t.message).join(', ');\ntoasts.setHold(first, false);\ntoasts.tick(1500);\nconst pairs: [string, string][] = [\n  ['Visible with max 2', shown + ' (' + 1 + ' waiting)'],\n  ['After 1.5 s with Saved held', held],\n  ['After releasing and 1.5 s', toasts.visible().map((t) => t.message).join(', ')],\n];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"In-grid toast notifications\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A22-F27',
  title: 'In-grid toast notifications',
  description:
    'Short messages with severity and actions stack over the grid, queue beyond a maximum, pause while held and auto-dismiss.',
  expectedBehavior:
    'Toasts appear in creation order up to the maximum, the timer pauses while held, and actions close the toast unless told otherwise.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createGridToasts',
      description: 'Creates grid.toast and grid.dismissToast.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const toasts = createGridToasts({ maxVisible: 2 });
    const first = toasts.toast({
      message: 'Saved',
      severity: 'success',
      timeout: 1000,
    });
    toasts.toast({ message: 'Offline', severity: 'warning', timeout: 0 });
    toasts.toast({ message: 'Synced', timeout: 1000 });
    const shown = toasts
      .visible()
      .map((t) => t.message)
      .join(', ');
    toasts.setHold(first, true);
    toasts.tick(1500);
    const held = toasts
      .visible()
      .map((t) => t.message)
      .join(', ');
    toasts.setHold(first, false);
    toasts.tick(1500);
    const pairs: [string, string][] = [
      ['Visible with max 2', shown + ' (' + 1 + ' waiting)'],
      ['After 1.5 s with Saved held', held],
      [
        'After releasing and 1.5 s',
        toasts
          .visible()
          .map((t) => t.message)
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
      label: 'In-grid toast notifications',
    });
    void demo;
  },
} satisfies Example;
