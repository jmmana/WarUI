import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { swipeNavigation: true, swipeThreshold: 60 });\ncalendar.mount();";

export default {
  featureId: "CALE-A08-F16",
  title: "Swipe Navigation on Touch",
  description: "A horizontal swipe over the threshold moves to the next or previous period.",
  expectedBehavior: "A long swipe navigates, a short or vertical one does not; RTL reverses the direction.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Option",
      name: "swipeNavigation",
      description: "Enables swipe navigation.",
      type: "boolean",
    },
    {
      kind: "Option",
      name: "swipeThreshold",
      description: "Pixels, or a percentage of the width.",
      type: "number | string",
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { ...{ swipeNavigation: true, swipeThreshold: 60 }, toolbarLayout: { start: ['prev', 'next', 'today'], center: ['title'], end: ['views'] }, events: sampleEvents() }));

  },
} satisfies Example;
