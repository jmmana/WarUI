import { mountGridDemo } from './_demo/index.js';
import { pluralize, createPluralizer } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const inputs: string[] = ['0', '1', '2', '3', '5', '11', '21', '100'];

const snippet =
  "import { defineWarGrid, pluralize, createPluralizer } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst s: Record<string, string | boolean> = { locale: \"en\" };\nconst inputs: string[] = ['0','1','2','3','5','11','21','100'];\nconst compute = (v: string): string => pluralize(Number(v), s.locale === 'ru' ? { one: '{count} \u0441\u0442\u0440\u043e\u043a\u0430', few: '{count} \u0441\u0442\u0440\u043e\u043a\u0438', many: '{count} \u0441\u0442\u0440\u043e\u043a', other: '{count} \u0441\u0442\u0440\u043e\u043a\u0438' } : { one: '{count} row', other: '{count} rows' }, s.locale as string);\nconst pairs = (): [string, string][] => inputs.map((v): [string, string] => [v, compute(v)]);\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Pluralization with CLDR plural rules\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: \"Count\", width: 260 },\n  { id: 'result', field: 'result', header: \"Message\", width: 300 },\n];\ngrid.rowData = pairs().map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A24-F04',
  title: 'Pluralization with CLDR plural rules',
  description:
    'Count messages pick their form from CLDR plural rules, so languages with few or many forms read correctly.',
  expectedBehavior:
    'Counts change the message form per language, for example 1, 3 and 5 in Russian.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'pluralize',
      description:
        'Choose a plural form with Intl.PluralRules and fill {count}.',
    },
    {
      kind: 'Function',
      name: 'createPluralizer',
      description: 'Bind forms and locale.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const s: Record<string, string | boolean> = { locale: 'en' };
    const compute = (v: string): string =>
      pluralize(
        Number(v),
        s.locale === 'ru'
          ? {
              one: '{count} строка',
              few: '{count} строки',
              many: '{count} строк',
              other: '{count} строки',
            }
          : { one: '{count} row', other: '{count} rows' },
        s.locale as string,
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
        { id: 'input', field: 'input', header: 'Count', width: 260 },
        { id: 'result', field: 'result', header: 'Message', width: 300 },
      ],
      gridOptions: { getRowId: (row: Row) => row.id },
      label: 'Pluralization with CLDR plural rules',
    });
    const update = () => demo.grid.setRows(rows());
    demo.select(
      'Locale',
      [
        ['en', 'en'],
        ['ru', 'ru'],
      ],
      (value) => {
        s.locale = value;
        update();
      },
      'en',
    );
  },
} satisfies Example;
