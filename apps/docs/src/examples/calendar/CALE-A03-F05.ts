import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, sampleEvents, action } from '../../lib/calendar-demo.js';

const source = "new WarCalendar(host, { view: 'week', slotMinTime: '07:00', slotMaxTime: '19:00' });";

export default {
  featureId: "CALE-A03-F05",
  title: "Min and max visible time",
  description: "slotMinTime and slotMaxTime limit the time axis; events crossing the edge are clipped and marked as continued.",
  expectedBehavior: "The axis starts and ends at the chosen times; events fully outside the window are hidden.",
  status: 'experimental',
  controls: [],
  api: [
    { kind: "Property", name: "slotMinTime", type: "string", description: "First visible time, HH:MM." },
    { kind: "Property", name: "slotMaxTime", type: "string", description: "End of the visible window, up to 24:00." },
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { view: 'week', slotMinTime: '07:00', slotMaxTime: '19:00', events: sampleEvents() }));
    target.append(
      action(doc, 'Business', () => calendar.setOptions({ slotMinTime: '07:00', slotMaxTime: '19:00' })),
      action(doc, 'Full day', () => calendar.setOptions({ slotMinTime: '00:00', slotMaxTime: '24:00' })),
      action(doc, 'Evening', () => calendar.setOptions({ slotMinTime: '16:00', slotMaxTime: '24:00' })),
    );
  },
} satisfies Example;
