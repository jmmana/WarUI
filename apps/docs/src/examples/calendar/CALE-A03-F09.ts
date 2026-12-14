import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, sampleEvents, toggle } from '../../lib/calendar-demo.js';

const source = `new WarCalendar(host, { view: 'week', nowIndicator: true });`;

export default {
  featureId: "CALE-A03-F09",
  title: "Now indicator line",
  description: "nowIndicator draws a line at the current time in the column of today.",
  expectedBehavior: "A line crosses today column at the current time; it is absent on other days.",
  status: 'experimental',
  controls: [],
  api: [
    { kind: "Option", name: "nowIndicator", type: "boolean", description: "Shows the current-time line." },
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { view: 'week', nowIndicator: true, events: sampleEvents(), initialScrollTime: '08:00' }));
    target.append(toggle(doc, 'nowIndicator', true, (c) => calendar.setOptions({ nowIndicator: c })));
  },
} satisfies Example;
