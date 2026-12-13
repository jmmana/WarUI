import type { Example } from '../../lib/examples.js';
import { calendarDateOnlyInZone } from '@warlockcode/warui';

const source = "import { calendarDateOnlyInZone } from '@warlockcode/warui';\nconst day = calendarDateOnlyInZone(new Date(Date.UTC(2026, 2, 11, 2)), 'America/Los_Angeles');\nconsole.log(day);";

export default {
  featureId: "CALE-A07-F25",
  title: "Time Zones and Date-Only Values",
  description: "Date-only strings for an instant in any IANA zone.",
  expectedBehavior: "The same instant is a different day in different zones.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: "calendarDateOnlyInZone",
      description: "YYYY-MM-DD of an instant in a zone.",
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
    const out = doc.createElement('pre');
    out.setAttribute('aria-label', 'Result');
    const run = () => {
      const day = calendarDateOnlyInZone(new Date(Date.UTC(2026, 2, 11, 2)), 'America/Los_Angeles');
      out.textContent = JSON.stringify(day);
    };
    run();
    target.append(out);
  },
} satisfies Example;
