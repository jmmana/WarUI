import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { action, mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), {\"periodView\": \"year\"});\ncalendar.mount();";

export default {
  featureId: "CALE-A04-F03",
  title: "Year Navigation",
  description: "Previous, next and today move the year view by whole years.",
  expectedBehavior: "Next shows the following year, Today returns to the current year.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Method",
      name: "next / prev / today",
      description: "Steps the year view by one year or returns to today.",
      type: "() => void",
    },
    {
      kind: "Method",
      name: "gotoDate",
      description: "Jumps to the year of any date.",
      type: "(date) => void",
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { ...{"periodView": "year"}, events: sampleEvents() }));
    target.prepend(
      action(doc, 'Previous', () => calendar.prev()),
      action(doc, 'Today', () => calendar.today()),
      action(doc, 'Next', () => calendar.next()),
    );
  },
} satisfies Example;
