import { mountGridDemo } from './_demo/index.js';
import { createCellNotes } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createCellNotes } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst s: Record<string, boolean> = { t: true };\nconst pairs = (): [string, string][] => {\nconst notes = createCellNotes();\nnotes.set('ada', 'price', 'Confirm the discount');\nnotes.set('bob', 'qty', 'Backordered');\nreturn [\n  ['Ada / price', notes.hasNote('ada', 'price') ? 'indicator: ' + notes.get('ada', 'price')?.text : 'no note'],\n  ['Ada / qty', notes.hasNote('ada', 'qty') ? 'indicator' : 'no note'],\n  ['Bob / qty', notes.get('bob', 'qty')?.text ?? 'no note'],\n  ['Unsaved notes', String(notes.list().filter((n) => !n.saved).length)],\n];\n};\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Cell notes\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs().map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A12-F28',
  title: 'Cell notes',
  description:
    'Notes are keyed by row id and column id, show an indicator, follow their row through sorting, and are saved through a host provider.',
  expectedBehavior:
    'A note shows an indicator on its cell, survives reordering, and a failing provider keeps the note marked as unsaved.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createCellNotes',
      description:
        'Store of notes keyed by row and column with provider saving.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const s: Record<string, boolean> = { t: true };
    const pairs = (): [string, string][] => {
      const notes = createCellNotes();
      notes.set('ada', 'price', 'Confirm the discount');
      notes.set('bob', 'qty', 'Backordered');
      return [
        [
          'Ada / price',
          notes.hasNote('ada', 'price')
            ? 'indicator: ' + notes.get('ada', 'price')?.text
            : 'no note',
        ],
        ['Ada / qty', notes.hasNote('ada', 'qty') ? 'indicator' : 'no note'],
        ['Bob / qty', notes.get('bob', 'qty')?.text ?? 'no note'],
        ['Unsaved notes', String(notes.list().filter((n) => !n.saved).length)],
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
      label: 'Cell notes',
    });
    void demo;
  },
} satisfies Example;
