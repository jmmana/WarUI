import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { action, mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), {\"view\": \"week\", \"dayCount\": 4});\ncalendar.mount();";

export default {
  featureId: "CALE-A04-F10",
  title: "Custom N-Day View",
  description: "A time grid covering an arbitrary number of days.",
  expectedBehavior: "With dayCount 4 the week view shows four columns and Next moves four days.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Option",
      name: "dayCount",
      description: "Days shown by the week view, or null for a full week.",
      type: "number | null",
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { ...{"view": "week", "dayCount": 4}, events: sampleEvents() }));
    target.prepend(
      action(doc, 'Previous', () => calendar.prev()),
      action(doc, 'Today', () => calendar.today()),
      action(doc, 'Next', () => calendar.next()),
    );
  },
} satisfies Example;
