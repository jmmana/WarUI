import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { action, mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), {\"periodView\": \"agenda\"});\ncalendar.mount();";

export default {
  featureId: "CALE-A05-F15",
  title: "Agenda Event Click and Selection",
  description: "Clicks and Enter emit eventclick and mark the row current.",
  expectedBehavior: "The clicked row gets aria-current and eventclick fires.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Event",
      name: "eventclick",
      description: "Emitted when an agenda row is activated.",
      type: "{ event, element }",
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
