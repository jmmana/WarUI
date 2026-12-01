import type { Example } from '../../lib/examples.js';
import { WarMonthView } from '../../../../../packages/components/src/calendar/war-month-view.js';
import { formatIsoMonth } from '../../../../../packages/components/src/calendar/month-math.js';
import { action, eventLog, toggle } from '../../lib/calendar-demo.js';

const source = `import { WarMonthView } from '@warlockcode/warui';

const view = new WarMonthView(document.querySelector('#host'), {
  headerToolbar: 'prev today next title',
  validRange: { start: '2024-01-01', end: '2027-01-01' },
});

// URL-sync recipe: read ?month=2025-03 on load, write it back on datesSet.
const month = new URLSearchParams(location.search).get('month');
if (month) view.gotoDate(month);
view.on('datesSet', ({ monthStart, title }) => {
  const iso = monthStart.getFullYear() + '-' + String(monthStart.getMonth() + 1).padStart(2, '0');
  history.replaceState(null, '', '?month=' + iso);
  console.log('datesSet', title);
});
view.mount();

view.next();                          // 31 Jan -> February
view.gotoDate('2025-03-15');          // Date, ISO string or timestamp
view.incrementDate({ years: 1 });
view.today();`;

export default {
  featureId: 'CALE-A02-F07',
  title: 'Month navigation API and toolbar',
  description:
    'Previous, today and next controls plus prev, next, today, gotoDate and incrementDate. URL-sync recipe: call gotoDate with the ?month= value before mount, then write the month back to the URL from datesSet, which also fires once on mount.',
  expectedBehavior:
    'Every navigation re-renders the grid and logs one datesSet event. The today button is disabled when the shown month already contains today. gotoDate with any date shows the month that contains it. Navigation methods keep working when the toolbar is hidden, and months outside validRange (start inclusive, end exclusive) are blocked and their buttons disabled.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'prev / next / today',
      description:
        'Move one calendar month back or forward, or to the month that contains today. Return true when the shown month changed. next() from 31 January shows February.',
      type: '() => boolean',
    },
    {
      kind: 'Method',
      name: 'gotoDate',
      description:
        'Shows the month that contains the date. Accepts a Date, an ISO string (YYYY-MM, YYYY-MM-DD or a date-time) or a timestamp. Throws RangeError for invalid input.',
      type: '(date: Date | string | number) => boolean',
    },
    {
      kind: 'Method',
      name: 'incrementDate',
      description: 'Moves by whole months (a number) or by years and months.',
      type: '(amount: number | { years?: number; months?: number }) => boolean',
    },
    {
      kind: 'Event',
      name: 'datesSet',
      description:
        'Fires once on mount and once per navigation with the visible grid range, the shown month and its title.',
      type: '{ start: Date; end: Date; monthStart: Date; monthEnd: Date; title: string }',
    },
    {
      kind: 'Option',
      name: 'headerToolbar',
      description:
        'Space or comma separated tokens (prev, next, today, title) or false to hide the toolbar. Buttons are labelled "Previous month", "Next month" and "Today"; the title is an aria-live="polite" region. Rapid toolbar clicks are coalesced into one navigation.',
      type: 'false | string',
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
    const view = new WarMonthView(host, {
      date: '2025-03-15',
      firstDay: 1,
      validRange: { start: '2024-01-01', end: '2027-01-01' },
    });
    const log = eventLog(doc);
    view.on('datesSet', ({ monthStart, title }) =>
      log.write(`datesSet: ${title} (${formatIsoMonth(monthStart)})`),
    );
    view.mount();

    const input = doc.createElement('input');
    input.type = 'text';
    input.value = '2025-03-15';
    input.setAttribute('aria-label', 'Date for gotoDate');
    const go = () => {
      try {
        if (!view.gotoDate(input.value)) log.write('gotoDate: no change');
      } catch (error) {
        log.write(`gotoDate: ${(error as Error).message}`);
      }
    };

    target.append(
      action(doc, 'prev()', () => view.prev()),
      action(doc, 'next()', () => view.next()),
      action(doc, 'today()', () => view.today()),
      action(doc, 'incrementDate({ years: 1 })', () => view.incrementDate({ years: 1 })),
      input,
      action(doc, 'gotoDate()', go),
      toggle(doc, 'Show toolbar', true, (checked) =>
        view.setOptions({ headerToolbar: checked ? 'prev today next title' : false }),
      ),
      host,
      log.element,
    );
  },
} satisfies Example;