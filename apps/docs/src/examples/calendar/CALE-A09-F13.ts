import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { action, eventLog, mountCalendar } from '../../lib/calendar-demo.js';

const source = `calendar.on('eventsfetched', ({ range, cached }) => console.log(range, cached));`;

export default {
  featureId: "CALE-A09-F13",
  title: "Lazy loading by visible range",
  description: "Dynamic sources are queried only for the range on screen; ranges that were loaded are not requested again.",
  expectedBehavior: "The log shows one request per newly visited range. Going back to a visited month produces no request.",
  status: 'experimental',
  controls: [],
  api: [
    { kind: "Method", name: "setRange", type: "internal", description: "Called by the calendar with the visible range on every render." },
    { kind: "Event", name: "eventsfetched", type: "{ sourceId, range, count, cached }", description: "Fires after each load or cache hit." },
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { eventSources: [{ id: 'lazy', events: ({ start }) => [{ id: `l${start.getTime()}`, title: 'Loaded', start: new Date(start.getFullYear(), start.getMonth(), start.getDate() + 10, 9) }] }] }));
    calendar.on('eventsfetched', ({ range, count, cached }) => log.write(`${range.start.toDateString()}: ${count} events, ${cached ? 'cache' : 'request'}`));
    target.append(action(doc, 'Previous', () => calendar.prev()), action(doc, 'Next', () => calendar.next()), log.element);
  },
} satisfies Example;
