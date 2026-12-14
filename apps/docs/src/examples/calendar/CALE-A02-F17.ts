import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = `new WarCalendar(host, { dayCellClassNames: ({ events }) => events.length ? 'busy' : null });`;

export default {
  featureId: "CALE-A02-F17",
  title: "Conditional cell classes and styles",
  description: "dayCellClassNames and dayCellStyle add classes and CSS custom properties per day from a function.",
  expectedBehavior: "Days with events get a highlight class; weekends are dimmed through a style property.",
  status: 'experimental',
  controls: [],
  api: [
    { kind: "Option", name: "dayCellClassNames", type: "(context) => string | string[] | null", description: "Classes added to the cell." },
    { kind: "Option", name: "dayCellStyle", type: "(context) => Record<string, string> | null", description: "CSS properties set through the style object (CSP safe)." },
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
    mountCalendar(doc, target, (host) => new WarCalendar(host, { events: sampleEvents(), dayCellClassNames: ({ events }) => (events.length ? 'war-demo-busy' : null), dayCellStyle: ({ weekend, outside }): Record<string, string> => (weekend || outside ? { opacity: '0.6' } : { 'background': 'color-mix(in srgb, var(--war-color-primary, Highlight) 6%, transparent)' }) }));
  },
} satisfies Example;
