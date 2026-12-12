import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { periodView: null });\ncalendar.mount();";

export default {
  featureId: "CALE-A10-F14",
  title: "Drag and resize recurring occurrences with scope",
  description: "Dropping a recurring occurrence offers the scopes the rule can honour; all is disabled with a reason when the rule cannot move.",
  expectedBehavior: "Weekly BYDAY rules shift with the drop; nth-weekday rules only allow this and following.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Function",
      name: "calendarDropScopes",
      description: "Scopes and the shifted rule for a drop of N days.",
      type: "(series, deltaDays, options?) => WarCalendarDropScopes",
    },
    {
      kind: "Option",
      name: "editable.recurring",
      description: "false prevents dragging recurring instances only.",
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
