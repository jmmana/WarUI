import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { action, mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { periodView: 'resources', resources: [{id:'a',title:'Site A',group:'North',capacityMinutes:60},{id:'a1',title:'Room 1',parentId:'a',group:'North'},{id:'b',title:'Site B',group:'South'}], resourceGroupBy: true });\ncalendar.mount();";

export default {
  featureId: "CALE-A06-F10",
  title: "Grouping Resources by Field",
  description: "Rows grouped under group headers.",
  expectedBehavior: "Group headers separate North and South.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Option",
      name: "resourceGroupBy",
      description: "Groups rows by the group field.",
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { ...{ periodView: 'resources', resources: [{id:'a',title:'Site A',group:'North',capacityMinutes:60},{id:'a1',title:'Room 1',parentId:'a',group:'North'},{id:'b',title:'Site B',group:'South'}], resourceGroupBy: true }, events: sampleEvents() }));
    target.prepend(
      action(doc, 'Previous', () => calendar.prev()),
      action(doc, 'Today', () => calendar.today()),
      action(doc, 'Next', () => calendar.next()),
    );
  },
} satisfies Example;
