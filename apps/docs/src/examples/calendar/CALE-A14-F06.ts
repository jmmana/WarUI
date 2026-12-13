import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { periodView: null });\ncalendar.mount();";

export default {
  featureId: "CALE-A14-F06",
  title: "Secondary Time Zone Column",
  description: "A second axis shows the same rows in another zone and can swap with the primary.",
  expectedBehavior: "Swapping exchanges primary and secondary zones; the axis position moves the columns.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Function",
      name: "calendarSwapZones",
      description: "Swap primary and secondary.",
      type: "(primary, secondary, index) => { primary, secondary }",
    },
    {
      kind: "Function",
      name: "calendarAxisOrder",
      description: "Column order.",
      type: "(primary, secondary, position) => string[]",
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
