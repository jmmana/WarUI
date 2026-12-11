import type { Example } from '../../lib/examples.js';
import { calendarSplitSeries } from '@warlockcode/warui';

const source = "import { calendarSplitSeries } from '@warlockcode/warui';\nconst series = { id: 's1', start: new Date(2026, 2, 2, 9), duration: 3600000, rrule: 'FREQ=DAILY;COUNT=5' };\nconst { original, following } = calendarSplitSeries(series, new Date(2026, 2, 4, 9));\nconsole.log(original.rrule, following.rrule);";

export default {
  featureId: "CALE-A10-F12",
  title: "This and Following Series Split",
  description: "Truncates the original and starts a new series.",
  expectedBehavior: "Counts carry over to the new series.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: "calendarSplitSeries",
      description: "Splits at an occurrence.",
      type: "(series, at, patch?) => { original, following }",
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
      const { original, following } = calendarSplitSeries(series, new Date(2026, 2, 4, 9));
      out.textContent = JSON.stringify(original.rrule, following.rrule);
    target.append(out);
  },
} satisfies Example;
