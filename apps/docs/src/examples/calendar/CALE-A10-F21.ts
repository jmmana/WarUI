import type { Example } from '../../lib/examples.js';
import { calendarConvertWall } from '@warlockcode/warui';

const source = "import { calendarConvertWall } from '@warlockcode/warui';\nconsole.log(calendarConvertWall(new Date(2026, 5, 1, 9), 'America/New_York', 'UTC').getHours());";

export default {
  featureId: "CALE-A10-F21",
  title: "Time-Zone Anchored Series",
  description: "Wall time in the series zone shown in the viewer zone.",
  expectedBehavior: "9:00 New York shows as 13:00 UTC in summer.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: "calendarConvertWall",
      description: "Converts wall time between zones.",
      type: "(wall, fromZone, toZone, gap?) => Date",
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
      out.textContent = JSON.stringify(calendarConvertWall(new Date(2026, 5, 1, 9), 'America/New_York', 'UTC').getHours());
    target.append(out);
  },
} satisfies Example;
