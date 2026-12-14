import { mountGridDemo } from './_demo/index.js';
import { createRuntimeLocale } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createRuntimeLocale } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const locale = createRuntimeLocale({ locale: 'en-US', direction: 'ltr', timeZone: 'UTC' });\n    let recomputes = 0;\n    locale.onRecompute(() => (recomputes += 1));\n    locale.batch((l) => {\n      l.setLocale('ar-EG');\n      l.setDirection('rtl');\n    });\n    const pairs: [string, string][] = [\n      ['Locale', locale.get().locale],\n      ['Direction', locale.get().direction],\n      ['Recomputes for the batch', String(recomputes)],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Runtime locale switching without state loss\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A24-F19',
  title: 'Runtime locale switching without state loss',
  description:
    'Locale, direction and time zone change at runtime and derived state is recomputed once per batch.',
  expectedBehavior:
    'A batch of locale, direction and zone changes recomputes once and a listener can veto a change.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createRuntimeLocale',
      description:
        'Creates a locale controller with setLocale, setDirection, setTimeZone, batch and change events.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const locale = createRuntimeLocale({
      locale: 'en-US',
      direction: 'ltr',
      timeZone: 'UTC',
    });
    let recomputes = 0;
    locale.onRecompute(() => (recomputes += 1));
    locale.batch((l) => {
      l.setLocale('ar-EG');
      l.setDirection('rtl');
    });
    const pairs: [string, string][] = [
      ['Locale', locale.get().locale],
      ['Direction', locale.get().direction],
      ['Recomputes for the batch', String(recomputes)],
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
      label: 'Runtime locale switching without state loss',
    });
    void demo;
  },
} satisfies Example;
