import { calendarDay } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountFilterDemo, filterRows } from './_demo/filter-demo.js';

const source =
  "const options = { timeZone: 'UTC' };\nconst { filters, demo, redraw } = mountFilterDemo(target, options);\nconst shown = demo.output('First shipment day', '');\nconst show = () => (shown.textContent = `${calendarDay(filterRows[0]!.shipped, options.timeZone)} in ${options.timeZone}`);\nfilters.setColumn('shipped', { field: 'shipped', type: 'date', op: 'before', value: '2024-01-15' });\ndemo.select('Time zone', [['UTC', 'UTC'], ['Asia/Tokyo', 'Tokyo'], ['America/Los_Angeles', 'Los Angeles']], (value) => {\n  options.timeZone = value;\n  // Evaluation options are read on every pass.\n  redraw();\n  show();\n});\nshow();";

export default {
  featureId: 'GRID-A10-F14',
  title: 'Timezone and date-time semantics',
  description:
    'Defines how date-time filters interpret cell values and user input across timezones and DST transitions. Columns are classified as date-only, local date-time or instant (UTC). This prevents the classic off-by-one-day bug.',
  expectedBehavior:
    'The same day filter matches different rows in UTC, Tokyo and Los Angeles.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'timeZone',
      description: 'Zone that decides the calendar day of a date-time.',
    },
    {
      kind: 'Method',
      name: 'calendarDay',
      description: 'YYYY-MM-DD in a zone.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target) {
    const options = { timeZone: 'UTC' };
    const { filters, demo, redraw } = mountFilterDemo(target, options);
    const shown = demo.output('First shipment day', '');
    const show = () =>
      (shown.textContent = `${calendarDay(filterRows[0]!.shipped, options.timeZone)} in ${options.timeZone}`);
    filters.setColumn('shipped', {
      field: 'shipped',
      type: 'date',
      op: 'before',
      value: '2024-01-15',
    });
    demo.select(
      'Time zone',
      [
        ['UTC', 'UTC'],
        ['Asia/Tokyo', 'Tokyo'],
        ['America/Los_Angeles', 'Los Angeles'],
      ],
      (value) => {
        options.timeZone = value;
        // Evaluation options are read on every pass.
        redraw();
        show();
      },
    );
    show();
  },
} satisfies Example;
