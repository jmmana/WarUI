import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { action, mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), {\"periodView\": \"agenda\", \"agendaState\": \"error\"});\ncalendar.mount();";

export default {
  featureId: "CALE-A05-F21",
  title: "Agenda Loading and Error States",
  description: "Loading and error messages with retry.",
  expectedBehavior: "Error shows a Retry button that emits agendaretry.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Option",
      name: "agendaState",
      description: "ready, loading or error.",
      type: "'ready' | 'loading' | 'error'",
    },
    {
      kind: "Event",
      name: "agendaretry",
      description: "Emitted by the Retry button.",
      type: "{}",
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { ...{"periodView": "agenda", "agendaState": "error"}, events: sampleEvents() }));
    target.prepend(
      action(doc, 'Previous', () => calendar.prev()),
      action(doc, 'Today', () => calendar.today()),
      action(doc, 'Next', () => calendar.next()),
    );
  },
} satisfies Example;
