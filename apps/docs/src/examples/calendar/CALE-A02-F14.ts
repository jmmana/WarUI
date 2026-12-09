import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar } from '../../lib/calendar-demo.js';

const source = `new WarCalendar(host, { maxEventsPerDay: 3, overflowMode: 'scroll' });`;

export default {
  featureId: "CALE-A02-F14",
  title: "Overflow: in-cell scroll",
  description: "With overflowMode 'scroll' every event stays in the cell and the cell scrolls once its height limit is reached.",
  expectedBehavior: "Each busy cell has its own vertical scrollbar; no +N more control appears.",
  status: 'experimental',
  controls: [],
  api: [
    { kind: "Option", name: "overflowMode", type: "'scroll'", description: "Cells scroll instead of hiding events." },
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
    const many = Array.from({ length: 7 }, (_, i) => ({ id: `y${i}`, title: `Task ${i + 1}`, start: day(0, `T${String(8 + i).padStart(2, '0')}:00`) }));
    mountCalendar(doc, target, (host) => new WarCalendar(host, { events: many, maxEventsPerDay: 3, overflowMode: 'scroll' }));
  },
} satisfies Example;
