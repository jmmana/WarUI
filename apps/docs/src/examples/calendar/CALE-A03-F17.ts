import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, numberField } from '../../lib/calendar-demo.js';

const source = `new WarCalendar(host, { maxEventColumns: 2 });`;

export default {
  featureId: "CALE-A03-F17",
  title: "Collision ordering and max concurrent columns",
  description: "maxEventColumns caps the side-by-side columns; extra events share the last column. Ordering is by start, then longer first.",
  expectedBehavior: "With a cap of 2 the third concurrent event overlaps the second instead of narrowing all of them.",
  status: 'experimental',
  controls: [],
  api: [
    { kind: "Option", name: "maxEventColumns", type: "number | null", description: "Maximum side-by-side columns." },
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
    const events = ['A', 'B', 'C', 'D'].map((t, i) => ({ id: `n${i}`, title: t, start: day(0, 'T09:00'), end: day(0, `T${10 + i}:00`) }));
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { view: 'day', events, maxEventColumns: 2, initialScrollTime: '08:00' }));
    target.append(numberField(doc, 'maxEventColumns', 2, (v) => calendar.setOptions({ maxEventColumns: v })));
  },
} satisfies Example;
