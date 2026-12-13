import type { Example } from '../../lib/examples.js';
import { calendarRollingRange, calendarStepDate } from '@warlockcode/warui';
import { choice, readout } from '../../lib/calendar-demo.js';

const source = "import { calendarRollingRange, calendarStepDate } from '@warlockcode/warui';\nconst duration = { value: 4, unit: 'week' };\nlet anchor = new Date();\nconst range = calendarRollingRange(anchor, duration, 'week', 1);\nanchor = calendarStepDate(anchor, { value: 1, unit: 'week' }, 1);";

export default {
  featureId: "CALE-A04-F12",
  title: "Duration vs Date Increment & Alignment",
  description: "Rolling windows: a duration shown, a different increment stepped, and start alignment.",
  expectedBehavior: "A 4-week window stepping 1 week overlaps the previous range; alignment snaps the start to the chosen unit.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Function",
      name: "calendarRollingRange",
      description: "Aligned start plus duration; end is exclusive.",
      type: "(date, duration, alignment?, firstDay?) => { start: Date; end: Date }",
    },
    {
      kind: "Function",
      name: "calendarStepDate",
      description: "Moves the anchor by the increment, not the duration.",
      type: "(date, increment, direction) => Date",
    },
    {
      kind: "Function",
      name: "calendarAlignDate",
      description: "Snaps a date to day, week or month start.",
      type: "(date, alignment, firstDay?) => Date",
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
    let anchor = new Date(2025, 5, 11);
    let alignment = 'week';
    const draw = () => {
      const r = calendarRollingRange(anchor, { value: 4, unit: 'week' }, alignment as 'week', 1);
      out.textContent = `${r.start.toDateString()} -> ${new Date(r.end.getTime() - 1).toDateString()}`;
    };
    const next = doc.createElement('button');
    next.textContent = 'Next (+1 week)';
    next.addEventListener('click', () => { anchor = calendarStepDate(anchor, { value: 1, unit: 'week' }, 1); draw(); });
    target.append(choice(doc, 'dateAlignment', ['none', 'day', 'week', 'month'], alignment, (v) => { alignment = v; draw(); }), next, out);
    draw();
  },
} satisfies Example;
