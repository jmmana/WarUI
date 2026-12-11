import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { action, mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { toolbarLayout: { start: ['prev', 'next', 'today'], center: ['title'], end: ['views'] } });\ncalendar.mount();";

export default {
  featureId: "CALE-A08-F02",
  title: "Today Button State",
  description: "Today is disabled while the range contains today.",
  expectedBehavior: "After navigating away Today becomes active.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Option",
      name: "now",
      description: "Reference for today.",
      type: "Date | () => Date | null",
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { ...{ toolbarLayout: { start: ['prev', 'next', 'today'], center: ['title'], end: ['views'] } }, events: sampleEvents() }));
    target.prepend(
      action(doc, 'Previous', () => calendar.prev()),
      action(doc, 'Today', () => calendar.today()),
      action(doc, 'Next', () => calendar.next()),
    );
  },
} satisfies Example;
