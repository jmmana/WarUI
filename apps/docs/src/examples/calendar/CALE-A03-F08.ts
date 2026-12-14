import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, numberField } from '../../lib/calendar-demo.js';

const source = `new WarCalendar(host, { view: 'week', allDayMaxRows: 2 });`;

export default {
  featureId: "CALE-A03-F08",
  title: "All-day lane row limit and overflow",
  description: "allDayMaxRows limits the lanes of the all-day row; the rest sit behind a +N more control.",
  expectedBehavior: "With the limit set, extra all-day events collapse into +N more; pressing it reveals them.",
  status: 'experimental',
  controls: [],
  api: [
    { kind: "Option", name: "allDayMaxRows", type: "number | null", description: "Maximum all-day lanes before overflow." },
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
    const all = Array.from({ length: 5 }, (_, i) => ({ id: `a${i}`, title: `All day ${i + 1}`, start: day(0), end: day(1 + (i % 2)) }));
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { view: 'week', events: all, allDayMaxRows: 2 }));
    target.append(numberField(doc, 'allDayMaxRows', 2, (v) => calendar.setOptions({ allDayMaxRows: v })));
  },
} satisfies Example;
