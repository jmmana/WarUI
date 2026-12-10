import { mountGridDemo } from './_demo/index.js';
import {
  formatWithNumbering,
  normalizeNativeDigits,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const inputs: string[] = ['1234', '1234567.89', '0', '42'];

const snippet =
  "import { defineWarGrid, formatWithNumbering, normalizeNativeDigits } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst s: Record<string, string | boolean> = { system: \"arab\" };\nconst inputs: string[] = ['1234','1234567.89','0','42'];\nconst compute = (v: string): string => formatWithNumbering(Number(v), 'en', s.system as 'latn') + '  ->  ' + normalizeNativeDigits(formatWithNumbering(Number(v), 'en', s.system as 'latn', { useGrouping: false }));\nconst pairs = (): [string, string][] => inputs.map((v): [string, string] => [v, compute(v)]);\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Native numbering systems\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: \"Number\", width: 260 },\n  { id: 'result', field: 'result', header: \"Formatted and read back\", width: 300 },\n];\ngrid.rowData = pairs().map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A24-F18',
  title: 'Native numbering systems',
  description:
    'Numbers can use native digits such as Arabic-Indic or Devanagari, and typed native digits are read back.',
  expectedBehavior:
    'Each number shows in the chosen numbering system; the second control reads native digits back to ASCII.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'formatWithNumbering',
      description: 'Format with a Unicode numbering system.',
    },
    {
      kind: 'Function',
      name: 'normalizeNativeDigits',
      description: 'Native digits to ASCII.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const s: Record<string, string | boolean> = { system: 'arab' };
    const compute = (v: string): string =>
      formatWithNumbering(Number(v), 'en', s.system as 'latn') +
      '  ->  ' +
      normalizeNativeDigits(
        formatWithNumbering(Number(v), 'en', s.system as 'latn', {
          useGrouping: false,
        }),
      );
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
        { id: 'input', field: 'input', header: 'Number', width: 260 },
        {
          id: 'result',
          field: 'result',
          header: 'Formatted and read back',
          width: 300,
        },
      ],
      gridOptions: { getRowId: (row: Row) => row.id },
      label: 'Native numbering systems',
    });
    const update = () => demo.grid.setRows(rows());
    demo.select(
      'Numbering system',
      [
        ['latn', 'latn'],
        ['arab', 'arab'],
        ['arabext', 'arabext'],
        ['deva', 'deva'],
        ['beng', 'beng'],
        ['thai', 'thai'],
        ['hanidec', 'hanidec'],
        ['fullwide', 'fullwide'],
      ],
      (value) => {
        s.system = value;
        update();
      },
      'arab',
    );
  },
} satisfies Example;
