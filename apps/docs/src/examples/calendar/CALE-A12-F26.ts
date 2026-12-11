import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, eventLog, toggle, action, choice } from '../../lib/calendar-demo.js';

const source = "calendar.on('eventdragstop', ({ cancelled }) => ...); calendar.undoEdit();";

export default {
  featureId: "CALE-A12-F26",
  title: "Drag cancel, lifecycle events and undo",
  description: "Escape cancels a drag, eventdragstart/stop report the lifecycle and undoEdit() reverts the last change.",
  expectedBehavior: "Press Escape during a drag to cancel; Undo restores the previous time.",
  status: 'experimental',
  controls: [],
  api: [
    { kind: "Event", name: "eventdragstart / eventdragstop", type: "{ event, cancelled }", description: "Lifecycle." },
    { kind: "Method", name: "undoEdit()", type: "boolean", description: "Revert the latest edit." },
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
      { id: 'a', title: 'Planning', start: day(0, 'T10:00'), end: day(0, 'T11:30') },
      { id: 'b', title: 'Design review', start: day(1, 'T14:00'), end: day(1, 'T15:00') },
      { id: 'c', title: 'Workshop', start: day(-1, 'T09:00'), end: day(-1, 'T12:00') },
    ];
    const log = eventLog(doc);
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { view: 'week', editable: true, initialScrollTime: '08:00', events,  }));
    calendar.on('eventdrop', ({ event }) => log.write(`moved ${event.title} to ${event.start.toLocaleString()}`));
    calendar.on('eventresize', ({ event }) => log.write(`resized ${event.title}: ${event.start.toLocaleTimeString()} - ${event.end?.toLocaleTimeString() ?? ''}`));
    calendar.on('eventrejected', ({ event, reason }) => log.write(`rejected ${event.title}: ${reason}`));
    calendar.on('eventdragstart', ({ event }) => log.write(`drag start ${event.title}`));
    calendar.on('eventdragstop', ({ event, cancelled }) => log.write(`drag stop ${event.title}${cancelled ? ' (cancelled)' : ''}`));
    target.append(action(doc, 'Undo', () => log.write(calendar.undoEdit() ? 'undone' : 'nothing to undo')));
    target.append(log.element);
  },
} satisfies Example;
