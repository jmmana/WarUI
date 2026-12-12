import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { periodView: null });\ncalendar.mount();";

export default {
  featureId: "CALE-A11-F05",
  title: "Category and calendar colour mapping",
  description: "Event colours come from a category map or a resolver, with a global default and a legend of the categories present.",
  expectedBehavior: "Mapped categories use their colours; unmapped ones use the default; the legend follows first appearance.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Function",
      name: "calendarCategoryColor",
      description: "Colour of an event from its category.",
      type: "(event, options) => WarCalendarCategoryColor | undefined",
    },
    {
      kind: "Function",
      name: "calendarCategoryLegend",
      description: "Legend items for the categories present.",
      type: "(events, options) => WarCalendarLegendItem[]",
    },
    {
      kind: "Option",
      name: "categoryField",
      description: "extendedProps key holding the category.",
      type: "string",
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
