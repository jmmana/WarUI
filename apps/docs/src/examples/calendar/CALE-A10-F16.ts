import type { Example } from '../../lib/examples.js';
import { calendarRecurrencePresets } from '@warlockcode/warui';

const source = "import { calendarRecurrencePresets } from '@warlockcode/warui';\nconsole.log(calendarRecurrencePresets(new Date(2026, 2, 11)).map((p) => p.label));";

export default {
  featureId: "CALE-A10-F16",
  title: "Quick Recurrence Presets",
  description: "Context-aware presets from the event date.",
  expectedBehavior: "Weekly on the start weekday, monthly on the nth weekday.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: "calendarRecurrencePresets",
      description: "Presets for a start date.",
      type: "(start, locale?) => { id, label, rrule }[]",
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
      out.textContent = JSON.stringify(calendarRecurrencePresets(new Date(2026, 2, 11)).map((p) => p.label));
    target.append(out);
  },
} satisfies Example;
