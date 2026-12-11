import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { action, mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { periodView: 'resources', resources: [{id:'b',title:'Bravo',order:2,hours:'09:00-17:00',extendedProps:{floor:'2'}},{id:'a',title:'Alpha',order:1,extendedProps:{floor:'1'}}], resourceSort: true });\ncalendar.mount();";

export default {
  featureId: "CALE-A06-F12",
  title: "Resource Ordering",
  description: "Sort by order then title, or keep the given order.",
  expectedBehavior: "With resourceSort rows follow order.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Option",
      name: "resourceSort",
      description: "Sorts rows.",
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { ...{ periodView: 'resources', resources: [{id:'b',title:'Bravo',order:2,hours:'09:00-17:00',extendedProps:{floor:'2'}},{id:'a',title:'Alpha',order:1,extendedProps:{floor:'1'}}], resourceSort: true }, events: sampleEvents() }));
    target.prepend(
      action(doc, 'Previous', () => calendar.prev()),
      action(doc, 'Today', () => calendar.today()),
      action(doc, 'Next', () => calendar.next()),
    );
  },
} satisfies Example;
