import type { Example } from '../../lib/examples.js';
import { calendarCanNavigate, calendarClampToRange, calendarInValidRange } from '@warlockcode/warui';
import { choice, readout } from '../../lib/calendar-demo.js';

const source = "import { calendarCanNavigate } from '@warlockcode/warui';\nconst range = { start: new Date(2025, 0, 1), end: new Date(2025, 6, 1) };\nconsole.log(calendarCanNavigate(new Date(2025, 6, 1), new Date(2025, 7, 1), range));";

export default {
  featureId: "CALE-A04-F13",
  title: "Valid Range Limits in Multi-Period Views",
  description: "Minimum and maximum dates that block navigation and clamp dates.",
  expectedBehavior: "Navigating to a period entirely outside the range is refused; dates are clamped to the last valid day.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Function",
      name: "calendarCanNavigate",
      description: "True when the period [start, end) overlaps the valid range.",
      type: "(start, end, range) => boolean",
    },
    {
      kind: "Function",
      name: "calendarInValidRange",
      description: "Whether a date lies in the range.",
      type: "(date, range) => boolean",
    },
    {
      kind: "Function",
      name: "calendarClampToRange",
      description: "Clamps a date into the range.",
      type: "(date, range) => Date",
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
    const range = { start: new Date(2025, 0, 1), end: new Date(2025, 6, 1) };
    let month = new Date(2025, 5, 1);
    const draw = () => {
      const end = new Date(month.getFullYear(), month.getMonth() + 1, 1);
      out.textContent = `${month.toDateString()}: navigable=${calendarCanNavigate(month, end, range)} inRange=${calendarInValidRange(month, range)} clamped=${calendarClampToRange(month, range).toDateString()}`;
    };
    const step = (n: number) => {
      const next = new Date(month.getFullYear(), month.getMonth() + n, 1);
      const nextEnd = new Date(next.getFullYear(), next.getMonth() + 1, 1);
      if (calendarCanNavigate(next, nextEnd, range)) month = next;
      else out.textContent = 'Navigation blocked at the limit';
      if (month === next) draw();
    };
    const prev = doc.createElement('button');
    prev.textContent = 'Previous';
    prev.addEventListener('click', () => step(-1));
    const nxt = doc.createElement('button');
    nxt.textContent = 'Next';
    nxt.addEventListener('click', () => step(1));
    target.append(prev, nxt, out);
    draw();
  },
} satisfies Example;
