import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, eventLog, toggle } from '../../lib/calendar-demo.js';

const source = "new WarCalendar(host, { view: 'week', selectable: true }).on('select', ({ start, end }) => book(start, end));";

export default {
  featureId: "CALE-A03-F22",
  title: "Keyboard slot navigation and slot selection",
  description: "Slots are reachable with the arrow keys; dragging or Shift+Arrow selects a time range and select reports it.",
  expectedBehavior: "Arrow keys move one tab stop through the slots, Shift+Down extends a highlight and Enter reports it.",
  status: 'experimental',
  controls: [],
  api: [
    { kind: "Property", name: "selectable", type: "boolean", description: "Enables slot selection." },
    { kind: "Property", name: "selectMirror", type: "boolean", description: "Highlight the selection." },
    { kind: "Property", name: "selectMinDistance", type: "number", description: "Pixels before a drag counts." },
    { kind: "Event", name: "select / dateclick / unselect", type: "detail", description: "Selection events." },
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { view: 'week', selectable: true, initialScrollTime: '08:00' }));
    calendar.on('dateclick', ({ date }) => log.write(`dateclick ${date.toLocaleString()}`));
    calendar.on('select', ({ start, end }) => log.write(`select ${start.toLocaleString()} - ${end.toLocaleTimeString()}`));
    target.append(toggle(doc, 'selectMirror', true, (c) => calendar.setOptions({ selectMirror: c })), log.element);
  },
} satisfies Example;
