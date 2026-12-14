import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, numberField } from '../../lib/calendar-demo.js';

const source = `new WarCalendar(host, { maxEventsPerDay: 'auto', height: 640 });`;

export default {
  featureId: "CALE-A02-F15",
  title: "Auto-fit event limit by cell height",
  description: "maxEventsPerDay: 'auto' measures the cell height and shows as many events as fit.",
  expectedBehavior: "Making the calendar taller shows more events per cell; making it shorter moves them behind +N more.",
  status: 'experimental',
  controls: [],
  api: [
    { kind: "Option", name: "maxEventsPerDay", type: "'auto'", description: "Limit follows the measured cell height." },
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
    const many = Array.from({ length: 8 }, (_, i) => ({ id: `z${i}`, title: `Entry ${i + 1}`, start: day(0, `T${String(8 + i).padStart(2, '0')}:00`) }));
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { events: many, maxEventsPerDay: 'auto', height: 560 }));
    target.append(numberField(doc, 'height (px)', 560, (v) => calendar.setOptions({ height: v ?? 560 })));
  },
} satisfies Example;
