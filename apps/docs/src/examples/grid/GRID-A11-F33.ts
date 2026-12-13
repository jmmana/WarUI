import { mountGridDemo } from './_demo/index.js';
import { createCheckboxSweep } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createCheckboxSweep } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst rows = [{ key: 'a' }, { key: 'b' }, { key: 'c', disabled: true }, { key: 'd' }];\nlet selected: readonly string[] = ['b'];\nconst sweep = createCheckboxSweep(rows, () => selected, (keys, intent) => {\n  selected = intent === 'select' ? [...new Set([...selected, ...keys])] : selected.filter((k) => !keys.includes(k));\n});\nsweep.begin('a');\nsweep.visit('d');\nconst restored = sweep.cancelSelectionSweep();\nsweep.begin('a');\nsweep.visit('d');\nconst done = sweep.end();\nconst pairs: [string, string][] = [\n  ['Cancelled sweep restores', restored.join(', ')],\n  ['Committed sweep', done ? done.intent + ' ' + done.keys.join(', ') : 'none'],\n  ['Selection afterwards', selected.join(', ')],\n];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Checkbox sweep selection\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A11-F33',
  title: 'Checkbox sweep selection',
  description:
    'A pointer sweep starting on a checkbox applies the starting intent to every eligible visited row as one operation.',
  expectedBehavior:
    'Sweeping from an unchecked box selects the visited rows once; cancelling restores the original selection.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createCheckboxSweep',
      description:
        'Creates a sweep with begin, visit, end and cancelSelectionSweep.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const rows = [
      { key: 'a' },
      { key: 'b' },
      { key: 'c', disabled: true },
      { key: 'd' },
    ];
    let selected: readonly string[] = ['b'];
    const sweep = createCheckboxSweep(
      rows,
      () => selected,
      (keys, intent) => {
        selected =
          intent === 'select'
            ? [...new Set([...selected, ...keys])]
            : selected.filter((k) => !keys.includes(k));
      },
    );
    sweep.begin('a');
    sweep.visit('d');
    const restored = sweep.cancelSelectionSweep();
    sweep.begin('a');
    sweep.visit('d');
    const done = sweep.end();
    const pairs: [string, string][] = [
      ['Cancelled sweep restores', restored.join(', ')],
      [
        'Committed sweep',
        done ? done.intent + ' ' + done.keys.join(', ') : 'none',
      ],
      ['Selection afterwards', selected.join(', ')],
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
      label: 'Checkbox sweep selection',
    });
    void demo;
  },
} satisfies Example;
