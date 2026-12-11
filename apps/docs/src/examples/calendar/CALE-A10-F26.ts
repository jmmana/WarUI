import type { Example } from '../../lib/examples.js';
import { calendarOccurrenceKey, calendarParseOccurrenceKey } from '@warlockcode/warui';

const source = "import { calendarOccurrenceKey, calendarParseOccurrenceKey } from '@warlockcode/warui';\nconst key = calendarOccurrenceKey('s1', new Date(2026, 2, 3, 9));\nconsole.log(key, calendarParseOccurrenceKey(key));";

export default {
  featureId: "CALE-A10-F26",
  title: "Occurrence Identity and Query API",
  description: "Stable keys from series id and original UTC start.",
  expectedBehavior: "Keys parse back to their parts.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: "calendarOccurrenceKey",
      description: "Stable occurrence key.",
      type: "(seriesId, originalStart) => string",
    },
    {
      kind: 'Function',
      name: "calendarParseOccurrenceKey",
      description: "Parses a key.",
      type: "(key) => { seriesId, originalStart } | null",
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
      const key = calendarOccurrenceKey('s1', new Date(2026, 2, 3, 9));
      out.textContent = JSON.stringify(key, calendarParseOccurrenceKey(key));
    target.append(out);
  },
} satisfies Example;
