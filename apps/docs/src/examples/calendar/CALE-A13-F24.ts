import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, eventLog, toggle, action } from '../../lib/calendar-demo.js';

const source = "calendar.openEditor({ id: 'a', mode: 'edit' });";

export default {
  featureId: "CALE-A13-F24",
  title: "Programmatic editor API",
  description: "openEditor and closeEditor drive the dialog from outside; editoropen and editorclose report it.",
  expectedBehavior: "The buttons open the editor for an event or a new range and close it again.",
  status: 'experimental',
  controls: [],
  api: [
    { kind: "Method", name: "openEditor(target)", type: "boolean", description: "Open for { id, mode } or { start, end }." },
    { kind: "Method", name: "closeEditor()", type: "void", description: "Close the dialog." },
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
    calendar.on('editoropen', ({ mode }) => log.write(`editor open: ${mode}`));
    calendar.on('editorclose', ({ saved }) => log.write(`editor closed (saved: ${saved})`));
    target.append(action(doc, 'Open details', () => calendar.openEditor({ id: 'a' })), action(doc, 'New tomorrow 09:00', () => { const t = new Date(); t.setDate(t.getDate() + 1); t.setHours(9, 0, 0, 0); calendar.openEditor({ start: t }); }), action(doc, 'Close', () => calendar.closeEditor()));
    target.append(log.element);
  },
} satisfies Example;
