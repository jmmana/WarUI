import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { periodView: null });\ncalendar.mount();";

export default {
  featureId: "CALE-A10-F17",
  title: "Recurrence editor: full custom form",
  description: "A form model maps every valid UI state to a parseable RRULE, loads supported rules losslessly and falls back to raw text otherwise.",
  expectedBehavior: "Changes update the RRULE and the preview; invalid states list field errors.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Function",
      name: "calendarFormToRrule",
      description: "Form to RRULE text.",
      type: "(form, start) => string",
    },
    {
      kind: "Function",
      name: "calendarRruleToForm",
      description: "RRULE to form, or raw-mode fallback with a notice.",
      type: "(text, start) => WarCalendarRecurrenceFormParse",
    },
    {
      kind: "Function",
      name: "calendarValidateRecurrenceForm",
      description: "Inline field errors.",
      type: "(form) => { field, message }[]",
    },
    {
      kind: "Function",
      name: "calendarRecurrencePreview",
      description: "Next N occurrences from the start.",
      type: "(rrule, start, count) => Date[]",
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
