import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { periodView: null });\ncalendar.mount();";

export default {
  featureId: "CALE-A11-F20",
  title: "'+N more' overflow popover",
  description: "The +N more link opens a popover with every event of the day; focus stays inside, Escape or an outside click closes it and focus returns.",
  expectedBehavior: "The popover lists all events in cell order; a handler returning false cancels the default.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Function",
      name: "buildCalendarMorePopover",
      description: "Builds the dialog.",
      type: "(doc, options) => HTMLElement",
    },
    {
      kind: "Function",
      name: "openCalendarMorePopover",
      description: "Opens it with outside-click and focus return.",
      type: "(trigger, host, options) => () => void",
    },
    {
      kind: "Function",
      name: "calendarMoreLinkDecision",
      description: "Applies onMoreLinkClick returning false.",
      type: "(action, handler?, date?) => action",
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
