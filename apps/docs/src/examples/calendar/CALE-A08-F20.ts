import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { toolbarSlots: { title: (c) => `Viewing ${c.title}` } });\ncalendar.mount();";

export default {
  featureId: "CALE-A08-F20",
  title: "Fully Custom Toolbar via Slots",
  description: "Toolbar regions, the title and the previous and next buttons can be replaced by slot functions that receive the live toolbar context.",
  expectedBehavior: "The custom title shows the current period and updates after every navigation.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Option",
      name: "toolbarSlots",
      description: "Slot functions: start, center, end, title, prevButton, nextButton.",
      type: "WarCalendarToolbarSlots",
    },
    {
      kind: "Context",
      name: "title, range, view, views, canPrev, canNext, isTodayVisible, prev, next, today, gotoDate, changeView",
      description: "Passed to every slot.",
      type: "WarCalendarToolbarSlotContext",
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { ...{ toolbarSlots: { title: (c) => `Viewing ${c.title}` } }, toolbarLayout: { start: ['prev', 'next', 'today'], center: ['title'], end: ['views'] }, events: sampleEvents() }));

  },
} satisfies Example;
