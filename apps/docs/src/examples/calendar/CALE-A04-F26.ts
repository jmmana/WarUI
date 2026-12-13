import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { action, mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), {\"periodView\": \"year\"});\ncalendar.mount();";

export default {
  featureId: "CALE-A04-F26",
  title: "Cross-Month Keyboard Navigation",
  description: "Arrow keys flow across mini months as one grid.",
  expectedBehavior: "Left/Right move a day, Up/Down a week, PageUp/PageDown a month, even across month boundaries.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Option",
      name: "periodView",
      description: "Shows the year, quarter, multi-month or agenda view instead of the month/week/day grid.",
      type: "'year' | 'quarter' | 'agenda' | 'multimonth' | null",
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { ...{"periodView": "year"}, events: sampleEvents() }));
    target.prepend(
      action(doc, 'Previous', () => calendar.prev()),
      action(doc, 'Today', () => calendar.today()),
      action(doc, 'Next', () => calendar.next()),
    );
  },
} satisfies Example;
