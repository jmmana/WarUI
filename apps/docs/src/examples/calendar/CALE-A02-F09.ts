import type { Example } from '../../lib/examples.js';
import { WarMonthView } from '../../../../../packages/components/src/calendar/war-month-view.js';
import type { WeekNumberAction } from '../../../../../packages/components/src/calendar/war-month-view.js';
import { choice, eventLog, toggle } from '../../lib/calendar-demo.js';

const source = `import { WarMonthView } from '@warlockcode/warui';

const view = new WarMonthView(document.querySelector('#host'), {
  weekNumbers: true,
  weekNumberAction: 'select',
  weekNumberContent: ({ weekNumber }) => {
    const badge = document.createElement('span');
    badge.textContent = 'W' + weekNumber;
    return badge;
  },
});
view.on('weekNumberClick', ({ start, end, weekNumber }) => console.log(weekNumber, start, end));
view.on('select', ({ start, end }) => console.log('select', start, end)); // end is exclusive
view.registerView('week', ({ start }) => console.log('show week from', start));
view.mount();`;

export default {
  featureId: 'CALE-A02-F09',
  title: 'Interactive week numbers',
  description:
    'Week-number cells become buttons that emit weekNumberClick and either select the row or hand over to a registered week view.',
  expectedBehavior:
    'With select, clicking a week number highlights the 7 days of that row and logs select with the start and the exclusive end. With navigate, the click calls the registered week view; without one nothing happens and development mode warns. weekNumberClick fires for both actions. The badge content replaces the default number markup. The buttons are reachable with Tab before the first day cell of their row.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'weekNumberAction',
      description: 'none renders passive cells; select selects the row; navigate calls the week view registered with registerView.',
      type: "'none' | 'select' | 'navigate'",
    },
    {
      kind: 'Event',
      name: 'weekNumberClick',
      description: 'Fires on pointer and keyboard activation of a week-number button.',
      type: '{ start: Date; end: Date (exclusive); weekNumber: number | string }',
    },
    {
      kind: 'Event',
      name: 'select',
      description: 'Emitted by the select action with the row start and its exclusive end.',
      type: '{ start: Date; end: Date }',
    },
    {
      kind: 'Option',
      name: 'weekNumberContent',
      description:
        'Replaces the cell content (inside the button when actionable). Receives { weekNumber, label, start, end, action }; return undefined for the default or a new node or string.',
      type: '(context) => string | Node | null | undefined',
    },
    {
      kind: 'Method',
      name: 'registerView',
      description: 'Registers the week view used by the navigate action and returns an unregister function.',
      type: "(name: 'week', handler: (detail) => void) => () => void",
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
      date: '2025-06-10',
      firstDay: 1,
      weekNumbers: true,
      weekNumberAction: 'select',
    });
    const log = eventLog(doc);
    const iso = (date: Date) => date.toISOString().slice(0, 10);
    view.on('weekNumberClick', ({ weekNumber }) => log.write(`weekNumberClick: week ${weekNumber}`));
    view.on('select', ({ start, end }) => log.write(`select: ${iso(start)} to ${iso(end)} (exclusive)`));
    let unregister: (() => void) | undefined;
    const registerWeekView = (on: boolean) => {
      unregister?.();
      unregister = on
        ? view.registerView('week', ({ start }) => log.write(`week view requested from ${iso(start)}`))
        : undefined;
    };
    registerWeekView(true);
    view.mount();
    target.append(
      choice(
        doc,
        'weekNumberAction',
        [
          { value: 'none', label: 'none' },
          { value: 'select', label: 'select' },
          { value: 'navigate', label: 'navigate' },
        ],
        'select',
        (value) => view.setOptions({ weekNumberAction: value as WeekNumberAction }),
      ),
      choice(
        doc,
        'week number content',
        [
          { value: 'default', label: 'default' },
          { value: 'badge', label: 'badge' },
        ],
        'default',
        (value) =>
          view.setOptions({
            weekNumberContent:
              value === 'badge'
                ? ({ weekNumber }) => {
                    const badge = doc.createElement('span');
                    badge.textContent = `W${weekNumber}`;
                    badge.style.cssText = 'border:1px solid currentColor;border-radius:1rem;padding:0 0.4rem';
                    return badge;
                  }
                : null,
          }),
      ),
      toggle(doc, 'Register a week view', true, registerWeekView),
      host,
      log.element,
    );
  },
} satisfies Example;