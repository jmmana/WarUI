import type { Example } from '../../lib/examples.js';
import { WarCalendar, type WarCalendarEventInput } from '@warlockcode/warui';
import { action, eventLog, mountCalendar } from '../../lib/calendar-demo.js';

const source = `new WarCalendar(host, { eventSources: [{ events: async ({ start, end }) => fetchRows(start, end) }] });`;

export default {
  featureId: "CALE-A09-F10",
  title: "Function source with range arguments",
  description: "A function source receives the visible range and returns events or a promise of events.",
  expectedBehavior: "Navigating calls the function with the new range; the log lists each call and the events appear after the simulated delay.",
  status: 'experimental',
  controls: [],
  api: [
    { kind: "Property", name: "events", type: "(range, { signal }) => EventInput[] | Promise<EventInput[]>", description: "Called with the visible range." },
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
    const log = eventLog(doc);
    const fetcher = async ({ start, end }: { start: Date; end: Date }): Promise<WarCalendarEventInput[]> => {
      log.write(`fetch ${start.toDateString()} to ${end.toDateString()}`);
      await new Promise((r) => setTimeout(r, 300));
      return [0, 7, 14].map((n, i) => ({ id: `f${start.getTime()}-${i}`, title: `Generated ${i + 1}`, start: new Date(start.getFullYear(), start.getMonth(), start.getDate() + n + 2, 10) }));
    };
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { eventSources: [{ id: 'fn', events: fetcher }] }));
    target.append(action(doc, 'Next', () => calendar.next()), action(doc, 'Previous', () => calendar.prev()), log.element);
  },
} satisfies Example;
