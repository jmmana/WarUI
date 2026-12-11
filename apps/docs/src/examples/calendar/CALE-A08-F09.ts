import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { action, mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), {\"toolbarLayout\": {\"center\": [\"title\"]}});\ncalendar.mount();";

export default {
  featureId: "CALE-A08-F09",
  title: "Programmatic Navigation API",
  description: "next, prev, today, goTo and setView drive the calendar.",
  expectedBehavior: "The buttons call the same methods application code uses.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Method",
      name: "next / prev / today / goTo / setView",
      description: "Navigation methods.",
      type: "() => void",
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { ...{"toolbarLayout": {"center": ["title"]}}, events: sampleEvents() }));
    target.prepend(
      action(doc, 'Previous', () => calendar.prev()),
      action(doc, 'Today', () => calendar.today()),
      action(doc, 'Next', () => calendar.next()),
    );
  },
} satisfies Example;
