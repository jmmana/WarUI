import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar } from '../../lib/calendar-demo.js';

const source = `new WarCalendar(host, { maxEventsPerDay: 2, overflowMode: 'expand' });`;

export default {
  featureId: "CALE-A02-F13",
  title: "Overflow: row expansion",
  description: "With overflowMode 'expand' the +N more control grows the week row to show every event.",
  expectedBehavior: "Pressing +N more expands that week row; Show less returns to the limited view.",
  status: 'experimental',
  controls: [],
  api: [
    { kind: "Option", name: "overflowMode", type: "'expand'", description: "Expands the row instead of opening a popover." },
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
    const many = Array.from({ length: 5 }, (_, i) => ({ id: `x${i}`, title: `Item ${i + 1}`, start: day(0, `T${String(8 + i).padStart(2, '0')}:00`) }));
    mountCalendar(doc, target, (host) => new WarCalendar(host, { events: many, maxEventsPerDay: 2, overflowMode: 'expand' }));
  },
} satisfies Example;
