import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { action, mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { toolbarLayout: { start: ['prev', 'next', 'today'], center: ['title'], end: ['views'] }, titleFormat: (r) => `${r.view}: ${r.start.toDateString()}` });\ncalendar.mount();";

export default {
  featureId: "CALE-A08-F07",
  title: "Custom Title Formatter",
  description: "A function formats the toolbar title.",
  expectedBehavior: "The title shows the function output.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Option",
      name: "titleFormat",
      description: "Title from the visible range.",
      type: "(range) => string",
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { ...{ toolbarLayout: { start: ['prev', 'next', 'today'], center: ['title'], end: ['views'] }, titleFormat: (r) => `${r.view}: ${r.start.toDateString()}` }, events: sampleEvents() }));
    target.prepend(
      action(doc, 'Previous', () => calendar.prev()),
      action(doc, 'Today', () => calendar.today()),
      action(doc, 'Next', () => calendar.next()),
    );
  },
} satisfies Example;
