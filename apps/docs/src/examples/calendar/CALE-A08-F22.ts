import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { footerToolbar: { start: ['prev', 'next'], center: ['title'], end: [] }, stickyToolbar: true, stickyOffset: 0 });\ncalendar.mount();";

export default {
  featureId: "CALE-A08-F22",
  title: "Toolbar Positions: Header, Footer and Sticky",
  description: "A second toolbar can sit in the footer, and the header toolbar can be pinned while scrolling.",
  expectedBehavior: "The footer toolbar is a second labelled toolbar; titles in both stay in sync.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Option",
      name: "footerToolbar",
      description: "Layout of the footer toolbar.",
      type: "WarCalendarToolbarLayout | null",
    },
    {
      kind: "Option",
      name: "footerToolbarLabel",
      description: "Accessible name of the footer toolbar.",
      type: "string",
    },
    {
      kind: "Option",
      name: "stickyToolbar",
      description: "Pins the toolbar while scrolling.",
      type: "boolean",
    },
    {
      kind: "Option",
      name: "stickyOffset",
      description: "Pixels or CSS length the pinned region sits below.",
      type: "number | string | (() => number)",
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { ...{ footerToolbar: { start: ['prev', 'next'], center: ['title'], end: [] }, stickyToolbar: true, stickyOffset: 0 }, toolbarLayout: { start: ['prev', 'next', 'today'], center: ['title'], end: ['views'] }, events: sampleEvents() }));

  },
} satisfies Example;
