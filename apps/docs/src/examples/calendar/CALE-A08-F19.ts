import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { action, mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { toolbarLayout: { start: ['today'], center: ['prev', 'title', 'next'], end: [] } });\ncalendar.mount();";

export default {
  featureId: "CALE-A08-F19",
  title: "Declarative Toolbar Layout",
  description: "Start, center and end regions of tokens.",
  expectedBehavior: "Tokens render in the order given.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Option",
      name: "toolbarLayout",
      description: "Toolbar tokens per region.",
      type: "{ start, center, end }",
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { ...{ toolbarLayout: { start: ['today'], center: ['prev', 'title', 'next'], end: [] } }, events: sampleEvents() }));
    target.prepend(
      action(doc, 'Previous', () => calendar.prev()),
      action(doc, 'Today', () => calendar.today()),
      action(doc, 'Next', () => calendar.next()),
    );
  },
} satisfies Example;
