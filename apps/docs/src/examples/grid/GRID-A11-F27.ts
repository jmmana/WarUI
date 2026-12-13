import { mountGridDemo } from './_demo/index.js';
import { createTextSelectionMode } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createTextSelectionMode } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst mode = createTextSelectionMode({ modifier: 'alt' });\nconst off = mode.dragOwner({});\nmode.enter();\nconst plain = mode.dragOwner({});\nconst modified = mode.dragOwner({ modifiers: ['alt'] });\nconst link = mode.dragOwner({ interactiveTarget: true });\nmode.exitTextSelection();\nconst pairs: [string, string][] = [\n  ['Mode off, drag', off],\n  ['Mode on, plain drag', plain],\n  ['Mode on, Alt drag', modified],\n  ['Mode on, drag on a link', link],\n  ['After exitTextSelection()', mode.dragOwner({})],\n];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Native text selection inside cells\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A11-F27',
  title: 'Native text selection inside cells',
  description:
    'An opt-in mode lets the browser own the drag on text cells while grid selection resumes through a toggle or modifier.',
  expectedBehavior:
    'In text mode a plain drag belongs to the browser; the modifier, editors and links keep grid behaviour; exiting restores grid selection.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createTextSelectionMode',
      description: 'Creates the mode with dragOwner and exitTextSelection.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const mode = createTextSelectionMode({ modifier: 'alt' });
    const off = mode.dragOwner({});
    mode.enter();
    const plain = mode.dragOwner({});
    const modified = mode.dragOwner({ modifiers: ['alt'] });
    const link = mode.dragOwner({ interactiveTarget: true });
    mode.exitTextSelection();
    const pairs: [string, string][] = [
      ['Mode off, drag', off],
      ['Mode on, plain drag', plain],
      ['Mode on, Alt drag', modified],
      ['Mode on, drag on a link', link],
      ['After exitTextSelection()', mode.dragOwner({})],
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
      label: 'Native text selection inside cells',
    });
    void demo;
  },
} satisfies Example;
