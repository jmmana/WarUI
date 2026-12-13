import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { periodView: null, weekNumbers: true });\ncalendar.mount();";

export default {
  featureId: "CALE-A14-F23",
  title: "Fiscal Week and Period Numbering",
  description: "Fiscal weeks and 4-4-5 style periods count from a configurable fiscal year start.",
  expectedBehavior: "Week cells show fiscal week and period labels from the fiscal year start.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Function",
      name: "calendarFiscalWeek",
      description: "Fiscal week and period.",
      type: "(isoDate, options) => WarCalendarFiscalWeek",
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { ...{ periodView: null, weekNumbers: true }, toolbarLayout: { start: ['prev', 'next', 'today'], center: ['title'], end: ['views'] }, events: sampleEvents() }));

  },
} satisfies Example;
