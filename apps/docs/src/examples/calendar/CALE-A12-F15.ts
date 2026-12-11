import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, eventLog, toggle, action, choice } from '../../lib/calendar-demo.js';

const source = "calendar.on('eventdrop', ({ revert }) => save().catch(revert));";

export default {
  featureId: "CALE-A12-F15",
  title: "Revert on reject and optimistic updates",
  description: "Edits show immediately; a rejected or failed validation reverts them and eventdrop carries a revert() callback.",
  expectedBehavior: "The event moves at once and jumps back after the async check refuses it.",
  status: 'experimental',
  controls: [],
  api: [
    { kind: "Callback", name: "revert()", type: "() => void", description: "Restores the previous time." },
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { view: 'week', editable: true, initialScrollTime: '08:00', events, eventAllow: () => new Promise<boolean>((resolve) => setTimeout(() => resolve(Math.random() > 0.5), 500)) }));
    calendar.on('eventdrop', ({ event }) => log.write(`moved ${event.title} to ${event.start.toLocaleString()}`));
    calendar.on('eventresize', ({ event }) => log.write(`resized ${event.title}: ${event.start.toLocaleTimeString()} - ${event.end?.toLocaleTimeString() ?? ''}`));
    calendar.on('eventrejected', ({ event, reason }) => log.write(`rejected ${event.title}: ${reason}`));
    target.append(log.element);
  },
} satisfies Example;
