import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { eventLog, choice, action } from '../../lib/calendar-demo.js';

const source = `import { WarCalendar } from '@warlockcode/warui';

const calendar = new WarCalendar(host, { weeksMode: 'dynamic' });
calendar.mount();`;

export default {
  featureId: 'CALE-A02-F03',
  title: 'Fixed six-week or dynamic week count',
  description:
    'Render always six week rows, or only as many rows as the month needs (4 to 6).',
  expectedBehavior:
    'In fixed mode every month has six rows, with trailing days filling the extra rows. In dynamic mode February 2026 (Sunday first) has exactly four rows. Switching the mode keeps the current date, and aria-rowcount follows the rendered rows.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'weeksMode',
      description:
        "'fixed' renders six rows, 'dynamic' renders ceil((leading days + days in month) / 7). Takes precedence over fixedWeeks.",
      type: "'fixed' | 'dynamic' | null",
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
    const calendar = new WarCalendar(host, {
      weeksMode: 'dynamic',
      firstDay: 0,
    });
    calendar.gotoDate('2026-02-01');
    calendar.on('datesset', ({ start, end }) =>
      log.write(
        `datesset: ${start.toDateString()} to ${end.toDateString()} (exclusive)`,
      ),
    );
    calendar.mount();
    target.append(
      choice(doc, 'weeksMode', ['fixed', 'dynamic'], 'dynamic', (value) =>
        calendar.setOptions({ weeksMode: value as 'fixed' | 'dynamic' }),
      ),
      action(doc, 'Previous month', () => calendar.prev()),
      action(doc, 'Next month', () => calendar.next()),
      host,
      log.element,
    );
  },
} satisfies Example;
