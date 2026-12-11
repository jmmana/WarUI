import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { action, mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), {\"periodView\": \"agenda\"});\ncalendar.mount();";

export default {
  featureId: "CALE-A05-F01",
  title: "Basic Agenda List",
  description: "Events as a chronological list grouped by day.",
  expectedBehavior: "Each day with events becomes a heading with its event list.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Option",
      name: "periodView",
      description: "Shows the year, quarter or agenda view instead of the month/week/day grid.",
      type: "'year' | 'quarter' | 'agenda' | null",
    },
    {
      kind: "Option",
      name: "agendaGroupBy",
      description: "Groups the list by day, week or month.",
      type: "'day' | 'week' | 'month'",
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { ...{"periodView": "agenda"}, events: sampleEvents() }));
    target.prepend(
      action(doc, 'Previous', () => calendar.prev()),
      action(doc, 'Today', () => calendar.today()),
      action(doc, 'Next', () => calendar.next()),
    );
  },
} satisfies Example;
