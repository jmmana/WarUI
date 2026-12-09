import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, sampleEvents, eventLog, toggle, choice } from '../../lib/calendar-demo.js';

const source = "new WarCalendar(host, { tokens: { 'header-bg': '#eef', radius: '8px' } });";

export default {
  featureId: "CALE-A19-F01",
  title: "CSS custom-property design token foundation",
  description: "The tokens option sets --war-cal-* custom properties on the calendar root.",
  expectedBehavior: "Changing a token recolours the header or radius immediately.",
  status: 'experimental',
  controls: [],
  api: [
    { kind: "Property", name: "tokens", type: "Record<string, string>", description: "Custom properties without the --war-cal- prefix." },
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { events: sampleEvents(), tokens: { radius: '8px' } }));
    target.append(choice(doc, 'radius', ['0', '8px', '16px'], '8px', (v) => calendar.setOptions({ tokens: { radius: v } })));
  },
} satisfies Example;
