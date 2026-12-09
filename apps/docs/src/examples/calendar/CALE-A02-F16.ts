import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = `new WarCalendar(host, { dayCellContent: ({ events }) => events.length ? \`\${events.length} events\` : null });`;

export default {
  featureId: "CALE-A02-F16",
  title: "Per-cell content slots",
  description: "dayCellContent returns text or a node that is added to every day cell.",
  expectedBehavior: "Selected days show a custom note under the date number, independent of events.",
  status: 'experimental',
  controls: [],
  api: [
    { kind: "Option", name: "dayCellContent", type: "(context) => string | Node | null", description: "Content for a cell; context has date, iso, outside, today, weekend and events." },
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
    mountCalendar(doc, target, (host) => new WarCalendar(host, { events: sampleEvents(), dayCellContent: ({ events, weekend }) => { if (events.length > 1) return `${events.length} events`; return weekend ? 'weekend' : null; } }));
  },
} satisfies Example;
