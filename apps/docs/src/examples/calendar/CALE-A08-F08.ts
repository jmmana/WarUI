import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { action, mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), {\"toolbarLayout\": {\"start\": [\"prev\", \"next\"], \"center\": [\"title\"]}});\ncalendar.mount();";

export default {
  featureId: "CALE-A08-F08",
  title: "Navigation Announcements",
  description: "The new period is announced through a polite live region.",
  expectedBehavior: "Navigating updates the aria-live text.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Option",
      name: "label",
      description: "Accessible name of the calendar.",
      type: "string",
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { ...{"toolbarLayout": {"start": ["prev", "next"], "center": ["title"]}}, events: sampleEvents() }));
    target.prepend(
      action(doc, 'Previous', () => calendar.prev()),
      action(doc, 'Today', () => calendar.today()),
      action(doc, 'Next', () => calendar.next()),
    );
  },
} satisfies Example;
