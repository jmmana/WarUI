import type { Example } from '../../lib/examples.js';
import { WarMonthView } from '../../../../../packages/components/src/calendar/month-view.js';
import { action, eventLog } from '../../lib/calendar-demo.js';

const source = `import { WarMonthView } from '@warlockcode/warui';

const view = new WarMonthView(document.querySelector('#host'), {
  initialDate: '2026-02-01',
  weeksMode: 'fixed', // or 'dynamic'
  firstDay: 0,
  datesSet: ({ start, end }) => console.log(start, end),
});
view.mount();

// Switch at runtime; the current date is kept
view.setOptions({ weeksMode: 'dynamic' });`;

export default {
  featureId: 'CALE-A02-F03',
  title: 'Month view: fixed six-week or dynamic week count',
  description:
    'Show always 6 week rows for a stable layout, or only the 4 to 6 rows the month needs.',
  expectedBehavior:
    'In fixed mode the grid always has 6 rows, with trailing days from the next month filling the extra rows, so the height never jumps while navigating. In dynamic mode, February 2026 with firstDay 0 shows exactly 4 rows and cells grow to use the space. Row heights redistribute when the mode changes. Use fixed for dashboard widgets that sit in a stable layout and dynamic for full-page planners. The log shows that the datesSet range follows the rendered rows.',
  status: 'experimental',
  controls: [
    {
      name: 'weeksMode',
      label: 'weeksMode',
      type: 'select',
      default: 'fixed',
      options: [
        { value: 'fixed', label: 'fixed' },
        { value: 'dynamic', label: 'dynamic' },
      ],
    },
    {
      name: 'firstDay',
      label: 'firstDay',
      type: 'select',
      default: '0',
      options: ['0', '1', '2', '3', '4', '5', '6'].map((value) => ({ value, label: value })),
    },
  ],
  api: [
    {
      kind: 'Option',
      name: 'weeksMode',
      description:
        '"fixed" renders 6 rows always. "dynamic" renders ceil((leading days + days in month) / 7) rows, between 4 and 6. Defaults to "fixed". The grid aria-rowcount is the week rows plus the header row.',
      type: "'fixed' | 'dynamic'",
    },
    {
      kind: 'Callback',
      name: 'datesSet',
      description:
        'The visible range reflects the rows actually rendered and is re-sent when a mode change alters it.',
      type: '(payload: { start: Date; end: Date; activeMonth: Date }) => void',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript module for Blazor interop\n' + source,
  },
  render(target, values) {
    const doc = target.ownerDocument;
    const host = doc.createElement('div');
    const log = eventLog(doc);
    const view = new WarMonthView(host, {
      initialDate: '2026-02-01',
      weeksMode: values.weeksMode as 'fixed' | 'dynamic',
      firstDay: Number(values.firstDay),
      datesSet: ({ start, end }) =>
        log.write(`datesSet: ${start.toDateString()} to ${end.toDateString()} (exclusive)`),
    });
    const move = (delta: number) => {
      const date = view.getDate();
      view.setDate(new Date(date.getFullYear(), date.getMonth() + delta, 1));
    };
    view.mount();
    target.append(
      action(doc, 'Previous month', () => move(-1)),
      action(doc, 'Next month', () => move(1)),
      host,
      log.element,
    );
  },
} satisfies Example;