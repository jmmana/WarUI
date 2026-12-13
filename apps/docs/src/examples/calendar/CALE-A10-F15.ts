import type { Example } from '../../lib/examples.js';
import { calendarDeleteScope } from '@warlockcode/warui';

const source = "import { calendarDeleteScope } from '@warlockcode/warui';\nconst series = { id: 's1', start: new Date(2026, 2, 2, 9), duration: 3600000, rrule: 'FREQ=DAILY;COUNT=5' };\nconsole.log(calendarDeleteScope(series, new Date(2026, 2, 4, 9), 'this').exdates.length);";

export default {
  featureId: "CALE-A10-F15",
  title: "Delete with Scope",
  description: "This, this and following, or all.",
  expectedBehavior: "Scopes map to EXDATE, UNTIL and removal.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: "calendarDeleteScope",
      description: "Deletes by scope.",
      type: "(series, originalStart, scope) => WarCalendarSeries | null",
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
      const series = { id: 's1', start: new Date(2026, 2, 2, 9), duration: 3600000, rrule: 'FREQ=DAILY;COUNT=5' };
      out.textContent = JSON.stringify(calendarDeleteScope(series, new Date(2026, 2, 4, 9), 'this').exdates.length);
    target.append(out);
  },
} satisfies Example;
