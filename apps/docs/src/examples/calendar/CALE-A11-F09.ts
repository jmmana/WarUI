import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { action, mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { eventIcon: () => '*', eventBadges: () => ['R'] });\ncalendar.mount();";

export default {
  featureId: "CALE-A11-F09",
  title: "Event Icons and Badges",
  description: "A leading icon and trailing badges.",
  expectedBehavior: "Icons are aria-hidden; badges follow the title.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Option",
      name: "eventIcon",
      description: "Leading icon.",
      type: "(event) => string | Node",
    },
    {
      kind: "Option",
      name: "eventBadges",
      description: "Trailing badges.",
      type: "(event) => string[]",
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { ...{ eventIcon: () => '*', eventBadges: () => ['R'] }, events: sampleEvents() }));
    target.prepend(
      action(doc, 'Previous', () => calendar.prev()),
      action(doc, 'Today', () => calendar.today()),
      action(doc, 'Next', () => calendar.next()),
    );
  },
} satisfies Example;
