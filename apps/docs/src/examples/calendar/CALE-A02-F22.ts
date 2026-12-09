import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, sampleEvents, eventLog, action, toggle } from '../../lib/calendar-demo.js';

const source = "new WarCalendar(host, { editable: true }).on('eventdrop', ({ event }) => save(event));";

export default {
  featureId: "CALE-A02-F22",
  title: "Drag and drop events between days",
  description: "With editable on, month events are dragged to another day; the time of day is kept.",
  expectedBehavior: "Dropping an event on another day moves it, logs eventdrop and Undo reverts the move; Escape cancels a drag.",
  status: 'experimental',
  controls: [],
  api: [
    { kind: "Property", name: "editable", type: "boolean", description: "Enables moving events." },
    { kind: "Event", name: "eventdrop", type: "{ event, oldStart, oldEnd, revert }", description: "An event was moved." },
    { kind: "Event", name: "eventdragstart / eventdragstop", type: "{ event }", description: "Drag lifecycle." },
    { kind: "Method", name: "undoEdit()", type: "boolean", description: "Reverts the last change." },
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
    const log = eventLog(doc);
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { editable: true, events: sampleEvents() }));
    calendar.on('eventdrop', ({ event }) => log.write(`moved ${event.title} to ${event.start.toDateString()}`));
    calendar.on('eventrejected', ({ event, reason }) => log.write(`rejected ${event.title}: ${reason}`));
    target.append(action(doc, 'Undo', () => calendar.undoEdit()), toggle(doc, 'editable', true, (c) => calendar.setOptions({ editable: c })), log.element);
  },
} satisfies Example;
