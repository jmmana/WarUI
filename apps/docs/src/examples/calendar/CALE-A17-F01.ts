import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, sampleEvents, eventLog, toggle, choice } from '../../lib/calendar-demo.js';

const source = "new WarCalendar(host);";

export default {
  featureId: "CALE-A17-F01",
  title: "ARIA grid semantics for the month view",
  description: "The month renders as role grid with rows, column headers and grid cells.",
  expectedBehavior: "A screen reader announces a grid; the inspector shows role=grid, row, columnheader and gridcell.",
  status: 'experimental',
  controls: [],
  api: [
    { kind: "Attribute", name: "role=\"grid\"", type: "table", description: "Month grid." },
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
    mountCalendar(doc, target, (host) => new WarCalendar(host, { events: sampleEvents() }));
  },
} satisfies Example;
