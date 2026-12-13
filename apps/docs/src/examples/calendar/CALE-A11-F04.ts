import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { action, mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), {\"view\": \"month\", \"autoContrastText\": true});\ncalendar.mount();";

export default {
  featureId: "CALE-A11-F04",
  title: "Per-Event Colours with Contrast",
  description: "Per-event colours with automatic readable text.",
  expectedBehavior: "Text colour flips for dark backgrounds.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Option",
      name: "autoContrastText",
      description: "Picks readable text colour.",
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { ...{"view": "month", "autoContrastText": true}, events: sampleEvents() }));
    target.prepend(
      action(doc, 'Previous', () => calendar.prev()),
      action(doc, 'Today', () => calendar.today()),
      action(doc, 'Next', () => calendar.next()),
    );
  },
} satisfies Example;
