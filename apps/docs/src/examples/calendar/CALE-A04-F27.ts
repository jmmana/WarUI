import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { action, mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), {\"periodView\": \"quarter\", \"locale\": \"de\", \"firstDay\": 1});\ncalendar.mount();";

export default {
  featureId: "CALE-A04-F27",
  title: "Locale in Multi-Period Views",
  description: "Localised month names, weekday initials and first weekday.",
  expectedBehavior: "With locale de and firstDay 1 months read Januar... and weeks start on Monday.",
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
      name: "locale",
      description: "BCP 47 tag for names and formats.",
      type: "string | null",
    },
    {
      kind: "Option",
      name: "firstDay",
      description: "First weekday, 0 = Sunday.",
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { ...{"periodView": "quarter", "locale": "de", "firstDay": 1}, events: sampleEvents() }));
    target.prepend(
      action(doc, 'Previous', () => calendar.prev()),
      action(doc, 'Today', () => calendar.today()),
      action(doc, 'Next', () => calendar.next()),
    );
  },
} satisfies Example;
