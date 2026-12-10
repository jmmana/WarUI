import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { eventLog, action, toggle } from '../../lib/calendar-demo.js';

const source = `import { WarCalendar } from '@warlockcode/warui';

const calendar = new WarCalendar(host, {});
calendar.gotoDate('2025-03-01');
calendar.incrementDate({ months: 1 });
calendar.mount();`;

export default {
  featureId: 'CALE-A02-F07',
  title: 'Month navigation API and toolbar',
  description:
    'Move between months with prev, next, today, gotoDate and incrementDate; every move emits datesset once.',
  expectedBehavior:
    'next() moves one calendar month with the day clamped (31 Jan goes to 28 Feb). gotoDate accepts a Date, an ISO string or a timestamp and ignores invalid input with a warning. Navigation works with the toolbar hidden and each move logs a single datesset entry.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'today',
      description: 'Moves to the current date (or the now option).',
      type: '() => void',
    },
    {
      kind: 'Method',
      name: 'gotoDate',
      description:
        'Shows the month containing the date; accepts Date, YYYY-MM-DD string or timestamp.',
      type: '(date: Date | string | number) => void',
    },
    {
      kind: 'Method',
      name: 'incrementDate',
      description:
        'Moves by months, years and days; the day of month is clamped.',
      type: '(delta: { years?: number; months?: number; days?: number }) => void',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript module for Blazor interop\n' + source,
  },
  render(target) {
    const doc = target.ownerDocument;
    const host = doc.createElement('div');
    host.style.blockSize = '420px';
    const log = eventLog(doc);
    const calendar = new WarCalendar(host, { toolbarContent: 'Toolbar' });
    calendar.on('datesset', ({ start, end }) =>
      log.write(
        `datesset: ${start.toDateString()} to ${end.toDateString()} (exclusive)`,
      ),
    );
    calendar.mount();
    target.append(
      action(doc, 'Previous', () => calendar.prev()),
      action(doc, 'Today', () => calendar.today()),
      action(doc, 'Next', () => calendar.next()),
      action(doc, '+1 year', () => calendar.incrementDate({ years: 1 })),
      action(doc, 'Go to 2025-12-31', () => calendar.gotoDate('2025-12-31')),
      toggle(doc, 'showToolbar', true, (checked) =>
        calendar.setOptions({ showToolbar: checked }),
      ),
      host,
      log.element,
    );
  },
} satisfies Example;
