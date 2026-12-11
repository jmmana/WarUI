import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, eventLog, toggle, action } from '../../lib/calendar-demo.js';

const source = "new WarCalendar(host, { editor: true, editorRender: (ctx) => myForm(ctx) });";

export default {
  featureId: "CALE-A13-F27",
  title: "Replace the editor with a custom component",
  description: "editorRender returns your own content for the dialog; its context saves and closes through the calendar.",
  expectedBehavior: "A one-button quick form replaces the built-in fields.",
  status: 'experimental',
  controls: [],
  api: [
    { kind: "Property", name: "editorRender", type: "(context) => Node", description: "Custom dialog body." },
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { view: 'month', editor: true, events, editorRender: (ctx) => { const form = document.createElement('div'); const button = document.createElement('button'); button.type = 'button'; button.textContent = 'Create quick meeting'; button.addEventListener('click', () => ctx.save({ title: 'Quick meeting', start: ctx.start, end: ctx.end, allDay: ctx.allDay })); form.append(button); return form; } }));
    for (const type of ['eventcreate', 'eventupdate', 'eventdelete'] as const) calendar.on(type, ({ event }) => log.write(`${type}: ${event.title}`));
    target.append(log.element);
  },
} satisfies Example;
