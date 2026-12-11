import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { action, mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), {\"periodView\": \"agenda\", \"agendaDays\": 28});\ncalendar.mount();";

export default {
  featureId: "CALE-A05-F18",
  title: "Agenda Recurring Occurrences",
  description: "Recurring events list one row per occurrence in range.",
  expectedBehavior: "A weekly event shows each visible occurrence.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Option",
      name: "events",
      description: "Events with a recurrence rule expand into occurrences.",
      type: "EventInput[]",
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { ...{"periodView": "agenda", "agendaDays": 28}, events: sampleEvents() }));
    target.prepend(
      action(doc, 'Previous', () => calendar.prev()),
      action(doc, 'Today', () => calendar.today()),
      action(doc, 'Next', () => calendar.next()),
    );
  },
} satisfies Example;
