import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { action, mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { periodView: 'resources', resources: [{id:'a',title:'Site A',group:'North',capacityMinutes:60},{id:'a1',title:'Room 1',parentId:'a',group:'North'},{id:'b',title:'Site B',group:'South'}] });\ncalendar.mount();";

export default {
  featureId: "CALE-A06-F23",
  title: "Resource Utilisation Indicators",
  description: "Booked share of capacity per row, overbooked flag.",
  expectedBehavior: "Rows with capacityMinutes expose data-utilisation and data-overbooked.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Option",
      name: "capacityMinutes",
      description: "Capacity of a resource in minutes.",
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { ...{ periodView: 'resources', resources: [{id:'a',title:'Site A',group:'North',capacityMinutes:60},{id:'a1',title:'Room 1',parentId:'a',group:'North'},{id:'b',title:'Site B',group:'South'}] }, events: sampleEvents() }));
    target.prepend(
      action(doc, 'Previous', () => calendar.prev()),
      action(doc, 'Today', () => calendar.today()),
      action(doc, 'Next', () => calendar.next()),
    );
  },
} satisfies Example;
