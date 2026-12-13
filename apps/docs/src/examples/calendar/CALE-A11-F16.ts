import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { action, mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), {\"view\": \"week\", \"eventCollision\": \"cascade\"});\ncalendar.mount();";

export default {
  featureId: "CALE-A11-F16",
  title: "Overlap: Cascade",
  description: "Overlapping events offset diagonally.",
  expectedBehavior: "Later events draw over earlier ones.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Option",
      name: "eventCollision",
      description: "Collision mode.",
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { ...{"view": "week", "eventCollision": "cascade"}, events: sampleEvents() }));
    target.prepend(
      action(doc, 'Previous', () => calendar.prev()),
      action(doc, 'Today', () => calendar.today()),
      action(doc, 'Next', () => calendar.next()),
    );
  },
} satisfies Example;
