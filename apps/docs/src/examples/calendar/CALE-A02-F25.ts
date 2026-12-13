import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, sampleEvents, resizableBox, choice } from '../../lib/calendar-demo.js';

const source = "new WarCalendar(host, { compact: 'auto' });";

export default {
  featureId: "CALE-A02-F25",
  title: "Responsive compact mode",
  description: "compact collapses month event bars into a count badge; auto switches it on at the xs breakpoint.",
  expectedBehavior: "Narrow frames show badges with the number of events; wide frames show the bars again.",
  status: 'experimental',
  controls: [],
  api: [
    { kind: "Property", name: "compact", type: "boolean | 'auto'", description: "Collapse events to counts; auto follows the xs breakpoint." },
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
    const frame = resizableBox(doc, 320, 420);
    target.append(frame);
    const { calendar } = mountCalendar(doc, frame, (host) => new WarCalendar(host, { compact: 'auto', events: sampleEvents(), sizing: 'fill' }));
    target.append(choice(doc, 'compact', ['auto', 'true', 'false'], 'auto', (v) => calendar.setOptions({ compact: v === 'auto' ? 'auto' : v === 'true' })));
  },
} satisfies Example;
