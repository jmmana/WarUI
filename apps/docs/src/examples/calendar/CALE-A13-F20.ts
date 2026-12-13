import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { periodView: null });\ncalendar.mount();";

export default {
  featureId: "CALE-A13-F20",
  title: "Controlled State Integration",
  description: "In controlled mode changes are requested through onEventsChange and the internal store is not mutated.",
  expectedBehavior: "The host applies the change; a creating or updating guard can veto it.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Function",
      name: "calendarControlledChange",
      description: "Routes a create, update or delete.",
      type: "(change, options) => applied | requested | vetoed",
    },
    {
      kind: "Option",
      name: "controlled",
      description: "The host owns the events.",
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { ...{ periodView: null }, toolbarLayout: { start: ['prev', 'next', 'today'], center: ['title'], end: ['views'] }, events: sampleEvents() }));

  },
} satisfies Example;
