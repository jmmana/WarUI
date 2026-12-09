import { mountGridDemo } from './_demo/index.js';
import { formatDateTime, firstDayOfWeek } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const inputs: string[] = [
  '2026-12-09T15:30:00Z',
  '2026-01-01T00:00:00Z',
  '2026-07-04T23:59:59Z',
  'not a date',
];

const snippet =
  "import { defineWarGrid, formatDateTime, firstDayOfWeek } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst s: Record<string, string | boolean> = { locale: \"en-US\", style: \"medium\", time: false };\nconst inputs: string[] = ['2026-12-09T15:30:00Z','2026-01-01T00:00:00Z','2026-07-04T23:59:59Z','not a date'];\nconst compute = (v: string): string => formatDateTime(v, { locale: s.locale as string, dateStyle: s.style as 'medium', timeStyle: s.time ? 'short' : undefined, timeZone: 'UTC' });\nconst pairs = (): [string, string][] => inputs.map((v): [string, string] => [v, compute(v)]);\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Locale-aware date and time formatting\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: \"Input\", width: 260 },\n  { id: 'result', field: 'result', header: \"Result\", width: 300 },\n];\ngrid.rowData = pairs().map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A24-F08',
  title: 'Locale-aware date and time formatting',
  description:
    'Dates and times format with the active locale and a chosen style instead of a fixed pattern.',
  expectedBehavior:
    'Changing the locale or style reformats every date at once; invalid values show empty text.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'formatDateTime',
      description:
        'Format a Date, ISO string or epoch with locale, dateStyle, timeStyle, timeZone and hour12.',
    },
    {
      kind: 'Function',
      name: 'firstDayOfWeek',
      description: 'First weekday of a locale, when known.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const s: Record<string, string | boolean> = {
      locale: 'en-US',
      style: 'medium',
      time: false,
    };
    const compute = (v: string): string =>
      formatDateTime(v, {
        locale: s.locale as string,
        dateStyle: s.style as 'medium',
        timeStyle: s.time ? 'short' : undefined,
        timeZone: 'UTC',
      });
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
      label: 'Locale-aware date and time formatting',
    });
    const update = () => demo.grid.setRows(rows());
    demo.select(
      'Locale',
      [
        ['en-US', 'en-US'],
        ['de-DE', 'de-DE'],
        ['ja-JP', 'ja-JP'],
        ['ar-EG', 'ar-EG'],
        ['es-MX', 'es-MX'],
      ],
      (value) => {
        s.locale = value;
        update();
      },
      'en-US',
    );
    demo.select(
      'Date style',
      [
        ['short', 'short'],
        ['medium', 'medium'],
        ['long', 'long'],
        ['full', 'full'],
      ],
      (value) => {
        s.style = value;
        update();
      },
      'medium',
    );
    demo.toggle('Show time', false, (checked) => {
      s.time = checked;
      update();
    });
  },
} satisfies Example;
