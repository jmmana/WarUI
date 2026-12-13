import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { action, mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { eventAriaLabel: (e, label) => `Event: ${label}` });\ncalendar.mount();";

export default {
  featureId: "CALE-A11-F25",
  title: "Accessible Event Label Builder",
  description: "A function builds each event accessible name.",
  expectedBehavior: "The default label is passed in.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Option",
      name: "eventAriaLabel",
      description: "Builds the name.",
      type: "(event, defaultLabel) => string",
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { ...{ eventAriaLabel: (e, label) => `Event: ${label}` }, events: sampleEvents() }));
    target.prepend(
      action(doc, 'Previous', () => calendar.prev()),
      action(doc, 'Today', () => calendar.today()),
      action(doc, 'Next', () => calendar.next()),
    );
  },
} satisfies Example;
