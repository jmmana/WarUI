import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { action, mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), {\"view\": \"month\", \"maxEventsPerDay\": 2});\ncalendar.mount();";

export default {
  featureId: "CALE-A11-F19",
  title: "Day Cell Limit and +N More",
  description: "Limit events per day and show a +N more link.",
  expectedBehavior: "maxEventsPerDay 2 collapses the rest.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Option",
      name: "maxEventsPerDay",
      description: "Lanes per day.",
      type: "number | \"auto\" | null",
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { ...{"view": "month", "maxEventsPerDay": 2}, events: sampleEvents() }));
    target.prepend(
      action(doc, 'Previous', () => calendar.prev()),
      action(doc, 'Today', () => calendar.today()),
      action(doc, 'Next', () => calendar.next()),
    );
  },
} satisfies Example;
