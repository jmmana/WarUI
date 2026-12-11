import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { action, mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { periodView: 'picker', locale: 'de', firstDay: 1 });\ncalendar.mount();";

export default {
  featureId: "CALE-A07-F21",
  title: "Picker Locale and First Weekday",
  description: "Localised names and first weekday.",
  expectedBehavior: "Weeks start on Monday and names follow the locale.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Option",
      name: "locale",
      description: "BCP 47 tag.",
      type: "string | null",
    },
    {
      kind: "Option",
      name: "firstDay",
      description: "First weekday.",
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { ...{ periodView: 'picker', locale: 'de', firstDay: 1 }, events: sampleEvents() }));
    target.prepend(
      action(doc, 'Previous', () => calendar.prev()),
      action(doc, 'Today', () => calendar.today()),
      action(doc, 'Next', () => calendar.next()),
    );
  },
} satisfies Example;
