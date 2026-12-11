import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, eventLog, toggle, action } from '../../lib/calendar-demo.js';

const source = "new WarCalendar(host, { editor: true, newEventDefaults: { title: 'Meeting', color: 'teal' } });";

export default {
  featureId: "CALE-A13-F09",
  title: "Default values for new events",
  description: "newEventDefaults presets title, colour and other fields for new events; it can depend on the selected range.",
  expectedBehavior: "New events start with the default title and colour.",
  status: 'experimental',
  controls: [],
  api: [
    { kind: "Property", name: "editor", type: "boolean", description: "Enables the details view and editor dialog." },
    { kind: "Property", name: "newEventDefaults", type: "object | (range) => object", description: "Preset fields." },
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { view: 'month', editor: true, events, newEventDefaults: { title: 'Meeting', color: 'teal' } }));
    for (const type of ['eventcreate', 'eventupdate', 'eventdelete'] as const) calendar.on(type, ({ event }) => log.write(`${type}: ${event.title}`));
    target.append(log.element);
  },
} satisfies Example;
