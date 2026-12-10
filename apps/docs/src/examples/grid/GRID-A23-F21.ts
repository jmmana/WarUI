import { mountGridDemo } from './_demo/index.js';
import { createRowReorder, moveRowTo } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createRowReorder, moveRowTo } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst s: Record<string, boolean> = { t: false };\nconst pairs = (): [string, string][] => {\nconst r = createRowReorder(['Task A', 'Task B', 'Task C', 'Task D']);\nconst log: [string, string][] = [['Space on Task B', r.grab('Task B')], ['Arrow down', r.moveDown()], ['Arrow down', r.moveDown()]];\nconst end = s.t ? r.cancel() : r.drop();\nlog.push([s.t ? 'Escape' : 'Space', end.announcement]);\nlog.push(['Order', end.ids.join(', ')]);\nreturn log;\n};\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Keyboard Alternative for Row Drag Reordering\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs().map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A23-F21',
  title: 'Keyboard Alternative for Row Drag Reordering',
  description:
    'A grab, move and drop keyboard mode plus move up, down and to-position commands. Every step is announced and Escape restores the original position.',
  expectedBehavior:
    'Arrow keys move the grabbed row, Space or Enter drops it, and Escape returns it to where it started.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createRowReorder',
      description: 'Grab, move, drop state machine with announcements.',
    },
    {
      kind: 'Function',
      name: 'moveRowTo',
      description: 'Move one id to a 1-based position.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const s: Record<string, boolean> = { t: false };
    const pairs = (): [string, string][] => {
      const r = createRowReorder(['Task A', 'Task B', 'Task C', 'Task D']);
      const log: [string, string][] = [
        ['Space on Task B', r.grab('Task B')],
        ['Arrow down', r.moveDown()],
        ['Arrow down', r.moveDown()],
      ];
      const end = s.t ? r.cancel() : r.drop();
      log.push([s.t ? 'Escape' : 'Space', end.announcement]);
      log.push(['Order', end.ids.join(', ')]);
      return log;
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
      label: 'Keyboard Alternative for Row Drag Reordering',
    });
    demo.toggle('Cancel with Escape', false, (checked) => {
      s.t = checked;
      demo.grid.setRows(rows());
    });
    void demo;
  },
} satisfies Example;
