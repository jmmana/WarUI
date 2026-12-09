import { mountGridDemo } from './_demo/index.js';
import {
  createCollationComparator,
  getCollator,
  sortByCollation,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const inputs: string[] = [
  'Zoe',
  'Åsa',
  'Anna',
  'Örjan',
  'Ärla',
  'item10',
  'item2',
  'Émile',
  'Emile',
  'ñandú',
  'nube',
  '',
];

const snippet =
  "import { defineWarGrid, createCollationComparator, getCollator, sortByCollation } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst s: Record<string, string | boolean> = { locale: \"en\", numeric: false, ordinal: false };\nconst inputs: string[] = ['Zoe', '\u00c5sa', 'Anna', '\u00d6rjan', '\u00c4rla', 'item10', 'item2', '\u00c9mile', 'Emile', '\u00f1and\u00fa', 'nube', ''];\nconst pairs = (): [string, string][] => (() => {const sorted = sortByCollation(inputs, (x) => x, { locale: s.locale as string, numeric: s.numeric as boolean, ordinal: s.ordinal as boolean }); return sorted.map((x, i): [string, string] => [x, String(i + 1)]);})();\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Locale collation for sorting\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: \"Input\", width: 260 },\n  { id: 'result', field: 'result', header: \"Result\", width: 300 },\n];\ngrid.rowData = pairs().map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A24-F12',
  title: 'Locale collation for sorting',
  description:
    'Text sorting uses Intl.Collator for the chosen locale, so accents, case and alphabet order follow local rules.',
  expectedBehavior:
    'The order changes with the locale. With numeric on, item2 comes before item10. Ordinal shows the code point order for contrast.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createCollationComparator',
      description:
        'Comparator from locale, sensitivity, numeric, caseFirst and nulls options.',
    },
    {
      kind: 'Function',
      name: 'sortByCollation',
      description: 'Stable sort of rows by a column value.',
    },
    {
      kind: 'Function',
      name: 'getCollator',
      description: 'Cached Intl.Collator.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const s: Record<string, string | boolean> = {
      locale: 'en',
      numeric: false,
      ordinal: false,
    };
    const pairs = (): [string, string][] =>
      (() => {
        const sorted = sortByCollation(inputs, (x) => x, {
          locale: s.locale as string,
          numeric: s.numeric as boolean,
          ordinal: s.ordinal as boolean,
        });
        return sorted.map((x, i): [string, string] => [x, String(i + 1)]);
      })();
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
      label: 'Locale collation for sorting',
    });
    const update = () => demo.grid.setRows(rows());
    demo.select(
      'Collation locale',
      [
        ['en', 'en'],
        ['sv', 'sv'],
        ['de', 'de'],
        ['es', 'es'],
        ['tr', 'tr'],
      ],
      (value) => {
        s.locale = value;
        update();
      },
      'en',
    );
    demo.toggle('Numeric', false, (checked) => {
      s.numeric = checked;
      update();
    });
    demo.toggle('Ordinal (code point)', false, (checked) => {
      s.ordinal = checked;
      update();
    });
  },
} satisfies Example;
