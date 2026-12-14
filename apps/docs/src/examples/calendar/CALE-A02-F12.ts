import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, numberField } from '../../lib/calendar-demo.js';

const source = `new WarCalendar(host, { maxEventsPerDay: 2, overflowMode: 'popover' });`;

export default {
  featureId: "CALE-A02-F12",
  title: "Overflow: '+N more' popover",
  description: "When a day has more events than maxEventsPerDay, the rest are replaced by a +N more control that opens a popover.",
  expectedBehavior: "Cells show the configured number of events and a +N more button. The button opens a dialog listing every event of the day; Escape closes it.",
  status: 'experimental',
  controls: [],
  api: [
    { kind: "Option", name: "maxEventsPerDay", type: "number | \"auto\" | null", description: "Lanes shown before overflow." },
    { kind: "Option", name: "overflowMode", type: "'popover' | 'expand' | 'scroll'", description: "How hidden events are reached." },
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
    const many = Array.from({ length: 6 }, (_, i) => ({ id: `m${i}`, title: `Meeting ${i + 1}`, start: day(0, `T${String(8 + i).padStart(2, '0')}:00`) }));
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { events: many, maxEventsPerDay: 2, overflowMode: 'popover' }));
    target.append(numberField(doc, 'maxEventsPerDay', 2, (v) => calendar.setOptions({ maxEventsPerDay: v })));
  },
} satisfies Example;
