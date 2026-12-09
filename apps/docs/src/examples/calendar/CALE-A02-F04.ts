import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { eventLog, toggle, choice } from '../../lib/calendar-demo.js';

const source = `import { WarCalendar } from '@warlockcode/warui';

const calendar = new WarCalendar(host, { showAdjacentDays: false });
calendar.mount();`;

export default {
  featureId: 'CALE-A02-F04',
  title: 'Adjacent-month days visibility',
  description:
    'Show the leading and trailing days of the neighbouring months dimmed, normal, or as blank cells.',
  expectedBehavior:
    'Adjacent cells carry war-cal-day--other-month (and war-cal-day--dimmed when dimmed). When hidden they keep their place in the grid but show no number, are aria-hidden, and keyboard navigation skips them by moving to the neighbouring month.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'showAdjacentDays',
      description:
        'When false, adjacent cells render empty, aria-hidden and unfocusable.',
      type: 'boolean',
    },
    {
      kind: 'Property',
      name: 'adjacentDaysStyle',
      description:
        "'dimmed' reduces opacity through --war-cal-other-month-opacity.",
      type: "'normal' | 'dimmed'",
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
      showAdjacentDays: true,
      adjacentDaysStyle: 'dimmed',
      weeksMode: 'fixed',
    });

    calendar.mount();
    target.append(
      toggle(doc, 'showAdjacentDays', true, (checked) =>
        calendar.setOptions({ showAdjacentDays: checked }),
      ),
      choice(
        doc,
        'adjacentDaysStyle',
        ['dimmed', 'normal'],
        'dimmed',
        (value) =>
          calendar.setOptions({
            adjacentDaysStyle: value as 'dimmed' | 'normal',
          }),
      ),
      choice(doc, 'weeksMode', ['fixed', 'dynamic'], 'fixed', (value) =>
        calendar.setOptions({ weeksMode: value as 'fixed' | 'dynamic' }),
      ),
      host,
      log.element,
    );
  },
} satisfies Example;
