import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { eventLog, action } from '../../lib/calendar-demo.js';

const source = `import { WarCalendar } from '@warlockcode/warui';

const calendar = new WarCalendar(host, { view: 'month' });
calendar.on('datesset', ({ start, end }) => console.log(start, end));
calendar.mount();`;

export default {
  featureId: 'CALE-A02-F01',
  title: 'Basic month grid',
  description:
    'A month grid with seven day columns, weekday headers and a day number in every cell. It works with no options.',
  expectedBehavior:
    'The grid shows the month containing the current date with a header row of weekday names. datesset fires once on mount and once per navigation with the visible start and the exclusive end. getDate() returns the anchor date.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Event',
      name: 'datesset',
      description:
        'Fires once per change of the visible range with start, end (exclusive) and the active month.',
      type: "(type: 'datesset', listener: (detail: { start: Date; end: Date; month: Date }) => void) => () => void",
    },
    {
      kind: 'Method',
      name: 'getDate',
      description: 'Returns the date the current month is anchored on.',
      type: '() => Date',
    },
    {
      kind: 'Method',
      name: 'getVisibleRange',
      description:
        'Returns the first rendered day and the day after the last one.',
      type: '() => { start: Date; end: Date }',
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
    const calendar = new WarCalendar(host, { view: 'month' });
    calendar.on('datesset', ({ start, end }) =>
      log.write(
        `datesset: ${start.toDateString()} to ${end.toDateString()} (exclusive)`,
      ),
    );
    calendar.mount();
    target.append(
      action(doc, 'Next month', () => calendar.next()),
      action(doc, 'Previous month', () => calendar.prev()),
      host,
      log.element,
    );
  },
} satisfies Example;
