import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { action, mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), {\"periodView\": \"year\", \"yearColumns\": 4});\ncalendar.mount();";

export default {
  featureId: "CALE-A04-F02",
  title: "Year View Column Layout",
  description: "Fixed column count for the mini months.",
  expectedBehavior: "Four columns hold twelve months in three rows; without the option the grid fits to the width.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Option",
      name: "periodView",
      description: "Shows the year, quarter, multi-month or agenda view instead of the month/week/day grid.",
      type: "'year' | 'quarter' | 'agenda' | 'multimonth' | null",
    },
    {
      kind: "Option",
      name: "yearColumns",
      description: "Mini-month columns (1-12) or null to fit the width.",
      type: "number | null",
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { ...{"periodView": "year", "yearColumns": 4}, events: sampleEvents() }));
    target.prepend(
      action(doc, 'Previous', () => calendar.prev()),
      action(doc, 'Today', () => calendar.today()),
      action(doc, 'Next', () => calendar.next()),
    );
  },
} satisfies Example;
