import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { action, mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { periodView: 'resources', resources: [{id:'a',title:'Alpha'},{id:'b',title:'Beta'}] });\ncalendar.mount();";

export default {
  featureId: "CALE-A06-F17",
  title: "Lane Click to Create Events",
  description: "Clicking a resource lane reports the resource and day.",
  expectedBehavior: "A resourceselect event carries resourceId, start and end.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Event",
      name: "resourceselect",
      description: "Emitted when an empty lane is clicked.",
      type: "{ resourceId, start, end }",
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { ...{ periodView: 'resources', resources: [{id:'a',title:'Alpha'},{id:'b',title:'Beta'}] }, events: sampleEvents() }));
    target.prepend(
      action(doc, 'Previous', () => calendar.prev()),
      action(doc, 'Today', () => calendar.today()),
      action(doc, 'Next', () => calendar.next()),
    );
  },
} satisfies Example;
