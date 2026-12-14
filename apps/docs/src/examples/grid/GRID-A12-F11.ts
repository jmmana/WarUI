import { mountGridDemo } from './_demo/index.js';
import {
  coercePastedValue,
  validatePastedMatrix,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const inputs: string[] = [
  '1,234.5',
  'abc',
  '-5',
  'yes',
  'maybe',
  '2026-02-28',
  '2026-02-30',
  'Closed',
  'closed ',
  'Archived',
];

const snippet =
  "import { defineWarGrid, coercePastedValue, validatePastedMatrix } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst s: Record<string, string | boolean> = { type: \"number\" };\nconst inputs: string[] = ['1,234.5','abc','-5','yes','maybe','2026-02-28','2026-02-30','Closed','closed ','Archived'];\nconst compute = (v: string): string => (() => { const type = s.type as 'number'; const r = coercePastedValue(v, { type, options: ['Open', 'Closed'], min: 0 }); return r.ok ? JSON.stringify(r.value) : 'rejected: ' + r.reason; })();\nconst pairs = (): [string, string][] => inputs.map((v): [string, string] => [v, compute(v)]);\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Typed paste validation\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: \"Pasted text\", width: 260 },\n  { id: 'result', field: 'result', header: \"Result\", width: 300 },\n];\ngrid.rowData = pairs().map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A12-F11',
  title: 'Typed paste validation',
  description:
    'Pasted text is converted to each column type; invalid cells are listed with a reason instead of corrupting data.',
  expectedBehavior:
    'Valid values convert to numbers, booleans, dates or enum members. Invalid ones show the reason and become empty.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'coercePastedValue',
      description: 'Convert one pasted cell to a column type.',
    },
    {
      kind: 'Function',
      name: 'validatePastedMatrix',
      description: 'Validate a pasted block and list errors.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const s: Record<string, string | boolean> = { type: 'number' };
    const compute = (v: string): string =>
      (() => {
        const type = s.type as 'number';
        const r = coercePastedValue(v, {
          type,
          options: ['Open', 'Closed'],
          min: 0,
        });
        return r.ok ? JSON.stringify(r.value) : 'rejected: ' + r.reason;
      })();
    const pairs = (): [string, string][] =>
      inputs.map((v): [string, string] => [v, compute(v)]);
    const rows = (): Row[] =>
      pairs().map(([input, result], i) => ({
        id: String(i + 1),
        input,
        result,
      }));
    const demo = mountGridDemo<Row>(target, {
      data: rows(),
      columns: [
        { id: 'input', field: 'input', header: 'Pasted text', width: 260 },
        { id: 'result', field: 'result', header: 'Result', width: 300 },
      ],
      gridOptions: { getRowId: (row: Row) => row.id },
      label: 'Typed paste validation',
    });
    const update = () => demo.grid.setRows(rows());
    demo.select(
      'Column type',
      [
        ['number', 'number'],
        ['boolean', 'boolean'],
        ['date', 'date'],
        ['enum', 'enum (Open, Closed)'],
        ['text', 'text'],
      ],
      (value) => {
        s.type = value;
        update();
      },
      'number',
    );
  },
} satisfies Example;
