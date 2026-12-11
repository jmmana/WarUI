import type { Example } from '../../lib/examples.js';
import { calendarPickerKeyMove } from '@warlockcode/warui';

const source = "import { calendarPickerKeyMove } from '@warlockcode/warui';\nconst next = calendarPickerKeyMove(new Date(2026, 2, 11), 'ArrowDown');\nconsole.log(next);";

export default {
  featureId: "CALE-A07-F20",
  title: "Picker Keyboard Navigation",
  description: "Arrow and Page keys move the focused date.",
  expectedBehavior: "PageDown moves a month; Shift+PageDown a year.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: "calendarPickerKeyMove",
      description: "Date reached by a navigation key.",
      type: "(date, key, shift?) => Date | null",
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
      const next = calendarPickerKeyMove(new Date(2026, 2, 11), 'ArrowDown');
      out.textContent = JSON.stringify(next);
    };
    run();
    target.append(out);
  },
} satisfies Example;
