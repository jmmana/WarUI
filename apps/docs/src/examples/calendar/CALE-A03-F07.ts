import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, sampleEvents, toggle } from '../../lib/calendar-demo.js';

const source = `new WarCalendar(host, { view: 'week', allDaySlot: true });`;

export default {
  featureId: "CALE-A03-F07",
  title: "All-day lane",
  description: "The week and day views show an all-day row where all-day and multi-day events are drawn as bars.",
  expectedBehavior: "All-day and multi-day events appear in the all-day row; timed events stay in the grid. allDaySlot hides the row.",
  status: 'experimental',
  controls: [],
  api: [
    { kind: "Option", name: "allDaySlot", type: "boolean", description: "Shows the all-day row." },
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { view: 'week', events: [...sampleEvents(), { id: 'ad1', title: 'Conference', start: day(-1), end: day(2) }] }));
    target.append(toggle(doc, 'allDaySlot', true, (c) => calendar.setOptions({ allDaySlot: c })));
  },
} satisfies Example;
