import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, eventLog, toggle, action } from '../../lib/calendar-demo.js';

const source = "new WarCalendar(host, { view: 'day', editor: true, selectable: true });";

export default {
  featureId: "CALE-A13-F02",
  title: "Drag-select a time range to create",
  description: "Dragging over slots opens the editor with the selected start and end.",
  expectedBehavior: "Select 09:00 to 10:30 in the day grid and the dialog shows exactly that range.",
  status: 'experimental',
  controls: [],
  api: [
    { kind: "Property", name: "editor", type: "boolean", description: "Enables the details view and editor dialog." },
    { kind: "Property", name: "selectable", type: "boolean", description: "Enables range selection." },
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { view: 'day', editor: true, events, selectable: true }));
    for (const type of ['eventcreate', 'eventupdate', 'eventdelete'] as const) calendar.on(type, ({ event }) => log.write(`${type}: ${event.title}`));
    target.append(log.element);
  },
} satisfies Example;
