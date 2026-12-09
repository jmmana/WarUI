import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, eventLog, toggle, action } from '../../lib/calendar-demo.js';

const source = "new WarCalendar(host, { editor: true, readOnly: true });";

export default {
  featureId: "CALE-A13-F17",
  title: "Global read-only mode",
  description: "readOnly turns the editor into a viewer: no creating, editing, deleting, dragging or selecting.",
  expectedBehavior: "With the toggle on, clicking days does nothing and details show no actions.",
  status: 'experimental',
  controls: [],
  api: [
    { kind: "Property", name: "readOnly", type: "boolean", description: "Disables every edit path." },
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { view: 'month', editor: true, events, readOnly: true }));
    for (const type of ['eventcreate', 'eventupdate', 'eventdelete'] as const) calendar.on(type, ({ event }) => log.write(`${type}: ${event.title}`));
    target.append(toggle(doc, 'readOnly', true, (c) => calendar.setOptions({ readOnly: c })));
    target.append(log.element);
  },
} satisfies Example;
