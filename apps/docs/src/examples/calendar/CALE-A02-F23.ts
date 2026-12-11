import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, sampleEvents, choice } from '../../lib/calendar-demo.js';

const source = "new WarCalendar(host, { direction: 'rtl' });";

export default {
  featureId: "CALE-A02-F23",
  title: "RTL layout",
  description: "direction: rtl mirrors the month grid, the toolbar order and the arrow-key navigation.",
  expectedBehavior: "Columns run right to left and ArrowRight moves to the previous day.",
  status: 'experimental',
  controls: [],
  api: [
    { kind: "Property", name: "direction", type: "'ltr' | 'rtl' | 'auto'", description: "Layout direction; auto follows the page." },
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { direction: 'rtl', events: sampleEvents() }));
    target.append(choice(doc, 'direction', ['ltr', 'rtl', 'auto'], 'rtl', (v) => calendar.setOptions({ direction: v as 'ltr' | 'rtl' | 'auto' })));
  },
} satisfies Example;
