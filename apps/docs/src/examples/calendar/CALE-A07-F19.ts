import type { Example } from '../../lib/examples.js';
import { calendarClear } from '@warlockcode/warui';

const source = "import { calendarClear } from '@warlockcode/warui';\nconsole.log(calendarClear('2026-03-11', true));";

export default {
  featureId: "CALE-A07-F19",
  title: "Clearable and Nullable Values",
  description: "Clearing sets null only when allowed.",
  expectedBehavior: "A non-clearable value stays.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: "calendarClear",
      description: "Clears a value when allowed.",
      type: "(value, clearable) => value | null",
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
      out.textContent = JSON.stringify(calendarClear('2026-03-11', true));
    };
    run();
    target.append(out);
  },
} satisfies Example;
