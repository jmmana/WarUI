import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar } from '../../lib/calendar-demo.js';

const source = `new WarCalendar(host, { events: [{ title: 'Offsite', start: '2025-03-12', end: '2025-03-19' }] });`;

export default {
  featureId: "CALE-A02-F11",
  title: "Multi-day spanning events",
  description: "An event that covers several days is drawn as one bar across the cells of a week and continues on the next row.",
  expectedBehavior: "The Offsite bar spans consecutive cells; when it crosses a week boundary it continues with a flat edge on the next row. Overlapping bars take separate lanes.",
  status: 'experimental',
  controls: [],
  api: [
    { kind: "Class", name: "war-calendar__event--continues-before / after", type: "CSS class", description: "Marks bars that continue across a week break." },
    { kind: "Attribute", name: "data-span", type: "number", description: "Days covered inside the row." },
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
    const d = new Date(); const day = (n: number, t = ''): string => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}${t}`; };
    mountCalendar(doc, target, (host) => new WarCalendar(host, { events: [
      { id: 's1', title: 'Offsite (8 days)', start: day(-1), end: day(7) },
      { id: 's2', title: 'Conference', start: day(1), end: day(4) },
      { id: 's3', title: 'Workshop', start: day(2), end: day(3) },
      { id: 's4', title: 'Single day', start: day(2, 'T10:00') },
    ] }));
  },
} satisfies Example;
