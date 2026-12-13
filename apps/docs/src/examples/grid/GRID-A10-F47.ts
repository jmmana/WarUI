import { mountGridDemo } from './_demo/index.js';
import {
  matchGridBoolean,
  parseGridDuration,
  matchGridDuration,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, matchGridBoolean, parseGridDuration, matchGridDuration } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n\n    const pairs: [string, string][] = [\n      ['Blank = false (default)', String(matchGridBoolean(null, false))],\n      ['Blank = false (blankAsFalse)', String(matchGridBoolean(null, false, true))],\n      ['\"1h 30m\" in ms', String(parseGridDuration('1h 30m'))],\n      ['45 min less than 1h', String(matchGridDuration(45 * 60000, 'lt', '1h'))],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Boolean and duration predicates\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A10-F47',
  title: 'Boolean and duration predicates',
  description:
    'Blank booleans can count as false and durations parse from text like 1h 30m.',
  expectedBehavior: 'Duration comparisons use parsed milliseconds.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'matchGridBoolean',
      description: 'Boolean filter where blank can count as false.',
    },
    {
      kind: 'Function',
      name: 'parseGridDuration',
      description: "Parses '1h 30m' style durations to milliseconds.",
    },
    {
      kind: 'Function',
      name: 'matchGridDuration',
      description: 'Duration predicate.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const pairs: [string, string][] = [
      ['Blank = false (default)', String(matchGridBoolean(null, false))],
      [
        'Blank = false (blankAsFalse)',
        String(matchGridBoolean(null, false, true)),
      ],
      ['"1h 30m" in ms', String(parseGridDuration('1h 30m'))],
      [
        '45 min less than 1h',
        String(matchGridDuration(45 * 60000, 'lt', '1h')),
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
      label: 'Boolean and duration predicates',
    });
    void demo;
  },
} satisfies Example;
