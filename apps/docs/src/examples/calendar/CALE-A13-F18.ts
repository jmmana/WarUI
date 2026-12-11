import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, eventLog, toggle, action } from '../../lib/calendar-demo.js';

const source = "{ id: 'x', title: 'Locked', start, extendedProps: { editable: false } }";

export default {
  featureId: "CALE-A13-F18",
  title: "Per-event and per-field permissions",
  description: "extendedProps editable and deletable control which events can be edited or deleted.",
  expectedBehavior: "Locked has no Edit or Delete; Keep can be edited but not deleted.",
  status: 'experimental',
  controls: [],
  api: [
    { kind: "Property", name: "extendedProps.editable / deletable", type: "boolean", description: "Per-event permissions." },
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
      { id: 'b', title: 'Locked', start: day(1, 'T14:00'), end: day(1, 'T15:00'), extendedProps: { editable: false } },
      { id: 'c', title: 'Keep', start: day(2, 'T14:00'), end: day(2, 'T15:00'), extendedProps: { deletable: false } },
    ];
    const log = eventLog(doc);
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { view: 'month', editor: true, events,  }));
    for (const type of ['eventcreate', 'eventupdate', 'eventdelete'] as const) calendar.on(type, ({ event }) => log.write(`${type}: ${event.title}`));
    target.append(log.element);
  },
} satisfies Example;
