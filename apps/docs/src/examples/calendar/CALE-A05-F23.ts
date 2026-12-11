import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { action, mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), {\"periodView\": \"agenda\", \"agendaRowLimit\": 3});\ncalendar.mount();";

export default {
  featureId: "CALE-A05-F23",
  title: "Agenda Row Limit",
  description: "Renders a limited number of rows and shows more on demand.",
  expectedBehavior: "A Show more button reveals the rest.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Option",
      name: "agendaRowLimit",
      description: "Rows rendered first.",
      type: "number | null",
    },
    {
      kind: "Method",
      name: "showMoreAgenda",
      description: "Reveals more rows.",
      type: "(count?) => void",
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { ...{"periodView": "agenda", "agendaRowLimit": 3}, events: sampleEvents() }));
    target.prepend(
      action(doc, 'Previous', () => calendar.prev()),
      action(doc, 'Today', () => calendar.today()),
      action(doc, 'Next', () => calendar.next()),
    );
  },
} satisfies Example;
