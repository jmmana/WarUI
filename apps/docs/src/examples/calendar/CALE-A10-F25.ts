import type { Example } from '../../lib/examples.js';
import { calendarSeriesToIcs, calendarSeriesFromIcs } from '@warlockcode/warui';

const source = "import { calendarSeriesToIcs, calendarSeriesFromIcs } from '@warlockcode/warui';\nconst series = { id: 'u1', start: new Date(2026, 2, 2, 9), duration: 3600000, rrule: 'FREQ=DAILY;COUNT=3', title: 'Standup' };\nconsole.log(calendarSeriesFromIcs(calendarSeriesToIcs(series))[0].rrule);";

export default {
  featureId: "CALE-A10-F25",
  title: "iCalendar Import and Export of Series",
  description: "RRULE, EXDATE, RDATE and RECURRENCE-ID overrides.",
  expectedBehavior: "The series round-trips.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: "calendarSeriesToIcs",
      description: "VEVENT text for a series.",
      type: "(series) => string",
    },
    {
      kind: 'Function',
      name: "calendarSeriesFromIcs",
      description: "Series from iCalendar text.",
      type: "(text) => WarCalendarSeries[]",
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
    const out = doc.createElement('pre');
    out.setAttribute('aria-label', 'Result');
      const series = { id: 'u1', start: new Date(2026, 2, 2, 9), duration: 3600000, rrule: 'FREQ=DAILY;COUNT=3', title: 'Standup' };
      out.textContent = JSON.stringify(calendarSeriesFromIcs(calendarSeriesToIcs(series))[0].rrule);
    target.append(out);
  },
} satisfies Example;
