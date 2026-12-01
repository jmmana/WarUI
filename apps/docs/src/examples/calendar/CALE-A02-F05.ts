import type { Example } from '../../lib/examples.js';
import { WarMonthView } from '../../../../../packages/components/src/calendar/war-month-view.js';
import { eventLog, select } from '../../lib/calendar-demo.js';

const source = `import { WarMonthView } from '@warlockcode/warui';

const view = new WarMonthView(host, {
  date: new Date(2024, 2, 1),
  adjacentDayClickAction: 'navigate',
  validRange: { end: new Date(2024, 5, 30) },
});
view.on('dateClick', ({ dateStr, isOtherMonth }) => console.log(dateStr, isOtherMonth));
view.on('datesSet', ({ month, year }) => console.log(year, month));
view.mount();`;

export default {
  featureId: 'CALE-A02-F05',
  title: 'Adjacent-day click behaviour',
  description:
    'Choose what happens when a visible leading or trailing day is activated: navigate to its month, select it in place, or do nothing.',
  expectedBehavior:
    "Viewing March, 'navigate' switches to April and focuses the clicked date. 'select' selects the date and stays on March. 'none' changes nothing visually. dateClick always fires with isOtherMonth, and Enter behaves like a click.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'adjacentDayClickAction',
      description:
        "Default 'navigate'. Adjacent cells announce the action through aria-description, for example 'opens April'.",
      type: "'navigate' | 'select' | 'none'",
    },
    {
      kind: 'Event',
      name: 'dateClick',
      description:
        'Always fires for a visible day, with isOtherMonth and isOutOfRange. Days outside validRange fire the event but never navigate or select.',
      type: '(detail: { date: Date; dateStr: string; isOtherMonth: boolean; isToday: boolean; isOutOfRange: boolean }) => void',
    },
    {
      kind: 'Event',
      name: 'datesSet',
      description:
        'Fires on mount and whenever the visible month changes. start and end are the first and last (inclusive) grid dates.',
      type: '(detail: { start: Date; end: Date; year: number; month: number; title: string }) => void',
    },
    {
      kind: 'Method',
      name: 'gotoDate',
      description: 'Shows the month of a date and moves the roving focus target to it.',
      type: '(date: Date | number) => void',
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
      date: new Date(new Date().getFullYear(), 2, 1),
      adjacentDayClickAction: 'navigate',
    });
    const log = eventLog(doc);
    view.on('dateClick', ({ dateStr, isOtherMonth }) =>
      log.write(`dateClick: ${dateStr} isOtherMonth=${isOtherMonth}`),
    );
    view.on('datesSet', ({ title }) => log.write(`datesSet: ${title}`));
    view.on('select', ({ dateStr }) => log.write(`select: ${dateStr}`));
    view.mount();
    target.append(
      select(doc, 'adjacentDayClickAction', ['navigate', 'select', 'none'], 'navigate', (value) =>
        view.setOptions({ adjacentDayClickAction: value as 'navigate' | 'select' | 'none' }),
      ),
      host,
      log.element,
    );
  },
} satisfies Example;