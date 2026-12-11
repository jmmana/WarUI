import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "new WarCalendar(host, { slotLaneContent: ({ time }) => time === '09:00' ? '3 free' : null, slotLaneClassNames: ({ time }) => time === '12:00' ? 'lunch' : null });";

export default {
  featureId: "CALE-A03-F25",
  title: "Slot and axis render hooks",
  description: "slotLabelContent, slotLaneContent, slotLaneClassNames and the mount hooks let apps add markup to the grid.",
  expectedBehavior: "Capacity badges appear in the lanes, the lunch lane gets a custom class and the hooks run on every render.",
  status: 'experimental',
  controls: [],
  api: [
    { kind: "Property", name: "slotLabelContent", type: "(context) => string | Node", description: "Custom axis label." },
    { kind: "Property", name: "slotLaneContent", type: "(context) => string | Node", description: "Custom lane content." },
    { kind: "Property", name: "slotLaneClassNames", type: "(context) => string | string[]", description: "Lane classes." },
    { kind: "Property", name: "slotLaneDidMount / slotLaneWillUnmount", type: "(context, element) => void", description: "Lifecycle hooks." },
    { kind: "Property", name: "nowIndicatorContent", type: "(now) => string | Node", description: "Content of the now line." },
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
    mountCalendar(doc, target, (host) => new WarCalendar(host, {
      view: 'day',
      events: sampleEvents(),
      initialScrollTime: '08:00',
      slotLaneContent: ({ time, minutes }) => (minutes % 60 === 0 && minutes >= 540 && minutes < 1020 ? `${(minutes * 7) % 5} free (${time})` : null),
      slotLaneClassNames: ({ time }) => (time === '12:00' || time === '12:30' ? 'lunch' : null),
      slotLabelContent: ({ minutes }) => (minutes === 720 ? 'Lunch' : null),
      nowIndicator: true,
      nowIndicatorContent: () => 'now',
    }));
  },
} satisfies Example;
