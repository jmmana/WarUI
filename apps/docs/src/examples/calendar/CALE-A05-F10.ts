import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { action, mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), {\"periodView\": \"agenda\", \"agendaDays\": 7});\ncalendar.mount();";

export default {
  featureId: "CALE-A05-F10",
  title: "Agenda Range Navigation",
  description: "Previous, next and Today move the agenda by its own length.",
  expectedBehavior: "The title shows the span; Next advances by agendaDays.",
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
      name: "agendaDays",
      description: "Days covered by the agenda from the view date.",
      type: "number",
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { ...{"periodView": "agenda", "agendaDays": 7}, events: sampleEvents() }));
    target.prepend(
      action(doc, 'Previous', () => calendar.prev()),
      action(doc, 'Today', () => calendar.today()),
      action(doc, 'Next', () => calendar.next()),
    );
  },
} satisfies Example;
