import type { Example } from '../../lib/examples.js';
import { calendarCancelOccurrence, calendarSeriesOccurrences } from '@warlockcode/warui';

const source = "import { calendarCancelOccurrence, calendarSeriesOccurrences } from '@warlockcode/warui';\nconst series = { id: 's1', start: new Date(2026, 2, 2, 9), duration: 3600000, rrule: 'FREQ=DAILY;COUNT=3' };\nconst cancelled = calendarCancelOccurrence(series, new Date(2026, 2, 3, 9));\nconsole.log(calendarSeriesOccurrences(cancelled, new Date(2026, 2, 1), new Date(2026, 3, 1)).map((o) => o.cancelled));";

export default {
  featureId: "CALE-A10-F10",
  title: "Cancelled vs Excluded Occurrence",
  description: "Cancelled stays listed but flagged; excluded is removed.",
  expectedBehavior: "The cancelled occurrence has cancelled true.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: "calendarCancelOccurrence",
      description: "Flags one occurrence cancelled.",
      type: "(series, originalStart) => WarCalendarSeries",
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
      const series = { id: 's1', start: new Date(2026, 2, 2, 9), duration: 3600000, rrule: 'FREQ=DAILY;COUNT=3' };
      const cancelled = calendarCancelOccurrence(series, new Date(2026, 2, 3, 9));
      out.textContent = JSON.stringify(calendarSeriesOccurrences(cancelled, new Date(2026, 2, 1), new Date(2026, 3, 1)).map((o) => o.cancelled));
    target.append(out);
  },
} satisfies Example;
