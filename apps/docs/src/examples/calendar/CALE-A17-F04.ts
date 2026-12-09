import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, sampleEvents, eventLog, toggle, choice } from '../../lib/calendar-demo.js';

const source = "new WarCalendar(host);";

export default {
  featureId: "CALE-A17-F04",
  title: "Date navigation keyboard map (month view)",
  description: "Arrows move by day and week, Home/End to the week edges, PageUp/PageDown by month and Shift for a year; RTL mirrors left and right.",
  expectedBehavior: "Focus a day and use the keys; the title changes when the cursor crosses a month.",
  status: 'experimental',
  controls: [],
  api: [
    { kind: "Keyboard", name: "Arrow keys / Home / End / PageUp / PageDown", type: "", description: "Date navigation." },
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
    mountCalendar(doc, target, (host) => new WarCalendar(host, { events: sampleEvents() }));
  },
} satisfies Example;
