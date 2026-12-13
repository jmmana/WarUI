import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { action, mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { eventDidMount: ({ element }) => element.setAttribute('data-decorated', '') });\ncalendar.mount();";

export default {
  featureId: "CALE-A11-F23",
  title: "Event Lifecycle Hooks",
  description: "A callback fires when an event element is created.",
  expectedBehavior: "eventDidMount receives event and element.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Option",
      name: "eventDidMount",
      description: "Mount hook.",
      type: "({ event, element }) => void",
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { ...{ eventDidMount: ({ element }) => element.setAttribute('data-decorated', '') }, events: sampleEvents() }));
    target.prepend(
      action(doc, 'Previous', () => calendar.prev()),
      action(doc, 'Today', () => calendar.today()),
      action(doc, 'Next', () => calendar.next()),
    );
  },
} satisfies Example;
