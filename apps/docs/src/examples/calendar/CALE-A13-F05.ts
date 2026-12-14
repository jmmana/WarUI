import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, eventLog, toggle, action } from '../../lib/calendar-demo.js';

const source = "calendar.openEditor({ id: 'a', mode: 'edit' });";

export default {
  featureId: "CALE-A13-F05",
  title: "Built-in editor form: title, time and description",
  description: "The form edits title, start, end and description and saves through updateEvent.",
  expectedBehavior: "Edit changes the event on Save and logs eventupdate; Cancel leaves it unchanged.",
  status: 'experimental',
  controls: [],
  api: [
    { kind: "Property", name: "editor", type: "boolean", description: "Enables the details view and editor dialog." },
    { kind: "Method", name: "openEditor({ id, mode: \"edit\" })", type: "boolean", description: "Opens the form." },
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
    target.append(action(doc, 'Edit Planning', () => calendar.openEditor({ id: 'a', mode: 'edit' })));
    target.append(log.element);
  },
} satisfies Example;
