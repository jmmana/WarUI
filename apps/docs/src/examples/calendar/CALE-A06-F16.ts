import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { action, mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { periodView: 'resources', resources: [{id:'a',title:'Site A'},{id:'b',title:'Site B'},{id:'c',title:'Site C'}] });\ncalendar.mount();";

export default {
  featureId: "CALE-A06-F16",
  title: "Move Events Between Resources",
  description: "Programmatic move of an event to another resource.",
  expectedBehavior: "moveEventToResource reassigns the event and the row updates.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Method",
      name: "moveEventToResource",
      description: "Moves an event between resources.",
      type: "(id, from, to) => boolean",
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { ...{ periodView: 'resources', resources: [{id:'a',title:'Site A'},{id:'b',title:'Site B'},{id:'c',title:'Site C'}] }, events: sampleEvents() }));
    target.prepend(
      action(doc, 'Previous', () => calendar.prev()),
      action(doc, 'Today', () => calendar.today()),
      action(doc, 'Next', () => calendar.next()),
    );
  },
} satisfies Example;
