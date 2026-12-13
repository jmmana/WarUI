import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { action, mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { periodView: 'resources', resources: [{id:'b',title:'Bravo',order:2,hours:'09:00-17:00',extendedProps:{floor:'2'}},{id:'a',title:'Alpha',order:1,extendedProps:{floor:'1'}}] });\ncalendar.mount();";

export default {
  featureId: "CALE-A06-F14",
  title: "Per-resource Business Hours",
  description: "A resource carries its own working window.",
  expectedBehavior: "Rows expose data-hours for their window.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Option",
      name: "hours",
      description: "Working window HH:MM-HH:MM on a resource.",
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { ...{ periodView: 'resources', resources: [{id:'b',title:'Bravo',order:2,hours:'09:00-17:00',extendedProps:{floor:'2'}},{id:'a',title:'Alpha',order:1,extendedProps:{floor:'1'}}] }, events: sampleEvents() }));
    target.prepend(
      action(doc, 'Previous', () => calendar.prev()),
      action(doc, 'Today', () => calendar.today()),
      action(doc, 'Next', () => calendar.next()),
    );
  },
} satisfies Example;
