import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { choice, mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = `calendar.setOptions({ slotMinutes: 15 });`;

export default {
  featureId: "CALE-A03-F03",
  title: "Configurable slot duration",
  description: "slotMinutes sets the length of one slot; event geometry follows it.",
  expectedBehavior: "Changing slotMinutes changes the number of rows while each event keeps its real start and duration.",
  status: 'experimental',
  controls: [],
  api: [
    { kind: "Option", name: "slotMinutes", type: "number", description: "Minutes per slot; must divide 1440." },
    { kind: "Option", name: "slotHeight", type: "number", description: "Pixel height of one slot." },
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { view: 'day', events: sampleEvents(), initialScrollTime: '08:00' }));
    target.append(choice(doc, 'slotMinutes', ['60', '30', '15'], '30', (v) => calendar.setOptions({ slotMinutes: Number(v) })));
  },
} satisfies Example;
