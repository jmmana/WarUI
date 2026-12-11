import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { action, mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { periodView: 'resources', resources: [{id:'b',title:'Bravo',order:2,hours:'09:00-17:00',extendedProps:{floor:'2'}},{id:'a',title:'Alpha',order:1,extendedProps:{floor:'1'}}], resourcePaneWidth: 320 });\ncalendar.mount();";

export default {
  featureId: "CALE-A06-F08",
  title: "Resizable Pane Width",
  description: "Label pane width, clamped to 120-480px.",
  expectedBehavior: "The width is exposed as --war-cal-pane.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Option",
      name: "resourcePaneWidth",
      description: "Label pane width in px.",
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { ...{ periodView: 'resources', resources: [{id:'b',title:'Bravo',order:2,hours:'09:00-17:00',extendedProps:{floor:'2'}},{id:'a',title:'Alpha',order:1,extendedProps:{floor:'1'}}], resourcePaneWidth: 320 }, events: sampleEvents() }));
    target.prepend(
      action(doc, 'Previous', () => calendar.prev()),
      action(doc, 'Today', () => calendar.today()),
      action(doc, 'Next', () => calendar.next()),
    );
  },
} satisfies Example;
