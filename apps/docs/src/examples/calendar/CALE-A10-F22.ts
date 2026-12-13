import type { Example } from '../../lib/examples.js';
import { calendarConvertWall } from '@warlockcode/warui';

const source = "import { calendarConvertWall } from '@warlockcode/warui';\nconsole.log(calendarConvertWall(new Date(2026, 2, 8, 2, 30), 'America/New_York', 'UTC').getHours());";

export default {
  featureId: "CALE-A10-F22",
  title: "DST Gaps in Recurring Series",
  description: "A time inside a spring-forward gap resolves forward or backward.",
  expectedBehavior: "2:30 on the gap day lands at 3:30 local (forward).",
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
      out.textContent = JSON.stringify(calendarConvertWall(new Date(2026, 2, 8, 2, 30), 'America/New_York', 'UTC').getHours());
    target.append(out);
  },
} satisfies Example;
