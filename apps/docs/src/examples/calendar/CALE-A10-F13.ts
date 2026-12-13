import type { Example } from '../../lib/examples.js';
import { calendarEditAll } from '@warlockcode/warui';

const source = "import { calendarEditAll } from '@warlockcode/warui';\nconst series = { id: 's1', start: new Date(2026, 2, 2, 9), duration: 3600000, rrule: 'FREQ=DAILY;COUNT=3', overrides: { 1: { title: 'Special' } } };\nconsole.log(Object.keys(calendarEditAll(series, { title: 'All' }, 'reset').overrides));";

export default {
  featureId: "CALE-A10-F13",
  title: "All Events Edit with Override Reconciliation",
  description: "Edit every occurrence and keep or reset overrides.",
  expectedBehavior: "Reset drops per-occurrence values.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: "calendarEditAll",
      description: "Edits the whole series.",
      type: "(series, patch, overrides?) => WarCalendarSeries",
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
      const series = { id: 's1', start: new Date(2026, 2, 2, 9), duration: 3600000, rrule: 'FREQ=DAILY;COUNT=3', overrides: { 1: { title: 'Special' } } };
      out.textContent = JSON.stringify(Object.keys(calendarEditAll(series, { title: 'All' }, 'reset').overrides));
    target.append(out);
  },
} satisfies Example;
