import { mountGridDemo } from './_demo/index.js';
import { createHeaderMenuState } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createHeaderMenuState } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst s: Record<string, boolean> = { t: true };\nconst pairs = (): [string, string][] => {\nconst m = createHeaderMenuState();\nconst focus = m.open('age', 'menu', 4);\nconst attrs = JSON.stringify(m.buttonAttributes('age'));\nconst down = m.keydown('ArrowDown');\nconst esc = m.keydown('Escape');\nreturn [\n  ['Open on the age header', 'focus goes to ' + focus.focus],\n  ['Header button', attrs],\n  ['Arrow down', 'item ' + String(down.focusItem)],\n  ['Escape', 'closed, focus returns to ' + String(esc.closed?.returnFocusTo)],\n  ['Header button after', JSON.stringify(m.buttonAttributes('age'))],\n];\n};\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Accessible Header Menus and Filter Popups\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs().map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A23-F23',
  title: 'Accessible Header Menus and Filter Popups',
  description:
    'A state model for column menus and filter popups: aria-haspopup and aria-expanded on the header button, focus moves in on open, Tab is trapped in dialogs, Escape closes and focus returns to the header.',
  expectedBehavior:
    'Opening moves focus into the popup, Escape closes it and returns focus to the invoking header.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createHeaderMenuState',
      description: 'Menu and dialog semantics for a header popup.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const s: Record<string, boolean> = { t: true };
    const pairs = (): [string, string][] => {
      const m = createHeaderMenuState();
      const focus = m.open('age', 'menu', 4);
      const attrs = JSON.stringify(m.buttonAttributes('age'));
      const down = m.keydown('ArrowDown');
      const esc = m.keydown('Escape');
      return [
        ['Open on the age header', 'focus goes to ' + focus.focus],
        ['Header button', attrs],
        ['Arrow down', 'item ' + String(down.focusItem)],
        [
          'Escape',
          'closed, focus returns to ' + String(esc.closed?.returnFocusTo),
        ],
        ['Header button after', JSON.stringify(m.buttonAttributes('age'))],
      ];
    };
    const rows = (): Row[] =>
      pairs().map(([input, result], i) => ({
        id: String(i + 1),
        input,
        result,
      }));
    const demo = mountGridDemo<Row>(target, {
      data: rows(),
      columns: [
        { id: 'input', field: 'input', header: 'Case', width: 260 },
        { id: 'result', field: 'result', header: 'Outcome', width: 340 },
      ],
      gridOptions: { getRowId: (row: Row) => row.id },
      label: 'Accessible Header Menus and Filter Popups',
    });
    void demo;
  },
} satisfies Example;
