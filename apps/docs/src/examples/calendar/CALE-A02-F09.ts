import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, choice, eventLog } from '../../lib/calendar-demo.js';

const source = "const calendar = new WarCalendar(el, { weekNumbers: true, weekNumberAction: 'select' });\ncalendar.on('weeknumberclick', (e) => console.log(e.week, e.start, e.end));\ncalendar.mount();";

export default {
  featureId: "CALE-A02-F09",
  title: "Interactive week numbers",
  description: "Week-number cells emit weeknumberclick and can select the row or open the week view.",
  expectedBehavior: "Clicking a week number fires weeknumberclick with start, end and week; with select the row is selected, with navigate the week view opens.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Option",
      name: "weekNumberAction",
      description: "What activating a week number does.",
      type: "'none' | 'select' | 'navigate'",
    },
    {
      kind: "Event",
      name: "weeknumberclick",
      description: "Fires on pointer and Enter/Space activation.",
      type: "{ start: Date; end: Date; week: number }",
    },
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { weekNumbers: true, weekNumberAction: 'select' }));
    calendar.on('weeknumberclick', (e) => log.write(`week ${e.week}: ${e.start.toDateString()}`));
    target.prepend(choice(doc, 'weekNumberAction', ['none', 'select', 'navigate'], 'select', (v) => calendar.setOptions({ weekNumberAction: v as 'none' })));
    target.append(log.element);
  },
} satisfies Example;
