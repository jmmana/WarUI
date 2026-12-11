import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { action, mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), {\"view\": \"week\", \"stickyHeader\": true});\ncalendar.mount();";

export default {
  featureId: "CALE-A03-F20",
  title: "Sticky Headers and Time Axis",
  description: "Day headers and hour labels stay pinned while the time grid scrolls.",
  expectedBehavior: "Scrolling vertically keeps day headers visible; scrolling horizontally keeps hour labels visible.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Option",
      name: "stickyHeader",
      description: "Pins the day headers (and time axis labels).",
      type: "boolean",
    },
    {
      kind: "Option",
      name: "stickyRegions",
      description: "Which regions pin: header, toolbar, columns.",
      type: "string[]",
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { ...{"view": "week", "stickyHeader": true}, events: sampleEvents() }));
    target.prepend(
      action(doc, 'Previous', () => calendar.prev()),
      action(doc, 'Today', () => calendar.today()),
      action(doc, 'Next', () => calendar.next()),
    );
  },
} satisfies Example;
