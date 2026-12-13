import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { action, mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), {\"view\": \"week\", \"eventMinHeight\": 20});\ncalendar.mount();";

export default {
  featureId: "CALE-A11-F18",
  title: "Short-Event Compact Rendering",
  description: "Short events keep a minimum height.",
  expectedBehavior: "eventMinHeight sets the floor in px.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Option",
      name: "eventMinHeight",
      description: "Minimum height in px.",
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { ...{"view": "week", "eventMinHeight": 20}, events: sampleEvents() }));
    target.prepend(
      action(doc, 'Previous', () => calendar.prev()),
      action(doc, 'Today', () => calendar.today()),
      action(doc, 'Next', () => calendar.next()),
    );
  },
} satisfies Example;
