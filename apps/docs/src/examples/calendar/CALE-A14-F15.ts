import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { periodView: null });\ncalendar.mount();";

export default {
  featureId: "CALE-A14-F15",
  title: "Disabled Dates",
  description: "Dates, ranges, weekdays or a predicate can be disabled for clicks and selections.",
  expectedBehavior: "Clicking or selecting across a disabled date is rejected with a validation message.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Function",
      name: "calendarIsDateDisabled",
      description: "Disabled-date test.",
      type: "(isoDate, rules) => boolean",
    },
    {
      kind: "Function",
      name: "calendarValidateSelection",
      description: "Selection guard.",
      type: "(startIso, endIso, rules) => { ok, firstDisabled? }",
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
