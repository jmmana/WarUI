import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { action, choice, eventLog, readout } from '../../lib/calendar-demo.js';

const source = `import { WarCalendar } from '@warlockcode/warui';

const calendar = new WarCalendar(host, {
  view: 'week',
  sizing: 'fixed',
  height: 400,
  scrollPreservation: 'time',
  initialScrollTime: '08:00',
});
calendar.mount();
calendar.scrollToTime('15:00');
calendar.next();`;

export default {
  featureId: "CALE-A01-F15",
  title: "Scroll position preservation across updates",
  description:
    "Keep the body scroll position through navigation, slot changes and data refreshes with a configurable policy.",
  expectedBehavior:
    "In 'time' mode navigating or changing the slot duration keeps 15:00 at the top. In 'pixel' mode the pixel offset is kept even if the time shifts. In 'reset' mode the view returns to initialScrollTime. Refresh never moves the position except in 'reset' mode.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Property",
      name: "scrollPreservation",
      description:
        "'time' keeps the top time within one slot, 'pixel' keeps the offset, 'reset' returns to initialScrollTime. Changing to or from the month view resets to the top.",
      type: "'time' | 'pixel' | 'reset'",
    },
    {
      kind: "Method",
      name: "next / prev / refresh",
      description:
        "Navigate by one period, or re-render the body as after a data refresh.",
      type: "() => void",
    },
    {
      kind: "Event",
      name: "viewchange",
      description:
        "Fires when the view or the displayed period changes.",
      type: "{ view: 'month' | 'week' | 'day'; date: Date }",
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
    const calendar = new WarCalendar(host, { view: 'week', sizing: 'fixed', width: 700, height: 400, scrollPreservation: 'time', initialScrollTime: '08:00' });
    const log = eventLog(doc);
    const position = readout(doc, 'Top time');
    const show = () => {
      const body = host.querySelector<HTMLElement>('.war-calendar__body');
      const slot = Number(calendar.resolvedOptions.slotMinutes);
      const top = body ? Math.round(body.scrollTop) : 0;
      position.set(`${top}px (about ${Math.floor((top / 24) * slot / 60)}:${String(Math.round(((top / 24) * slot) % 60)).padStart(2, '0')})`);
    };
    calendar.on('viewchange', ({ view, date }) => log.write(`viewchange: ${view} ${date.toDateString()}`));
    calendar.on('scroll', show);
    calendar.mount();
    calendar.scrollToTime('15:00');
    show();
    target.append(
      choice(doc, 'scrollPreservation', ['time', 'pixel', 'reset'], 'time', (v) =>
        calendar.setOptions({ scrollPreservation: v as 'time' | 'pixel' | 'reset' }),
      ),
      action(doc, 'Previous week', () => (calendar.prev(), show())),
      action(doc, 'Next week', () => (calendar.next(), show())),
      choice(doc, 'Slot duration (minutes)', ['30', '15'], '30', (v) => {
        calendar.setOptions({ slotMinutes: Number(v) });
        calendar.flush();
        show();
      }),
      action(doc, 'Trigger data refresh', () => (calendar.refresh(), show())),
      position.element,
      host,
      log.element,
    );
  },
} satisfies Example;
