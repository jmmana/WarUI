import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, sampleEvents, toggle, choice } from '../../lib/calendar-demo.js';

const source = "new WarCalendar(host, { view: 'week', weekendsVisible: false, navLinks: true, dayHeaderFormat: { weekday: 'long' } });";

export default {
  featureId: "CALE-A03-F19",
  title: "Hidden days and day header formatting",
  description: "hiddenDays and weekendsVisible remove columns; dayHeaderFormat restyles headers and navLinks turns them into links to the day view.",
  expectedBehavior: "Hidden days are not rendered, header formats update live and clicking a header opens that day.",
  status: 'experimental',
  controls: [],
  api: [
    { kind: "Property", name: "hiddenDays", type: "number[]", description: "Weekdays to remove (0 = Sunday)." },
    { kind: "Property", name: "weekendsVisible", type: "boolean", description: "false hides Saturday and Sunday." },
    { kind: "Property", name: "dayHeaderFormat", type: "Intl options | function", description: "Header text format." },
    { kind: "Property", name: "navLinks", type: "boolean", description: "Headers navigate to the day view." },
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { view: 'week', weekendsVisible: false, navLinks: true, events: sampleEvents() }));
    target.append(
      toggle(doc, 'Show weekends', false, (c) => calendar.setOptions({ weekendsVisible: c })),
      toggle(doc, 'navLinks', true, (c) => calendar.setOptions({ navLinks: c })),
      choice(doc, 'dayHeaderFormat', ['short', 'long'], 'short', (v) => calendar.setOptions({ dayHeaderFormat: { weekday: v as 'short' | 'long', day: 'numeric' } })),
    );
  },
} satisfies Example;
