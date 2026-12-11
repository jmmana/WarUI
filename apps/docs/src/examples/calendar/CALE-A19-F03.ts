import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, sampleEvents, eventLog, toggle, choice } from '../../lib/calendar-demo.js';

const source = "new WarCalendar(host, { theme: 'auto' });";

export default {
  featureId: "CALE-A19-F03",
  title: "Dark theme with system preference detection",
  description: "theme auto follows prefers-color-scheme through color-scheme; light and dark force a scheme.",
  expectedBehavior: "Auto follows the system; the select forces light or dark.",
  status: 'experimental',
  controls: [],
  api: [
    { kind: "Property", name: "theme", type: "'auto' | 'light' | 'dark'", description: "Colour scheme." },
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
    target.append(choice(doc, 'theme', ['auto', 'light', 'dark'], 'auto', (v) => calendar.setOptions({ theme: v as 'auto' | 'light' | 'dark' })));
  },
} satisfies Example;
