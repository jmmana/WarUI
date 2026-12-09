import { mountGridDemo } from './_demo/index.js';
import {
  SheetError,
  SHEET_ERROR_CODES,
  isSheetError,
  describeSheetError,
  sheetErrorLabel,
  parseSheetError,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const inputs: string[] = [
  '#DIV/0!',
  '#VALUE!',
  '#REF!',
  '#NAME?',
  '#NUM!',
  '#N/A',
  '#NULL!',
];

const snippet =
  "import { defineWarGrid, SheetError, SHEET_ERROR_CODES, isSheetError, describeSheetError, sheetErrorLabel, parseSheetError } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst s: Record<string, string | boolean> = { fix: false };\nconst inputs: string[] = ['#DIV/0!','#VALUE!','#REF!','#NAME?','#NUM!','#N/A','#NULL!'];\nconst compute = (v: string): string => s.fix ? describeSheetError(v as '#N/A').fix : describeSheetError(v as '#N/A').meaning;\nconst pairs = (): [string, string][] => inputs.map((v): [string, string] => [v, compute(v)]);\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Documented error values\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: \"Error\", width: 260 },\n  { id: 'result', field: 'result', header: \"Documentation\", width: 300 },\n];\ngrid.rowData = pairs().map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A13-F07',
  title: 'Documented error values',
  description:
    'Formula errors are values with a code, a documented meaning and a fix, so they show in cells and are read by screen readers.',
  expectedBehavior:
    'Each error shows its code and, in the second column, what it means and how to fix it.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Class',
      name: 'SheetError',
      description: 'Error value with code and detail.',
    },
    {
      kind: 'Function',
      name: 'describeSheetError',
      description: 'Meaning and fix for a code.',
    },
    {
      kind: 'Function',
      name: 'sheetErrorLabel',
      description: 'Accessible label.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const s: Record<string, string | boolean> = { fix: false };
    const compute = (v: string): string =>
      s.fix
        ? describeSheetError(v as '#N/A').fix
        : describeSheetError(v as '#N/A').meaning;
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
        { id: 'input', field: 'input', header: 'Error', width: 260 },
        { id: 'result', field: 'result', header: 'Documentation', width: 300 },
      ],
      gridOptions: { getRowId: (row: Row) => row.id },
      label: 'Documented error values',
    });
    const update = () => demo.grid.setRows(rows());
    demo.toggle('Show the fix instead of the meaning', false, (checked) => {
      s.fix = checked;
      update();
    });
  },
} satisfies Example;
