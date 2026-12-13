import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { action, mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), {\"view\": \"week\", \"eventCollision\": \"side-by-side\"});\ncalendar.mount();";

export default {
  featureId: "CALE-A11-F15",
  title: "Overlap: Side by Side",
  description: "Overlapping timed events share equal-width columns.",
  expectedBehavior: "The default collision mode.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Option",
      name: "eventCollision",
      description: "side-by-side, cascade or stack.",
      type: "'side-by-side' | 'cascade' | 'stack'",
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { ...{"view": "week", "eventCollision": "side-by-side"}, events: sampleEvents() }));
    target.prepend(
      action(doc, 'Previous', () => calendar.prev()),
      action(doc, 'Today', () => calendar.today()),
      action(doc, 'Next', () => calendar.next()),
    );
  },
} satisfies Example;
