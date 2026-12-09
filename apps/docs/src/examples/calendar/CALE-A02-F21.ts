import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, eventLog } from '../../lib/calendar-demo.js';

const source = "new WarCalendar(host, { validRange: { start: '2025-03-01', end: '2025-06-01' }, dateDisabled: (d) => d.getDay() === 0 });";

export default {
  featureId: "CALE-A02-F21",
  title: "Valid range and disabled dates",
  description: "validRange limits navigation and selection; dateDisabled marks single days unavailable.",
  expectedBehavior: "Days outside the range or rejected by dateDisabled are dimmed, cannot be clicked or selected and navigation stops at the range.",
  status: 'experimental',
  controls: [],
  api: [
    { kind: "Property", name: "validRange", type: "{ start?, end? }", description: "Start inclusive, end exclusive." },
    { kind: "Property", name: "dateDisabled", type: "(date) => boolean", description: "Disable single dates." },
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
    const log = eventLog(doc);
    const now = new Date();
    const range = { start: new Date(now.getFullYear(), now.getMonth() - 1, 10), end: new Date(now.getFullYear(), now.getMonth() + 2, 1) };
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { selectable: true, validRange: range, dateDisabled: (d) => d.getDay() === 0 }));
    calendar.on('dateclick', ({ date }) => log.write(`dateclick ${date.toDateString()}`));
    calendar.on('select', ({ start }) => log.write(`select from ${start.toDateString()}`));
    target.append(log.element);
  },
} satisfies Example;
