import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { action, mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), {\"toolbarLayout\": {\"center\": [\"title\"]}, \"locale\": \"de\"});\ncalendar.mount();";

export default {
  featureId: "CALE-A08-F06",
  title: "Locale-Aware Default Title",
  description: "The title follows the locale.",
  expectedBehavior: "With locale de the month reads in German.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Option",
      name: "locale",
      description: "BCP 47 tag.",
      type: "string | null",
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { ...{"toolbarLayout": {"center": ["title"]}, "locale": "de"}, events: sampleEvents() }));
    target.prepend(
      action(doc, 'Previous', () => calendar.prev()),
      action(doc, 'Today', () => calendar.today()),
      action(doc, 'Next', () => calendar.next()),
    );
  },
} satisfies Example;
