import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { action, mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { periodView: 'resources', resources: [{id:'b',title:'Bravo',order:2,hours:'09:00-17:00',extendedProps:{floor:'2'}},{id:'a',title:'Alpha',order:1,extendedProps:{floor:'1'}}] });\ncalendar.mount();";

export default {
  featureId: "CALE-A06-F25",
  title: "Persisting Resource View State",
  description: "Serialise and restore collapsed rows, filter, pane width and zoom.",
  expectedBehavior: "Bad stored input falls back to defaults.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Method",
      name: "getResourceViewState",
      description: "Serialised state.",
      type: "() => string",
    },
    {
      kind: "Method",
      name: "setResourceViewState",
      description: "Restores state.",
      type: "(text) => void",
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
