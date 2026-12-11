import type { Example } from '../../lib/examples.js';
import { calendarShouldExtend } from '@warlockcode/warui';

const source = "import { calendarShouldExtend } from '@warlockcode/warui';\nconsole.log(calendarShouldExtend(1500, 400, 2000));";

export default {
  featureId: "CALE-A05-F22",
  title: "Continuous Scroll Range Extension",
  description: "Extends the range near either end of the scroll area.",
  expectedBehavior: "Within the threshold of an end the helper asks for more.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: "calendarShouldExtend",
      description: "Whether to load more at an end.",
      type: "(scrollTop, viewportHeight, contentHeight, threshold?) => \"start\" | \"end\" | null",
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
      out.textContent = JSON.stringify(calendarShouldExtend(1500, 400, 2000));
    target.append(out);
  },
} satisfies Example;
