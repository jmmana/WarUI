import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, sampleEvents, eventLog, toggle, choice } from '../../lib/calendar-demo.js';

const source = "new WarCalendar(host, { view: 'week' });";

export default {
  featureId: "CALE-A17-F05",
  title: "Time-slot navigation in day and week views",
  description: "Up and down move one slot, left and right one day, Home and End to the first and last slot; PageUp/PageDown change the period.",
  expectedBehavior: "Focus a slot and move through the time grid with the keys.",
  status: 'experimental',
  controls: [],
  api: [
    { kind: "Keyboard", name: "Arrow keys / Home / End / PageUp / PageDown", type: "", description: "Slot navigation." },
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { view: 'week', events: sampleEvents(), initialScrollTime: '08:00' }));
    target.append(choice(doc, 'view', ['week', 'day'], 'week', (v) => calendar.setView(v as 'week' | 'day')));
  },
} satisfies Example;
