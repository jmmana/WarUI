import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { action, mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { toolbarLayout: { start: ['prev', 'next', 'today'], center: ['title'], end: ['views'] }, minDate: '2026-01-01', maxDate: '2026-12-31' });\ncalendar.mount();";

export default {
  featureId: "CALE-A08-F13",
  title: "Navigation Limits",
  description: "minDate and maxDate stop navigation.",
  expectedBehavior: "Next is disabled at maxDate.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Option",
      name: "minDate",
      description: "Earliest date.",
      type: "string | null",
    },
    {
      kind: "Option",
      name: "maxDate",
      description: "Latest date.",
      type: "string | null",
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { ...{ toolbarLayout: { start: ['prev', 'next', 'today'], center: ['title'], end: ['views'] }, minDate: '2026-01-01', maxDate: '2026-12-31' }, events: sampleEvents() }));
    target.prepend(
      action(doc, 'Previous', () => calendar.prev()),
      action(doc, 'Today', () => calendar.today()),
      action(doc, 'Next', () => calendar.next()),
    );
  },
} satisfies Example;
