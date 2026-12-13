import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { action, mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), {\"view\": \"month\"});\ncalendar.mount();";

export default {
  featureId: "CALE-A11-F01",
  title: "Default Event Rendering",
  description: "Events draw in a sensible shape in every view.",
  expectedBehavior: "Month shows chips, week and day show time blocks.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Option",
      name: "view",
      description: "month, week or day.",
      type: "'month' | 'week' | 'day'",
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { ...{"view": "month"}, events: sampleEvents() }));
    target.prepend(
      action(doc, 'Previous', () => calendar.prev()),
      action(doc, 'Today', () => calendar.today()),
      action(doc, 'Next', () => calendar.next()),
    );
  },
} satisfies Example;
