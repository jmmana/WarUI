import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { action, mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { periodView: 'resources', resources: [{id:'a',title:'Site A'},{id:'b',title:'Site B'},{id:'c',title:'Site C'}], resourceVirtual: { scrollTop: 0, height: 100, rowHeight: 50 } });\ncalendar.mount();";

export default {
  featureId: "CALE-A06-F20",
  title: "Virtualised Resource Rows",
  description: "Only rows near the viewport render.",
  expectedBehavior: "The window option limits rendered rows and reports the total.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Option",
      name: "resourceVirtual",
      description: "Viewport window for row virtualisation.",
      type: "{ scrollTop, height, rowHeight, overscan? } | null",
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { ...{ periodView: 'resources', resources: [{id:'a',title:'Site A'},{id:'b',title:'Site B'},{id:'c',title:'Site C'}], resourceVirtual: { scrollTop: 0, height: 100, rowHeight: 50 } }, events: sampleEvents() }));
    target.prepend(
      action(doc, 'Previous', () => calendar.prev()),
      action(doc, 'Today', () => calendar.today()),
      action(doc, 'Next', () => calendar.next()),
    );
  },
} satisfies Example;
