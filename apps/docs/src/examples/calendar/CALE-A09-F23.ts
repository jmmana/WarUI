import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { action, mountCalendar } from '../../lib/calendar-demo.js';

const source = `calendar.addEvent({ id: 'x', title: 'New', start });
calendar.updateEvent('x', { title: 'Renamed' });
calendar.removeEvent('x');`;

export default {
  featureId: "CALE-A09-F23",
  title: "Programmatic event CRUD",
  description: "addEvent, updateEvent, removeEvent and getEventById change the inline events and re-render.",
  expectedBehavior: "Add creates an event, Rename updates it, Remove deletes it. The count reflects getEvents().",
  status: 'experimental',
  controls: [],
  api: [
    { kind: "Method", name: "addEvent(input)", type: "EventApi | null", description: "Adds or replaces by id." },
    { kind: "Method", name: "updateEvent(id, patch)", type: "EventApi | null", description: "Merges a patch." },
    { kind: "Method", name: "removeEvent(id)", type: "boolean", description: "Deletes." },
    { kind: "Method", name: "getEventById(id)", type: "EventApi | null", description: "Looks up one event." },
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, {}));
    const out = doc.createElement('p');
    const report = () => { out.textContent = `events: ${calendar.getEvents().length}; crud: ${calendar.getEventById('crud')?.title ?? 'none'}`; };
    report();
    target.append(action(doc, 'Add', () => { calendar.addEvent({ id: 'crud', title: 'Created', start: day(0, 'T09:00'), end: day(0, 'T10:00') }); report(); }),
      action(doc, 'Rename', () => { calendar.updateEvent('crud', { title: 'Renamed' }); report(); }),
      action(doc, 'Remove', () => { calendar.removeEvent('crud'); report(); }), out);
  },
} satisfies Example;
