import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, eventLog, toggle, action } from '../../lib/calendar-demo.js';

const source = "calendar.on('beforeeventcreate', ({ title }) => !/no/i.test(title));";

export default {
  featureId: "CALE-A13-F19",
  title: "Cancelable before-events and commit events",
  description: "beforeeventcreate, beforeeventupdate and beforeeventdelete can be cancelled by returning false; eventcreate, eventupdate and eventdelete report the commit.",
  expectedBehavior: "The handler blocks titles containing \"no\"; other changes go through.",
  status: 'experimental',
  controls: [],
  api: [
    { kind: "Event", name: "beforeeventcreate / beforeeventupdate / beforeeventdelete", type: "detail", description: "Return false to cancel." },
    { kind: "Event", name: "eventcreate / eventupdate / eventdelete", type: "detail", description: "After the change." },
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
    const d = new Date(); const day = (n: number, t = ''): string => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}${t}`; };
    const events = [
      { id: 'a', title: 'Planning', start: day(0, 'T10:00'), end: day(0, 'T11:30'), extendedProps: { description: 'Quarterly planning session' } },
      { id: 'b', title: 'Design review', start: day(1, 'T14:00'), end: day(1, 'T15:00') },
    ];
    const log = eventLog(doc);
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { view: 'month', editor: true, events,  }));
    for (const type of ['eventcreate', 'eventupdate', 'eventdelete'] as const) calendar.on(type, ({ event }) => log.write(`${type}: ${event.title}`));
    calendar.on('beforeeventcreate', ({ title }) => { const allowed = !/no/i.test(title); if (!allowed) log.write(`blocked create: ${title}`); return allowed; });
    calendar.on('beforeeventdelete', ({ event }) => { log.write(`delete requested: ${event.title}`); return true; });
    target.append(log.element);
  },
} satisfies Example;
