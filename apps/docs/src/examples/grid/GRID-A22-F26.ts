import { mountGridDemo } from './_demo/index.js';
import { createGridDialog } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createGridDialog } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst dialog = createGridDialog({ activeCell: () => 'r3:name' });\nconst answer = dialog.open({\n  title: 'Delete row?',\n  html: true,\n  content: '<b onclick=\"x()\">Row 3</b><script>alert(1)</script>',\n  buttons: [{ id: 'delete', label: 'Delete' }, { id: 'cancel', label: 'Cancel' }],\n});\nconst second = dialog.open({ title: 'Second' });\nconst during = {\n  blocked: dialog.blocksGrid(),\n  focusReturn: dialog.returnFocusTo(),\n  content: dialog.active()?.content,\n  queued: dialog.queued(),\n};\ndialog.close('delete');\nconst pairs: [string, string][] = [\n  ['Grid blocked while open', String(during.blocked)],\n  ['Focus returns to', String(during.focusReturn)],\n  ['Sanitized content', String(during.content)],\n  ['Queued dialogs', String(during.queued)],\n  ['Second dialog is now', String(dialog.active()?.title)],\n];\nvoid answer;\nvoid second;\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"In-grid modal dialog\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A22-F26',
  title: 'In-grid modal dialog',
  description:
    'A dialog overlays the grid, blocks it while open, returns focus to the active cell and resolves a promise with the pressed button.',
  expectedBehavior:
    'The grid is blocked while open, the promise resolves with the button id or null, a second dialog is queued and HTML is sanitized.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createGridDialog',
      description: 'Creates grid.dialog with open, close, dismiss and destroy.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const dialog = createGridDialog({ activeCell: () => 'r3:name' });
    const answer = dialog.open({
      title: 'Delete row?',
      html: true,
      content: '<b onclick="x()">Row 3</b><script>alert(1)</script>',
      buttons: [
        { id: 'delete', label: 'Delete' },
        { id: 'cancel', label: 'Cancel' },
      ],
    });
    const second = dialog.open({ title: 'Second' });
    const during = {
      blocked: dialog.blocksGrid(),
      focusReturn: dialog.returnFocusTo(),
      content: dialog.active()?.content,
      queued: dialog.queued(),
    };
    dialog.close('delete');
    const pairs: [string, string][] = [
      ['Grid blocked while open', String(during.blocked)],
      ['Focus returns to', String(during.focusReturn)],
      ['Sanitized content', String(during.content)],
      ['Queued dialogs', String(during.queued)],
      ['Second dialog is now', String(dialog.active()?.title)],
    ];
    void answer;
    void second;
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
      label: 'In-grid modal dialog',
    });
    void demo;
  },
} satisfies Example;
