import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, sampleEvents, slider, action, choice } from '../../lib/calendar-demo.js';

const source = "new WarCalendar(host, { view: 'week', dayCount: 3, dateIncrement: 'view' });";

export default {
  featureId: "CALE-A03-F02",
  title: "Day view and custom N-day span",
  description: "dayCount turns the time grid into a 1 to 14 day span; dateIncrement sets how far navigation moves.",
  expectedBehavior: "Switching the span re-renders that many columns and next/previous move by the span (or dateIncrement).",
  status: 'experimental',
  controls: [],
  api: [
    { kind: "Property", name: "dayCount", type: "number | null", description: "Columns of the time grid; null is a calendar week." },
    { kind: "Property", name: "dateIncrement", type: "'view' | number", description: "Days a navigation step moves." },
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { view: 'week', dayCount: 3, events: sampleEvents() }));
    target.append(
      slider(doc, 'dayCount', 1, 14, 3, (n) => calendar.setOptions({ view: n === 1 ? 'day' : 'week', dayCount: n })),
      choice(doc, 'dateIncrement', ['view', '1'], 'view', (v) => calendar.setOptions({ dateIncrement: v === 'view' ? 'view' : Number(v) })),
      action(doc, 'Previous', () => calendar.prev()),
      action(doc, 'Next', () => calendar.next()),
    );
  },
} satisfies Example;
