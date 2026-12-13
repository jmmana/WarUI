import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { periodView: null });\ncalendar.mount();";

export default {
  featureId: "CALE-A13-F26",
  title: "Editor Presentation Modes and Responsive Layout",
  description: "The editor can be a dialog, drawer or popover and goes full screen below a breakpoint.",
  expectedBehavior: "The drawer avoids covering the selected slot when space allows.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Function",
      name: "calendarEditorLayout",
      description: "Mode and width for a viewport.",
      type: "(viewportWidth, options) => { mode, width }",
    },
    {
      kind: "Function",
      name: "calendarDrawerSide",
      description: "Drawer side that avoids the slot.",
      type: "(slot, viewportWidth, drawerWidth) => start | end",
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
