import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { action, mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), {\"view\": \"month\", \"timeZone\": \"UTC\"});\ncalendar.mount();";

export default {
  featureId: "CALE-A02-F24",
  title: "Time Zone and DST Correctness",
  description: "Events are placed by the configured zone, not the browser zone.",
  expectedBehavior: "With timeZone UTC an event at 23:30Z stays on its UTC day whatever the browser offset; DST days keep one calendar day.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Option",
      name: "timeZone",
      description: "Zone used to place events: local or UTC.",
      type: "'local' | 'UTC'",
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { ...{"view": "month", "timeZone": "UTC"}, events: sampleEvents() }));
    target.prepend(
      action(doc, 'Previous', () => calendar.prev()),
      action(doc, 'Today', () => calendar.today()),
      action(doc, 'Next', () => calendar.next()),
    );
  },
} satisfies Example;
