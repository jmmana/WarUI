import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { action, mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), {\"periodView\": \"picker\", \"pickerMode\": \"range\", \"pickerMonths\": 3});\ncalendar.mount();";

export default {
  featureId: "CALE-A04-F22",
  title: "Cross-Month Range Selection",
  description: "Range picking across several month panels.",
  expectedBehavior: "Click two days in different months to select the range between them.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Option",
      name: "pickerMonths",
      description: "Months shown.",
      type: "number",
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { ...{"periodView": "picker", "pickerMode": "range", "pickerMonths": 3}, events: sampleEvents() }));
    target.prepend(
      action(doc, 'Previous', () => calendar.prev()),
      action(doc, 'Today', () => calendar.today()),
      action(doc, 'Next', () => calendar.next()),
    );
  },
} satisfies Example;
