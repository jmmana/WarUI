import type { Example } from '../../lib/examples.js';
import { calendarQuarterOf, calendarQuarterTitle, calendarShiftQuarter } from '@warlockcode/warui';
import { choice, readout } from '../../lib/calendar-demo.js';

const source = "import { calendarQuarterTitle, calendarShiftQuarter } from '@warlockcode/warui';\nconst next = calendarShiftQuarter(new Date(2025, 10, 5), 1);\nconsole.log(calendarQuarterTitle(next));";

export default {
  featureId: "CALE-A04-F08",
  title: "Quarter View",
  description: "Quarter titles and quarter navigation with year wrapping.",
  expectedBehavior: "Any date maps to its quarter (Feb 2025 is Q1 2025, Jan-Mar); stepping from Q4 wraps into the next year.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Function",
      name: "calendarQuarterOf",
      description: "Quarter number, year and [start, end) range containing a date.",
      type: "(date, options?) => WarCalendarQuarter",
    },
    {
      kind: "Function",
      name: "calendarQuarterTitle",
      description: "Formats a quarter title with {q}, {yyyy}, {yy} tokens.",
      type: "(date, format?, options?) => string",
    },
    {
      kind: "Function",
      name: "calendarShiftQuarter",
      description: "Moves a date by whole quarters.",
      type: "(date, quarters) => Date",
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
    let date = new Date(2025, 1, 14);
    let format = 'Q{q} {yyyy}';
    const draw = () => {
      const q = calendarQuarterOf(date);
      out.textContent = `${calendarQuarterTitle(date, format)}\n${q.start.toDateString()} - ${new Date(q.end.getTime() - 1).toDateString()}`;
    };
    const prev = doc.createElement('button');
    prev.textContent = 'Previous quarter';
    prev.addEventListener('click', () => { date = calendarShiftQuarter(date, -1); draw(); });
    const next = doc.createElement('button');
    next.textContent = 'Next quarter';
    next.addEventListener('click', () => { date = calendarShiftQuarter(date, 1); draw(); });
    target.append(choice(doc, 'quarterTitleFormat', ['Q{q} {yyyy}', 'Quarter {q}, {yyyy}'], format, (v) => { format = v; draw(); }), prev, next, out);
    draw();
  },
} satisfies Example;
