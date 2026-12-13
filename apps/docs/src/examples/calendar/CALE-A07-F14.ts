import type { Example } from '../../lib/examples.js';
import { calendarRelativePreset } from '@warlockcode/warui';

const source = "import { calendarRelativePreset } from '@warlockcode/warui';\nconst range = calendarRelativePreset(new Date(2026, 2, 11), -7, 3);\nconsole.log(range);";

export default {
  featureId: "CALE-A07-F14",
  title: "Custom Relative Presets",
  description: "An offset and length from a reference date.",
  expectedBehavior: "Seven days back, three days long.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: "calendarRelativePreset",
      description: "Relative preset from an offset in days.",
      type: "(reference, offsetDays, lengthDays?) => WarCalendarDateRange",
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
      const range = calendarRelativePreset(new Date(2026, 2, 11), -7, 3);
      out.textContent = JSON.stringify(range);
    };
    run();
    target.append(out);
  },
} satisfies Example;
