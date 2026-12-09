import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, sampleEvents, slider } from '../../lib/calendar-demo.js';

const source = `calendar.setOptions({ slotHeight: 40 });`;

export default {
  featureId: "CALE-A03-F06",
  title: "Slot height",
  description: "slotHeight and density scale the vertical size of the time grid and the events inside it.",
  expectedBehavior: "Larger slot heights give taller events and more room for titles.",
  status: 'experimental',
  controls: [],
  api: [
    { kind: "Option", name: "slotHeight", type: "number", description: "Pixels per slot." },
    { kind: "Option", name: "density", type: "'compact' | 'normal' | 'comfortable'", description: "Scales slot height." },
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
    target.append(slider(doc, 'slotHeight', 16, 64, 24, (v) => calendar.setOptions({ slotHeight: v })));
  },
} satisfies Example;
