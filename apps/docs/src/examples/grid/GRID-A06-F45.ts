import { mountGridDemo } from './_demo/index.js';
import {
  gridBuildAlphabetIndex,
  gridGetIndexKey,
  gridJumpToIndex,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridBuildAlphabetIndex, gridGetIndexKey, gridJumpToIndex } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const names = ['Ada', 'Alan', 'Bob', 'Sam', 'Sara', 'Tim'];\n    const idx = gridBuildAlphabetIndex(names);\n    const filtered = gridBuildAlphabetIndex(['Bob', 'Tim']);\n    const pairs: [string, string][] = [\n      ['Jump to S', String(gridJumpToIndex(idx, 'S'))],\n      ['Jump to Z', String(gridJumpToIndex(idx, 'Z'))],\n      ['Available letters', idx.letters.filter((l) => l.available).map((l) => l.letter).join('')],\n      ['After filter', filtered.letters.filter((l) => l.available).map((l) => l.letter).join('')],\n      ['Key for row 4', String(gridGetIndexKey(idx, 4))],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Alphabetic fast-scroll index\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A06-F45',
  title: 'Alphabetic fast-scroll index',
  description: 'A letter index jumps to the first row of each section.',
  expectedBehavior:
    'S jumps to its first row; Z is disabled; filtering recalculates letters.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridBuildAlphabetIndex',
      description:
        'Builds the fast-scroll index from the active ordering; unavailable letters stay listed but are disabled.',
    },
    {
      kind: 'Function',
      name: 'gridGetIndexKey',
      description: 'gridGetIndexKey',
    },
    {
      kind: 'Function',
      name: 'gridJumpToIndex',
      description:
        'Jump target row, or undefined when the letter is unavailable (no jump).',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const names = ['Ada', 'Alan', 'Bob', 'Sam', 'Sara', 'Tim'];
    const idx = gridBuildAlphabetIndex(names);
    const filtered = gridBuildAlphabetIndex(['Bob', 'Tim']);
    const pairs: [string, string][] = [
      ['Jump to S', String(gridJumpToIndex(idx, 'S'))],
      ['Jump to Z', String(gridJumpToIndex(idx, 'Z'))],
      [
        'Available letters',
        idx.letters
          .filter((l) => l.available)
          .map((l) => l.letter)
          .join(''),
      ],
      [
        'After filter',
        filtered.letters
          .filter((l) => l.available)
          .map((l) => l.letter)
          .join(''),
      ],
      ['Key for row 4', String(gridGetIndexKey(idx, 4))],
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
      label: 'Alphabetic fast-scroll index',
    });
    void demo;
  },
} satisfies Example;
