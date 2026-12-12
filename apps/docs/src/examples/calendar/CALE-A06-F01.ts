import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { action, mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { periodView: 'resources', resources: [{id:'a',title:'Site A',group:'North',capacityMinutes:60},{id:'a1',title:'Room 1',parentId:'a',group:'North'},{id:'b',title:'Site B',group:'South'}] });\ncalendar.mount();";

export default {
  featureId: "CALE-A06-F01",
  title: "Basic Resource Timeline Day View",
  description: "One row per resource for the day.",
  expectedBehavior: "Each resource is a row with its events in a lane.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Option",
      name: "periodView",
      description: "Shows the year, quarter, multi-month or agenda view instead of the month/week/day grid.",
      type: "'year' | 'quarter' | 'agenda' | 'multimonth' | null",
    },
    {
      kind: "Option",
      name: "resources",
      description: "Resources (rows) of the timeline; parentId builds a tree.",
      type: "WarCalendarResource[]",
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
