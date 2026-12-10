import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { eventLog, toggle, choice } from '../../lib/calendar-demo.js';

const source = `import { WarCalendar } from '@warlockcode/warui';

const calendar = new WarCalendar(host, { highlightPast: true, weekendDays: [5, 6] });
calendar.mount();`;

export default {
  featureId: 'CALE-A02-F06',
  title: 'Today, weekend and past-day styling',
  description:
    'Stable classes mark today, weekend days and past days; today also carries aria-current and a visible outline.',
  expectedBehavior:
    'Exactly one cell has war-cal-day--today, aria-current="date" and a ring. Weekend columns get war-cal-day--weekend following weekendDays. With highlightPast on, earlier days get war-cal-day--past. The today class moves at local midnight without reloading.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'weekendDays',
      description: 'Weekdays (0 = Sunday) that receive war-cal-day--weekend.',
      type: 'number[]',
    },
    {
      kind: 'Property',
      name: 'highlightPast',
      description: 'Adds war-cal-day--past to days before today.',
      type: 'boolean',
    },
    {
      kind: 'Property',
      name: 'now',
      description:
        'Overrides the current time; a function is evaluated on every render.',
      type: 'Date | number | string | (() => Date | number | string) | null',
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
      highlightPast: true,
      weekendDays: [0, 6],
    });

    calendar.mount();
    target.append(
      toggle(doc, 'highlightPast', true, (checked) =>
        calendar.setOptions({ highlightPast: checked }),
      ),
      choice(
        doc,
        'weekendDays',
        ['0,6 (Sat-Sun)', '5,6 (Fri-Sat)', 'none'],
        '0,6 (Sat-Sun)',
        (value) =>
          calendar.setOptions({
            weekendDays: value.startsWith('0')
              ? [0, 6]
              : value.startsWith('5')
                ? [5, 6]
                : [],
          }),
      ),
      host,
      log.element,
    );
  },
} satisfies Example;
