import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { periodView: null });\ncalendar.mount();";

export default {
  featureId: "CALE-A14-F08",
  title: "DST Fall-Back Ambiguous Hour",
  description: "Repeated wall times resolve by policy and each pass is labelled.",
  expectedBehavior: "The repeated hour is labelled 1st and 2nd; the policy picks, asks or rejects.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Function",
      name: "calendarResolveDstAmbiguity",
      description: "Ambiguity resolution.",
      type: "(wall, timeZone, policy?) => WarCalendarAmbiguityResolution",
    },
    {
      kind: "Function",
      name: "calendarRepeatedHourLabel",
      description: "Label for a repeated hour.",
      type: "(instant, timeZone) => string",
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
