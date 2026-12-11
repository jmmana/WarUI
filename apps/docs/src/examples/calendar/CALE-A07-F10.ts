import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { action, mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { periodView: 'picker', pickerMonths: 2, pickerMode: 'range' });\ncalendar.mount();";

export default {
  featureId: "CALE-A07-F10",
  title: "Two Linked Months",
  description: "Two month panels side by side that move together.",
  expectedBehavior: "Next moves both panels.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Option",
      name: "pickerMonths",
      description: "Month panels shown (1-12).",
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { ...{ periodView: 'picker', pickerMonths: 2, pickerMode: 'range' }, events: sampleEvents() }));
    target.prepend(
      action(doc, 'Previous', () => calendar.prev()),
      action(doc, 'Today', () => calendar.today()),
      action(doc, 'Next', () => calendar.next()),
    );
  },
} satisfies Example;
