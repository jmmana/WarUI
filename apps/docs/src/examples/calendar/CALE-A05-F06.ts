import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { action, mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), {\"periodView\": \"agenda\", \"agendaStickyHeaders\": true});\ncalendar.mount();";

export default {
  featureId: "CALE-A05-F06",
  title: "Agenda Sticky Group Headers",
  description: "Group headers stay pinned while their events scroll.",
  expectedBehavior: "Each group heading is position sticky at the top of the scroll area.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Option",
      name: "agendaStickyHeaders",
      description: "Pins group headers.",
      type: "boolean",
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { ...{"periodView": "agenda", "agendaStickyHeaders": true}, events: sampleEvents() }));
    target.prepend(
      action(doc, 'Previous', () => calendar.prev()),
      action(doc, 'Today', () => calendar.today()),
      action(doc, 'Next', () => calendar.next()),
    );
  },
} satisfies Example;
