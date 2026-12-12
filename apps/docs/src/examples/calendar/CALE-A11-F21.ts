import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { action, mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { eventOrder: (a, b) => b.title.localeCompare(a.title) });\ncalendar.mount();";

export default {
  featureId: "CALE-A11-F21",
  title: "Event Ordering",
  description: "A comparator orders events inside cells.",
  expectedBehavior: "The comparator breaks ties after span and all-day.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Option",
      name: "eventOrder",
      description: "Comparator.",
      type: "(a, b) => number",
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { ...{ eventOrder: (a, b) => b.title.localeCompare(a.title) }, events: sampleEvents() }));
    target.prepend(
      action(doc, 'Previous', () => calendar.prev()),
      action(doc, 'Today', () => calendar.today()),
      action(doc, 'Next', () => calendar.next()),
    );
  },
} satisfies Example;
