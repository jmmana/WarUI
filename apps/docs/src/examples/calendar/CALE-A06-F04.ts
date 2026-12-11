import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { action, mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { periodView: 'resources', resources: [{id:'a',title:'Site A'},{id:'b',title:'Site B'},{id:'c',title:'Site C'}], resourceLayout: 'columns' });\ncalendar.mount();";

export default {
  featureId: "CALE-A06-F04",
  title: "Vertical Resource Columns",
  description: "Resource layout flag for a column-per-resource view.",
  expectedBehavior: "The container reports data-layout columns.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Option",
      name: "resourceLayout",
      description: "timeline rows or columns.",
      type: "'timeline' | 'columns'",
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { ...{ periodView: 'resources', resources: [{id:'a',title:'Site A'},{id:'b',title:'Site B'},{id:'c',title:'Site C'}], resourceLayout: 'columns' }, events: sampleEvents() }));
    target.prepend(
      action(doc, 'Previous', () => calendar.prev()),
      action(doc, 'Today', () => calendar.today()),
      action(doc, 'Next', () => calendar.next()),
    );
  },
} satisfies Example;
