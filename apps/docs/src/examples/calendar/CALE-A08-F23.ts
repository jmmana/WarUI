import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { action, mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { toolbarLayout: { start: ['prev', 'next'] }, toolbarLayouts: [{ minWidth: 600, layout: { start: ['prev', 'next', 'today'], center: ['title'], end: ['views'] } }] });\ncalendar.mount();";

export default {
  featureId: "CALE-A08-F23",
  title: "Responsive Toolbar Breakpoints",
  description: "Layouts per container width.",
  expectedBehavior: "Narrow containers drop Today and views.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Option",
      name: "toolbarLayouts",
      description: "Layouts by minWidth.",
      type: "{ minWidth, layout }[]",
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { ...{ toolbarLayout: { start: ['prev', 'next'] }, toolbarLayouts: [{ minWidth: 600, layout: { start: ['prev', 'next', 'today'], center: ['title'], end: ['views'] } }] }, events: sampleEvents() }));
    target.prepend(
      action(doc, 'Previous', () => calendar.prev()),
      action(doc, 'Today', () => calendar.today()),
      action(doc, 'Next', () => calendar.next()),
    );
  },
} satisfies Example;
