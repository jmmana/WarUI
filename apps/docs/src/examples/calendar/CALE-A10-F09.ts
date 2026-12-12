import type { Example } from '../../lib/examples.js';
import { calendarSeriesOccurrences } from '@warlockcode/warui';

const source = "import { calendarSeriesOccurrences } from '@warlockcode/warui';\nconst series = { id: 's1', start: new Date(2026, 2, 2, 9), duration: 3600000, rrule: 'FREQ=DAILY;COUNT=3', title: 'Standup', overrides: { [new Date(2026, 2, 3, 9).getTime()]: { title: 'Moved' } } };\nconsole.log(calendarSeriesOccurrences(series, new Date(2026, 2, 1), new Date(2026, 3, 1)).map((o) => o.title));";

export default {
  featureId: "CALE-A10-F09",
  title: "Single-Occurrence Override",
  description: "One instance differs but stays linked.",
  expectedBehavior: "The overridden day keeps its series key.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: "calendarSeriesOccurrences",
      description: "Occurrences with overrides applied.",
      type: "(series, from, to, limit?) => WarCalendarOccurrence[]",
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
      const series = { id: 's1', start: new Date(2026, 2, 2, 9), duration: 3600000, rrule: 'FREQ=DAILY;COUNT=3', title: 'Standup', overrides: { [new Date(2026, 2, 3, 9).getTime()]: { title: 'Moved' } } };
      out.textContent = JSON.stringify(calendarSeriesOccurrences(series, new Date(2026, 2, 1), new Date(2026, 3, 1)).map((o) => o.title));
    target.append(out);
  },
} satisfies Example;
