import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { action, mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), {\"view\": \"month\", \"maxEventsPerDay\": 3});\ncalendar.mount();";

export default {
  featureId: "CALE-A02-F26",
  title: "Large Dataset Performance",
  description: "Month rendering stays bounded with thousands of events.",
  expectedBehavior: "Only maxEventsPerDay chips render per day; the rest collapse into a +more link.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Option",
      name: "maxEventsPerDay",
      description: "Chips per day before collapsing into +more.",
      type: "number | \"auto\"",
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { ...{"view": "month", "maxEventsPerDay": 3}, events: sampleEvents() }));
    target.prepend(
      action(doc, 'Previous', () => calendar.prev()),
      action(doc, 'Today', () => calendar.today()),
      action(doc, 'Next', () => calendar.next()),
    );
  },
} satisfies Example;
