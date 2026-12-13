import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { periodView: null });\ncalendar.mount();";

export default {
  featureId: "CALE-A13-F03",
  title: "Quick-Add Inline Popover",
  description: "A popover anchored to the selection creates an event from a title; More options opens the full editor with the values kept.",
  expectedBehavior: "Enter creates, Escape or an outside press cancels, the popover stays inside the viewport.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Function",
      name: "openCalendarQuickAdd",
      description: "Opens the popover in a host.",
      type: "(host, options) => close",
    },
    {
      kind: "Function",
      name: "calendarAnchorPosition",
      description: "Position that flips and clamps.",
      type: "(anchor, size, viewport) => { left, top, placement }",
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
