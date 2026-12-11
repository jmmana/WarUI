import type { Example } from '../../lib/examples.js';
import { calendarCommit } from '@warlockcode/warui';

const source = "import { calendarCommit } from '@warlockcode/warui';\nconst held = calendarCommit.change({ committed: 'a', pending: null }, 'b', 'apply');\nconsole.log(calendarCommit.apply(held));";

export default {
  featureId: "CALE-A07-F17",
  title: "Commit Modes",
  description: "Instant commits at once; apply mode holds a pending value.",
  expectedBehavior: "Apply commits the pending value, cancel drops it.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: "calendarCommit",
      description: "change, apply and cancel transitions.",
      type: "{ change, apply, cancel }",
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
      const held = calendarCommit.change({ committed: 'a', pending: null }, 'b', 'apply');
      out.textContent = JSON.stringify(calendarCommit.apply(held));
    };
    run();
    target.append(out);
  },
} satisfies Example;
