import { mountGridDemo } from './_demo/index.js';
import {
  encodeGridExampleState,
  decodeGridExampleState,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, encodeGridExampleState, decodeGridExampleState } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const token = encodeGridExampleState({ rows: 20, theme: 'dark' });\n    const back = decodeGridExampleState(token);\n    const pairs: [string, string][] = [\n      ['Token', token],\n      ['Decoded', JSON.stringify(back)],\n      ['Garbage', String(decodeGridExampleState('%%%'))],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Shareable playground links\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A30-F02',
  title: 'Shareable playground links',
  description:
    'Example state is encoded into a URL-safe token and decoded back.',
  expectedBehavior:
    'The decoded state equals the original and garbage decodes to nothing.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'encodeGridExampleState',
      description: 'Encodes example state into a URL-safe shareable string.',
    },
    {
      kind: 'Function',
      name: 'decodeGridExampleState',
      description:
        'Decodes a shareable string; returns undefined when it is not valid.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const token = encodeGridExampleState({ rows: 20, theme: 'dark' });
    const back = decodeGridExampleState(token);
    const pairs: [string, string][] = [
      ['Token', token],
      ['Decoded', JSON.stringify(back)],
      ['Garbage', String(decodeGridExampleState('%%%'))],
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
      label: 'Shareable playground links',
    });
    void demo;
  },
} satisfies Example;
