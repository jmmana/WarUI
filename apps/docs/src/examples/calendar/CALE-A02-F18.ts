import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, eventLog, toggle, action } from '../../lib/calendar-demo.js';

const source = "new WarCalendar(host, { selectable: true }).on('select', ({ start, end }) => console.log(start, end));";

export default {
  featureId: "CALE-A02-F18",
  title: "Date click and range selection",
  description: "Clicking a day emits dateclick; with selectable a drag across days selects a range and emits select.",
  expectedBehavior: "A click logs the date, dragging highlights the days and releasing logs the selected range.",
  status: 'experimental',
  controls: [],
  api: [
    { kind: "Property", name: "selectable", type: "boolean", description: "Enables selecting by click and drag." },
    { kind: "Event", name: "dateclick", type: "{ date, allDay, element }", description: "A date was clicked." },
    { kind: "Event", name: "select / unselect", type: "{ start, end, allDay }", description: "The selection changed or was cleared." },
    { kind: "Method", name: "select() / unselect() / getSelection()", type: "void", description: "Programmatic control." },
    { kind: "Property", name: "selectAllow", type: "(range) => boolean", description: "Veto a selection." },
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { selectable: true }));
    calendar.on('dateclick', ({ date }) => log.write(`dateclick ${date.toDateString()}`));
    calendar.on('select', ({ start, end }) => log.write(`select ${start.toDateString()} to ${new Date(end.getTime() - 1).toDateString()}`));
    calendar.on('unselect', () => log.write('unselect'));
    target.append(action(doc, 'unselect()', () => calendar.unselect()), toggle(doc, 'readOnly', false, (c) => calendar.setOptions({ readOnly: c })), log.element);
  },
} satisfies Example;
