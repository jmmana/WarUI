import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, sampleEvents, eventLog, toggle, choice } from '../../lib/calendar-demo.js';

const source = "new WarCalendar(host, { keyboardNavigation: true });";

export default {
  featureId: "CALE-A17-F03",
  title: "Roving tabindex with a single tab stop",
  description: "Only one cell of the grid is in the tab order; arrows move it and Tab leaves the grid.",
  expectedBehavior: "Press Tab once to enter the grid and again to leave it; arrows move inside.",
  status: 'experimental',
  controls: [],
  api: [
    { kind: "Property", name: "keyboardNavigation", type: "boolean", description: "Turns the roving cursor on or off." },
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { events: sampleEvents() }));
    target.append(toggle(doc, 'keyboardNavigation', true, (c) => calendar.setOptions({ keyboardNavigation: c })));
  },
} satisfies Example;
