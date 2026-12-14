import { mountGridDemo } from './_demo/index.js';
import {
  detectTextDirection,
  isolateBidi,
  applyCellDirection,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const inputs: string[] = [
  'Order #42 from שלום',
  'مرحبا (Cairo) 2026',
  'Plain English',
  '12345',
];

const snippet =
  "import { defineWarGrid, detectTextDirection, isolateBidi, applyCellDirection } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst s: Record<string, string | boolean> = { iso: true };\nconst inputs: string[] = ['Order #42 from \u05e9\u05dc\u05d5\u05dd','\u0645\u0631\u062d\u0628\u0627 (Cairo) 2026','Plain English','12345'];\nconst compute = (v: string): string => s.iso ? detectTextDirection(v) + ' | ' + isolateBidi(v) : detectTextDirection(v) + ' | ' + v;\nconst pairs = (): [string, string][] => inputs.map((v): [string, string] => [v, compute(v)]);\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Bidirectional text isolation in cells\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: \"Input\", width: 260 },\n  { id: 'result', field: 'result', header: \"Result\", width: 300 },\n];\ngrid.rowData = pairs().map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A24-F17',
  title: 'Bidirectional text isolation in cells',
  description:
    'Cells with mixed left-to-right and right-to-left text are isolated so punctuation and numbers stay in place.',
  expectedBehavior:
    'The result column shows the detected direction and the isolated text; with isolation off, neighbouring text can reorder.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'detectTextDirection',
      description: 'First strong direction of a text.',
    },
    {
      kind: 'Function',
      name: 'isolateBidi',
      description: 'Wrap text in first-strong isolates.',
    },
    {
      kind: 'Function',
      name: 'applyCellDirection',
      description: 'dir=auto on a cell element.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const s: Record<string, string | boolean> = { iso: true };
    const compute = (v: string): string =>
      s.iso
        ? detectTextDirection(v) + ' | ' + isolateBidi(v)
        : detectTextDirection(v) + ' | ' + v;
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
        { id: 'input', field: 'input', header: 'Input', width: 260 },
        { id: 'result', field: 'result', header: 'Result', width: 300 },
      ],
      gridOptions: { getRowId: (row: Row) => row.id },
      label: 'Bidirectional text isolation in cells',
    });
    const update = () => demo.grid.setRows(rows());
    demo.toggle('Isolate', true, (checked) => {
      s.iso = checked;
      update();
    });
  },
} satisfies Example;
