import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { action, mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { periodView: 'resources', resources: [{id:'a',title:'Site A',group:'North',capacityMinutes:60},{id:'a1',title:'Room 1',parentId:'a',group:'North'},{id:'b',title:'Site B',group:'South'}], resourceFilter: 'room' });\ncalendar.mount();";

export default {
  featureId: "CALE-A06-F13",
  title: "Resource Filtering and Search",
  description: "Title filter keeps matches and their ancestors.",
  expectedBehavior: "Only matching rows and their parents show.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Option",
      name: "resourceFilter",
      description: "Case-insensitive title filter.",
      type: "string",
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { ...{ periodView: 'resources', resources: [{id:'a',title:'Site A',group:'North',capacityMinutes:60},{id:'a1',title:'Room 1',parentId:'a',group:'North'},{id:'b',title:'Site B',group:'South'}], resourceFilter: 'room' }, events: sampleEvents() }));
    target.prepend(
      action(doc, 'Previous', () => calendar.prev()),
      action(doc, 'Today', () => calendar.today()),
      action(doc, 'Next', () => calendar.next()),
    );
  },
} satisfies Example;
