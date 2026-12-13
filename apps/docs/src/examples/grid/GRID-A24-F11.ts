import { mountGridDemo } from './_demo/index.js';
import { getCultureCalendar, isDateSelectable } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, getCultureCalendar, isDateSelectable } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const cal = getCultureCalendar('es-MX');\n    const ok = isDateSelectable(new Date('2026-01-12T00:00:00Z'), {\n      minDate: new Date('2026-01-10T00:00:00Z'),\n    });\n    const pairs: [string, string][] = [\n      ['First month', cal.monthNames[0] ?? ''],\n      ['First weekday', cal.weekdayNames[0] ?? ''],\n      ['Jan 12 selectable', String(ok)],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Culture-aware date picker\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A24-F11',
  title: 'Culture-aware date picker',
  description:
    'Date picker data follows the locale: first day of week, weekend days, month and day names, numbering and calendar system, plus min, max and disabled dates.',
  expectedBehavior:
    'Spanish shows its month names and week data and out-of-range dates are not selectable.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'getCultureCalendar',
      description:
        'Returns first day, weekend, names, calendar and numbering system for a locale.',
    },
    {
      kind: 'Function',
      name: 'isDateSelectable',
      description: 'Checks a date against min, max and disabled dates.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const cal = getCultureCalendar('es-MX');
    const ok = isDateSelectable(new Date('2026-01-12T00:00:00Z'), {
      minDate: new Date('2026-01-10T00:00:00Z'),
    });
    const pairs: [string, string][] = [
      ['First month', cal.monthNames[0] ?? ''],
      ['First weekday', cal.weekdayNames[0] ?? ''],
      ['Jan 12 selectable', String(ok)],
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
      label: 'Culture-aware date picker',
    });
    void demo;
  },
} satisfies Example;
