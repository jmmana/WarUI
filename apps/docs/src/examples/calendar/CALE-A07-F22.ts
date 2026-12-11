import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { action, mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { periodView: 'picker', pickerMonths: 2, pickerLinked: false });\ncalendar.mount();";

export default {
  featureId: "CALE-A07-F22",
  title: "Independent Month Panels",
  description: "Panel count and linking flag.",
  expectedBehavior: "pickerLinked marks whether panels page together.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Option",
      name: "pickerLinked",
      description: "Links panels so they page together.",
      type: "boolean",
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { ...{ periodView: 'picker', pickerMonths: 2, pickerLinked: false }, events: sampleEvents() }));
    target.prepend(
      action(doc, 'Previous', () => calendar.prev()),
      action(doc, 'Today', () => calendar.today()),
      action(doc, 'Next', () => calendar.next()),
    );
  },
} satisfies Example;
