import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { periodView: 'multiweek', multiWeekCount: 2, firstDay: 1 });\ncalendar.mount();";

export default {
  featureId: "CALE-A04-F11",
  title: "Custom N-Week View",
  description: "A day-grid view spans N weeks aligned to the first weekday.",
  expectedBehavior: "N week rows start at the week containing the anchor; Next moves by 7 times N days.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Option",
      name: "periodView",
      description: "Use multiweek for the N-week view.",
      type: "'multiweek'",
    },
    {
      kind: "Option",
      name: "multiWeekCount",
      description: "Weeks shown, 1 to 52.",
      type: "number",
    },
    {
      kind: "Option",
      name: "firstDay",
      description: "First weekday, 0 is Sunday.",
      type: "number | null",
    },
    {
      kind: "Option",
      name: "weekendsVisible",
      description: "Hide Saturday and Sunday columns.",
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { ...{ periodView: 'multiweek', multiWeekCount: 2, firstDay: 1 }, toolbarLayout: { start: ['prev', 'next', 'today'], center: ['title'], end: ['views'] }, events: sampleEvents() }));

  },
} satisfies Example;
