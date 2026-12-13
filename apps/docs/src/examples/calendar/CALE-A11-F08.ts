import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { action, mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { eventClassNames: (e) => ['custom-' + e.id], eventStyle: () => ({ 'font-weight': '600' }) });\ncalendar.mount();";

export default {
  featureId: "CALE-A11-F08",
  title: "Per-Event Class and Style Hooks",
  description: "Functions return classes or styles per event.",
  expectedBehavior: "Hooks run for each event.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Option",
      name: "eventClassNames",
      description: "Extra classes.",
      type: "(event) => string | string[]",
    },
    {
      kind: "Option",
      name: "eventStyle",
      description: "Extra styles.",
      type: "(event) => Record",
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { ...{ eventClassNames: (e) => ['custom-' + e.id], eventStyle: () => ({ 'font-weight': '600' }) }, events: sampleEvents() }));
    target.prepend(
      action(doc, 'Previous', () => calendar.prev()),
      action(doc, 'Today', () => calendar.today()),
      action(doc, 'Next', () => calendar.next()),
    );
  },
} satisfies Example;
