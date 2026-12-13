import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, eventLog, toggle, action } from '../../lib/calendar-demo.js';

const source = "calendar.undoEdit();";

export default {
  featureId: "CALE-A13-F28",
  title: "Undo after delete or edit",
  description: "Deleting shows an Undo toast and every create, edit and delete can be reverted with undoEdit().",
  expectedBehavior: "Delete an event, press Undo in the toast, and it returns.",
  status: 'experimental',
  controls: [],
  api: [
    { kind: "Method", name: "undoEdit()", type: "boolean", description: "Revert the latest change." },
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
    target.append(action(doc, 'Undo last change', () => log.write(calendar.undoEdit() ? 'undone' : 'nothing to undo')), action(doc, 'Edit Planning', () => calendar.openEditor({ id: 'a', mode: 'edit' })));
    target.append(log.element);
  },
} satisfies Example;
