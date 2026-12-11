import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { action, mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { periodView: 'resources', resources: [{id:'a',title:'Alpha'},{id:'b',title:'Beta'}], resourceZoom: 'week', resourceColumnMode: 'resource-first' });\ncalendar.mount();";

export default {
  featureId: "CALE-A06-F11",
  title: "Date-first vs Resource-first Columns",
  description: "Column order for multi-day resource views.",
  expectedBehavior: "date-first groups by day, resource-first groups by resource.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Option",
      name: "resourceColumnMode",
      description: "Column grouping.",
      type: "'date-first' | 'resource-first'",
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { ...{ periodView: 'resources', resources: [{id:'a',title:'Alpha'},{id:'b',title:'Beta'}], resourceZoom: 'week', resourceColumnMode: 'resource-first' }, events: sampleEvents() }));
    target.prepend(
      action(doc, 'Previous', () => calendar.prev()),
      action(doc, 'Today', () => calendar.today()),
      action(doc, 'Next', () => calendar.next()),
    );
  },
} satisfies Example;
