import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { action, mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), {\"periodView\": \"agenda\", \"agendaExpandable\": \"single\"});\ncalendar.mount();";

export default {
  featureId: "CALE-A05-F12",
  title: "Agenda Expansion Modes and Control",
  description: "Single or multiple expansion plus programmatic control.",
  expectedBehavior: "In single mode opening a row closes the others; the methods work the same way.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Method",
      name: "expandEvent",
      description: "Expands a row by event id.",
      type: "(id: string) => void",
    },
    {
      kind: "Method",
      name: "collapseEvent",
      description: "Collapses one row, or all without an id.",
      type: "(id?: string) => void",
    },
    {
      kind: "Method",
      name: "getExpandedEvents",
      description: "Ids of the expanded rows.",
      type: "() => string[]",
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { ...{"periodView": "agenda", "agendaExpandable": "single"}, events: sampleEvents() }));
    target.prepend(
      action(doc, 'Previous', () => calendar.prev()),
      action(doc, 'Today', () => calendar.today()),
      action(doc, 'Next', () => calendar.next()),
    );
  },
} satisfies Example;
