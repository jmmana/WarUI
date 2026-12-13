import { mountGridDemo } from './_demo/index.js';
import { maskGridValue, createGridMaskReveal } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, maskGridValue, createGridMaskReveal } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    let clock = 0;\n    const reveal = createGridMaskReveal(2000, (id) => id !== 'locked', () => clock);\n    reveal.reveal('r1');\n    const during = reveal.isRevealed('r1');\n    clock = 2500;\n    const pairs: [string, string][] = [\n      ['Masked card', maskGridValue('4111111111111111', '*', 4)],\n      ['Revealed now', String(during)],\n      ['After 2.5 s', String(reveal.isRevealed('r1'))],\n      ['Locked row can reveal', String(reveal.reveal('locked'))],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Masked display column\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A07-F44',
  title: 'Masked display column',
  description: 'Values show masked and reveal for a limited time when allowed.',
  expectedBehavior: 'A revealed value re-masks after the duration.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'maskGridValue',
      description:
        'Masks a value for display, keeping the last visible characters.',
    },
    {
      kind: 'Function',
      name: 'createGridMaskReveal',
      description:
        'Reveal controller: a revealed cell re-masks after the duration; canReveal gates the action.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    let clock = 0;
    const reveal = createGridMaskReveal(
      2000,
      (id) => id !== 'locked',
      () => clock,
    );
    reveal.reveal('r1');
    const during = reveal.isRevealed('r1');
    clock = 2500;
    const pairs: [string, string][] = [
      ['Masked card', maskGridValue('4111111111111111', '*', 4)],
      ['Revealed now', String(during)],
      ['After 2.5 s', String(reveal.isRevealed('r1'))],
      ['Locked row can reveal', String(reveal.reveal('locked'))],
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
      label: 'Masked display column',
    });
    void demo;
  },
} satisfies Example;
