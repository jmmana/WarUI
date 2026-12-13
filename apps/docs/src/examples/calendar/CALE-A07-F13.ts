import type { Example } from '../../lib/examples.js';
import { calendarPreset } from '@warlockcode/warui';

const source = "import { calendarPreset } from '@warlockcode/warui';\nconst range = calendarPreset('last7', new Date(2026, 2, 11));\nconsole.log(range);";

export default {
  featureId: "CALE-A07-F13",
  title: "Preset Ranges",
  description: "Named ranges such as last 7 days or last month.",
  expectedBehavior: "Presets resolve relative to the reference date.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: "calendarPreset",
      description: "Preset range relative to a reference date.",
      type: "(id, reference, firstDay?) => WarCalendarDateRange",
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
      const range = calendarPreset('last7', new Date(2026, 2, 11));
      out.textContent = JSON.stringify(range);
    };
    run();
    target.append(out);
  },
} satisfies Example;
