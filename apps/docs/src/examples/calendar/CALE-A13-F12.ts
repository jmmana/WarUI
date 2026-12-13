import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { periodView: null });\ncalendar.mount();";

export default {
  featureId: "CALE-A13-F12",
  title: "Edit Recurring: Occurrence, Following or Series",
  description: "Editing a recurring event asks for a scope: this detaches an override, following splits the series, all keeps existing exceptions.",
  expectedBehavior: "The update payload includes the chosen scope.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Function",
      name: "calendarRecurringUpdate",
      description: "Scoped edit with an onEventUpdated payload.",
      type: "(series, originalStart, scope, patch) => WarCalendarRecurringUpdate | null",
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
