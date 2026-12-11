import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { action, mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), {\"periodView\": \"multimonth\", \"multiMonthLayout\": \"strip\"});\ncalendar.mount();";

export default {
  featureId: "CALE-A04-F07",
  title: "Horizontal Multi-Month Strip",
  description: "Months in a horizontally scrolling strip that snaps.",
  expectedBehavior: "The strip uses scroll-snap-type x mandatory.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Option",
      name: "multiMonthLayout",
      description: "grid or strip.",
      type: "'grid' | 'strip'",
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { ...{"periodView": "multimonth", "multiMonthLayout": "strip"}, events: sampleEvents() }));
    target.prepend(
      action(doc, 'Previous', () => calendar.prev()),
      action(doc, 'Today', () => calendar.today()),
      action(doc, 'Next', () => calendar.next()),
    );
  },
} satisfies Example;
