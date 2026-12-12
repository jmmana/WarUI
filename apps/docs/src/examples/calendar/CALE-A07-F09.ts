import type { Example } from '../../lib/examples.js';
import { calendarHoverPreview } from '@warlockcode/warui';

const source = "import { calendarHoverPreview } from '@warlockcode/warui';\nconst preview = calendarHoverPreview(new Date(2026, 2, 5), new Date(2026, 2, 2));\nconsole.log(preview);";

export default {
  featureId: "CALE-A07-F09",
  title: "Hover Preview of a Pending Range",
  description: "The pending range between the anchor and the hovered day.",
  expectedBehavior: "No anchor gives no preview.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: "calendarHoverPreview",
      description: "Pending range while hovering.",
      type: "(anchor, hover) => WarCalendarDateRange | null",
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
      const preview = calendarHoverPreview(new Date(2026, 2, 5), new Date(2026, 2, 2));
      out.textContent = JSON.stringify(preview);
    };
    run();
    target.append(out);
  },
} satisfies Example;
